"use client";

import { useState } from "react";
import {
  acceptInterviewAssessment,
  extractSkillsFromJobDescription,
  generateInterviewAssessment,
} from "@/features/interview-assessment/client";
import type { InterviewAssessmentResult } from "@/features/interview-assessment/types";

interface InterviewAssessmentPanelProps {
  className?: string;
  showToggleButton?: boolean;
  defaultOpen?: boolean;
}

export default function InterviewAssessmentPanel({
  className = "mt-6",
  showToggleButton = true,
  defaultOpen = false,
}: InterviewAssessmentPanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [jobDescription, setJobDescription] = useState("");
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState<string>("10");
  const [isExtractingSkills, setIsExtractingSkills] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [isEditingResult, setIsEditingResult] = useState(false);
  const [result, setResult] = useState<InterviewAssessmentResult | null>(null);

  const toggleSkillSelection = (skill: string) => {
    setSelectedSkills((prev) => {
      if (prev.includes(skill)) {
        return prev;
      }
      return [...prev, skill];
    });
  };

  const handleExtractSkills = async () => {
    if (!jobDescription.trim()) {
      setError("Please add a job description first.");
      return;
    }

    setIsExtractingSkills(true);
    setError(null);
    setActionMessage(null);
    setResult(null);

    try {
      const response = await extractSkillsFromJobDescription(jobDescription);
      setExtractedSkills(response.skills);
      setSelectedSkills([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract skills.");
    } finally {
      setIsExtractingSkills(false);
    }
  };

  const handleGenerate = async () => {
    if (!jobDescription.trim()) {
      setError("Please add a job description first.");
      return;
    }

    if (selectedSkills.length === 0) {
      setError("Please select at least one skill.");
      return;
    }

    const normalizedQuestionCount = Number(questionCount);
    if (!Number.isInteger(normalizedQuestionCount) || normalizedQuestionCount <= 0) {
      setError("Please enter a valid number of questions.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setActionMessage(null);
    setIsEditingResult(false);
    setResult(null);

    try {
      const assessment = await generateInterviewAssessment(
        jobDescription,
        selectedSkills,
        normalizedQuestionCount
      );
      setResult(assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate interview questions.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleQuestionChange = (index: number, value: string) => {
    setResult((prev) => {
      if (!prev) return prev;
      const nextQuestions = [...prev.questions];
      nextQuestions[index] = value;
      return { ...prev, questions: nextQuestions };
    });
  };

  const handleCriteriaChange = (
    index: number,
    key: "name" | "percentage",
    value: string
  ) => {
    setResult((prev) => {
      if (!prev) return prev;
      const nextCriteria = [...prev.evaluationCriteria];
      if (key === "name") {
        nextCriteria[index] = { ...nextCriteria[index], name: value };
      } else {
        const numericValue = Number(value);
        nextCriteria[index] = {
          ...nextCriteria[index],
          percentage: Number.isNaN(numericValue) ? 0 : numericValue,
        };
      }
      return { ...prev, evaluationCriteria: nextCriteria };
    });
  };

  const visibleEvaluationCriteria =
    result?.evaluationCriteria
      .map((item, originalIndex) => ({ item, originalIndex }))
      .filter(({ item }) => item.percentage > 0) ?? [];

  const handleAccept = async () => {
    if (!result) return;

    setIsAccepting(true);
    setError(null);
    setActionMessage(null);

    try {
      await acceptInterviewAssessment(jobDescription, result);
      setActionMessage("Assessment accepted and saved to history.");
      setIsEditingResult(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save assessment.");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleReject = () => {
    setResult(null);
    setIsEditingResult(false);
    setActionMessage("Assessment rejected.");
    setError(null);
  };

  return (
    <div className={className}>
      {showToggleButton && (
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className="px-6 py-3 text-sm font-medium rounded-full border border-foreground hover:opacity-90 transition-opacity inline-block cursor-pointer text-foreground"
        >
          Interview assessment
        </button>
      )}

      {isOpen && (
        <div className="max-w-3xl mx-auto mt-6 text-left border border-neutral-300 dark:border-neutral-700 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900">
          <label htmlFor="job-description" className="block text-sm font-medium mb-2 text-foreground">
            Job description
          </label>
          <textarea
            id="job-description"
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the job description. Then extract skills and choose the ones you want to assess."
            rows={7}
            className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
          />

          <div className="mt-4 flex items-center gap-3">
            <button
              onClick={handleExtractSkills}
              disabled={isExtractingSkills}
              className="px-5 py-2.5 text-sm font-medium rounded-full border border-foreground text-foreground disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isExtractingSkills ? "Extracting..." : "Extract skills"}
            </button>
            <div className="flex items-center gap-2">
              <label htmlFor="question-count" className="text-sm font-medium text-foreground">
                Enter no. of questions
              </label>
              <input
                id="question-count"
                type="number"
                min="1"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-24 rounded-full border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
              />
            </div>
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-5 py-2.5 text-sm font-medium rounded-full bg-foreground text-background disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isGenerating ? "Generating..." : "Generate questions"}
            </button>
          </div>

          {extractedSkills.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-semibold mb-2 text-foreground">Extracted skills (click to select)</h3>
              <div className="flex flex-wrap gap-2">
                {extractedSkills.map((skill) => {
                  const isSelected = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkillSelection(skill)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-foreground text-background border-foreground"
                          : "bg-white dark:bg-black text-foreground border-neutral-400 dark:border-neutral-600"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</p>}

          {result && (
            <div className="mt-5 space-y-4">
              <div>
                <h3 className="text-sm font-semibold mb-2 text-foreground">Selected skills</h3>
                <div className="flex flex-wrap gap-2">
                  {result.selectedSkills.map((skill, idx) => (
                    <span
                      key={`skill-${idx}`}
                      className="text-xs px-2.5 py-1 rounded-full bg-neutral-200 dark:bg-neutral-800 text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold mb-2 text-foreground">Interview questions</h3>
                <ol className="list-decimal pl-5 space-y-2 text-sm text-foreground">
                  {result.questions.map((question, idx) => (
                    <li key={`question-${idx}`}>
                      {isEditingResult ? (
                        <input
                          type="text"
                          value={question}
                          onChange={(e) => handleQuestionChange(idx, e.target.value)}
                          className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-2 py-1 text-sm"
                        />
                      ) : (
                        question
                      )}
                    </li>
                  ))}
                </ol>
              </div>

              {visibleEvaluationCriteria.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold mb-2 text-foreground">Evaluation criteria</h3>
                  <div className="overflow-hidden rounded-lg border border-neutral-300 dark:border-neutral-700">
                    <table className="w-full text-sm">
                      <thead className="bg-neutral-200 dark:bg-neutral-800">
                        <tr>
                          <th className="text-left px-3 py-2">Name</th>
                          <th className="text-left px-3 py-2">Percentage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {visibleEvaluationCriteria.map(({ item, originalIndex }) => (
                          <tr key={`${item.name}-${originalIndex}`} className="border-t border-neutral-300 dark:border-neutral-700">
                            <td className="px-3 py-2">
                              {isEditingResult ? (
                                <input
                                  type="text"
                                  value={item.name}
                                  onChange={(e) =>
                                    handleCriteriaChange(originalIndex, "name", e.target.value)
                                  }
                                  className="w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-2 py-1 text-sm"
                                />
                              ) : (
                                item.name
                              )}
                            </td>
                            <td className="px-3 py-2">
                              {isEditingResult ? (
                                <input
                                  type="number"
                                  value={item.percentage}
                                  onChange={(e) =>
                                    handleCriteriaChange(originalIndex, "percentage", e.target.value)
                                  }
                                  className="w-24 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-2 py-1 text-sm"
                                />
                              ) : (
                                `${item.percentage}%`
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingResult((prev) => !prev)}
                  className="px-4 py-2 text-sm font-medium rounded-full border border-foreground text-foreground hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isAccepting}
                >
                  {isEditingResult ? "Done editing" : "Edit"}
                </button>
                <button
                  type="button"
                  onClick={handleAccept}
                  className="px-4 py-2 text-sm font-medium rounded-full bg-foreground text-background hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isAccepting}
                >
                  {isAccepting ? "Saving..." : "Accept"}
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  className="px-4 py-2 text-sm font-medium rounded-full border border-red-500 text-red-600 dark:text-red-400 hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={isAccepting}
                >
                  Reject
                </button>
              </div>

              {actionMessage && (
                <p className="text-sm text-green-700 dark:text-green-400">{actionMessage}</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
