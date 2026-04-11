export type ExtractedSkillsResponse = {
  skills: string[];
};

export type ScorecardRow = {
  name: string;
  percentage: number;
};

export type InterviewAssessmentQuestionTag = {
  question: string;
  skills: string[];
};

export type InterviewAssessmentValidation = {
  requestedCount: number;
  returnedCount: number;
  uniqueCount: number;
  duplicateCount: number;
  emptyCount: number;
  matchedSkillQuestions: number;
  skillAlignmentRate: number;
  averageQuestionLength: number;
  checks: {
    count: boolean;
    uniqueness: boolean;
    skillAlignment: boolean;
    readability: boolean;
  };
  pass: boolean;
};

export type InterviewAssessmentResult = {
  selectedSkills: string[];
  questions: string[];
  evaluationCriteria: ScorecardRow[];
  validation?: InterviewAssessmentValidation;
};

export type InterviewAssessmentHistoryItem = {
  id: number;
  userId: number;
  jobDescription: string;
  questions: InterviewAssessmentQuestionTag[];
  createdAt: string;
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
