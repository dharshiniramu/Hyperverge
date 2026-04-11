from typing import List

from fastapi import APIRouter, Query

from api.db.interview_assessment import (
    create_interview_assessment,
    list_interview_assessments_for_user,
)
from api.models import CreateInterviewAssessmentRequest, InterviewAssessment

router = APIRouter()


@router.post("/", response_model=InterviewAssessment)
async def create_interview_assessment_api(
    data: CreateInterviewAssessmentRequest,
) -> InterviewAssessment:
    return await create_interview_assessment(data)


@router.get("/", response_model=List[InterviewAssessment])
async def list_interview_assessments_api(
    user_id: int = Query(...),
) -> List[InterviewAssessment]:
    return await list_interview_assessments_for_user(user_id)
