import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import {
  extractSkillsFromJobDescription,
  generateInterviewAssessment,
} from "@/features/interview-assessment/server/generateInterviewAssessment";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { InterviewAssessmentQuestionTag } from "@/features/interview-assessment/types";
import { mapQuestionToSkills } from "@/features/interview-assessment/server/validation";

const FALLBACK_ERROR = "Failed to generate interview assessment.";

const getBackendUrl = (): string => {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    throw new Error("BACKEND_URL is not configured.");
  }
  return backendUrl;
};

const getSessionUserId = async (): Promise<number> => {
  const session = await getServerSession(authOptions);
  const rawId = session?.user?.id;
  const userId = Number(rawId);

  if (!rawId || Number.isNaN(userId)) {
    throw new Error("Unauthorized");
  }

  return userId;
};

const buildQuestionTags = (
  questions: string[],
  selectedSkills: string[]
): InterviewAssessmentQuestionTag[] => {
  return questions.map((question, index) => {
    const matchedSkills = mapQuestionToSkills(question, selectedSkills);

    return {
      question,
      skills: matchedSkills.length > 0 ? matchedSkills : [selectedSkills[index % selectedSkills.length]],
    };
  });
};

export async function GET() {
  try {
    const userId = await getSessionUserId();
    const backendUrl = getBackendUrl();
    const response = await fetch(
      `${backendUrl}/interview-assessments?user_id=${userId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const backendMessage =
        data && typeof data === "object" && "detail" in data
          ? String((data as { detail?: string }).detail || FALLBACK_ERROR)
          : FALLBACK_ERROR;
      return NextResponse.json({ error: backendMessage }, { status: response.status });
    }

    const normalized = Array.isArray(data)
      ? data.map((item) => ({
          id: item.id,
          userId: item.user_id,
          jobDescription: item.job_description,
          questions: item.questions,
          createdAt: item.created_at,
        }))
      : [];

    return NextResponse.json(normalized);
  } catch (err) {
    const message = err instanceof Error ? err.message : FALLBACK_ERROR;
    const status = message === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = typeof body?.action === "string" ? body.action : "";
    const jobDescription = typeof body?.jobDescription === "string" ? body.jobDescription.trim() : "";
    const questionCount = Number.isInteger(Number(body?.questionCount))
      ? Number(body.questionCount)
      : 10;
    const selectedSkills: string[] = Array.isArray(body?.selectedSkills)
      ? (body.selectedSkills as unknown[])
          .filter((skill): skill is string => typeof skill === "string")
          .map((skill) => skill.trim())
          .filter((skill) => skill.length > 0)
      : [];

    if (!jobDescription) {
      return NextResponse.json({ error: "Job description is required." }, { status: 400 });
    }

    if (action === "extract-skills") {
      const result = await extractSkillsFromJobDescription(jobDescription);
      return NextResponse.json(result);
    }

    if (action === "accept-assessment") {
      const userId = await getSessionUserId();
      const backendUrl = getBackendUrl();
      const questions: string[] = Array.isArray(body?.questions)
        ? (body.questions as unknown[])
            .filter((question): question is string => typeof question === "string")
            .map((question) => question.trim())
            .filter((question) => question.length > 0)
        : [];

      if (!jobDescription) {
        return NextResponse.json({ error: "Job description is required." }, { status: 400 });
      }

      if (selectedSkills.length === 0 || questions.length === 0) {
        return NextResponse.json(
          { error: "Assessment details are required before accepting." },
          { status: 400 }
        );
      }

      const taggedQuestions = buildQuestionTags(questions, selectedSkills);

      const response = await fetch(`${backendUrl}/interview-assessments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          user_id: userId,
          job_description: jobDescription,
          questions: taggedQuestions,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const backendMessage =
          data && typeof data === "object" && "detail" in data
            ? String((data as { detail?: string }).detail || FALLBACK_ERROR)
            : FALLBACK_ERROR;
        return NextResponse.json({ error: backendMessage }, { status: response.status });
      }

      return NextResponse.json({
        id: data.id,
        userId: data.user_id,
        jobDescription: data.job_description,
        questions: data.questions,
        createdAt: data.created_at,
      });
    }

    if (selectedSkills.length === 0) {
      return NextResponse.json({ error: "Please select at least one skill." }, { status: 400 });
    }

    const assessment = await generateInterviewAssessment(jobDescription, selectedSkills, questionCount);
    return NextResponse.json(assessment);
  } catch (err) {
    const message = err instanceof Error ? err.message : FALLBACK_ERROR;
    const status = message === "Unauthorized" ? 401 : 500;
    console.error("[interview-assessment POST]", message);
    return NextResponse.json({ error: message }, { status });
  }
}
