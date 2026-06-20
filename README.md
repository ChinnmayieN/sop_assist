# SOP·AI — Intelligent SOP Assistant

An enterprise-grade RAG-powered chatbot that answers questions **exclusively** from your uploaded Standard Operating Procedure documents. No hallucinations. Always cited.

---

## Features

- **Document upload** — PDF, DOCX, TXT via drag-and-drop
- **Semantic chunking** — heading-aware splitting, 400-word size cap
- **TF-IDF vector store** — smoothed IDF, cosine-similarity retrieval, per-file filtering
- **Grounded generation** — Claude answers only from retrieved context; fallback if nothing found
- **Citations** — every answer links to the source SOP section; click to expand the raw chunk
- **Simple / Technical mode** — adjusts language complexity via system-prompt
- **Conversational memory** — last 8 turns passed to each API call
- **4 pages** — Dashboard · Chat · Upload · Manage

---

## Project Structure

```
sop-assistant/
├── package.json            ← root convenience scripts
├── .gitignore
├── README.md
│
├── frontend/               ← React (Create React App)
│   ├── package.json
│   ├── public/index.html
│   └── src/
│       ├── index.js
│       ├── App.jsx         ← root, wires all hooks + pages
│       ├── styles/
│       │   └── global.css
│       ├── lib/
│       │   ├── constants.js    ← design tokens, demo SOP content, stopwords
│       │   ├── utils.js        ← id generation, date formatting, file text extraction
│       │   ├── chunker.js      ← semantic document chunker
│       │   ├── vectorStore.js  ← TF-IDF vector store with cosine similarity
│       │   └── claudeApi.js    ← Anthropic API client + system prompt builder
│       ├── hooks/
│       │   ├── useDocuments.js ← document registry + upload/delete logic
│       │   ├── useChat.js      ← RAG pipeline + chat state
│       │   └── useNotification.js
│       ├── components/
│       │   ├── Icon.jsx
│       │   ├── Sidebar.jsx
│       │   ├── Toast.jsx
│       │   └── MessageBubble.jsx ← renders messages with citation chips
│       └── pages/
│           ├── Dashboard.jsx
│           ├── Upload.jsx
│           ├── Chat.jsx
│           └── Manage.jsx
│
└── backend/                ← Express (Node.js)
    ├── package.json
    ├── server.js
    ├── .env.example
    └── routes/
        └── chat.js         ← proxies requests to Anthropic, injects API key
```

---

## Quick Start

### 1. Clone / unzip and enter the folder
```bash
cd sop-assistant
```

### 2. Configure the API key
```bash
cp backend/.env.example backend/.env
# Edit backend/.env and set your ANTHROPIC_API_KEY
```

### 3. Install dependencies
```bash
npm run install:all
```

### 4. Run both servers (two terminals)

**Terminal 1 — backend (port 4000)**
```bash
npm run dev:backend
```

**Terminal 2 — frontend (port 3000)**
```bash
npm run dev:frontend
```

Open **http://localhost:3000** in your browser.

---

## How it works

```
User types question
        │
        ▼
useChat.sendMessage()
        │
        ├─► VectorStore.search(query, topK=6)
        │       tokenise → TF-IDF query vector
        │       cosine similarity against all chunks
        │       returns top-6 ranked results
        │
        ├─► Build [SOURCE N] context string
        │
        ├─► POST /api/chat  (Express backend)
        │       backend injects ANTHROPIC_API_KEY
        │       forwards to api.anthropic.com/v1/messages
        │
        ├─► Claude generates grounded answer
        │       system prompt forbids outside knowledge
        │       fallback: "I could not find this information…"
        │
        └─► Parse [SOURCE N] markers → citations
            Display MessageBubble with clickable source chips
```

---

## Getting a real API key

1. Go to https://console.anthropic.com
2. Create an account and add a payment method
3. Generate an API key under **API Keys**
4. Paste it into `backend/.env` as `ANTHROPIC_API_KEY`

---

## Scaling to production

| Concern | Recommendation |
|---------|----------------|
| Vector store | Replace TF-IDF with **pgvector** + OpenAI/Cohere embeddings |
| File parsing | Move to server-side: **PyMuPDF** (PDF), **python-docx** (DOCX) |
| Persistence | Store chunks + metadata in **PostgreSQL** |
| Auth | Add **JWT** middleware to the Express backend |
| Hosting | Frontend → Vercel / Netlify; Backend → Railway / Render / AWS |

---

## License
MIT
