"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import { fetchInterviewAssessmentHistory } from "@/features/interview-assessment/client";
import type { InterviewAssessmentHistoryItem } from "@/features/interview-assessment/types";
import { ArrowLeft } from "lucide-react";

export default function InterviewAssessmentHistoryPage() {
  const router = useRouter();
  const [history, setHistory] = useState<InterviewAssessmentHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSkillFilter, setActiveSkillFilter] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Interview Assessment History · SensAI";

    const loadHistory = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const items = await fetchInterviewAssessmentHistory();
        setHistory(items);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load history.");
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();
  }, []);

  const deduplicatedQuestionsMap = new Map<string, { question: string; skills: Set<string> }>();
  history.forEach((entry) => {
    entry.questions.forEach((item) => {
      const normalizedQuestion = item.question.trim().toLowerCase();
      if (!normalizedQuestion) {
        return;
      }

      const existing = deduplicatedQuestionsMap.get(normalizedQuestion);
      if (existing) {
        item.skills.forEach((skill) => {
          if (skill.trim().length > 0) {
            existing.skills.add(skill);
          }
        });
      } else {
        deduplicatedQuestionsMap.set(normalizedQuestion, {
          question: item.question.trim(),
          skills: new Set(item.skills.filter((skill) => skill.trim().length > 0)),
        });
      }
    });
  });

  const deduplicatedQuestions = Array.from(deduplicatedQuestionsMap.values()).map((item) => ({
    question: item.question,
    skills: Array.from(item.skills),
  }));

  const availableSkills = Array.from(
    new Set(deduplicatedQuestions.flatMap((item) => item.skills))
  );

  const filteredQuestions = activeSkillFilter
    ? deduplicatedQuestions.filter((item) => item.skills.includes(activeSkillFilter))
    : deduplicatedQuestions;

  return (
    <div className="min-h-screen overflow-y-auto bg-white dark:bg-black text-black dark:text-white">
      <Header showCreateCourseButton={false} />
      <main className="max-w-6xl mx-auto pt-6 px-8 pb-12">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-foreground hover:opacity-80 transition-opacity"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <h1 className="text-2xl font-medium text-foreground">Interview assessment history</h1>
        <p className="mt-2 text-muted-foreground">
          Practice questions from your history, filterable by skill and de-duplicated.
        </p>

        {isLoading && (
          <div className="mt-6 border border-neutral-300 dark:border-neutral-700 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900">
            <p className="text-sm text-muted-foreground">Loading history...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="mt-6 border border-red-300 dark:border-red-700 rounded-2xl p-5 bg-red-50/60 dark:bg-red-950/30">
            <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          </div>
        )}

        {!isLoading && !error && history.length === 0 && (
          <div className="mt-6 border border-neutral-300 dark:border-neutral-700 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900">
            <p className="text-sm text-muted-foreground">No assessment history yet.</p>
          </div>
        )}

        {!isLoading && !error && history.length > 0 && (
          <div className="mt-6 space-y-4">
            <div className="border border-neutral-300 dark:border-neutral-700 rounded-2xl p-5 bg-neutral-50 dark:bg-neutral-900">
              <h2 className="text-base font-semibold text-foreground">Skill-based practice</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {filteredQuestions.length} unique question{filteredQuestions.length === 1 ? "" : "s"} shown
              </p>

              <div className="mt-4">
                <h3 className="text-sm font-semibold mb-2 text-foreground">Filter by skill</h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveSkillFilter(null)}
                    className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer ${
                      !activeSkillFilter
                        ? "bg-foreground text-background border-foreground"
                        : "bg-white dark:bg-black text-foreground border-neutral-400 dark:border-neutral-600"
                    }`}
                  >
                    All
                  </button>
                  {availableSkills.map((skill) => (
                    <button
                      key={`skill-${skill}`}
                      type="button"
                      onClick={() => setActiveSkillFilter(skill)}
                      className={`text-xs px-3 py-1.5 rounded-full border cursor-pointer ${
                        activeSkillFilter === skill
                          ? "bg-foreground text-background border-foreground"
                          : "bg-white dark:bg-black text-foreground border-neutral-400 dark:border-neutral-600"
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                {filteredQuestions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No questions found for this skill.</p>
                ) : (
                  <ol className="list-decimal pl-5 space-y-2 text-sm text-foreground">
                    {filteredQuestions.map((item, idx) => (
                      <li key={`question-${idx}`}>
                        <span>{item.question}</span>
                        {item.skills.length > 0 && (
                          <span className="ml-2 text-xs text-muted-foreground">
                            ({item.skills.join(", ")})
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
