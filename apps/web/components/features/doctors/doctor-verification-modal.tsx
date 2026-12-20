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
import {
  DoctorVerificationSubmission,
  submitDoctorVerification,
} from "@/lib/api/doctor";
import { FileCheck2, Loader2, ShieldCheck, Upload } from "lucide-react";

interface DoctorVerificationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultName?: string;
  defaultEmail?: string;
  existingSubmission?: DoctorVerificationSubmission | null;
}

interface FilePickerProps {
  id: string;
  label: string;
  required: boolean;
  file: File | null;
  existingFileName?: string;
  onChange: (file: File | null) => void;
}

function FilePicker({
  id,
  label,
  required,
  file,
  existingFileName,
  onChange,
}: FilePickerProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-semibold text-slate-700">
        {label} {required && <span className="text-rose-500">*</span>}
      </Label>
      <label
        htmlFor={id}
        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border border-dashed border-emerald-300/90 bg-[#edf6f2] hover:bg-[#e3f1eb] hover:border-teal-500/70 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {file || existingFileName ? (
            <FileCheck2 className="w-4 h-4 text-teal-600 shrink-0" />
          ) : (
            <Upload className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="text-xs text-slate-700 truncate">
            {file
              ? file.name
              : existingFileName
                ? `Current: ${existingFileName} (click to replace)`
                : "Upload PDF, JPG, PNG, or DOC (max 5 MB)"}
          </span>
        </div>
        <span className="text-[11px] font-semibold text-teal-700 shrink-0">
          {file || existingFileName ? "Change" : "Choose File"}
        </span>
      </label>
      <input
        id={id}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
        className="sr-only"
        onChange={(e) => onChange(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}

export function DoctorVerificationModal({
  open,
  onOpenChange,
  defaultName = "",
  defaultEmail = "",
  existingSubmission,
}: DoctorVerificationModalProps) {
  const queryClient = useQueryClient();

  const [nid, setNid] = useState("");
  const [fullName, setFullName] = useState(defaultName);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [email, setEmail] = useState(defaultEmail);
  const [organizationName, setOrganizationName] = useState("");
  const [areasOfExpertise, setAreasOfExpertise] = useState("");
  const [yearsOfExperience, setYearsOfExperience] = useState("");

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [bscMscFile, setBscMscFile] = useState<File | null>(null);
  const [trainingFile, setTrainingFile] = useState<File | null>(null);

  useEffect(() => {
    if (existingSubmission) {
      setNid(existingSubmission.nid);
      setFullName(existingSubmission.fullName);
      setPhoneNumber(existingSubmission.phoneNumber);
      setEmail(existingSubmission.email);
      setOrganizationName(existingSubmission.organizationName);
      setAreasOfExpertise(existingSubmission.areasOfExpertise);
      setYearsOfExperience(String(existingSubmission.yearsOfExperience));
    } else {
      if (defaultName) setFullName(defaultName);
      if (defaultEmail) setEmail(defaultEmail);
    }
  }, [existingSubmission, defaultName, defaultEmail, open]);

  const mutation = useMutation({
    mutationFn: (formData: FormData) => submitDoctorVerification(formData),
    onSuccess: () => {
      toast.success("Verification credentials submitted! Awaiting Super Admin review.");
      queryClient.invalidateQueries({ queryKey: ["doctor-verification-status"] });
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Failed to submit verification credentials.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!existingSubmission && (!cvFile || !bscMscFile || !trainingFile)) {
      toast.error("Please upload your CV, BSc/MSc certificate, and training completion certificate.");
      return;
    }

    const formData = new FormData();
    formData.append("nid", nid.trim());
    formData.append("fullName", fullName.trim());
    formData.append("phoneNumber", phoneNumber.trim());
    formData.append("email", email.trim());
    formData.append("organizationName", organizationName.trim());
    formData.append("areasOfExpertise", areasOfExpertise.trim());
    formData.append("yearsOfExperience", yearsOfExperience.trim());

    if (cvFile) formData.append("cv", cvFile);
    if (bscMscFile) formData.append("bscMscCertificate", bscMscFile);
    if (trainingFile) formData.append("trainingCertificate", trainingFile);

    mutation.mutate(formData);
  };

  const inputClassName =
    "bg-white text-slate-900 placeholder:text-slate-400 border-emerald-200/90 focus-visible:ring-teal-600";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="doctor-theme bg-[#f6fbf9] text-slate-900 border-emerald-200 max-w-2xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-100/80 text-teal-700 border border-teal-200/70">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900">
                Psychologist Verification
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-600">
                Submit your clinical credentials for Super Admin verification to unlock your dashboard.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="verif-nid" className="text-xs font-semibold text-slate-700">
                NID (National ID) <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="verif-nid"
                value={nid}
                onChange={(e) => setNid(e.target.value)}
                className={inputClassName}
                placeholder="Enter your National ID number"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="verif-name" className="text-xs font-semibold text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="verif-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClassName}
                placeholder="Dr. Sarah Jenkins"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="verif-phone" className="text-xs font-semibold text-slate-700">
                Phone Number <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="verif-phone"
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={inputClassName}
                placeholder="+880 1XXX-XXXXXX"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="verif-email" className="text-xs font-semibold text-slate-700">
                Email Address <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="verif-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClassName}
                placeholder="doctor@organization.org"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="verif-org" className="text-xs font-semibold text-slate-700">
              Organization Name Currently Working With <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="verif-org"
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              className={inputClassName}
              placeholder="e.g. National Institute of Mental Health / Hope Wellness Clinic"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="verif-expertise" className="text-xs font-semibold text-slate-700">
                Areas of Expertise <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="verif-expertise"
                value={areasOfExpertise}
                onChange={(e) => setAreasOfExpertise(e.target.value)}
                className={inputClassName}
                placeholder="e.g. Clinical Psychology, CBT, Trauma Therapy"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="verif-experience" className="text-xs font-semibold text-slate-700">
                Years of Experience <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="verif-experience"
                type="number"
                min={0}
                max={80}
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                className={inputClassName}
                placeholder="e.g. 5"
                required
              />
            </div>
          </div>

          <div className="space-y-3 pt-1 border-t border-emerald-200/70">
            <FilePicker
              id="verif-cv"
              label="CV (Curriculum Vitae)"
              required={!existingSubmission}
              file={cvFile}
              existingFileName={existingSubmission?.cvFileName}
              onChange={setCvFile}
            />

            <FilePicker
              id="verif-bsc-msc"
              label="BSc, MSc Certificate"
              required={!existingSubmission}
              file={bscMscFile}
              existingFileName={existingSubmission?.bscMscCertificateFileName}
              onChange={setBscMscFile}
            />

            <FilePicker
              id="verif-training"
              label="Training Completion Certificate"
              required={!existingSubmission}
              file={trainingFile}
              existingFileName={existingSubmission?.trainingCertificateFileName}
              onChange={setTrainingFile}
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={mutation.isPending}
              className="bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50 hover:text-slate-900"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              {mutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : existingSubmission ? (
                "Update & Resubmit Verification"
              ) : (
                "Submit for Verification"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
