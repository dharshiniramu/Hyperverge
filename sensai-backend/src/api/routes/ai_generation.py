from fastapi import APIRouter, HTTPException
from api.schemas.assignment import AssignmentGenerationRequest, AssignmentGenerationResponse
from api.services.assignment_service import generate_assignment

router = APIRouter()


@router.post("/generate", response_model=AssignmentGenerationResponse)
async def generate_assignment_route(
    payload: AssignmentGenerationRequest,
) -> AssignmentGenerationResponse:
    try:
        return await generate_assignment(payload)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

