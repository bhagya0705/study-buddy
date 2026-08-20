from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import and_
from pypdf import PdfReader
from timezone_utils import now_ist
import io

from database import get_db
from models import Document, Flashcard, QuizQuestion, Summary, DocumentChunk, User
from schemas import DocumentOut, DocumentDetailOut, ReviewSubmit, FlashcardOut
from ai_service import generate_study_materials, generate_embedding
from spaced_repetition import calculate_next_review
from chunking import chunk_text
from dependencies import get_current_user

router = APIRouter(prefix="/documents", tags=["documents"])


def extract_text_from_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    text = ""
    for page in reader.pages:
        text += page.extract_text() or ""
    return text.strip()


def _get_owned_document(document_id: int, current_user: User, db: Session) -> Document:
    document = db.query(Document).filter(Document.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    if document.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You don't have access to this document")
    return document


@router.post("/upload", response_model=DocumentDetailOut)
async def upload_document(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    file_bytes = await file.read()

    if file.filename.lower().endswith(".pdf"):
        text = extract_text_from_pdf(file_bytes)
    elif file.filename.lower().endswith(".txt"):
        text = file_bytes.decode("utf-8", errors="ignore")
    else:
        raise HTTPException(status_code=400, detail="Only .pdf and .txt files are supported for now.")

    if not text or len(text) < 50:
        raise HTTPException(status_code=400, detail="Couldn't extract enough text from this file. Try a different one.")

    try:
        ai_data = generate_study_materials(text)
    except ValueError as e:
        raise HTTPException(status_code=502, detail=f"AI generation failed: {e}")

    document = Document(title=file.filename, raw_text=text, user_id=current_user.id)
    db.add(document)
    db.flush()

    db.add(Summary(document_id=document.id, summary_text=ai_data["summary"]))

    for card in ai_data["flashcards"]:
        db.add(Flashcard(document_id=document.id, question=card["question"], answer=card["answer"]))

    for q in ai_data["quiz"]:
        db.add(QuizQuestion(
            document_id=document.id,
            question=q["question"],
            options=q["options"],
            correct_answer=q["correct_answer"],
        ))

    # --- RAG indexing: split the document into chunks and embed each one ---
    # This happens once at upload time so chat queries later are fast (no re-embedding the whole doc).
    chunks = chunk_text(text)
    for i, chunk in enumerate(chunks):
        try:
            embedding = generate_embedding(chunk)
        except Exception as e:
            # Don't fail the whole upload if one chunk's embedding fails - just skip it.
            # Chat quality may be slightly reduced but the rest of the app still works.
            continue
        db.add(DocumentChunk(document_id=document.id, chunk_index=i, chunk_text=chunk, embedding=embedding))

    db.commit()
    db.refresh(document)

    return get_document_detail(document.id, db, current_user)


@router.get("/{document_id}", response_model=DocumentDetailOut)
def get_document_detail(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = _get_owned_document(document_id, current_user, db)

    sorted_flashcards = sorted(document.flashcards, key=lambda c: c.id)
    sorted_quiz = sorted(document.quiz_questions, key=lambda q: q.id)

    return DocumentDetailOut(
        id=document.id,
        title=document.title,
        summary=document.summary.summary_text if document.summary else "",
        flashcards=sorted_flashcards,
        quiz=sorted_quiz,
    )


@router.get("/", response_model=list[DocumentOut])
def list_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    docs = (
        db.query(Document)
        .filter(Document.user_id == current_user.id)
        .order_by(Document.uploaded_at.desc())
        .all()
    )
    return [
        DocumentOut(
            id=d.id,
            title=d.title,
            uploaded_at=d.uploaded_at,
            flashcard_count=len(d.flashcards),
            quiz_count=len(d.quiz_questions),
        )
        for d in docs
    ]


@router.get("/{document_id}/due-cards", response_model=list[FlashcardOut])
def get_due_flashcards(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_owned_document(document_id, current_user, db)

    now = now_ist()
    cards = db.query(Flashcard).filter(
        and_(Flashcard.document_id == document_id, Flashcard.next_review_date <= now)
    ).all()
    return cards


@router.post("/review", response_model=FlashcardOut)
def submit_review(
    review: ReviewSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    card = db.query(Flashcard).filter(Flashcard.id == review.flashcard_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard not found")

    _get_owned_document(card.document_id, current_user, db)

    if review.result not in ("easy", "medium", "hard"):
        raise HTTPException(status_code=400, detail="result must be 'easy', 'medium', or 'hard'")

    new_ease, new_interval, next_date, was_correct = calculate_next_review(
        card.ease_factor, card.interval_days, review.result
    )

    card.ease_factor = new_ease
    card.interval_days = new_interval
    card.next_review_date = next_date
    card.times_reviewed += 1
    if was_correct:
        card.times_correct += 1

    db.commit()
    db.refresh(card)
    return card