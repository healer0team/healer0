"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarOff,
  Clock,
  GraduationCap,
  MapPin,
  Search,
  ShieldCheck,
  Star,
  Stethoscope,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { DoctorProfileData } from "@/components/features/doctors/doctor-profile-dialog";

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

function getProfessionalTags(doctor: DoctorProfileData): string[] {
  const tags: string[] = [];
  if (doctor.specialization) {
    doctor.specialization
      .split(/\s*(?:&|,|\/)\s*/)
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => {
        if (!tags.includes(part)) tags.push(part);
      });
  }
  if (Array.isArray(doctor.qualifications) && doctor.qualifications.length > 0) {
    const degree = doctor.qualifications[0]?.degree?.trim();
    if (degree && !tags.includes(degree)) {
      tags.push(degree);
    }
  }
  return tags;
}

export function PsychologistsDirectorySection() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  const [onlyAvailableToday, setOnlyAvailableToday] = useState(false);

  const {
    data: doctors = [],
    isLoading,
    isError,
  } = useQuery<DoctorProfileData[]>({
    queryKey: ["public-doctors-directory"],
    queryFn: async () => {
      const res = await apiFetch<{ data: DoctorProfileData[] } | DoctorProfileData[]>(
        "/doctors/directory"
      );
      if (Array.isArray(res)) return res;
      if (res && Array.isArray(res.data)) return res.data;
      return [];
    },
  });

  const specializations = useMemo(() => {
    const set = new Set<string>();
    doctors.forEach((doc: DoctorProfileData) => {
      if (doc.specialization) {
        set.add(doc.specialization.trim());
      }
    });
    return Array.from(set);
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    return doctors.filter((doc: DoctorProfileData) => {
      if (onlyAvailableToday && !doc.isAvailableToday) return false;
      if (
        selectedSpecialization !== "all" &&
        doc.specialization.toLowerCase() !== selectedSpecialization.toLowerCase()
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchesName = doc.name.toLowerCase().includes(q);
        const matchesSpec = doc.specialization.toLowerCase().includes(q);
        const matchesClinic = doc.hospitalAffiliation?.toLowerCase().includes(q) ?? false;
        const matchesBio = doc.bio.toLowerCase().includes(q);
        if (!matchesName && !matchesSpec && !matchesClinic && !matchesBio) {
          return false;
        }
      }
      return true;
    });
  }, [doctors, onlyAvailableToday, selectedSpecialization, searchQuery]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedSpecialization !== "all" || onlyAvailableToday;

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedSpecialization("all");
    setOnlyAvailableToday(false);
  };

  return (
    <section id="psychologists" className="py-16 sm:py-24 border-t border-border/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary">
              <Stethoscope className="w-4 h-4" />
              Registered Specialists
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              Meet our verified psychologists
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed">
              Every clinician on Healer is credential-verified. Browse all registered psychologists,
              explore their clinical focus, and open any profile to view qualifications and book.
            </p>
          </div>

          {!isLoading && !isError && (
            <div className="text-sm text-muted-foreground font-medium shrink-0">
              Showing{" "}
              <span className="text-foreground font-semibold">{filteredDoctors.length}</span> of{" "}
              <span className="text-foreground font-semibold">{doctors.length}</span>{" "}
              {doctors.length === 1 ? "psychologist" : "psychologists"}
            </div>
          )}
        </div>

        {/* Search & Filter Controls */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, specialization, or clinic..."
                className="pl-10 h-11 rounded-xl bg-card border-border text-sm"
                aria-label="Search registered psychologists"
              />
            </div>

            <button
              type="button"
              onClick={() => setOnlyAvailableToday((prev) => !prev)}
              className={cn(
                "h-11 px-4 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer",
                onlyAvailableToday
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:bg-muted/60"
              )}
            >
              On Duty Today
            </button>
          </div>

          {specializations.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedSpecialization("all")}
                className={cn(
                  "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                  selectedSpecialization === "all"
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:text-foreground"
                )}
              >
                All Specializations
              </button>
              {specializations.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  onClick={() => setSelectedSpecialization(spec)}
                  className={cn(
                    "px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer",
                    selectedSpecialization === spec
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  )}
                >
                  {spec}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Directory Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-border bg-card p-6 space-y-4 h-64"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-muted shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 w-36 rounded bg-muted" />
                    <div className="h-3 w-28 rounded bg-muted" />
                  </div>
                </div>
                <div className="space-y-2 pt-2">
                  <div className="h-3 w-full rounded bg-muted" />
                  <div className="h-3 w-4/5 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center space-y-2">
            <p className="text-base font-semibold text-foreground">
              Unable to load psychologists right now
            </p>
            <p className="text-sm text-muted-foreground">
              Please refresh the page or sign in to view the full specialist directory.
            </p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-10 text-center space-y-3">
            <p className="text-base font-semibold text-foreground">
              No psychologists match your current filters
            </p>
            <p className="text-sm text-muted-foreground">
              {hasActiveFilters
                ? "Try clearing your search or selecting another specialization."
                : "Registered psychologists will appear here once verified."}
            </p>
            {hasActiveFilters && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className="rounded-full mt-2 cursor-pointer"
              >
                Reset Filters
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredDoctors.map((doctor: DoctorProfileData) => {
              const profileHref = `/psychologists/${encodeURIComponent(doctor.profileId)}`;
              const tags = getProfessionalTags(doctor);
              const topQualification =
                Array.isArray(doctor.qualifications) && doctor.qualifications.length > 0
                  ? doctor.qualifications[0]
                  : null;

              return (
                <div
                  key={doctor.profileId}
                  className="h-full rounded-3xl border border-border bg-card p-6 flex flex-col justify-between gap-5 transition-colors hover:border-primary/50 shadow-2xs hover:shadow-md"
                >
                  <div className="space-y-4">
                    {/* Top Header: Bigger Portrait + Rating */}
                    <div className="flex items-start justify-between gap-3">
                      <Link href={profileHref} className="group block shrink-0">
                        {doctor.image ? (
                          <img
                            src={doctor.image}
                            alt={doctor.name}
                            className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover object-top border border-border"
                          />
                        ) : (
                          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center font-bold text-2xl">
                            {getInitials(doctor.name)}
                          </div>
                        )}
                      </Link>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-background border border-border text-xs font-semibold">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          <span>{doctor.averageRating}</span>
                        </div>
                        {doctor.isAvailableToday ? (
                          <span className="inline-flex items-center text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                            On Duty
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                            <CalendarOff className="w-3 h-3" />
                            Off {doctor.offDay}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Full Name (never truncated) & Specialization */}
                    <Link href={profileHref} className="group block space-y-1">
                      <div className="flex items-start gap-1.5">
                        <h3 className="text-lg font-bold text-foreground leading-snug group-hover:text-primary transition-colors">
                          {doctor.name}
                        </h3>
                        <ShieldCheck
                          className="w-4 h-4 text-primary shrink-0 mt-1"
                          aria-label="Verified Clinician"
                        />
                      </div>
                      <p className="text-xs font-medium text-primary leading-relaxed">
                        {doctor.specialization}
                      </p>
                    </Link>

                    {/* Real-world Professional Tags */}
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-medium bg-background border border-border text-foreground/85"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Clinic & Duty Meta */}
                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      {doctor.hospitalAffiliation && (
                        <p className="flex items-start gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span className="leading-relaxed">{doctor.hospitalAffiliation}</span>
                        </p>
                      )}
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {doctor.dutyStartTime} – {doctor.dutyEndTime}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="pt-4 border-t border-border/70 flex items-center justify-between gap-3">
                    {topQualification ? (
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground min-w-0">
                        <GraduationCap className="w-3.5 h-3.5 text-primary shrink-0" />
                        <span className="truncate">{topQualification.degree}</span>
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground">
                        {doctor.reviewCount} {doctor.reviewCount === 1 ? "review" : "reviews"}
                      </span>
                    )}

                    <Link
                      href={profileHref}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0"
                    >
                      View Bio
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
