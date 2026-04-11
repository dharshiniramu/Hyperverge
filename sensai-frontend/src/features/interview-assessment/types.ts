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

// Notion-based assessment types (from backend /assessment/generate)
export type MCQ = {
  question: string;
  options: string[];
  answer: string;
};

export type ShortAnswer = {
  question: string;
  answer: string;
};

export type NotionAssessmentResult = {
  mcqs: MCQ[];
  short_answers: ShortAnswer[];
};
