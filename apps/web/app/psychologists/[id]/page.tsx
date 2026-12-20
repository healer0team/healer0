"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Calendar,
  CalendarOff,
  Clock,
  GraduationCap,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { HealerLogo } from "@/components/layout/healer-logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import type {
  DoctorProfileData,
  DoctorQualificationItem,
  DoctorReviewItem,
} from "@/components/features/doctors/doctor-profile-dialog";

function getUserRole(user: unknown): string | undefined {
  if (typeof user === "object" && user !== null && "role" in user) {
    const role = (user as { role?: unknown }).role;
    return typeof role === "string" ? role : undefined;
  }
  return undefined;
}

function getDashboardPath(role?: string): string {
  switch (role) {
    case "super_admin":
      return "/super-admin";
    case "admin":
      return "/admin";
    case "doctor":
      return "/doctor";
    case "researcher":
      return "/researcher";
    default:
      return "/patient";
  }
}

function getInitials(name: string): string {
  return (
    name
      .replace(/^Dr\.\s*/i, "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || "")
      .join("")
      .toUpperCase() || "DR"
  );
}

export default function PublicPsychologistProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: session } = useSession();

  const isSignedIn = Boolean(session?.user);
  const dashboardHref = getDashboardPath(getUserRole(session?.user));

  const {
    data: doctor,
    isLoading,
    isError,
  } = useQuery<DoctorProfileData | null>({
    queryKey: ["public-psychologist", id],
    queryFn: async () => {
      const res = await apiFetch<{ data: DoctorProfileData } | DoctorProfileData>(
        `/doctors/${encodeURIComponent(id)}/public`
      );
      if (res && typeof res === "object" && "data" in res) {
        return res.data;
      }
      return (res as DoctorProfileData) ?? null;
    },
    retry: false,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Healer home" className="flex items-center hover:opacity-90 transition-opacity">
            <HealerLogo size="md" />
          </Link>

          <nav className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            {isSignedIn ? (
              <Link href={dashboardHref}>
                <Button className="rounded-full h-9 px-4 sm:px-5 text-xs sm:text-sm font-semibold gap-1.5 cursor-pointer">
                  <span>My Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-2"
                >
                  Sign In
                </Link>
                <Link href="/sign-up">
                  <Button className="rounded-full h-9 px-4 sm:px-5 text-xs sm:text-sm font-semibold cursor-pointer">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="mb-6">
          <Link
            href="/#psychologists"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to all psychologists</span>
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-muted" />
                <div className="space-y-2 flex-1">
                  <div className="h-6 w-56 rounded-lg bg-muted" />
                  <div className="h-4 w-40 rounded-lg bg-muted" />
                  <div className="h-4 w-64 rounded-lg bg-muted" />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="h-24 rounded-2xl border border-border bg-card" />
              <div className="h-24 rounded-2xl border border-border bg-card" />
              <div className="h-24 rounded-2xl border border-border bg-card" />
            </div>
          </div>
        ) : isError || !doctor ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-muted text-muted-foreground flex items-center justify-center mx-auto">
              <Stethoscope className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-tight">Psychologist profile not found</h1>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                The specialist profile you are looking for may have been updated or is currently unavailable.
              </p>
            </div>
            <Link href="/#psychologists">
              <Button variant="outline" className="rounded-full mt-2 cursor-pointer">
                Browse Registered Psychologists
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Hero Profile Card */}
            <section className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
                  {doctor.image ? (
                    <img
                      src={doctor.image}
                      alt={doctor.name}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-2xl shrink-0">
                      {getInitials(doctor.name)}
                    </div>
                  )}

                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                        {doctor.name}
                      </h1>
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified Clinician
                      </span>
                    </div>

                    <p className="text-sm sm:text-base font-medium text-primary">
                      {doctor.specialization}
                    </p>

                    {doctor.hospitalAffiliation && (
                      <p className="text-sm text-muted-foreground flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span>{doctor.hospitalAffiliation}</span>
                      </p>
                    )}

                    <div className="flex items-center gap-4 pt-1 flex-wrap text-xs">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-background border border-border font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{doctor.averageRating}</span>
                        <span className="text-muted-foreground font-normal">
                          ({doctor.reviewCount} {doctor.reviewCount === 1 ? "review" : "reviews"})
                        </span>
                      </span>

                      {doctor.isAvailableToday ? (
                        <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          On Duty Today
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground font-medium">
                          <CalendarOff className="w-3.5 h-3.5" />
                          Off Today ({doctor.offDay})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
                  {isSignedIn ? (
                    <>
                      <Link href="/patient/doctors">
                        <Button className="w-full rounded-full px-6 font-semibold gap-2 cursor-pointer">
                          <Calendar className="w-4 h-4" />
                          Book Consultation
                        </Button>
                      </Link>
                      <Link href={`/patient/messages?doctorId=${encodeURIComponent(doctor.doctorId)}`}>
                        <Button variant="outline" className="w-full rounded-full px-6 gap-2 cursor-pointer">
                          <MessageSquare className="w-4 h-4 text-primary" />
                          Send Message
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/sign-up">
                        <Button className="w-full rounded-full px-6 font-semibold gap-2 cursor-pointer">
                          <Calendar className="w-4 h-4" />
                          Book Consultation
                        </Button>
                      </Link>
                      <Link href="/sign-in">
                        <Button variant="outline" className="w-full rounded-full px-6 gap-2 cursor-pointer">
                          Sign In to Message
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Clinical Schedule & Accreditation Grid */}
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-border bg-card space-y-1.5">
                <span className="text-[11px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-primary" /> Duty Hours
                </span>
                <p className="text-base font-semibold text-foreground">
                  {doctor.dutyStartTime} – {doctor.dutyEndTime}
                </p>
                <p className="text-xs text-muted-foreground">Standard 45-minute sessions</p>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-card space-y-1.5">
                <span className="text-[11px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-primary" /> Weekly Schedule
                </span>
                <p className="text-base font-semibold text-foreground">6 Days / Week</p>
                <p className="text-xs text-muted-foreground">Off every {doctor.offDay}</p>
              </div>

              <div className="p-5 rounded-2xl border border-border bg-card space-y-1.5">
                <span className="text-[11px] uppercase font-bold tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-primary" /> Clinical License
                </span>
                <p className="text-base font-semibold text-foreground truncate">
                  {doctor.licenseNumber}
                </p>
                <p className="text-xs text-muted-foreground">Verified Licensing Board</p>
              </div>
            </section>

            {/* Bio & Qualifications */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <section className="lg:col-span-3 rounded-3xl border border-border bg-card p-6 sm:p-7 space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-primary" />
                  Clinical Focus & Background
                </h2>
                <p className="text-sm sm:text-base text-foreground/90 leading-relaxed whitespace-pre-line">
                  {doctor.bio}
                </p>
              </section>

              <section className="lg:col-span-2 rounded-3xl border border-border bg-card p-6 sm:p-7 space-y-4">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-primary" />
                  Verified Qualifications
                </h2>
                {Array.isArray(doctor.qualifications) && doctor.qualifications.length > 0 ? (
                  <div className="space-y-2.5">
                    {doctor.qualifications.map((q: DoctorQualificationItem) => (
                      <div
                        key={q.id}
                        className="p-3.5 rounded-2xl border border-border bg-background/60 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-semibold text-foreground">{q.degree}</p>
                          <p className="text-xs text-muted-foreground">{q.institution}</p>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-lg bg-muted text-xs font-semibold text-foreground shrink-0">
                          {q.year}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Verified clinical credentials on file with Healer.
                  </p>
                )}
              </section>
            </div>

            {/* Patient Reviews */}
            <section className="rounded-3xl border border-border bg-card p-6 sm:p-7 space-y-4">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  Patient Feedback & Verified Reviews
                </h2>
                <span className="text-xs text-muted-foreground font-medium">
                  {doctor.reviewCount} total verified {doctor.reviewCount === 1 ? "review" : "reviews"}
                </span>
              </div>

              {!Array.isArray(doctor.recentReviews) || doctor.recentReviews.length === 0 ? (
                <div className="p-6 rounded-2xl border border-border/70 bg-background/40 text-center text-sm text-muted-foreground">
                  No public reviews yet for this specialist.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {doctor.recentReviews.map((rev: DoctorReviewItem) => {
                    const dateStr = rev.createdAt
                      ? format(new Date(rev.createdAt), "MMM d, yyyy")
                      : "Recent consultation";

                    return (
                      <div
                        key={rev.id}
                        className="p-4 rounded-2xl border border-border bg-background/60 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold">
                              {rev.patientName[0] || "P"}
                            </div>
                            <span className="text-sm font-semibold text-foreground">
                              {rev.patientName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  "w-3.5 h-3.5",
                                  i < rev.rating
                                    ? "fill-amber-500 text-amber-500"
                                    : "text-muted-foreground/30"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                        <p className="text-[11px] text-muted-foreground/80">{dateStr}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
