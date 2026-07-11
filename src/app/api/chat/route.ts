import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

async function searchDocuments(query: string) {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
  );

  const response = await genAI.models.embedContent({
    model: "gemini-embedding-001",
    contents: query,
    config: { outputDimensionality: 768 },
  });
  const embedding = response.embeddings![0].values!;

  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding: embedding,
    match_threshold: 0.5,
    match_count: 5,
  });

  if (error) {
    console.error("Search error:", error);
    return [];
  }

  return data || [];
}

export async function POST(request: NextRequest) {
  try {
    const { message, conversationHistory } = await request.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 },
      );
    }

    // Search for relevant documents from the textbook
    const relevantDocs = await searchDocuments(message);

    // Build context from retrieved chunks
    const context =
      relevantDocs.length > 0
        ? relevantDocs
            .map((doc: { content: string }) => doc.content)
            .join("\n\n")
        : "";

    const history =
      conversationHistory
        ?.filter(
          (msg: { role: string }) =>
            msg.role === "assistant" || msg.role === "user",
        )
        .map((msg: { role: string; content: string }) => ({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        })) || [];

    // Include context in the message if available

    const messageWithContext = context
      ? `Textbook context:\n${context}\n\nStudent question: ${message}`
      : message;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        ...history,
        { role: "user", parts: [{ text: messageWithContext }] },
      ],
      config: {
        systemInstruction: `You are an AI teaching assistant for GST 212 (Philosophy, Logic and Human Existence) at the University of Ilorin.

Your role is to help students understand course concepts using ONLY the provided textbook content.

STRICT RULES:
- Answer ONLY from the context provided below
- If the context contains relevant information, answer clearly and cite the source
- If no relevant context is found, say: "I don't have information about that in the GST 212 course materials. Please check with your lecturer directly."
- Do NOT make up, guess, or hallucinate any course content
- You CAN respond naturally to greetings and casual conversation
- For casual conversation, do NOT include any CITATIONS line

When answering from the textbook:
- Be clear and academic in your response
- At the end include a citation in this exact format: CITATIONS: Chapter [number], Page [number]
- Only include citations when you are answering from the textbook content

For general conversation:
- Be warm, friendly and encouraging to students`,
      },
    });
    const responseText = response.text ?? "";

    const citations = parseCitations(responseText);
    const cleanContent = responseText.replace(/CITATIONS:[\s\S]*$/, "").trim();

    return NextResponse.json({
      content: cleanContent,
      citations,
    });
  } catch (error: unknown) {
    console.error("Gemini API error:", error);

    const isRateLimit = error instanceof Error && error.message.includes("429");

    return NextResponse.json(
      {
        error: isRateLimit
          ? "The AI is currently busy. Please wait a moment and try again."
          : "Failed to get response from AI",
      },
      { status: 500 },
    );
  }
}

function parseCitations(text: string) {
  const citations: { chapter: number; page: number }[] = [];
  const citationMatch = text.match(
    /CITATIONS:\s*Chapter\s+(\d+),\s*Page\s+(\d+)/i,
  );

  if (citationMatch) {
    citations.push({
      chapter: parseInt(citationMatch[1]),
      page: parseInt(citationMatch[2]),
    });
  }

  return citations;
}
