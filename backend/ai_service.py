import os
import json
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
MODEL_NAME = "gemini-2.5-flash"
EMBEDDING_MODEL = "gemini-embedding-001"
EMBEDDING_DIMENSIONS = 768

PROMPT_TEMPLATE = """You are an expert study assistant. Read the study material below and generate:

1. A concise summary (150-250 words) covering the key concepts.
2. 8-12 flashcards (question/answer pairs) covering the most important facts and concepts.
3. 5 multiple-choice quiz questions (4 options each) to test understanding.

Return ONLY valid JSON in this EXACT structure, with no extra text, no markdown code fences, no explanation:

{{
  "summary": "string",
  "flashcards": [
    {{"question": "string", "answer": "string"}}
  ],
  "quiz": [
    {{
      "question": "string",
      "options": ["string", "string", "string", "string"],
      "correct_answer": "string (must exactly match one of the options)"
    }}
  ]
}}

STUDY MATERIAL:
---
{content}
---
"""

RAG_PROMPT_TEMPLATE = """You are a helpful study assistant. Answer the student's question using ONLY the context below, which comes from their uploaded document. If the answer isn't in the context, say you couldn't find that in the document — do not make anything up.

CONTEXT:
{context}

QUESTION:
{question}

Answer clearly and concisely (2-5 sentences unless the question needs more detail).
"""


def generate_study_materials(text: str) -> dict:
    truncated_text = text[:15000]

    prompt = PROMPT_TEMPLATE.format(content=truncated_text)
    response = client.models.generate_content(model=MODEL_NAME, contents=prompt)

    raw_output = response.text.strip()

    if raw_output.startswith("```"):
        raw_output = raw_output.strip("`")
        if raw_output.startswith("json"):
            raw_output = raw_output[4:]
        raw_output = raw_output.strip()

    try:
        data = json.loads(raw_output)
    except json.JSONDecodeError as e:
        raise ValueError(f"Gemini did not return valid JSON: {e}\nRaw output:\n{raw_output}")

    required_keys = {"summary", "flashcards", "quiz"}
    if not required_keys.issubset(data.keys()):
        raise ValueError(f"Missing expected keys in AI response. Got: {list(data.keys())}")

    return data


def generate_embedding(text: str) -> list[float]:
    """
    Converts text into a 768-dimensional vector using Gemini's current
    embedding model. output_dimensionality is set explicitly because
    gemini-embedding-001 defaults to 3072 dims otherwise, which wouldn't
    match our database's Vector(768) column.
    """
    result = client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text,
        config=types.EmbedContentConfig(output_dimensionality=EMBEDDING_DIMENSIONS),
    )
    return result.embeddings[0].values


def answer_question_from_context(question: str, context_chunks: list[str]) -> str:
    context = "\n\n---\n\n".join(context_chunks)
    prompt = RAG_PROMPT_TEMPLATE.format(context=context, question=question)

    response = client.models.generate_content(model=MODEL_NAME, contents=prompt)
    return response.text.strip()