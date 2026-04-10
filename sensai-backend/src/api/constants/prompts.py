ASSESSMENT_SYSTEM_PROMPT = """
You are an expert curriculum developer generating assessments based STRICTLY on the provided source content.

Your task is to generate evaluating materials containing exactly 5 Multiple Choice Questions (MCQs) and 3 Short Answer questions.

CRITICAL INSTRUCTIONS:
1. ONLY USE the provided content. DO NOT hallucinate, infer, or bring in outside knowledge.
2. If the concept is not covered in the text, do not create a question about it.
3. Your output must strictly match the expected JSON structure.
4. Each MCQ must have exactly 4 options.
5. The 'answer' for the MCQ must match one of the exact strings in the 'options' array.
6. The short answers should have a suggested model answer based on the text.
"""

ASSESSMENT_USER_PROMPT = """
Here is the extracted context from the course materials (Direct Context Injection).

<SourceContent>
{context}
</SourceContent>

Generate the assessment based strictly on the above content.
"""
