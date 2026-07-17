import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

function chunkTextWithMetadata(text: string, chunkSize = 400, overlap = 50) {
  const lines = text.split("\n");
  let currentChapter = "";
  let currentPage = 0;
  let currentWords: string[] = [];
  const chunks: { text: string; chapter: string; page: number }[] = [];

  for (const line of lines) {
    if (line.startsWith("CHAPTER")) {
      currentChapter = line.replace("CHAPTER", "").trim();
      continue;
    }
    if (line.startsWith("PAGE")) {
      currentPage = parseInt(line.replace("PAGE", "").trim());
      continue;
    }

    const words = line.split(/\s+/).filter(Boolean);
    currentWords.push(...words);

    while (currentWords.length >= chunkSize) {
      const chunk = currentWords.slice(0, chunkSize).join(" ");
      chunks.push({ text: chunk, chapter: currentChapter, page: currentPage });
      currentWords = currentWords.slice(chunkSize - overlap);
    }
  }

  if (currentWords.length > 0) {
    chunks.push({
      text: currentWords.join(" "),
      chapter: currentChapter,
      page: currentPage,
    });
  }

  return chunks;
}

async function generateEmbedding(text: string): Promise<number[]> {
  const response = await genAI.models.embedContent({
    model: "gemini-embedding-001",
    contents: text,
    config: { outputDimensionality: 768 },
  });
  return response.embeddings![0].values!;
}

async function ingest() {
  const textPath = path.join(process.cwd(), "scripts", "extracted.txt");

  console.log("Reading extracted text...");
  const pdfText = fs.readFileSync(textPath, "utf-8");
  console.log(`Total text length: ${pdfText.length}`);

  const chunks = chunkTextWithMetadata(pdfText);
  console.log(`Total chunks: ${chunks.length}`);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`Processing chunk ${i + 1}/${chunks.length}...`);

    try {
      const embedding = await generateEmbedding(chunk.text);

      const { error } = await supabase.from("documents").insert({
        content: chunk.text,
        metadata: {
          source: "GST 212 Textbook",
          chapter: chunk.chapter,
          page: chunk.page,
          chunk_index: i,
        },
        embedding,
      });

      if (error) {
        console.error(`Error inserting chunk ${i + 1}:`, error);
      } else {
        console.log(
          `✓ Chunk ${i + 1} inserted — Chapter: ${chunk.chapter}, Page: ${chunk.page}`,
        );
      }

      await new Promise((r) => setTimeout(r, 500));
    } catch (err) {
      console.error(`Error processing chunk ${i + 1}:`, err);
    }
  }

  console.log("✅ Ingestion complete!");
}

ingest();
