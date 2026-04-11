from api.llm import run_llm_with_openai
from api.schemas.assignment import AssignmentGenerationRequest, AssignmentGenerationResponse
from api.services.prompt_builder import build_assignment_prompt
from api.pipelines.assessment_pipeline import AssessmentPipeline


async def generate_assignment(
    data: AssignmentGenerationRequest,
) -> AssignmentGenerationResponse:

    if data.page_id:
        pipeline = AssessmentPipeline(notion_token=data.notion_token)
        notion_context = await pipeline.extract_context(data.page_id)
        if data.context:
            data.context = f"{data.context}\n\n=== Notion Reference Material ===\n{notion_context}"
        else:
            data.context = f"=== Notion Reference Material ===\n{notion_context}"

    messages = [
        {
            "role": "system",
            "content": "You generate structured assignments as valid JSON. Follow the schema exactly.",
        },
        {
            "role": "user",
            "content": build_assignment_prompt(data),
        },
    ]

    result = await run_llm_with_openai(
        model="gpt-4.1-mini",
        messages=messages,
        response_model=AssignmentGenerationResponse,
        max_output_tokens=1200,
    )

    return result
