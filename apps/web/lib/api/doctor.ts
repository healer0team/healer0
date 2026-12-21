const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || '';

async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}/api${endpoint}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  return res.json();
}

// Doctor Overview
export function fetchDoctorOverview() {
  return apiFetch<{ data: any }>('/doctors/overview');
}

// Doctor Profile
export function fetchDoctorProfile() {
  return apiFetch<{ data: any }>('/doctors/profile');
}

export function updateDoctorProfile(data: any) {
  return apiFetch<{ data: any }>('/doctors/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function updateDoctorSettings(data: any) {
  return apiFetch<{ data: any }>('/doctors/settings', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export function addDoctorQualification(data: { degree: string; institution: string; year: number }) {
  return apiFetch<{ data: any }>('/doctors/qualifications', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function fetchDoctorReviews() {
  return apiFetch<{ data: any[] }>('/doctors/reviews');
}

// Appointments
export function fetchAppointments(status?: string) {
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  params.set('role', 'doctor');
  return apiFetch<{ data: any[] }>(`/appointments?${params.toString()}`);
}

export function fetchAppointmentById(id: string) {
  return apiFetch<any>(`/appointments/${id}`);
}

export function updateAppointmentStatus(id: string, status: string) {
  return apiFetch<{ data: any }>(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function acceptAppointment(id: string) {
  return apiFetch<{ data: any }>(`/appointments/${id}/accept`, {
    method: 'PATCH',
  });
}

export function declineAppointment(id: string, reason?: string) {
  return apiFetch<{ data: any }>(`/appointments/${id}/decline`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
}

export function cancelDoctorAppointment(id: string, reason?: string) {
  return apiFetch<{ data: any }>(`/appointments/${id}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
}

// Counseling
export function fetchCounselingSessions() {
  return apiFetch<{ data: any[] }>('/counseling/sessions?role=doctor');
}

export function updateCounselingStatus(id: string, status: string, notes?: string) {
  return apiFetch<{ data: any }>(`/counseling/sessions/${id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, notes }),
  });
}

// Patients
export function fetchPatientRecords(risk?: string) {
  const query = risk ? `?risk=${risk}` : '';
  return apiFetch<{ data: any[] }>(`/patients${query}`);
}

export function updatePatientRisk(id: string, riskLevel: string, notes?: string) {
  return apiFetch<{ data: any }>(`/patients/${id}/risk`, {
    method: 'PATCH',
    body: JSON.stringify({ riskLevel, notes }),
  });
}

// Session Notes
export function fetchSessionNotes() {
  return apiFetch<{ data: any[] }>('/sessions/notes');
}

export function createSessionNote(data: any) {
  return apiFetch<{ data: any }>('/sessions/notes', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Prescriptions
export function fetchPrescriptions() {
  return apiFetch<{ data: any[] }>('/sessions/prescriptions');
}

export function createPrescription(data: any) {
  return apiFetch<{ data: any }>('/sessions/prescriptions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// Psychologist Verification
export type DoctorVerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface DoctorVerificationSubmission {
  id: string;
  doctorId: string;
  userId: string;
  nid: string;
  fullName: string;
  phoneNumber: string;
  email: string;
  organizationName: string;
  areasOfExpertise: string;
  yearsOfExperience: number;
  cvFileName: string;
  cvFileType: string;
  cvUrl: string;
  bscMscCertificateFileName: string;
  bscMscCertificateFileType: string;
  bscMscCertificateUrl: string;
  trainingCertificateFileName: string;
  trainingCertificateFileType: string;
  trainingCertificateUrl: string;
  status: 'pending' | 'verified' | 'rejected';
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  accountUser?: {
    id: string;
    name: string;
    email: string;
    image: string | null;
    createdAt: string;
  } | null;
}

export interface DoctorVerificationStatusResponse {
  verificationStatus: DoctorVerificationStatus;
  submission: DoctorVerificationSubmission | null;
}

export function fetchDoctorVerificationStatus() {
  return apiFetch<{ data: DoctorVerificationStatusResponse }>('/doctors/verification');
}

export async function submitDoctorVerification(formData: FormData) {
  const res = await fetch(`${BASE_URL}/api/doctors/verification`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!res.ok) {
    if (res.status === 413) {
      throw new Error(
        'Uploaded files exceed the 4.5 MB total request limit. Please use smaller or compressed PDFs/images.'
      );
    }
    const error = await res
      .json()
      .catch(() => ({ message: `Verification submission failed (HTTP ${res.status})` }));
    throw new Error(error.message || `API error: ${res.status}`);
  }

  return res.json() as Promise<{ data: DoctorVerificationSubmission }>;
}

// Super Admin Verification Management
export function fetchAdminDoctorVerifications(status?: string) {
  const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  return apiFetch<{ data: DoctorVerificationSubmission[] }>(`/doctors/admin/verifications${query}`);
}

export function approveDoctorVerification(id: string) {
  return apiFetch<{ data: DoctorVerificationSubmission }>(`/doctors/admin/verifications/${id}/approve`, {
    method: 'PATCH',
  });
}

export function rejectDoctorVerification(id: string, reason?: string) {
  return apiFetch<{ data: DoctorVerificationSubmission }>(`/doctors/admin/verifications/${id}/reject`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
}
