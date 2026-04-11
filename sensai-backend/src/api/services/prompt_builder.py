from api.schemas.assignment import AssignmentGenerationRequest


def build_assignment_prompt(data: AssignmentGenerationRequest) -> str:
    skills_str = ", ".join(
        f"{s.name} ({s.question_count} questions)" for s in data.skills
    )
    types_str = ", ".join(
        f"{qt.type} ({int(qt.proportion * 100)}%)" for qt in data.question_types
    )
    context_section = f"\nContext / reference material:\n{data.context}" if data.context else ""

    return f"""You are an expert assignment generator for an online learning platform.

Generate exactly {data.total_questions} questions for an assignment titled "{data.title}".

Requirements:
- Skills to cover: {skills_str}
- Difficulty level: {data.difficulty}
- Question type distribution: {types_str}
- For MCQ questions, provide exactly 4 answer options and set "answer" to the correct option text.
- For subjective questions, leave options as null and set "answer" to a concise model answer.
- Each question must specify which skill it tests.{context_section}

Return ONLY a valid JSON object matching this exact schema:
{{
  "questions": [
    {{
      "question": "<question text>",
      "type": "mcq" | "subjective",
      "skill": "<skill name>",
      "difficulty": "<difficulty>",
      "options": ["A", "B", "C", "D"] | null,
      "answer": "<correct option text or model answer>"
    }}
  ]
}}"""
