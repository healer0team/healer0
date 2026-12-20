"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchSurveyAnalytics } from "@/lib/api/researcher";
import { Button } from "@/components/ui/button";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Download, MessageSquareText, TrendingUp, Users } from "lucide-react";

const CHART_COLORS = [
  "#c026d3", // fuchsia-600
  "#db2777", // pink-600
  "#7c3aed", // violet-600
  "#0d9488", // teal-600
  "#2563eb", // blue-600
  "#d97706", // amber-600
];

interface SurveyResultsPanelProps {
  surveyId: string;
}

export function SurveyResultsPanel({ surveyId }: SurveyResultsPanelProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["researcher", "survey-analytics", surveyId],
    queryFn: () => fetchSurveyAnalytics(surveyId),
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-4 animate-pulse bg-slate-50/70 border-t border-fuchsia-100">
        <div className="h-24 rounded-xl bg-fuchsia-100/50" />
        <div className="h-56 rounded-xl bg-fuchsia-100/40" />
      </div>
    );
  }

  if (error || !data?.data) {
    return (
      <div className="p-6 text-center text-xs text-rose-600 bg-rose-50/50 border-t border-rose-100">
        Failed to load survey analytics.
      </div>
    );
  }

  const analytics = data.data;
  const { survey, totalResponses, responsesTimeline, questionBreakdown, recentResponses } = analytics;

  const handleExportCsv = () => {
    const headers = [
      "Response ID",
      "Participant",
      "Submitted At",
      ...survey.questions.map((q) => q.questionText),
    ];

    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows = recentResponses.map((r) => [
      r.id,
      r.respondentLabel || "Anonymous",
      new Date(r.submittedAt).toISOString(),
      ...survey.questions.map((q) => {
        const ans = r.answers[q.id];
        if (Array.isArray(ans)) return ans.join("; ");
        return ans !== undefined && ans !== null ? String(ans) : "";
      }),
    ]);

    const csv = [headers.map(escapeCsv).join(","), ...rows.map((row) => row.map(escapeCsv).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${survey.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-responses.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-5 sm:p-6 bg-fuchsia-50/30 border-t border-fuchsia-100 space-y-6">
      {/* Top Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-fuchsia-200/80 shadow-2xs">
            <Users className="w-4 h-4 text-fuchsia-600" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Total Responses
              </p>
              <p className="text-base font-bold text-[#4a044e]">{totalResponses}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-fuchsia-200/80 shadow-2xs">
            <BarChart3 className="w-4 h-4 text-pink-600" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                Questions
              </p>
              <p className="text-base font-bold text-[#4a044e]">{survey.questions.length}</p>
            </div>
          </div>
        </div>

        {totalResponses > 0 && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handleExportCsv}
            className="bg-white border-fuchsia-200 text-[#4a044e] hover:bg-fuchsia-50 text-xs"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Export CSV
          </Button>
        )}
      </div>

      {totalResponses === 0 ? (
        <div className="p-10 text-center rounded-xl bg-white border border-dashed border-fuchsia-200 space-y-1.5">
          <BarChart3 className="w-8 h-8 text-fuchsia-300 mx-auto" />
          <p className="text-sm font-semibold text-[#4a044e]">No Responses Yet</p>
          <p className="text-xs text-slate-500">
            Use &ldquo;Fill / Preview&rdquo; or share the form link with participants to see live graphs and analytics here.
          </p>
        </div>
      ) : (
        <>
          {/* Response Trend Over Time */}
          {responsesTimeline.length > 0 && (
            <div className="p-4 rounded-xl bg-white border border-fuchsia-200/80 shadow-2xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#4a044e]">
                <TrendingUp className="w-4 h-4 text-fuchsia-600" />
                Submissions Over Time
              </div>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={responsesTimeline}>
                    <defs>
                      <linearGradient id={`grad-${surveyId}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#c026d3" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#c026d3" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "10px",
                        borderColor: "#f5d0fe",
                        fontSize: "12px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="count"
                      name="Responses"
                      stroke="#c026d3"
                      strokeWidth={2}
                      fill={`url(#grad-${surveyId})`}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Per-Question Graphs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {questionBreakdown.map((q, idx) => (
              <div
                key={q.questionId}
                className="p-4 rounded-xl bg-white border border-fuchsia-200/80 shadow-2xs space-y-3 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#4a044e]">
                      Q{idx + 1}. {q.questionText}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {q.answeredCount} {q.answeredCount === 1 ? "response" : "responses"} ·{" "}
                      <span className="capitalize">{q.questionType.replace("_", " ")}</span>
                    </p>
                  </div>

                  {(q.questionType === "likert_scale" || q.questionType === "rating") &&
                    q.average !== null &&
                    q.average !== undefined && (
                      <span className="px-2.5 py-1 rounded-lg bg-fuchsia-100 text-fuchsia-900 text-xs font-bold shrink-0">
                        Avg: {q.average} / 5
                      </span>
                    )}
                </div>

                {/* Multiple Choice / Checkbox Charts */}
                {(q.questionType === "multiple_choice" || q.questionType === "checkbox") &&
                  q.optionsStats && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center pt-1">
                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={q.optionsStats} layout="vertical" margin={{ left: 4, right: 12 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} />
                            <YAxis
                              type="category"
                              dataKey="label"
                              width={80}
                              tick={{ fontSize: 10, fill: "#334155" }}
                            />
                            <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
                            <Bar dataKey="count" name="Responses" radius={[0, 6, 6, 0]}>
                              {q.optionsStats.map((_, i) => (
                                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="h-44 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={q.optionsStats}
                              dataKey="count"
                              nameKey="label"
                              cx="50%"
                              cy="50%"
                              innerRadius={30}
                              outerRadius={58}
                              paddingAngle={2}
                            >
                              {q.optionsStats.map((_, i) => (
                                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                {/* Likert Scale / Rating Distribution Chart */}
                {(q.questionType === "likert_scale" || q.questionType === "rating") &&
                  q.distribution && (
                    <div className="h-44 w-full pt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={q.distribution}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f3e8ff" />
                          <XAxis dataKey="score" tick={{ fontSize: 11, fill: "#334155" }} />
                          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                          <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
                          <Bar dataKey="count" name="Responses" fill="#c026d3" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}

                {/* Open-Ended Text Responses */}
                {q.questionType === "text" && q.textResponses && (
                  <div className="max-h-44 overflow-y-auto space-y-2 pr-1">
                    {q.textResponses.length === 0 ? (
                      <p className="text-xs text-slate-400 italic">No text answers submitted.</p>
                    ) : (
                      q.textResponses.map((tr) => (
                        <div
                          key={tr.id}
                          className="p-2.5 rounded-lg bg-fuchsia-50/60 border border-fuchsia-100 text-xs text-slate-800 space-y-1"
                        >
                          <div className="flex items-center justify-between text-[10px] text-slate-500">
                            <span className="font-semibold flex items-center gap-1">
                              <MessageSquareText className="w-3 h-3 text-fuchsia-500" />
                              {tr.respondentLabel || "Anonymous"}
                            </span>
                            <span>{new Date(tr.submittedAt).toLocaleDateString()}</span>
                          </div>
                          <p className="leading-relaxed">{tr.value}</p>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Recent Submissions Table */}
          <div className="rounded-xl bg-white border border-fuchsia-200/80 shadow-2xs overflow-hidden">
            <div className="px-4 py-3 border-b border-fuchsia-100 flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#4a044e]">
                Individual Submissions ({recentResponses.length})
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-fuchsia-50/70 text-[11px] text-fuchsia-900">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Participant</th>
                    <th className="px-4 py-2.5 font-semibold">Submitted</th>
                    {survey.questions.map((q, i) => (
                      <th key={q.id} className="px-4 py-2.5 font-semibold max-w-[180px] truncate">
                        Q{i + 1}: {q.questionText}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-fuchsia-100/70">
                  {recentResponses.map((r) => (
                    <tr key={r.id} className="hover:bg-fuchsia-50/30">
                      <td className="px-4 py-2.5 font-medium text-slate-800 whitespace-nowrap">
                        {r.respondentLabel || "Anonymous"}
                      </td>
                      <td className="px-4 py-2.5 text-slate-500 whitespace-nowrap">
                        {new Date(r.submittedAt).toLocaleString()}
                      </td>
                      {survey.questions.map((q) => {
                        const ans = r.answers[q.id];
                        const display = Array.isArray(ans)
                          ? ans.join(", ")
                          : ans !== undefined && ans !== null
                            ? String(ans)
                            : "—";
                        return (
                          <td key={q.id} className="px-4 py-2.5 text-slate-700 max-w-[200px] truncate">
                            {display}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
