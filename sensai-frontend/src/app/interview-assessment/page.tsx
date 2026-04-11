"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/header";
import InterviewAssessmentPanel from "@/features/interview-assessment/components/InterviewAssessmentPanel";
import { ArrowLeft } from "lucide-react";

export default function InterviewAssessmentPage() {
  const router = useRouter();

  useEffect(() => {
    document.title = "Interview Assessment · SensAI";
  }, []);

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

        <h1 className="text-2xl font-medium text-foreground">Interview assessment</h1>
        <p className="mt-2 text-muted-foreground">
          Paste a job description, extract skills, and generate interview questions.
        </p>

        <InterviewAssessmentPanel
          className="mt-6"
          showToggleButton={false}
          defaultOpen={true}
        />
      </main>
    </div>
  );
}
