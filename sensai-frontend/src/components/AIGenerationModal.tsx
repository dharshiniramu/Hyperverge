"use client";

import { Fragment, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, Plus, Trash2, Sparkles } from "lucide-react";
import { convertToBlocks, countExistingQuestions } from "@/utils/assignmentBlockBuilder";
import NotionIntegration from "./NotionIntegration";
import { useIntegration } from "@/context/IntegrationContext";

interface Skill {
  name: string;
  question_count: number;
}

interface QuestionType {
  type: "mcq" | "subjective";
  proportion: number;
}

interface Question {
  question: string;
  type: "mcq" | "subjective";
  skill: string;
  difficulty: string;
  options?: string[] | null;
}

interface AIGenerationModalProps {
  open: boolean;
  onClose: () => void;
  onGenerate: (blocks: any[]) => void;
  existingBlocks?: any[];
}

const DIFFICULTIES = ["easy", "medium", "hard"];

export default function AIGenerationModal({
  open,
  onClose,
  onGenerate,
  existingBlocks = [],
}: AIGenerationModalProps) {
  const { accessToken } = useIntegration();
  const [title, setTitle] = useState("");
  const [skills, setSkills] = useState<Skill[]>([{ name: "", question_count: 1 }]);
  const [difficulty, setDifficulty] = useState("medium");
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>([
    { type: "mcq", proportion: 0.5 },
    { type: "subjective", proportion: 0.5 },
  ]);
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [context, setContext] = useState("");
  const [pageId, setPageId] = useState<string | null>(null);
  const [pageTitle, setPageTitle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setTitle("");
    setSkills([{ name: "", question_count: 1 }]);
    setDifficulty("medium");
    setQuestionTypes([
      { type: "mcq", proportion: 0.5 },
      { type: "subjective", proportion: 0.5 },
    ]);
    setTotalQuestions(5);
    setContext("");
    setPageId(null);
    setPageTitle(null);
    setError(null);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const addSkill = () =>
    setSkills((prev) => [...prev, { name: "", question_count: 1 }]);

  const removeSkill = (i: number) =>
    setSkills((prev) => prev.filter((_, idx) => idx !== i));

  const updateSkill = (i: number, field: keyof Skill, value: string | number) =>
    setSkills((prev) =>
      prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s))
    );

  const updateQuestionType = (
    i: number,
    field: keyof QuestionType,
    value: string | number
  ) =>
    setQuestionTypes((prev) =>
      prev.map((qt, idx) => (idx === i ? { ...qt, [field]: value } : qt))
    );

  const handleGenerate = async () => {
    setError(null);

    if (!title.trim()) return setError("Please enter a title.");
    if (skills.some((s) => !s.name.trim()))
      return setError("All skills must have a name.");

    setIsLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/ai-generation/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            skills,
            difficulty,
            question_types: questionTypes,
            total_questions: totalQuestions,
            context: context.trim() || null,
            page_id: pageId,
            notion_token: accessToken,
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || `Request failed: ${res.status}`);
      }

      const data: { questions: Question[] } = await res.json();
      const startIndex = countExistingQuestions(existingBlocks) + 1;
      const blocks = convertToBlocks(data.questions, startIndex);
      onGenerate(blocks);
      handleClose();
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-lg rounded-xl bg-[#1A1A1A] shadow-2xl overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
                  <Dialog.Title className="flex items-center gap-2 text-white font-medium">
                    <Sparkles size={18} className="text-yellow-400" />
                    Generate with AI
                  </Dialog.Title>
                  <button
                    onClick={handleClose}
                    className="text-gray-400 hover:text-white cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-5 max-h-[70vh] overflow-y-auto">
                  {/* Title */}
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 uppercase tracking-wide">
                      Assignment title
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Python Fundamentals Quiz"
                      className="w-full px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm placeholder-gray-600 outline-none focus:ring-1 focus:ring-white/20"
                    />
                  </div>

                  {/* Skills */}
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400 uppercase tracking-wide">
                      Skills
                    </label>
                    {skills.map((skill, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) => updateSkill(i, "name", e.target.value)}
                          placeholder="Skill name"
                          className="flex-1 px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm placeholder-gray-600 outline-none focus:ring-1 focus:ring-white/20"
                        />
                        <input
                          type="number"
                          min={1}
                          value={skill.question_count}
                          onChange={(e) =>
                            updateSkill(i, "question_count", parseInt(e.target.value) || 1)
                          }
                          className="w-16 px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm outline-none focus:ring-1 focus:ring-white/20"
                        />
                        {skills.length > 1 && (
                          <button
                            onClick={() => removeSkill(i)}
                            className="text-gray-500 hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={addSkill}
                      className="flex items-center gap-1 text-xs text-gray-400 hover:text-white cursor-pointer"
                    >
                      <Plus size={13} /> Add skill
                    </button>
                  </div>

                  {/* Difficulty */}
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 uppercase tracking-wide">
                      Difficulty
                    </label>
                    <select
                      value={difficulty}
                      onChange={(e) => setDifficulty(e.target.value)}
                      className="w-full px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm outline-none focus:ring-1 focus:ring-white/20"
                    >
                      {DIFFICULTIES.map((d) => (
                        <option key={d} value={d}>
                          {d.charAt(0).toUpperCase() + d.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Question types */}
                  <div className="space-y-2">
                    <label className="text-xs text-gray-400 uppercase tracking-wide">
                      Question types
                    </label>
                    {questionTypes.map((qt, i) => (
                      <div key={i} className="flex gap-2 items-center">
                        <select
                          value={qt.type}
                          onChange={(e) =>
                            updateQuestionType(i, "type", e.target.value as "mcq" | "subjective")
                          }
                          className="flex-1 px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm outline-none focus:ring-1 focus:ring-white/20"
                        >
                          <option value="mcq">MCQ</option>
                          <option value="subjective">Subjective</option>
                        </select>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            value={Math.round(qt.proportion * 100)}
                            onChange={(e) =>
                              updateQuestionType(
                                i,
                                "proportion",
                                (parseInt(e.target.value) || 0) / 100
                              )
                            }
                            className="w-16 px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm outline-none focus:ring-1 focus:ring-white/20"
                          />
                          <span className="text-gray-500 text-sm">%</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total questions */}
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 uppercase tracking-wide">
                      Total questions
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={50}
                      value={totalQuestions}
                      onChange={(e) =>
                        setTotalQuestions(parseInt(e.target.value) || 1)
                      }
                      className="w-full px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm outline-none focus:ring-1 focus:ring-white/20"
                    />
                  </div>

                  {/* Context (optional) */}
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 uppercase tracking-wide">
                      Context{" "}
                      <span className="normal-case text-gray-600">(optional)</span>
                    </label>
                    <textarea
                      value={context}
                      onChange={(e) => setContext(e.target.value)}
                      placeholder="Any additional context or topic details for the AI..."
                      rows={3}
                      className="w-full px-3 py-2 bg-[#0D0D0D] text-white rounded-lg text-sm placeholder-gray-600 outline-none focus:ring-1 focus:ring-white/20 resize-none"
                    />
                  </div>

                  {/* Notion Reference (optional) */}
                  <div className="space-y-1">
                    <label className="text-xs text-gray-400 uppercase tracking-wide block mb-2">
                      Notion Reference <span className="normal-case text-gray-600">(optional)</span>
                    </label>
                    <div className="border border-gray-800 rounded-lg overflow-hidden bg-black/20">
                      <NotionIntegration
                        onPageSelect={async (id, title) => { setPageId(id); setPageTitle(title); }}
                        onPageRemove={() => { setPageId(null); setPageTitle(null); }}
                        isEditMode={true}
                      />
                    </div>
                  </div>

                  {error && (
                    <p className="text-red-400 text-sm">{error}</p>
                  )}
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-800">
                  <button
                    onClick={handleClose}
                    className="px-4 py-2 text-sm text-gray-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleGenerate}
                    disabled={isLoading}
                    className="flex items-center gap-2 px-5 py-2 bg-white text-black text-sm font-medium rounded-full hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-t-2 border-black rounded-full animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles size={15} />
                        Generate
                      </>
                    )}
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
