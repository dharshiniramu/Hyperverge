import { NextRequest, NextResponse } from "next/server";
import {
  extractSkillsFromJobDescription,
  generateInterviewAssessment,
} from "@/features/interview-assessment/server/generateInterviewAssessment";

const FALLBACK_ERROR = "Failed to generate interview assessment.";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const action = typeof body?.action === "string" ? body.action : "";
    const jobDescription = typeof body?.jobDescription === "string" ? body.jobDescription.trim() : "";
    const selectedSkills: string[] = Array.isArray(body?.selectedSkills)
      ? (body.selectedSkills as unknown[])
          .filter((skill): skill is string => typeof skill === "string")
          .map((skill) => skill.trim())
          .filter((skill) => skill.length > 0)
      : [];

    if (!jobDescription) {
      return NextResponse.json({ error: "Job description is required." }, { status: 400 });
    }

    if (action === "extract-skills") {
      const result = await extractSkillsFromJobDescription(jobDescription);
      return NextResponse.json(result);
    }

    if (selectedSkills.length === 0) {
      return NextResponse.json({ error: "Please select at least one skill." }, { status: 400 });
    }

    const assessment = await generateInterviewAssessment(jobDescription, selectedSkills);
    return NextResponse.json(assessment);
  } catch (err) {
    const message = err instanceof Error ? err.message : FALLBACK_ERROR;
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
