import type {
  ExtractedSkillsResponse,
  InterviewAssessmentErrorResponse,
  InterviewAssessmentHistoryItem,
  InterviewAssessmentResult,
  NotionAssessmentResult,
} from "@/features/interview-assessment/types";

const ENDPOINT = "/api/interview-assessment";
const FALLBACK_ERROR = "Failed to generate interview questions.";

const parseErrorMessage = (data: unknown): string => {
  if (data && typeof data === "object" && "error" in data) {
    const payload = data as InterviewAssessmentErrorResponse;
    return payload.error || FALLBACK_ERROR;
  }
  return FALLBACK_ERROR;
};

export async function extractSkillsFromJobDescription(jobDescription: string): Promise<ExtractedSkillsResponse> {
  const trimmedDescription = jobDescription.trim();

  if (!trimmedDescription) {
    throw new Error("Please add a job description first.");
  }

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "extract-skills",
      jobDescription: trimmedDescription,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(parseErrorMessage(data));
  }

  return {
    skills: Array.isArray((data as ExtractedSkillsResponse).skills)
      ? (data as ExtractedSkillsResponse).skills
      : [],
  };
}

export async function generateInterviewAssessment(
  jobDescription: string,
  selectedSkills: string[],
  questionCount = 10
): Promise<InterviewAssessmentResult> {
  const trimmedDescription = jobDescription.trim();
  const normalizedSkills = selectedSkills.map((skill) => skill.trim()).filter((skill) => skill.length > 0);

  if (!trimmedDescription) {
    throw new Error("Please add a job description first.");
  }

  if (normalizedSkills.length === 0) {
    throw new Error("Please select at least one skill.");
  }

  const normalizedQuestionCount = Number.isInteger(questionCount) && questionCount > 0 ? questionCount : 10;

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "generate-assessment",
      jobDescription: trimmedDescription,
      selectedSkills: normalizedSkills,
      questionCount: normalizedQuestionCount,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(parseErrorMessage(data));
  }

  return {
    selectedSkills: Array.isArray((data as InterviewAssessmentResult).selectedSkills)
      ? (data as InterviewAssessmentResult).selectedSkills
      : [],
    questions: Array.isArray((data as InterviewAssessmentResult).questions)
      ? (data as InterviewAssessmentResult).questions
      : [],
    evaluationCriteria: Array.isArray((data as InterviewAssessmentResult).evaluationCriteria)
      ? (data as InterviewAssessmentResult).evaluationCriteria
      : [],
    validation:
      (data as InterviewAssessmentResult).validation &&
      typeof (data as InterviewAssessmentResult).validation === "object"
        ? (data as InterviewAssessmentResult).validation
        : undefined,
  };
}

<<<<<<< HEAD
/**
 * Calls the backend Notion assessment pipeline.
 * POST ${NEXT_PUBLIC_BACKEND_URL}/assessment/generate
 * Body: { page_id: string }
 */
export async function generateNotionAssessment(pageId: string): Promise<NotionAssessmentResult> {
  const trimmedPageId = pageId.trim();
  if (!trimmedPageId) {
    throw new Error("Please enter a Notion page ID.");
  }

  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;
  if (!backendUrl) {
    throw new Error("Backend URL is not configured.");
  }

  const response = await fetch(`${backendUrl}/assessment/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ page_id: trimmedPageId }),
  });

  const data = await response.json();

  if (!response.ok) {
    const detail = (data as any)?.detail || (data as any)?.error || "Assessment generation failed.";
    throw new Error(detail);
  }

  return data as NotionAssessmentResult;
=======
export async function acceptInterviewAssessment(
  jobDescription: string,
  assessment: InterviewAssessmentResult
): Promise<InterviewAssessmentHistoryItem> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "accept-assessment",
      jobDescription,
      selectedSkills: assessment.selectedSkills,
      questions: assessment.questions,
      evaluationCriteria: assessment.evaluationCriteria,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(parseErrorMessage(data));
  }

  return data as InterviewAssessmentHistoryItem;
}

export async function fetchInterviewAssessmentHistory(): Promise<InterviewAssessmentHistoryItem[]> {
  const response = await fetch(ENDPOINT, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(parseErrorMessage(data));
  }

  return Array.isArray(data) ? (data as InterviewAssessmentHistoryItem[]) : [];
>>>>>>> ba84a2620104c1f8c8484f56e3ada90cf8d9dd60
}
