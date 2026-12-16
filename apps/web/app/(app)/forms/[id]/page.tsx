"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { fetchSurveyById } from "@/lib/api/researcher";
import { NativeFormRenderer } from "@/components/features/researcher/native-form-renderer";
import { ArrowLeft, ClipboardList } from "lucide-react";

export default function PublicFormPage() {
  const params = useParams<{ id: string }>();
  const surveyId = params?.id;

  const { data, isLoading, error } = useQuery({
    queryKey: ["researcher", "survey", surveyId],
    queryFn: () => fetchSurveyById(surveyId),
    enabled: !!surveyId,
  });

  const survey = data?.data;

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/researcher/surveys"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Surveys
        </Link>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-fuchsia-700 bg-fuchsia-50 border border-fuchsia-200 px-2.5 py-1 rounded-full">
          <ClipboardList className="w-3.5 h-3.5" />
          Healer Native Research Form
        </span>
      </div>

      {isLoading ? (
        <div className="h-80 rounded-2xl bg-muted/40 animate-pulse border border-border" />
      ) : error || !survey ? (
        <div className="p-10 text-center rounded-2xl border border-border bg-card space-y-2">
          <p className="text-base font-bold">Form Not Found</p>
          <p className="text-xs text-muted-foreground">
            This research form may have been removed or the link is invalid.
          </p>
        </div>
      ) : (
        <NativeFormRenderer survey={survey} />
      )}
    </div>
  );
}
