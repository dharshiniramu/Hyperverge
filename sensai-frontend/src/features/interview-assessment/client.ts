import type {
  ExtractedSkillsResponse,
  InterviewAssessmentErrorResponse,
  InterviewAssessmentResult,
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
  selectedSkills: string[]
): Promise<InterviewAssessmentResult> {
  const trimmedDescription = jobDescription.trim();
  const normalizedSkills = selectedSkills.map((skill) => skill.trim()).filter((skill) => skill.length > 0);

  if (!trimmedDescription) {
    throw new Error("Please add a job description first.");
  }

  if (normalizedSkills.length === 0) {
    throw new Error("Please select at least one skill.");
  }

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      action: "generate-assessment",
      jobDescription: trimmedDescription,
      selectedSkills: normalizedSkills,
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
  };
}
