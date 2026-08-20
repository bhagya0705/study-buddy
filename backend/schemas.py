from pydantic import BaseModel
from typing import List
from datetime import datetime


class UserCreate(BaseModel):
    email: str
    password: str


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class UserOut(BaseModel):
    id: int
    email: str

    class Config:
        from_attributes = True


class FlashcardOut(BaseModel):
    id: int
    question: str
    answer: str
    next_review_date: datetime
    times_reviewed: int
    times_correct: int

    class Config:
        from_attributes = True


class QuizQuestionOut(BaseModel):
    id: int
    question: str
    options: List[str]
    correct_answer: str

    class Config:
        from_attributes = True


class DocumentOut(BaseModel):
    id: int
    title: str
    uploaded_at: datetime
    flashcard_count: int
    quiz_count: int

    class Config:
        from_attributes = True


class DocumentDetailOut(BaseModel):
    id: int
    title: str
    summary: str
    flashcards: List[FlashcardOut]
    quiz: List[QuizQuestionOut]


class ReviewSubmit(BaseModel):
    flashcard_id: int
    result: str

class ChatRequest(BaseModel):
    question: str


class ChatResponse(BaseModel):
    answer: str
    sources: List[str]

class ChatMessageOut(BaseModel):
    role: str
    text: str
    sources: List[str] | None = None
    created_at: datetime

    class Config:
        from_attributes = True