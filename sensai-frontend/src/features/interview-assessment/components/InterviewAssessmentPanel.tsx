"use client";

import { useState } from "react";
import {
  extractSkillsFromJobDescription,
  generateInterviewAssessment,
} from "@/features/interview-assessment/client";
import type { InterviewAssessmentResult } from "@/features/interview-assessment/types";

interface InterviewAssessmentPanelProps {
  className?: string;
}

export default function InterviewAssessmentPanel({ className = "mt-6" }: InterviewAssessmentPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [extractedSkills, setExtractedSkills] = useState<string[]>([]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [isExtractingSkills, setIsExtractingSkills] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<InterviewAssessmentResult | null>(null);

  const toggleSkillSelection = (skill: string) => {
    setSelectedSkills((prev) => {
      if (prev.includes(skill)) {
        return prev.filter((item) => item !== skill);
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
    setResult(null);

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
    if (!jobDescription.trim()) {
      setError("Please add a job description first.");
      return;
    }

    if (selectedSkills.length === 0) {
      setError("Please select at least one skill.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setResult(null);

    try {
      const assessment = await generateInterviewAssessment(jobDescription, selectedSkills);
      setResult(assessment);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate interview questions.");
    } finally {
      setIsGenerating(false);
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
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-5 py-2.5 text-sm font-medium rounded-full bg-foreground text-background disabled:opacity-60 disabled:cursor-not-allowed"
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
                    <li key={`question-${idx}`}>{question}</li>
                  ))}
                </ol>
              </div>

              {result.evaluationCriteria.length > 0 && (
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
        </div>
      )}
    </div>
  );
}
