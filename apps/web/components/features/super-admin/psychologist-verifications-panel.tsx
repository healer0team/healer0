"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  approveDoctorVerification,
  DoctorVerificationSubmission,
  fetchAdminDoctorVerifications,
  rejectDoctorVerification,
} from "@/lib/api/doctor";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  CreditCard,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Stethoscope,
  XCircle,
} from "lucide-react";

type FilterStatus = "pending" | "verified" | "rejected" | "all";

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
  rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

export function PsychologistVerificationsPanel() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("pending");
  const [rejectTarget, setRejectTarget] = useState<DoctorVerificationSubmission | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-doctor-verifications", statusFilter],
    queryFn: () => fetchAdminDoctorVerifications(statusFilter),
  });

  const approveMutation = useMutation({
    mutationFn: (id: string) => approveDoctorVerification(id),
    onSuccess: () => {
      toast.success("Psychologist verified! Their dashboard is now unlocked.");
      queryClient.invalidateQueries({ queryKey: ["admin-doctor-verifications"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to verify psychologist.");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      rejectDoctorVerification(id, reason),
    onSuccess: () => {
      toast.success("Verification request rejected.");
      setRejectTarget(null);
      setRejectReason("");
      queryClient.invalidateQueries({ queryKey: ["admin-doctor-verifications"] });
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to reject verification.");
    },
  });

  const submissions = data?.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            Psychologist Verification Requests
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Review submitted NID, qualifications, experience, and certificates before unlocking psychologist dashboards.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-muted/60 border border-border/60 gap-1">
          {(["pending", "verified", "rejected", "all"] as FilterStatus[]).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer",
                statusFilter === tab
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-muted/40 border border-border/50" />
          ))}
        </div>
      ) : submissions.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-2">
          <Clock className="w-8 h-8 text-muted-foreground mx-auto opacity-60" />
          <p className="text-sm font-semibold">No {statusFilter === "all" ? "" : statusFilter} verification requests</p>
          <p className="text-xs text-muted-foreground">
            Psychologist credential submissions will appear here for review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="text-base font-bold">{item.fullName}</h3>
                    <span
                      className={cn(
                        "text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize",
                        STATUS_BADGE[item.status] || "bg-muted text-muted-foreground",
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Submitted {new Date(item.createdAt).toLocaleDateString()} ·{" "}
                    {item.yearsOfExperience} {item.yearsOfExperience === 1 ? "year" : "years"} of experience
                  </p>
                </div>

                {item.status !== "verified" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={rejectMutation.isPending || approveMutation.isPending}
                      onClick={() => {
                        setRejectTarget(item);
                        setRejectReason("");
                      }}
                      className="text-rose-600 border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                    >
                      <XCircle className="w-4 h-4 mr-1.5" />
                      Reject
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={approveMutation.isPending || rejectMutation.isPending}
                      onClick={() => approveMutation.mutate(item.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    >
                      {approveMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 mr-1.5" />
                      )}
                      Verify Psychologist
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50">
                  <CreditCard className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">NID</p>
                    <p className="font-medium truncate">{item.nid}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50">
                  <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Phone Number</p>
                    <p className="font-medium truncate">{item.phoneNumber}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Email</p>
                    <p className="font-medium truncate">{item.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50">
                  <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Current Organization</p>
                    <p className="font-medium truncate">{item.organizationName}</p>
                  </div>
                </div>

                <div className="sm:col-span-2 flex items-center gap-2 p-2.5 rounded-xl bg-muted/40 border border-border/50">
                  <Stethoscope className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Areas of Expertise</p>
                    <p className="font-medium truncate">{item.areasOfExpertise}</p>
                  </div>
                </div>
              </div>

              {/* Uploaded Documents */}
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={item.cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>CV: {item.cvFileName}</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </a>

                <a
                  href={item.bscMscCertificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>BSc / MSc Certificate: {item.bscMscCertificateFileName}</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </a>

                <a
                  href={item.trainingCertificateUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-background hover:bg-muted text-xs font-medium transition-colors"
                >
                  <FileText className="w-3.5 h-3.5 text-primary" />
                  <span>Training Certificate: {item.trainingCertificateFileName}</span>
                  <ExternalLink className="w-3 h-3 text-muted-foreground" />
                </a>
              </div>

              {item.status === "rejected" && item.rejectionReason && (
                <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  Rejection reason: {item.rejectionReason}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Reject Reason Dialog */}
      <Dialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reject Verification Request</DialogTitle>
            <DialogDescription>
              Provide a reason for rejecting {rejectTarget?.fullName}&apos;s credentials so they can update and resubmit.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="reject-reason" className="text-xs font-semibold">
              Reason (Optional)
            </Label>
            <Input
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g. BSc/MSc certificate is unclear or NID mismatch"
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectTarget(null)}
              disabled={rejectMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={rejectMutation.isPending}
              onClick={() => {
                if (rejectTarget) {
                  rejectMutation.mutate({ id: rejectTarget.id, reason: rejectReason });
                }
              }}
            >
              {rejectMutation.isPending ? "Rejecting..." : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
