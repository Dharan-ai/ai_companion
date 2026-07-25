import io
import re
from pypdf import PdfReader
from docx import Document as DocxDocument
from pptx import Presentation


def extract_text_by_page(filename: str, file_bytes: bytes) -> list[dict]:
    """Returns a list of {page: int, text: str} for the given file."""
    ext = filename.lower().rsplit(".", 1)[-1]

    if ext == "pdf":
        reader = PdfReader(io.BytesIO(file_bytes))
        pages = []
        for i, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ""
            if text.strip():
                pages.append({"page": i, "text": text})
        return pages

    if ext == "docx":
        doc = DocxDocument(io.BytesIO(file_bytes))
        full_text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
        return [{"page": 1, "text": full_text}] if full_text.strip() else []

    if ext == "pptx":
        prs = Presentation(io.BytesIO(file_bytes))
        pages = []
        for i, slide in enumerate(prs.slides, start=1):
            texts = []
            for shape in slide.shapes:
                if shape.has_text_frame:
                    texts.append(shape.text_frame.text)
            joined = "\n".join(t for t in texts if t.strip())
            if joined.strip():
                pages.append({"page": i, "text": joined})
        return pages

    if ext in ("txt", "md"):
        text = file_bytes.decode("utf-8", errors="ignore")
        return [{"page": 1, "text": text}] if text.strip() else []

    raise ValueError(f"Unsupported file type: .{ext}")


def clean_text(text: str) -> str:
    text = re.sub(r"[ \t]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def chunk_pages(pages: list[dict], chunk_size: int, chunk_overlap: int) -> list[dict]:
    """Word-based sliding window chunking, keeping track of source page."""
    chunks = []
    for page in pages:
        text = clean_text(page["text"])
        words = text.split(" ")
        if not words:
            continue
        start = 0
        while start < len(words):
            end = min(start + chunk_size, len(words))
            chunk_text = " ".join(words[start:end]).strip()
            if chunk_text:
                chunks.append({"page": page["page"], "text": chunk_text})
            if end == len(words):
                break
            start = end - chunk_overlap
    return chunks
