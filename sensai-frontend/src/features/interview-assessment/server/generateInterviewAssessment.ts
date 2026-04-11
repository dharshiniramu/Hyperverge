import type {
  ExtractedSkillsResponse,
  InterviewAssessmentResult,
  ScorecardRow,
} from "@/features/interview-assessment/types";
import { buildInterviewAssessmentValidation } from "@/features/interview-assessment/server/validation";

type OpenAIChatResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

const FALLBACK_ERROR = "Failed to process interview assessment request.";

const dedupe = (items: string[]): string[] => {
  return Array.from(new Set(items));
};

const coerceStringArray = (value: unknown): string[] => {
  if (!Array.isArray(value)) {
    return [];
  }

  return dedupe(
    value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0)
  );
};

const parseOpenAIJson = (content: string): Record<string, unknown> => {
  try {
    return JSON.parse(content) as Record<string, unknown>;
  } catch {
    throw new Error(FALLBACK_ERROR);
  }
};

const ensureQuestionCount = (
  questions: string[],
  selectedSkills: string[],
  questionCount: number
): string[] => {
  const targetCount = Number.isInteger(questionCount) && questionCount > 0 ? questionCount : 10;
  const uniqueQuestions = dedupe(questions).slice(0, targetCount);

  if (uniqueQuestions.length >= targetCount) {
    return uniqueQuestions;
  }

  const fallbackSkill = selectedSkills[0] || "the selected skills";
  for (let i = uniqueQuestions.length; i < targetCount; i += 1) {
    uniqueQuestions.push(`How would you apply ${fallbackSkill} in this role?`);
  }

  return uniqueQuestions;
};

const buildEvaluationCriteria = (questions: string[], selectedSkills: string[]): ScorecardRow[] => {
  if (!questions.length || !selectedSkills.length) {
    return [];
  }

  const questionToSkillIndex = questions.map((question, idx) => {
    const normalizedQuestion = question.toLowerCase();
    const directMatch = selectedSkills.findIndex((skill) => {
      const normalizedSkill = skill.toLowerCase();
      return normalizedSkill.length > 0 && normalizedQuestion.includes(normalizedSkill);
    });

    if (directMatch >= 0) {
      return directMatch;
    }

    return idx % selectedSkills.length;
  });

  const totalQuestions = questions.length;
  return selectedSkills.map((skill, index) => {
    const questionCount = questionToSkillIndex.filter((skillIndex) => skillIndex === index).length;
    const percentage = Number(((questionCount / totalQuestions) * 100).toFixed(1));

    return {
      name: skill,
      percentage,
    };
  });
};

const callOpenAI = async (messages: Array<{ role: "system" | "user"; content: string }>) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured on the server.");
  }

  const openAIResponse = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages,
    }),
  });

  if (!openAIResponse.ok) {
    const rawError = await openAIResponse.text();
    throw new Error(`OpenAI request failed: ${openAIResponse.status} ${rawError}`);
  }

  const completion = (await openAIResponse.json()) as OpenAIChatResponse;
  const content = completion.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error(FALLBACK_ERROR);
  }

  return parseOpenAIJson(content);
};

export async function extractSkillsFromJobDescription(jobDescription: string): Promise<ExtractedSkillsResponse> {
  const parsed = await callOpenAI([
    {
      role: "system",
      content:
        "Extract only technical/professional skills from the provided job description. Return strict JSON with one key: skills (string[]). Keep skills concise and unique.",
    },
    {
      role: "user",
      content: `Job Description:\n${jobDescription}`,
    },
  ]);

  return {
    skills: coerceStringArray(parsed.skills),
  };
}

export async function generateInterviewAssessment(
  jobDescription: string,
  selectedSkills: string[],
  questionCount = 10
): Promise<InterviewAssessmentResult> {
  const normalizedSkills = dedupe(
    selectedSkills.map((skill) => skill.trim()).filter((skill) => skill.length > 0)
  );

  const parsed = await callOpenAI([
    {
      role: "system",
      content:
        `Generate exactly ${questionCount} interview questions based only on the selected skills. Do not introduce other skills. Return strict JSON with one key: questions (string[]). Questions should be clear and non-redundant.`,
    },
    {
      role: "user",
      content: `Job Description:\n${jobDescription}\n\nSelected Skills:\n${normalizedSkills.join(", ")}`,
    },
  ]);

  const questions = ensureQuestionCount(coerceStringArray(parsed.questions), normalizedSkills, questionCount);
  const evaluationCriteria = buildEvaluationCriteria(questions, normalizedSkills);
  const validation = buildInterviewAssessmentValidation(
    questions,
    normalizedSkills,
    questionCount
  );

  return {
    selectedSkills: normalizedSkills,
    questions,
    evaluationCriteria,
    validation,
  };
}
