from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import JSONResponse
from api.validator.assessment_request import validate_assessment_request
from api.pipelines.assessment_pipeline import AssessmentPipeline
from api.utils.logging import logger

router = APIRouter()

@router.post("/generate")
async def generate_assessment(request: Request):
    """
    Expects JSON body: { "page_id": "<notion_page_id>" }
    Generates assessment using DCI pipeline and returns structured JSON map.
    """
    try:
        # 1. Manually Validate payload exactly per user constraints
        page_id = await validate_assessment_request(request)
        
        # 2. Trigger asynchronous pipeline logic strictly
        pipeline = AssessmentPipeline()
        result = await pipeline.run(page_id=page_id)
        
        # 3. Form and return integrated JSON boundary
        return JSONResponse(status_code=200, content=result)
        
    except HTTPException:
        # Re-raise standard mapped app exceptions to let main.py middleware handle it cleanly
        raise
    except Exception as e:
        logger.error(f"Unexpected top-level error in /assessment/generate layer: {e}")
        return JSONResponse(status_code=500, content={"detail": "An unexpected server condition interrupted the generation schema execution."})
