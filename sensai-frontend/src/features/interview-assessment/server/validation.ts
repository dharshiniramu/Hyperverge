import type { InterviewAssessmentValidation } from "@/features/interview-assessment/types";

const normalize = (value: string): string => value.trim().toLowerCase();

export const mapQuestionToSkills = (question: string, selectedSkills: string[]): string[] => {
  const normalizedQuestion = normalize(question);
  return selectedSkills.filter((skill) => {
    const normalizedSkill = normalize(skill);
    return normalizedSkill.length > 0 && normalizedQuestion.includes(normalizedSkill);
  });
};

export const buildInterviewAssessmentValidation = (
  questions: string[],
  selectedSkills: string[],
  requestedCount: number
): InterviewAssessmentValidation => {
  const uniqueQuestions = Array.from(new Set(questions.map((question) => question.trim())));
  const nonEmptyQuestions = uniqueQuestions.filter((question) => question.length > 0);
  const matchedSkillQuestions = nonEmptyQuestions.filter(
    (question) => mapQuestionToSkills(question, selectedSkills).length > 0
  ).length;

  const averageQuestionLength =
    nonEmptyQuestions.length > 0
      ? Number(
          (
            nonEmptyQuestions.reduce((sum, question) => sum + question.length, 0) /
            nonEmptyQuestions.length
          ).toFixed(1)
        )
      : 0;

  const requested = Number.isInteger(requestedCount) && requestedCount > 0 ? requestedCount : 10;
  const returnedCount = nonEmptyQuestions.length;
  const uniqueCount = uniqueQuestions.length;
  const duplicateCount = Math.max(questions.length - uniqueQuestions.length, 0);
  const emptyCount = questions.filter((question) => question.trim().length === 0).length;
  const skillAlignmentRate =
    returnedCount > 0 ? Number((matchedSkillQuestions / returnedCount).toFixed(3)) : 0;

  const checks = {
    count: returnedCount === requested,
    uniqueness: duplicateCount === 0 && emptyCount === 0,
    skillAlignment: skillAlignmentRate >= 0.7,
    readability: averageQuestionLength >= 25,
  };

  return {
    requestedCount: requested,
    returnedCount,
    uniqueCount,
    duplicateCount,
    emptyCount,
    matchedSkillQuestions,
    skillAlignmentRate,
    averageQuestionLength,
    checks,
    pass: checks.count && checks.uniqueness && checks.skillAlignment && checks.readability,
  };
};
