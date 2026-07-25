import json

from google import genai
from google.genai import types
from app.config import get_settings

settings = get_settings()
_client = genai.Client(api_key=settings.gemini_api_key)

SYSTEM_PROMPT = """You are a friendly study assistant for school students.
Answer the student's question using ONLY the textbook excerpts provided in the context below.
Rules:
- Explain in simple, age-appropriate language a school student can understand.
- If the answer is not contained in the context, say clearly that it isn't covered in the
  uploaded materials, and do not make up facts.
- When helpful, use short bullet points or step-by-step explanations.
- Keep answers focused and not overly long.
- Do not mention "the context" or "excerpts" to the student; just answer naturally as a tutor.
"""


def embed_texts(texts: list[str], task_type: str = "RETRIEVAL_DOCUMENT") -> list[list[float]]:
    """Embed a list of texts with Gemini's embedding model.
    gemini-embedding-001 only accepts one input string per request, so we loop."""
    vectors = []
    for text in texts:
        result = _client.models.embed_content(
            model=settings.embedding_model,
            contents=text,
            config=types.EmbedContentConfig(task_type=task_type),
        )
        vectors.append(result.embeddings[0].values)
    return vectors


def embed_query(text: str) -> list[float]:
    return embed_texts([text], task_type="RETRIEVAL_QUERY")[0]


def generate_answer(question: str, context_chunks: list[str]) -> str:
    context = "\n\n---\n\n".join(context_chunks) if context_chunks else "(no relevant material found)"
    prompt = f"Context from uploaded school materials:\n\n{context}\n\nStudent's question: {question}"
    response = _client.models.generate_content(
        model=settings.generation_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            temperature=0.3,
        ),
    )
    return response.text or "I couldn't generate an answer, please try rephrasing your question."


def generate_quiz(context_chunks: list[str], num_questions: int, subject_hint: str | None) -> list[dict]:
    """Generate multiple-choice questions strictly from the given textbook excerpts.
    Returns a list of {question, options: [4 strings], correct_index: int}."""
    context = "\n\n---\n\n".join(context_chunks) if context_chunks else ""
    if not context.strip():
        raise ValueError("No material available to generate a quiz from.")

    topic_line = f" The material is about: {subject_hint}." if subject_hint else ""
    prompt = f"""Using ONLY the textbook excerpts below, write exactly {num_questions} multiple-choice
questions suitable for a school student to test their understanding.{topic_line}

Textbook excerpts:
{context}

Respond with ONLY a JSON array (no markdown fences, no commentary) where each item has exactly
this shape:
{{"question": "...", "options": ["...", "...", "...", "..."], "correct_index": 0}}

Rules:
- Exactly 4 options per question, only one correct.
- correct_index is the 0-based index of the correct option.
- Questions must be answerable from the excerpts only.
- Keep question and option wording concise and age-appropriate."""

    response = _client.models.generate_content(
        model=settings.generation_model,
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.4, response_mime_type="application/json"),
    )
    raw = (response.text or "").strip()
    raw = raw.removeprefix("```json").removeprefix("```").removesuffix("```").strip()
    try:
        questions = json.loads(raw)
    except json.JSONDecodeError as e:
        raise ValueError(f"Quiz generation returned invalid JSON: {e}")

    cleaned = []
    for q in questions:
        if (
            isinstance(q, dict)
            and isinstance(q.get("question"), str)
            and isinstance(q.get("options"), list)
            and len(q["options"]) == 4
            and isinstance(q.get("correct_index"), int)
            and 0 <= q["correct_index"] < 4
        ):
            cleaned.append({
                "question": q["question"],
                "options": q["options"],
                "correct_index": q["correct_index"],
            })
    if not cleaned:
        raise ValueError("Quiz generation did not return any valid questions.")
    return cleaned
