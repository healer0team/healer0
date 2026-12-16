"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchPublishedSurveys, PublishedPatientSurvey } from "@/lib/api/researcher";
import { NativeFormRenderer } from "@/components/features/researcher/native-form-renderer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ChevronDown, ChevronUp, ClipboardList, FlaskConical } from "lucide-react";

export default function PatientSurveysPage() {
  const [activeSurveyId, setActiveSurveyId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["patient", "published-surveys"],
    queryFn: fetchPublishedSurveys,
  });

  const surveys = data?.data || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2.5">
          <span className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
            <ClipboardList className="w-5 h-5" />
          </span>
          Research Surveys &amp; Forms
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Participate in active clinical studies by completing questionnaires published by Healer researchers.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-32 rounded-xl bg-muted/40 animate-pulse border border-border" />
          ))}
        </div>
      ) : surveys.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground border-dashed">
          <ClipboardList className="w-10 h-10 mx-auto opacity-50 mb-2" />
          <p className="font-semibold text-foreground text-base">No Active Research Surveys</p>
          <p className="text-xs text-muted-foreground mt-1">
            When researchers publish new study forms, they will appear here for you to complete.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {surveys.map((survey: PublishedPatientSurvey) => {
            const isOpen = activeSurveyId === survey.id;
            return (
              <Card key={survey.id} className="overflow-hidden border-border shadow-xs">
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-primary/10 text-primary">
                        <FlaskConical className="w-3 h-3" />
                        {survey.projectTitle}
                      </span>
                      <span className="text-[11px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md">
                        {survey.questions.length} Questions
                      </span>
                      {survey.alreadySubmitted && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Submitted
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-foreground">{survey.title}</h2>
                    {survey.description && (
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {survey.description}
                      </p>
                    )}
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setActiveSurveyId(isOpen ? null : survey.id)}
                    className="shrink-0 text-xs"
                  >
                    {isOpen ? (
                      <>
                        Hide Form <ChevronUp className="w-3.5 h-3.5 ml-1.5" />
                      </>
                    ) : survey.alreadySubmitted ? (
                      <>
                        Fill Again <ChevronDown className="w-3.5 h-3.5 ml-1.5" />
                      </>
                    ) : (
                      <>
                        Fill Form <ChevronDown className="w-3.5 h-3.5 ml-1.5" />
                      </>
                    )}
                  </Button>
                </div>

                {isOpen && (
                  <div className="p-4 sm:p-6 bg-muted/20 border-t border-border">
                    <NativeFormRenderer survey={survey} />
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
