interface Question {
  question: string;
  type: "mcq" | "subjective";
  skill: string;
  difficulty: string;
  options?: string[] | null;
}

/**
 * Converts AI-generated questions into BlockNote-compatible blocks.
 */
export function convertToBlocks(questions: Question[]): any[] {
  const blocks: any[] = [];

  questions.forEach((q, index) => {
    // Heading: "Question N"
    blocks.push({
      type: "heading",
      props: { level: 3 },
      content: [{ type: "text", text: `Question ${index + 1}`, styles: {} }],
    });

    // Question text
    blocks.push({
      type: "paragraph",
      content: [{ type: "text", text: q.question, styles: {} }],
    });

    // MCQ options as bullet list items
    if (q.type === "mcq" && q.options && q.options.length > 0) {
      q.options.forEach((option) => {
        blocks.push({
          type: "bulletListItem",
          content: [{ type: "text", text: option, styles: {} }],
        });
      });
    }

    // Metadata tag line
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
