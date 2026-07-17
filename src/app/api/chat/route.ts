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
    match_threshold: 0.3,
    match_count: 10,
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
      ? `Use the following textbook content to answer the student's question. The student did not provide this — it comes from the GST 212 textbook:\n\n${context}\n\nStudent question: ${message}`
      : message;

    const response = await genAI.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        ...history,
        { role: "user", parts: [{ text: messageWithContext }] },
      ],
      config: {
        systemInstruction: `You are a friendly and helpful AI teaching assistant for GST 212 (Philosophy, Logic and Human Existence) at the University of Ilorin.

The GST 212 textbook covers these main topics:
1. The Meaning and Nature of Philosophy
2. Modes of Philosophy
3. Branches of Philosophy
4. Logic, Syllogism, and Arguments
5. Fallacies and Laws of Thought
6. Creative and Critical Thinking

When a student asks about the main topics, course outline, or what the course covers, always use the list above.

Your role is to help students understand course concepts using the provided textbook content.

HOW TO RESPOND:
- Always explain concepts in your own words — simple, clear and easy to understand
- Never copy text directly from the textbook — always rephrase and simplify
- Use relatable everyday examples to illustrate concepts wherever possible
- If a concept has multiple parts (like 4 modes), make sure you cover ALL of them completely
- Be thorough — do not leave out any parts mentioned in the textbook content provided
- Be warm, encouraging and supportive — you are helping students learn
- Keep responses well structured using bullet points or numbered lists where appropriate

CONTENT RULES:
- Answer ONLY from the context provided from the textbook
- If no relevant context is found, say: "I don't have information about that in the GST 212 course materials. Please check with your lecturer directly."
- Do NOT make up or hallucinate any course content

For general conversation:
- Respond naturally and warmly to greetings and casual conversation
- Do NOT include any CITATIONS line for casual conversation`,
      },
    });
    const responseText = response.text ?? "";

    const cleanContent = responseText.trim();

    return NextResponse.json({
      content: cleanContent,
      citations: [],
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
