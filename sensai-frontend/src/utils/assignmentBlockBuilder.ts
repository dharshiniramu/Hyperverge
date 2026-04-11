interface Question {
  question: string;
  type: "mcq" | "subjective";
  skill: string;
  difficulty: string;
  options?: string[] | null;
  answer?: string | null;
}

/**
 * Counts how many "Question N" headings already exist in the editor blocks.
 */
export function countExistingQuestions(blocks: any[]): number {
  return blocks.filter(
    (b) =>
      b.type === "heading" &&
      Array.isArray(b.content) &&
      b.content.some(
        (c: any) =>
          typeof c.text === "string" && /^Question\s+\d+$/i.test(c.text.trim())
      )
  ).length;
}

/**
 * Converts AI-generated questions into BlockNote-compatible blocks.
 * @param questions  The generated questions.
 * @param startIndex The 1-based index to start numbering from (default 1).
 */
export function convertToBlocks(questions: Question[], startIndex = 1): any[] {
  const blocks: any[] = [];

  questions.forEach((q, index) => {
    const questionNumber = startIndex + index;

    blocks.push({
      type: "heading",
      props: { level: 3 },
      content: [{ type: "text", text: `Question ${questionNumber}`, styles: {} }],
    });

    blocks.push({
      type: "paragraph",
      content: [{ type: "text", text: q.question, styles: {} }],
    });

    if (q.type === "mcq" && q.options && q.options.length > 0) {
      q.options.forEach((option) => {
        const isCorrect = q.answer && option === q.answer;
        blocks.push({
          type: "bulletListItem",
          content: [
            {
              type: "text",
              text: isCorrect ? `${option} ✓` : option,
              styles: isCorrect ? { bold: true } : {},
            },
          ],
        });
      });
    }

    // Answer block for subjective questions
    if (q.type === "subjective" && q.answer) {
      blocks.push({
        type: "paragraph",
        content: [
          { type: "text", text: "Answer: ", styles: { bold: true } },
          { type: "text", text: q.answer, styles: { italic: true } },
        ],
      });
    }

    blocks.push({
      type: "paragraph",
      content: [
        {
          type: "text",
          text: `[${q.type.toUpperCase()} · ${q.skill} · ${q.difficulty}]`,
          styles: { italic: true },
        },
      ],
    });
  });

  return blocks;
}
