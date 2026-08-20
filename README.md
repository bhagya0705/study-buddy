# 📚 Study Buddy

An AI-powered study assistant that converts PDF or text notes into summaries, flashcards, quizzes, and a document-aware chat experience using Retrieval-Augmented Generation (RAG).

## ✨ Features

- Upload PDF and text documents
- AI-generated summaries
- Interactive flashcards with spaced repetition
- Auto-generated multiple-choice quizzes
- Chat with uploaded documents using RAG
- Secure JWT authentication
- Persistent study history

## 🛠️ Tech Stack

| Layer | Technologies |
|--------|--------------|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL + pgvector |
| AI | Google Gemini API |
| Authentication | JWT, bcrypt |

## 📸 Screenshots

> Add screenshots of your Dashboard, Flashcards, Quiz, and AI Chat here.

## 🚀 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/bhagya0705/study-buddy.git
cd study-buddy
```

### 2. Start the backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Create the required `.env` files with your PostgreSQL database URL, Gemini API key, JWT secret, and frontend API URL.

## 🔮 Future Improvements

- OCR support for scanned PDFs
- Adaptive quiz difficulty
- Study progress analytics
- Multi-document knowledge base

---

Built with **Next.js, FastAPI, PostgreSQL, and Gemini AI**.