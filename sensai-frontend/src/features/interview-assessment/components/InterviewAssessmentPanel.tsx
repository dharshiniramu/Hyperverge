"use client";

import { useState } from "react";
import {
  extractSkillsFromJobDescription,
  generateInterviewAssessment,
  generateNotionAssessment,
} from "@/features/interview-assessment/client";
import type {
  InterviewAssessmentResult,
  NotionAssessmentResult,
} from "@/features/interview-assessment/types";

interface InterviewAssessmentPanelProps {
  className?: string;
}

type Mode = "job-description" | "notion";

export default function InterviewAssessmentPanel({ className = "mt-6" }: InterviewAssessmentPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("job-description");

  // Job description mode state
  const [jobDescription, setJobDescription] = useState("");
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [isExtractingSkills, setIsExtractingSkills] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState<InterviewAssessmentResult | null>(null);

  // Notion mode state
  const [notionPageId, setNotionPageId] = useState("");
  const [isGeneratingNotion, setIsGeneratingNotion] = useState(false);
  const [notionResult, setNotionResult] = useState<NotionAssessmentResult | null>(null);

  const [error, setError] = useState<string | null>(null);

  const resetResults = () => {
    setResult(null);
    setNotionResult(null);
    setError(null);
  };

  const handleModeSwitch = (newMode: Mode) => {
    setMode(newMode);
    resetResults();
  };

  const toggleSkillSelection = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleExtractSkills = async () => {
    if (!jobDescription.trim()) {
      setError("Please add a job description first.");
      return;
    }
    setIsExtractingSkills(true);
    setError(null);
    resetResults();
    try {
      const response = await extractSkillsFromJobDescription(jobDescription);
      setExtractedSkills(response.skills);
      setSelectedSkills(response.skills);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to extract skills.");
    } finally {
      setIsExtractingSkills(false);
    }
  };

  const handleGenerate = async () => {
    if (!jobDescription.trim()) { setError("Please add a job description first."); return; }
    if (selectedSkills.length === 0) { setError("Please select at least one skill."); return; }
    setIsGenerating(true);
    setError(null);
    resetResults();
    try {
      const assessment = await generateInterviewAssessment(jobDescription, selectedSkills);
      setResult(assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate interview questions.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNotionGenerate = async () => {
    if (!notionPageId.trim()) { setError("Please enter a Notion page ID."); return; }
    setIsGeneratingNotion(true);
    setError(null);
    resetResults();
    try {
      const assessment = await generateNotionAssessment(notionPageId);
      setNotionResult(assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate assessment from Notion.");
    } finally {
      setIsGeneratingNotion(false);
    }
  };

  return (
    <div className={className}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="px-6 py-3 text-sm font-medium rounded-full border border-foreground hover:opacity-90 transition-opacity inline-block cursor-pointer text-foreground"
      >
        Interview assessment
      </button>

      {isOpen && (
        <div className="max-w-3xl mx-auto mt-6 text-left border border-neutral-300 dark:border-neutral-700 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900">

          {/* Mode tabs */}
          <div className="flex gap-2 mb-5 border-b border-neutral-200 dark:border-neutral-700 pb-3">
            <button
              onClick={() => handleModeSwitch("job-description")}
              className={`text-sm px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                mode === "job-description"
                  ? "bg-foreground text-background"
                  : "text-foreground border border-neutral-300 dark:border-neutral-600"
              }`}
            >
              Job description
            </button>
            <button
              onClick={() => handleModeSwitch("notion")}
              className={`text-sm px-4 py-1.5 rounded-full transition-colors cursor-pointer ${
                mode === "notion"
                  ? "bg-foreground text-background"
                  : "text-foreground border border-neutral-300 dark:border-neutral-600"
              }`}
            >
              From Notion page
            </button>
          </div>

          {/* ── Job description mode ── */}
          {mode === "job-description" && (
            <>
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
                  className="px-5 py-2.5 text-sm font-medium rounded-full border border-foreground text-foreground disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isExtractingSkills ? "Extracting..." : "Extract skills"}
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="px-5 py-2.5 text-sm font-medium rounded-full bg-foreground text-background disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isGenerating ? "Generating..." : "Generate 10 questions"}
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

              {result && (
                <div className="mt-5 space-y-4">
                  <div>
                    <h3 className="text-sm font-semibold mb-2 text-foreground">Selected skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.selectedSkills.map((skill, idx) => (
                        <span key={idx} className="text-xs px-2.5 py-1 rounded-full bg-neutral-200 dark:bg-neutral-800 text-foreground">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold mb-2 text-foreground">Interview questions</h3>
                    <ol className="list-decimal pl-5 space-y-2 text-sm text-foreground">
                      {result.questions.map((q, idx) => <li key={idx}>{q}</li>)}
                    </ol>
                  </div>
                  {result.evaluationCriteria.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold mb-2 text-foreground">Evaluation criteria</h3>
                      <div className="overflow-hidden rounded-lg border border-neutral-300 dark:border-neutral-700">
                        <table className="w-full text-sm">
                          <thead className="bg-neutral-200 dark:bg-neutral-800">
                            <tr>
                              <th className="text-left px-3 py-2">Skill</th>
                              <th className="text-left px-3 py-2">Weight</th>
                            </tr>
                          </thead>
                          <tbody>
                            {result.evaluationCriteria.map((item) => (
                              <tr key={item.name} className="border-t border-neutral-300 dark:border-neutral-700">
                                <td className="px-3 py-2">{item.name}</td>
                                <td className="px-3 py-2">{item.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* ── Notion mode ── */}
          {mode === "notion" && (
            <>
              <label htmlFor="notion-page-id" className="block text-sm font-medium mb-1 text-foreground">
                Notion page ID
              </label>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-3">
                Open your Notion page → copy the 32-character ID from the URL
                (e.g. <code className="font-mono">abc123...def456</code>).
                The page must be shared with your integration.
              </p>
              <input
                id="notion-page-id"
                type="text"
                value={notionPageId}
                onChange={(e) => setNotionPageId(e.target.value)}
                placeholder="e.g. 1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d"
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-black px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-neutral-400"
              />
              <button
                onClick={handleNotionGenerate}
                disabled={isGeneratingNotion}
                className="mt-4 px-5 py-2.5 text-sm font-medium rounded-full bg-foreground text-background disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {isGeneratingNotion ? "Generating..." : "Generate assessment"}
              </button>

              {notionResult && (
                <div className="mt-5 space-y-5">
                  {/* MCQs */}
                  {notionResult.mcqs.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold mb-3 text-foreground">
                        Multiple choice questions ({notionResult.mcqs.length})
                      </h3>
                      <ol className="space-y-4">
                        {notionResult.mcqs.map((mcq, idx) => (
                          <li key={idx} className="text-sm">
                            <p className="font-medium text-foreground mb-1">{idx + 1}. {mcq.question}</p>
                            <ul className="pl-4 space-y-1">
                              {mcq.options.map((opt, oIdx) => (
                                <li
                                  key={oIdx}
                                  className={`text-xs px-2 py-1 rounded ${
                                    opt === mcq.answer
                                      ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 font-medium"
                                      : "text-neutral-600 dark:text-neutral-400"
                                  }`}
                                >
                                  {opt} {opt === mcq.answer && "✓"}
                                </li>
                              ))}
                            </ul>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Short answers */}
                  {notionResult.short_answers.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold mb-3 text-foreground">
                        Short answer questions ({notionResult.short_answers.length})
                      </h3>
                      <ol className="space-y-4">
                        {notionResult.short_answers.map((sa, idx) => (
                          <li key={idx} className="text-sm">
                            <p className="font-medium text-foreground mb-1">{idx + 1}. {sa.question}</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400 italic pl-2 border-l-2 border-neutral-300 dark:border-neutral-600">
                              {sa.answer}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {error && <p className="mt-4 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
