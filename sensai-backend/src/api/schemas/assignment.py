from pydantic import BaseModel
from typing import List, Literal, Optional


class Skill(BaseModel):
    name: str
    question_count: int


class QuestionType(BaseModel):
    type: Literal["mcq", "subjective"]
    proportion: float


class AssignmentGenerationRequest(BaseModel):
    title: str
    skills: List[Skill]
    difficulty: str
    question_types: List[QuestionType]
    total_questions: int
    context: Optional[str] = None
    page_id: Optional[str] = None
    notion_token: Optional[str] = None


class Question(BaseModel):
    question: str 
    type: Literal["mcq", "subjective"]
    skill: str
    difficulty: str
    options: Optional[List[str]] = None
    answer: Optional[str] = None


class AssignmentGenerationResponse(BaseModel):
    questions: List[Question]
