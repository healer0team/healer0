"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSurvey, SurveyQuestionType } from "@/lib/api/researcher";
import {
  ArrowDown,
  ArrowUp,
  ClipboardList,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";

interface DraftQuestion {
  localId: string;
  questionText: string;
  questionType: SurveyQuestionType;
  options: string[];
  isRequired: boolean;
}

interface NativeFormBuilderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: { id: string; projectTitle: string }[];
}

const QUESTION_TYPE_LABELS: { value: SurveyQuestionType; label: string }[] = [
  { value: "multiple_choice", label: "Multiple Choice (Single Select)" },
  { value: "checkbox", label: "Checkboxes (Multi-Select)" },
  { value: "likert_scale", label: "Likert Scale (1–5)" },
  { value: "rating", label: "Star Rating (1–5)" },
  { value: "text", label: "Open-Ended Text" },
];

function makeDraftQuestion(partial?: Partial<DraftQuestion>): DraftQuestion {
  return {
    localId: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    questionText: "",
    questionType: "multiple_choice",
    options: ["Option 1", "Option 2"],
    isRequired: true,
    ...partial,
  };
}

export function NativeFormBuilderModal({
  open,
  onOpenChange,
  projects,
}: NativeFormBuilderModalProps) {
  const queryClient = useQueryClient();

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"Published" | "Draft">("Published");
  const [questions, setQuestions] = useState<DraftQuestion[]>([
    makeDraftQuestion({
      questionText: "How would you rate your overall mood over the past 7 days?",
      questionType: "likert_scale",
      options: [],
    }),
  ]);

  useEffect(() => {
    if (open && !selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    }
  }, [open, projects, selectedProjectId]);

  const mutation = useMutation({
    mutationFn: createSurvey,
    onSuccess: () => {
      toast.success("Native form created and ready for responses!");
      queryClient.invalidateQueries({ queryKey: ["researcher", "surveys"] });
      queryClient.invalidateQueries({ queryKey: ["researcher", "dashboard"] });
      onOpenChange(false);
      setTitle("");
      setDescription("");
      setQuestions([makeDraftQuestion()]);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to create form.");
    },
  });

  const applyTemplate = (template: "phq4" | "feedback" | "blank") => {
    if (template === "phq4") {
      setTitle("PHQ-4 Ultra-Brief Anxiety & Depression Screener");
      setDescription(
        "Over the last 2 weeks, how often have you been bothered by the following problems? (1 = Not at all, 5 = Nearly every day)",
      );
      setQuestions([
        makeDraftQuestion({
          questionText: "Feeling nervous, anxious, or on edge",
          questionType: "likert_scale",
          options: [],
        }),
        makeDraftQuestion({
          questionText: "Not being able to stop or control worrying",
          questionType: "likert_scale",
          options: [],
        }),
        makeDraftQuestion({
          questionText: "Feeling down, depressed, or hopeless",
          questionType: "likert_scale",
          options: [],
        }),
        makeDraftQuestion({
          questionText: "Little interest or pleasure in doing things",
          questionType: "likert_scale",
          options: [],
        }),
      ]);
    } else if (template === "feedback") {
      setTitle("Clinical Intervention & Session Feedback");
      setDescription("Collect structured participant feedback after therapy or study milestones.");
      setQuestions([
        makeDraftQuestion({
          questionText: "How helpful was this intervention session?",
          questionType: "rating",
          options: [],
        }),
        makeDraftQuestion({
          questionText: "Which coping strategies did you practice this week?",
          questionType: "checkbox",
          options: [
            "Cognitive Reframing",
            "Deep Breathing / Mindfulness",
            "Reflective Journaling",
            "Sleep Hygiene Routine",
          ],
        }),
        makeDraftQuestion({
          questionText: "Primary symptom change observed",
          questionType: "multiple_choice",
          options: ["Significantly Improved", "Moderately Improved", "No Change", "Worsened"],
        }),
        makeDraftQuestion({
          questionText: "Additional clinical observations or participant notes",
          questionType: "text",
          options: [],
          isRequired: false,
        }),
      ]);
    } else {
      setTitle("");
      setDescription("");
      setQuestions([makeDraftQuestion()]);
    }
  };

  const updateQuestion = (index: number, patch: Partial<DraftQuestion>) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, ...patch } : q)),
    );
  };

  const moveQuestion = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    setQuestions((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 1) {
      toast.error("A form must have at least one question.");
      return;
    }
    setQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const projectId = selectedProjectId || projects[0]?.id;
    if (!projectId) {
      toast.error("Please create a study project first.");
      return;
    }
    if (!title.trim()) {
      toast.error("Form title is required.");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        toast.error(`Question #${i + 1} text cannot be empty.`);
        return;
      }
      if (
        (q.questionType === "multiple_choice" || q.questionType === "checkbox") &&
        q.options.filter((o) => o.trim() !== "").length < 2
      ) {
        toast.error(`Question #${i + 1} needs at least 2 non-empty options.`);
        return;
      }
    }

    mutation.mutate({
      projectId,
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      questions: questions.map((q) => ({
        questionText: q.questionText.trim(),
        questionType: q.questionType,
        options:
          q.questionType === "multiple_choice" || q.questionType === "checkbox"
            ? q.options.map((o) => o.trim()).filter(Boolean)
            : [],
        isRequired: q.isRequired,
      })),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="researcher-theme bg-white text-[#4a044e] border-fuchsia-200 max-w-3xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-[#4a044e]">
                Create Native Research Form
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-600">
                Build a custom clinical questionnaire hosted natively on Healer with built-in response analytics.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Quick Templates */}
        <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-fuchsia-50/70 border border-fuchsia-200/80">
          <span className="text-[11px] font-bold text-fuchsia-900 flex items-center gap-1 mr-1">
            <Sparkles className="w-3.5 h-3.5 text-fuchsia-600" />
            Templates:
          </span>
          <button
            type="button"
            onClick={() => applyTemplate("phq4")}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-fuchsia-200 text-fuchsia-800 hover:bg-fuchsia-100/70 cursor-pointer"
          >
            PHQ-4 Screener
          </button>
          <button
            type="button"
            onClick={() => applyTemplate("feedback")}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-fuchsia-200 text-fuchsia-800 hover:bg-fuchsia-100/70 cursor-pointer"
          >
            Session Feedback
          </button>
          <button
            type="button"
            onClick={() => applyTemplate("blank")}
            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Start Blank
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">
                Associated Study Project <span className="text-rose-500">*</span>
              </Label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full h-9 rounded-md border border-fuchsia-200 bg-white px-3 text-xs text-slate-900"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.projectTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Initial Status</Label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "Published" | "Draft")}
                className="w-full h-9 rounded-md border border-fuchsia-200 bg-white px-3 text-xs text-slate-900"
              >
                <option value="Published">Published (Accepting Responses)</option>
                <option value="Draft">Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="form-title" className="text-xs font-semibold text-slate-700">
              Form Title <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="form-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekly Anxiety & Sleep Assessment"
              className="bg-white text-slate-900 border-fuchsia-200"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="form-desc" className="text-xs font-semibold text-slate-700">
              Description / Participant Instructions
            </Label>
            <textarea
              id="form-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Optional instructions for study participants..."
              className="w-full rounded-md border border-fuchsia-200 bg-white p-2.5 text-xs text-slate-900 placeholder:text-slate-400"
            />
          </div>

          {/* Questions Builder */}
          <div className="space-y-3 pt-2 border-t border-fuchsia-100">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-fuchsia-900">
                Questions ({questions.length})
              </h3>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setQuestions((prev) => [...prev, makeDraftQuestion()])}
                className="h-7 text-xs border-fuchsia-200 text-fuchsia-800 hover:bg-fuchsia-50"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Question
              </Button>
            </div>

            <div className="space-y-3">
              {questions.map((q, idx) => (
                <div
                  key={q.localId}
                  className="p-3.5 rounded-xl border border-fuchsia-200/80 bg-fuchsia-50/30 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-fuchsia-800">
                      Question {idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveQuestion(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 rounded hover:bg-fuchsia-100 disabled:opacity-30 cursor-pointer"
                        title="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveQuestion(idx, 1)}
                        disabled={idx === questions.length - 1}
                        className="p-1 rounded hover:bg-fuchsia-100 disabled:opacity-30 cursor-pointer"
                        title="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQuestion(idx)}
                        className="p-1 rounded text-rose-600 hover:bg-rose-50 cursor-pointer"
                        title="Remove question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <Input
                        value={q.questionText}
                        onChange={(e) =>
                          updateQuestion(idx, { questionText: e.target.value })
                        }
                        placeholder="Enter your question..."
                        className="bg-white text-slate-900 border-fuchsia-200 h-9 text-xs"
                        required
                      />
                    </div>
                    <div>
                      <select
                        value={q.questionType}
                        onChange={(e) => {
                          const nextType = e.target.value as SurveyQuestionType;
                          updateQuestion(idx, {
                            questionType: nextType,
                            options:
                              (nextType === "multiple_choice" || nextType === "checkbox") &&
                              q.options.length < 2
                                ? ["Option 1", "Option 2"]
                                : q.options,
                          });
                        }}
                        className="w-full h-9 rounded-md border border-fuchsia-200 bg-white px-2.5 text-xs text-slate-900"
                      >
                        {QUESTION_TYPE_LABELS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(q.questionType === "multiple_choice" || q.questionType === "checkbox") && (
                    <div className="space-y-1.5 pl-2 border-l-2 border-fuchsia-200">
                      <p className="text-[11px] font-medium text-slate-600">Options:</p>
                      {q.options.map((opt, optIdx) => (
                        <div key={optIdx} className="flex items-center gap-2">
                          <Input
                            value={opt}
                            onChange={(e) => {
                              const nextOpts = [...q.options];
                              nextOpts[optIdx] = e.target.value;
                              updateQuestion(idx, { options: nextOpts });
                            }}
                            placeholder={`Option ${optIdx + 1}`}
                            className="bg-white text-slate-900 border-fuchsia-200 h-8 text-xs"
                          />
                          {q.options.length > 2 && (
                            <button
                              type="button"
                              onClick={() => {
                                updateQuestion(idx, {
                                  options: q.options.filter((_, i) => i !== optIdx),
                                });
                              }}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateQuestion(idx, {
                            options: [...q.options, `Option ${q.options.length + 1}`],
                          })
                        }
                        className="text-[11px] font-semibold text-fuchsia-700 hover:underline cursor-pointer"
                      >
                        + Add Option
                      </button>
                    </div>
                  )}

                  <label className="inline-flex items-center gap-2 text-[11px] text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={q.isRequired}
                      onChange={(e) =>
                        updateQuestion(idx, { isRequired: e.target.checked })
                      }
                      className="rounded border-fuchsia-300 text-fuchsia-600"
                    />
                    Required question
                  </label>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="pt-2 border-t border-fuchsia-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
              className="bg-white text-slate-700 border-fuchsia-200 hover:bg-fuchsia-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                  Creating Form...
                </>
              ) : (
                "Create Form"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
