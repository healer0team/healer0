"use client";

import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Calendar,
  ClipboardCheck,
  HeartHandshake,
  Lock,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { HealerLogo } from "@/components/layout/healer-logo";
import { useSession } from "@/lib/auth-client";
import { PsychologistsDirectorySection } from "@/components/features/landing/psychologists-directory-section";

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

const CARE_JOURNEY_STEPS = [
  {
    step: "01",
    title: "Daily Mood & Clinical Screening",
    description: "Track emotional patterns, journal privately, and complete structured clinical assessments.",
    icon: Activity,
  },
  {
    step: "02",
    title: "24/7 AI Counseling Sanctuary",
    description: "Immediate, empathetic conversational support in a calm, judgment-free space.",
    icon: MessageSquareHeart,
  },
  {
    step: "03",
    title: "Verified Psychologist Consultations",
    description: "Book 45-minute sessions with credentialed specialists and maintain continuity of care.",
    icon: Stethoscope,
  },
  {
    step: "04",
    title: "Privacy-First Clinical Research",
    description: "Contribute anonymously to mental health studies with granular consent controls.",
    icon: Users,
  },
];

const CLINICAL_CAPABILITIES = [
  {
    title: "Clinical Assessments",
    description: "Structured self-evaluations to help you and your clinician understand symptoms clearly.",
    icon: ClipboardCheck,
  },
  {
    title: "Private Journaling",
    description: "A daily reflective space tied to your mood timeline, kept strictly under your control.",
    icon: BookOpen,
  },
  {
    title: "Direct Clinician Messaging",
    description: "Encrypted follow-ups and care coordination between scheduled therapy sessions.",
    icon: HeartHandshake,
  },
  {
    title: "Granular Privacy Controls",
    description: "Explicit consent management for every record, session note, and research study.",
    icon: Lock,
  },
];

export default function LandingPage() {
  const { data: session } = useSession();

  const isSignedIn = Boolean(session?.user);
  const dashboardHref = getDashboardPath(getUserRole(session?.user));

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link href="/" aria-label="Healer home" className="flex items-center hover:opacity-90 transition-opacity">
            <HealerLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-muted-foreground">
            <a href="#psychologists" className="hover:text-foreground transition-colors">
              Psychologists
            </a>
            <a href="#care" className="hover:text-foreground transition-colors">
              Care &amp; Tools
            </a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">
              How It Works
            </a>
            <a href="#roles" className="hover:text-foreground transition-colors">
              For Clinicians
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            {isSignedIn ? (
              <Link href={dashboardHref}>
                <Button className="rounded-full h-9 sm:h-10 px-4 sm:px-5 text-xs sm:text-sm font-semibold gap-1.5 cursor-pointer">
                  <span className="hidden sm:inline">My Dashboard</span>
                  <span className="sm:hidden">Dashboard</span>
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
                  <Button className="rounded-full h-9 sm:h-10 px-4 sm:px-5 text-xs sm:text-sm font-semibold cursor-pointer">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-primary/8 via-primary/3 to-transparent"
          />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6 sm:space-y-8">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs sm:text-sm font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Verified Mental Healthcare &amp; Clinical Platform</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.08]">
                  Thoughtful mental healthcare, built for real healing.
                </h1>

                <p className="text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                  Healer brings together board-verified psychologists, evidence-based clinical
                  assessments, and 24/7 private counseling support in one calm, encrypted space.
                </p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                  <a href="#psychologists">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto rounded-full h-12 px-7 text-sm sm:text-base font-semibold gap-2 cursor-pointer"
                    >
                      Browse Psychologists
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </a>
                  {isSignedIn ? (
                    <Link href={dashboardHref}>
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto rounded-full h-12 px-7 text-sm sm:text-base font-medium cursor-pointer"
                      >
                        Go to My Dashboard
                      </Button>
                    </Link>
                  ) : (
                    <Link href="/sign-up">
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full sm:w-auto rounded-full h-12 px-7 text-sm sm:text-base font-medium cursor-pointer"
                      >
                        Create Private Account
                      </Button>
                    </Link>
                  )}
                </div>

                {/* Trust Pillars */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border/70">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">Verified</p>
                    <p className="text-xs text-muted-foreground">Licensed specialists</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">Private</p>
                    <p className="text-xs text-muted-foreground">Consent-first records</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">24/7 Support</p>
                    <p className="text-xs text-muted-foreground">AI counseling space</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-foreground">45-Min</p>
                    <p className="text-xs text-muted-foreground">Focused consultations</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Structured Care Overview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 shadow-sm space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-border/70">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                        Continuity of Care
                      </p>
                      <h2 className="text-lg font-bold text-foreground mt-0.5">
                        One unified clinical space
                      </h2>
                    </div>
                    <Sparkles className="w-5 h-5 text-primary shrink-0" />
                  </div>

                  <div className="space-y-3.5">
                    {CARE_JOURNEY_STEPS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.step}
                          className="p-3.5 rounded-2xl border border-border/70 bg-background/60 flex items-start gap-3.5"
                        >
                          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] font-bold text-primary">{item.step}</span>
                              <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Registered Psychologists Directory Section */}
        <PsychologistsDirectorySection />

        {/* Care & Clinical Capabilities */}
        <section id="care" className="py-16 sm:py-24 border-t border-border/60 bg-card/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
                <Activity className="w-4 h-4" />
                Care &amp; Tools
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Support between every session
              </h2>
              <p className="text-base text-muted-foreground leading-relaxed">
                Mental wellness does not happen only during an appointment. Healer gives you calm,
                evidence-aligned tools for daily reflection alongside professional care.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {CLINICAL_CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-3xl border border-border bg-card p-6 space-y-3.5"
                  >
                    <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-foreground">{cap.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Ecosystem Roles Section */}
        <section id="roles" className="py-16 sm:py-24 border-t border-border/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
                <Users className="w-4 h-4" />
                Built For Everyone Involved
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Patients, psychologists, and researchers—connected safely
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-7 rounded-3xl bg-card border border-border space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold tracking-tight">For Patients</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Book consultations with verified psychologists, complete assessments, track daily
                  moods, and access 24/7 AI counseling from a single calming interface.
                </p>
              </div>

              <div className="p-7 rounded-3xl bg-card border border-border space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold tracking-tight">For Psychologists</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Manage your schedule, duty hours, session notes, prescriptions, and patient
                  follow-ups inside a dedicated, verification-backed clinical workspace.
                </p>
              </div>

              <div className="p-7 rounded-3xl bg-primary text-primary-foreground space-y-4">
                <div className="w-11 h-11 rounded-2xl bg-primary-foreground/15 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold tracking-tight">For Researchers</h3>
                <p className="text-sm opacity-90 leading-relaxed">
                  Build isolated clinical study groups, recruit anonymous participants, and collect
                  structured survey data with strict privacy and consent compliance.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-16 sm:py-24 border-t border-border/60 bg-card/30">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
                <Calendar className="w-4 h-4" />
                How It Works
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                Getting started takes less than two minutes
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Step 01
                </span>
                <h3 className="text-lg font-bold text-foreground">Create your private space</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Sign up securely as a patient, psychologist, or researcher. Your data and
                  consents remain under your control from day one.
                </p>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Step 02
                </span>
                <h3 className="text-lg font-bold text-foreground">Explore verified specialists</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Filter registered psychologists by specialization, duty hours, and clinical
                  background, then open their full profile to review credentials.
                </p>
              </div>

              <div className="rounded-3xl border border-border bg-card p-6 sm:p-7 space-y-3">
                <span className="text-xs font-bold uppercase tracking-widest text-primary">
                  Step 03
                </span>
                <h3 className="text-lg font-bold text-foreground">Begin guided care</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Schedule your 45-minute consultation, message your clinician, and use daily mood
                  and counseling tools to support lasting progress.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="py-16 sm:py-24 border-t border-border/60">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 text-center space-y-6">
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground">
                Ready to take the first step?
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
                Explore our registered psychologists or create your private Healer account to
                access counseling, clinical assessments, and guided care.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <a href="#psychologists" className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto rounded-full h-12 px-7 text-sm sm:text-base font-medium cursor-pointer"
                  >
                    View All Psychologists
                  </Button>
                </a>
                <Link href={isSignedIn ? dashboardHref : "/sign-up"} className="w-full sm:w-auto">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto rounded-full h-12 px-7 text-sm sm:text-base font-semibold gap-2 cursor-pointer"
                  >
                    {isSignedIn ? "Open My Dashboard" : "Get Started Free"}
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/70 py-10 bg-background">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <HealerLogo size="sm" />
            <span className="text-xs text-muted-foreground">
              Mental healthcare, connected.
            </span>
          </div>

          <div className="flex items-center gap-6 text-xs sm:text-sm text-muted-foreground">
            <a href="#psychologists" className="hover:text-foreground transition-colors">
              Psychologists
            </a>
            <a href="#care" className="hover:text-foreground transition-colors">
              Care &amp; Tools
            </a>
            <Link href="/sign-in" className="hover:text-foreground transition-colors">
              Sign In
            </Link>
            <Link href="/sign-up" className="hover:text-foreground transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
