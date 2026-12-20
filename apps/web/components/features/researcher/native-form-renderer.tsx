"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { NativeSurvey, submitSurveyResponse } from "@/lib/api/researcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CheckCircle2, Loader2, Send, Star } from "lucide-react";

interface NativeFormRendererProps {
  survey: NativeSurvey;
  onSubmitted?: () => void;
}

const LIKERT_LABELS = [
  "1 · Strongly Disagree",
  "2 · Disagree",
  "3 · Neutral",
  "4 · Agree",
  "5 · Strongly Agree",
];

export function NativeFormRenderer({ survey, onSubmitted }: NativeFormRendererProps) {
  const queryClient = useQueryClient();
  const [respondentLabel, setRespondentLabel] = useState("");
  const [answers, setAnswers] = useState<Record<string, string | string[] | number>>({});
  const [submitted, setSubmitted] = useState(false);

  const mutation = useMutation({
    mutationFn: (payload: {
      answers: Record<string, string | string[] | number>;
      respondentLabel?: string;
    }) => submitSurveyResponse(survey.id, payload),
    onSuccess: () => {
      toast.success("Response recorded successfully!");
      setSubmitted(true);
      setAnswers({});
      setRespondentLabel("");
      queryClient.invalidateQueries({ queryKey: ["researcher", "surveys"] });
      queryClient.invalidateQueries({ queryKey: ["researcher", "survey-analytics", survey.id] });
      queryClient.invalidateQueries({ queryKey: ["patient", "published-surveys"] });
      onSubmitted?.();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to submit form response.");
    },
  });

  const toggleCheckbox = (questionId: string, option: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? (prev[questionId] as string[]) : [];
      const next = current.includes(option)
        ? current.filter((o) => o !== option)
        : [...current, option];
      return { ...prev, [questionId]: next };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      answers,
      respondentLabel: respondentLabel.trim() || undefined,
    });
  };

  if (survey.status !== "Published") {
    return (
      <div className="p-8 text-center rounded-xl border border-amber-200 bg-amber-50/70 text-amber-900 space-y-1">
        <p className="text-sm font-bold">Form Not Accepting Responses</p>
        <p className="text-xs">
          This form is currently marked as <strong>{survey.status}</strong>. Publish it to collect responses.
        </p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="p-8 text-center rounded-xl border border-emerald-200 bg-emerald-50/70 text-emerald-950 space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <div className="space-y-1">
          <p className="text-base font-bold">Thank You! Response Recorded</p>
          <p className="text-xs text-emerald-800">
            Your answers for &ldquo;{survey.title}&rdquo; have been saved natively to the study database.
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setSubmitted(false)}
          className="bg-white border-emerald-300 text-emerald-800 hover:bg-emerald-100/60"
        >
          Submit Another Response
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 bg-white p-5 sm:p-6 rounded-xl border border-fuchsia-200/80 shadow-xs">
      <div className="border-b border-fuchsia-100 pb-4 space-y-1">
        <h3 className="text-lg font-bold text-[#4a044e]">{survey.title}</h3>
        {survey.description && (
          <p className="text-xs text-slate-600 leading-relaxed">{survey.description}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`resp-label-${survey.id}`} className="text-xs font-semibold text-slate-700">
          Participant Code / Identifier (Optional)
        </Label>
        <Input
          id={`resp-label-${survey.id}`}
          value={respondentLabel}
          onChange={(e) => setRespondentLabel(e.target.value)}
          placeholder="e.g. PT-1042 or leave blank for anonymous"
          className="bg-white text-slate-900 border-fuchsia-200 max-w-sm h-9 text-xs"
        />
      </div>

      <div className="space-y-4">
        {survey.questions.map((q, idx) => (
          <div
            key={q.id}
            className="p-4 rounded-xl border border-fuchsia-100 bg-fuchsia-50/25 space-y-3"
          >
            <p className="text-sm font-semibold text-slate-900">
              {idx + 1}. {q.questionText}{" "}
              {q.isRequired && <span className="text-rose-500">*</span>}
            </p>

            {q.questionType === "multiple_choice" && (
              <div className="space-y-2">
                {(q.options || []).map((opt) => (
                  <label
                    key={opt}
                    className="flex items-center gap-2.5 text-xs text-slate-800 cursor-pointer p-2 rounded-lg hover:bg-fuchsia-50/80 transition-colors"
                  >
                    <input
                      type="radio"
                      name={`q-${q.id}`}
                      value={opt}
                      checked={answers[q.id] === opt}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                      required={q.isRequired}
                      className="text-fuchsia-600 focus:ring-fuchsia-500"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
            )}

            {q.questionType === "checkbox" && (
              <div className="space-y-2">
                {(q.options || []).map((opt) => {
                  const selected = Array.isArray(answers[q.id])
                    ? (answers[q.id] as string[]).includes(opt)
                    : false;
                  return (
                    <label
                      key={opt}
                      className="flex items-center gap-2.5 text-xs text-slate-800 cursor-pointer p-2 rounded-lg hover:bg-fuchsia-50/80 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleCheckbox(q.id, opt)}
                        className="rounded text-fuchsia-600 focus:ring-fuchsia-500"
                      />
                      <span>{opt}</span>
                    </label>
                  );
                })}
              </div>
            )}

            {q.questionType === "likert_scale" && (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((val, i) => {
                  const active = answers[q.id] === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                      className={cn(
                        "px-2.5 py-2 rounded-lg border text-[11px] font-semibold transition-all cursor-pointer text-center",
                        active
                          ? "bg-fuchsia-600 text-white border-fuchsia-600 shadow-xs"
                          : "bg-white text-slate-700 border-fuchsia-200 hover:bg-fuchsia-50",
                      )}
                    >
                      {LIKERT_LABELS[i]}
                    </button>
                  );
                })}
              </div>
            )}

            {q.questionType === "rating" && (
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((val) => {
                  const current = Number(answers[q.id] || 0);
                  const filled = val <= current;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                      className="p-1.5 rounded-lg hover:bg-fuchsia-50 transition-colors cursor-pointer"
                      aria-label={`Rate ${val} out of 5`}
                    >
                      <Star
                        className={cn(
                          "w-6 h-6 transition-colors",
                          filled
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-300 hover:text-amber-300",
                        )}
                      />
                    </button>
                  );
                })}
                {answers[q.id] && (
                  <span className="text-xs font-semibold text-slate-600 ml-1">
                    {answers[q.id]} / 5
                  </span>
                )}
              </div>
            )}

            {q.questionType === "text" && (
              <textarea
                value={String(answers[q.id] ?? "")}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                rows={3}
                required={q.isRequired}
                placeholder="Write your response here..."
                className="w-full rounded-lg border border-fuchsia-200 bg-white p-2.5 text-xs text-slate-900 placeholder:text-slate-400"
              />
            )}
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={mutation.isPending}
          className="bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white font-semibold"
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4 mr-1.5" />
              Submit Response
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
