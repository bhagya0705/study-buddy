from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Document, DocumentChunk, ChatMessage, User
from schemas import ChatRequest, ChatResponse, ChatMessageOut
from ai_service import generate_embedding, answer_question_from_context
from dependencies import get_current_user

router = APIRouter(prefix="/documents", tags=["chat"])


def _get_owned_document(document_id: int, current_user: User, db: Session) -> Document:
    document = db.query(Document).filter(Document.id == document_id).first()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")
    if document.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="You don't have access to this document")
    return document


@router.get("/{document_id}/chat/history", response_model=list[ChatMessageOut])
def get_chat_history(
    document_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    _get_owned_document(document_id, current_user, db)
    return (
        db.query(ChatMessage)
        .filter(ChatMessage.document_id == document_id)
        .order_by(ChatMessage.created_at.asc())
        .all()
    )


@router.post("/{document_id}/chat", response_model=ChatResponse)
def chat_with_document(
    document_id: int,
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    document = _get_owned_document(document_id, current_user, db)

    query_embedding = generate_embedding(request.question)

    top_chunks = (
        db.query(DocumentChunk)
        .filter(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.embedding.cosine_distance(query_embedding))
        .limit(5)
        .all()
    )

    if not top_chunks:
        raise HTTPException(status_code=400, detail="This document hasn't been indexed for chat yet.")

    context_texts = [c.chunk_text for c in top_chunks]
    answer = answer_question_from_context(request.question, context_texts)
    sources = [c.chunk_text[:150] + "..." for c in top_chunks]

    # Save both sides of the exchange so it persists across navigation/refresh
    db.add(ChatMessage(document_id=document_id, role="user", text=request.question))
    db.add(ChatMessage(document_id=document_id, role="assistant", text=answer, sources=sources))
    db.commit()

    return ChatResponse(answer=answer, sources=sources)