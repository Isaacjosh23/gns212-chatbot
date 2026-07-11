import fs from "fs";
import path from "path";
import PDFParser from "pdf2json";
import { createClient } from "@supabase/supabase-js";
import { GoogleGenAI } from "@google/genai";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

function chunkText(text: string, chunkSize = 400, overlap = 50): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(" ");
    if (chunk.trim()) chunks.push(chunk);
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

async function extractTextFromPDF(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const parser = new PDFParser();

    parser.on("pdfParser_dataReady", (data) => {
      const text = data.Pages.map((page) =>
        page.Texts.map((t) => {
          try {
            return decodeURIComponent(t.R[0].T);
          } catch {
            return t.R[0].T;
          }
        }).join(" "),
      ).join("\n");
      resolve(text);
    });

    parser.on("pdfParser_dataError", (err) => {
      reject(err);
    });

    parser.loadPDF(filePath);
  });
}

async function ingest() {
  const pdfPath = path.join(process.cwd(), "scripts", "textbook.pdf");

  console.log("Extracting text from PDF...");
  const pdfText = await extractTextFromPDF(pdfPath);
  console.log(`Total text length: ${pdfText.length}`);

  const chunks = chunkText(pdfText);
  console.log(`Total chunks: ${chunks.length}`);

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    console.log(`Processing chunk ${i + 1}/${chunks.length}...`);

    try {
      const embedding = await generateEmbedding(chunk);

      const { error } = await supabase.from("documents").insert({
        content: chunk,
        metadata: {
          source: "GST 212 Textbook",
          chunk_index: i,
        },
        embedding,
      });

      if (error) {
        console.error(`Error inserting chunk ${i + 1}:`, error);
      } else {
        console.log(`✓ Chunk ${i + 1} inserted`);
      }

      await new Promise((r) => setTimeout(r, 500));
    } catch (err) {
      console.error(`Error processing chunk ${i + 1}:`, err);
    }
  }

  console.log("✅ Ingestion complete!");
}

ingest();
