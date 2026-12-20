"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchSurveys,
  deleteSurvey,
  updateSurveyStatus,
  fetchProjects,
  NativeSurvey,
} from "@/lib/api/researcher";
import { NativeFormBuilderModal } from "@/components/features/researcher/native-form-builder-modal";
import { NativeFormRenderer } from "@/components/features/researcher/native-form-renderer";
import { SurveyResultsPanel } from "@/components/features/researcher/survey-results-panel";
import {
  ClipboardList,
  Plus,
  Trash2,
  ExternalLink,
  Copy,
  Check,
  BarChart3,
  Eye,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type ActivePanelMode = "preview" | "results";

export default function ResearcherSurveysPage() {
  const queryClient = useQueryClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [activePanel, setActivePanel] = useState<{
    id: string;
    mode: ActivePanelMode;
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const { data: projectsData } = useQuery({
    queryKey: ["researcher", "projects"],
    queryFn: fetchProjects,
  });
  const projects = projectsData?.data || [];

  const { data: surveysData, isLoading } = useQuery({
    queryKey: ["researcher", "surveys"],
    queryFn: () => fetchSurveys(),
  });
  const surveys = surveysData?.data || [];

  const deleteMutation = useMutation({
    mutationFn: deleteSurvey,
    onSuccess: () => {
      toast.success("Form removed.");
      queryClient.invalidateQueries({ queryKey: ["researcher", "surveys"] });
      queryClient.invalidateQueries({ queryKey: ["researcher", "dashboard"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to delete form.");
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "Published" | "Draft" | "Closed";
    }) => updateSurveyStatus(id, status),
    onSuccess: () => {
      toast.success("Form status updated.");
      queryClient.invalidateQueries({ queryKey: ["researcher", "surveys"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to update form status.");
    },
  });

  const handleCopyLink = (id: string) => {
    const shareUrl = `${window.location.origin}/forms/${id}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedId(id);
    toast.success("Form link copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2500);
  };

  const togglePanel = (id: string, mode: ActivePanelMode) => {
    setActivePanel((prev) =>
      prev && prev.id === id && prev.mode === mode ? null : { id, mode },
    );
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#4a044e] flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-fuchsia-100 text-fuchsia-700 border border-fuchsia-200">
              <ClipboardList className="w-5 h-5 text-fuchsia-600" />
            </span>
            Clinical Surveys &amp; Native Forms
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Build native psychometric questionnaires, collect participant responses, and analyze results with real-time graphs.
          </p>
        </div>

        <Button
          onClick={() => setModalOpen(true)}
          className="bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white cursor-pointer text-xs font-semibold shadow-xs"
        >
          <Plus className="w-4 h-4 mr-1.5" />
          Create Form
        </Button>
      </div>

      {/* Info Banner */}
      <div className="p-4 rounded-xl border border-fuchsia-200/80 bg-fuchsia-50/50 text-xs text-[#4a044e] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-fuchsia-100 text-fuchsia-700 shrink-0 border border-fuchsia-200/60">
            <Sparkles className="w-4 h-4 text-fuchsia-600" />
          </div>
          <div>
            <span className="font-semibold text-fuchsia-950">100% Native Healer Forms:</span>{" "}
            Author custom multi-question instruments, share direct links, and view automated response charts &amp; CSV exports without any 3rd-party tools.
          </div>
        </div>
        <span className="text-[11px] font-semibold text-fuchsia-700 shrink-0">
          Built-in Charts &amp; CSV Export
        </span>
      </div>

      {/* Survey Instruments List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-40 rounded-xl bg-muted/40 animate-pulse border border-fuchsia-100"
            />
          ))}
        </div>
      ) : surveys.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground border-dashed border-fuchsia-200">
          <ClipboardList className="w-10 h-10 mx-auto text-fuchsia-400 mb-2" />
          <p className="font-semibold text-[#4a044e] text-base">
            No Research Forms Created Yet
          </p>
          <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
            Click &ldquo;Create Form&rdquo; to build a native clinical survey with multiple-choice, Likert scale, rating, and open-ended questions.
          </p>
          <Button
            onClick={() => setModalOpen(true)}
            className="mt-4 bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white text-xs cursor-pointer font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Create Form
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {surveys.map((s: NativeSurvey) => {
            const isPreviewOpen =
              activePanel?.id === s.id && activePanel.mode === "preview";
            const isResultsOpen =
              activePanel?.id === s.id && activePanel.mode === "results";
            const project = projects.find((p: any) => p.id === s.projectId);

            return (
              <Card
                key={s.id}
                className="border-fuchsia-100 overflow-hidden shadow-xs hover:border-fuchsia-300 transition-all"
              >
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-card">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={s.status}
                        onChange={(e) =>
                          statusMutation.mutate({
                            id: s.id,
                            status: e.target.value as "Published" | "Draft" | "Closed",
                          })
                        }
                        className={cn(
                          "text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider cursor-pointer",
                          s.status === "Published"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : s.status === "Closed"
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-amber-50 text-amber-700 border-amber-200",
                        )}
                      >
                        <option value="Published">Published</option>
                        <option value="Draft">Draft</option>
                        <option value="Closed">Closed</option>
                      </select>

                      {project && (
                        <span className="text-[11px] font-medium text-muted-foreground bg-fuchsia-50/60 px-2 py-0.5 rounded-md truncate max-w-xs">
                          {project.projectTitle}
                        </span>
                      )}

                      <span className="text-[11px] font-semibold text-fuchsia-700 bg-fuchsia-50 px-2 py-0.5 rounded-md">
                        {s.questions?.length ?? s.totalQuestions} Questions
                      </span>

                      <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-md">
                        {s.responseCount ?? 0} Responses
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-[#4a044e]">{s.title}</h3>
                    {s.description && (
                      <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {s.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCopyLink(s.id)}
                      className="text-xs h-8 cursor-pointer border-fuchsia-200 text-[#4a044e] hover:bg-fuchsia-50"
                      title="Copy shareable form link"
                    >
                      {copiedId === s.id ? (
                        <Check className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 mr-1" />
                      )}
                      {copiedId === s.id ? "Copied" : "Copy Link"}
                    </Button>

                    <Link href={`/forms/${s.id}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-8 cursor-pointer border-fuchsia-200 text-[#4a044e] hover:bg-fuchsia-50"
                        title="Open dedicated form page"
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1" />
                        Open
                      </Button>
                    </Link>

                    <Button
                      size="sm"
                      variant={isPreviewOpen ? "default" : "outline"}
                      onClick={() => togglePanel(s.id, "preview")}
                      className={cn(
                        "text-xs h-8 cursor-pointer",
                        isPreviewOpen
                          ? "bg-fuchsia-700 text-white"
                          : "border-fuchsia-200 text-[#4a044e] hover:bg-fuchsia-50",
                      )}
                    >
                      <Eye className="w-3.5 h-3.5 mr-1.5" />
                      {isPreviewOpen ? "Hide Form" : "Fill / Preview"}
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => togglePanel(s.id, "results")}
                      className={cn(
                        "text-xs h-8 cursor-pointer font-semibold shadow-xs",
                        isResultsOpen
                          ? "bg-pink-700 text-white"
                          : "bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-700 hover:to-pink-700 text-white",
                      )}
                    >
                      <BarChart3 className="w-3.5 h-3.5 mr-1.5" />
                      {isResultsOpen ? "Hide Results" : "Results & Graphs"}
                    </Button>

                    <button
                      onClick={() => {
                        if (confirm(`Remove form "${s.title}" and all its responses?`)) {
                          deleteMutation.mutate(s.id);
                        }
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive rounded-md hover:bg-muted transition-colors cursor-pointer"
                      title="Delete form"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Inline Native Form Preview / Fill */}
                {isPreviewOpen && (
                  <div className="p-4 sm:p-6 bg-fuchsia-50/30 border-t border-fuchsia-100">
                    <NativeFormRenderer survey={s} />
                  </div>
                )}

                {/* Inline Results & Graphs */}
                {isResultsOpen && <SurveyResultsPanel surveyId={s.id} />}
              </Card>
            );
          })}
        </div>
      )}

      <NativeFormBuilderModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        projects={projects}
      />
    </div>
  );
}
