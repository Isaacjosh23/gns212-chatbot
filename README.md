# GST 212 AI Teaching Assistant

An AI study assistant for **GST 212 (Philosophy, Logic and Human Existence)** at the University of Ilorin. Students ask questions in plain English and get clear answers **grounded in the official course textbook**, not the open internet.

**Live demo:** [gns212chatbot.vercel.app](https://gns212chatbot.vercel.app)

---

## Why I built it

General-purpose chatbots answer course questions confidently, but they often contradict what the lecturer actually teaches. This assistant uses **Retrieval-Augmented Generation (RAG)**. Before it answers, it looks up the most relevant passages in the GST 212 textbook and instructs the model to answer only from them. If the textbook doesn't cover a question, it says so instead of making something up.

## Features

- **Textbook-grounded answers**: every response is built from passages retrieved from the course textbook.
- **Guardrails against made-up answers**: the model is instructed to decline when no relevant course content is found.
- **Conversation history**: chats are saved per user and can be reopened or deleted.
- **AI-generated chat titles**: each new conversation gets a short, descriptive title automatically.
- **Suggested questions**: one-click starter prompts for new chats.
- **Markdown responses**: lists, headings and emphasis render cleanly in the chat.
- **Full authentication**: email/password sign-up, Google sign-in, forgot/reset password and protected routes.
- **Responsive UI**: a collapsible sidebar and mobile menu for studying on a phone.
- **Friendly error handling**: when the AI is rate-limited, users see a clear "please wait" message.

## How it works

```
 One-time ingestion (scripts/ingest.ts)
   Textbook text → split into ~400-word chunks (50-word overlap, chapter + page kept)
                 → Gemini embedding (768 dimensions) for each chunk → stored in Supabase pgvector

 Each question
   Student question
        │
        ▼
   Embed the question (gemini-embedding-001)
        │
        ▼
   Vector similarity search in Supabase  ──►  10 closest textbook chunks
        │
        ▼
   Gemini 2.5 Flash  ◄── system prompt + chat history + retrieved chunks
        │
        ▼
   Answer rendered as Markdown in the chat
```

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, API routes), React 19, TypeScript |
| Styling / UI | Tailwind CSS v4, shadcn/ui (Radix) |
| State | Redux Toolkit (auth), React Context (chat) |
| Auth & database | Supabase Auth, PostgreSQL + **pgvector** |
| AI | Google Gemini 2.5 Flash (answers), gemini-embedding-001 (embeddings) |
| Hosting | Vercel |

## Project structure

```
scripts/ingest.ts            # chunks the textbook, creates embeddings, loads them into Supabase
src/app/api/chat/            # RAG endpoint: retrieve passages → prompt Gemini → return answer
src/app/api/generate-title/  # AI-generated conversation titles
src/app/(auth)/              # login, sign-up, forgot / reset password
src/app/(main)/chat/         # chat interface
src/components/chat/         # sidebar, message bubbles, input, typing indicator
src/lib/supabase/            # auth, conversations and messages data access
src/store/                   # Redux Toolkit store (auth slice)
```

## Running it locally

```bash
git clone https://github.com/Isaacjosh23/gns212-chatbot.git
cd gns212-chatbot
npm install
```

Create a `.env.local` file:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # used by the ingestion script and retrieval
GEMINI_API_KEY=
```

Your Supabase project needs the `pgvector` extension, a `documents` table with a 768-dimension `embedding` column, a `match_documents` similarity-search function, and `conversations` and `messages` tables.

```bash
npx dotenv -e .env.local -- npx ts-node scripts/ingest.ts   # load the textbook (one time)
npm run dev                                                 # http://localhost:3000
```

---

Built by **Ebhamen Joshua Isaac** · [GitHub](https://github.com/Isaacjosh23) · [LinkedIn](https://www.linkedin.com/in/joshua-ebhamen-4904aa344)
