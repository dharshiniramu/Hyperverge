import json
from typing import List

from api.config import interview_assessment_history_table_name
from api.models import CreateInterviewAssessmentRequest, InterviewAssessment
from api.utils.db import get_new_db_connection


async def create_interview_assessment(data: CreateInterviewAssessmentRequest) -> InterviewAssessment:
    async with get_new_db_connection() as conn:
        cursor = await conn.cursor()

        await cursor.execute(
            f"""
            INSERT INTO {interview_assessment_history_table_name}
            (user_id, job_description, questions)
            VALUES (?, ?, ?)
            """,
            (
                data.user_id,
                data.job_description,
                json.dumps([item.model_dump() for item in data.questions]),
            ),
        )

        assessment_id = cursor.lastrowid
        await conn.commit()

        await cursor.execute(
            f"""
            SELECT id, user_id, job_description, questions, created_at
            FROM {interview_assessment_history_table_name}
            WHERE id = ?
            """,
            (assessment_id,),
        )
        row = await cursor.fetchone()

    return InterviewAssessment(
        id=row[0],
        user_id=row[1],
        job_description=row[2],
        questions=json.loads(row[3]),
        created_at=row[4],
    )


async def list_interview_assessments_for_user(user_id: int) -> List[InterviewAssessment]:
    async with get_new_db_connection() as conn:
        cursor = await conn.cursor()
        await cursor.execute(
            f"""
            SELECT id, user_id, job_description, questions, created_at
            FROM {interview_assessment_history_table_name}
            WHERE user_id = ? AND deleted_at IS NULL
            ORDER BY created_at DESC, id DESC
            """,
            (user_id,),
        )
        rows = await cursor.fetchall()

    return [
        InterviewAssessment(
            id=row[0],
            user_id=row[1],
            job_description=row[2],
            questions=json.loads(row[3]),
            created_at=row[4],
        )
        for row in rows
    ]
