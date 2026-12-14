import { PsychologistVerificationsPanel } from '@/components/features/super-admin/psychologist-verifications-panel';

export default function SuperAdminDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Super Admin Dashboard</h1>
        <p className="text-muted-foreground">Full system access, administrator management, and psychologist verification.</p>
      </div>

      <PsychologistVerificationsPanel />
    </div>
  );
}
