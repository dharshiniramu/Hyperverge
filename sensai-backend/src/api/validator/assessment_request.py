from fastapi import Request, HTTPException

async def validate_assessment_request(request: Request) -> str:
    """
    Extracts and validates 'page_id' from the incoming JSON request body.
    """
    try:
        data = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body")

    page_id = data.get("page_id")
    if not page_id:
        raise HTTPException(status_code=400, detail="'page_id' is required")
        
    if not isinstance(page_id, str):
        raise HTTPException(status_code=400, detail="'page_id' must be a string")

    return page_id
