export type ExtractedSkillsResponse = {
  skills: string[];
};

export type ScorecardRow = {
  name: string;
  percentage: number;
};

export type InterviewAssessmentResult = {
  selectedSkills: string[];
  questions: string[];
  evaluationCriteria: ScorecardRow[];
};

export type InterviewAssessmentErrorResponse = {
  error: string;
};
