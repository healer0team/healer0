import { DoctorVerificationGate } from '@/components/features/doctors/doctor-verification-gate';

export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  return (
    <DoctorVerificationGate>
      {children}
    </DoctorVerificationGate>
  );
}
