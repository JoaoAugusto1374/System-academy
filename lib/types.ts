export type Role = "admin" | "reception" | "instructor" | "student";

export type SessionUser = {
  id: number;
  name: string;
  email: string;
  role: Role;
  studentId: number | null;
};

export type EffectiveStatus = "ativa" | "vencida" | "cancelada" | "sem_matricula";

export type Plan = {
  id: number;
  name: string;
  durationDays: number;
  priceCents: number;
  description: string;
  active: number;
  students: number;
};

export type StudentRow = {
  id: number;
  name: string;
  cpf: string;
  birthDate: string | null;
  phone: string;
  email: string | null;
  joinedAt: string;
  active: number;
  notes: string | null;
  planId: number | null;
  planName: string | null;
  enrollmentId: number | null;
  startDate: string | null;
  endDate: string | null;
  status: EffectiveStatus;
  visits: number;
  lastVisit: string | null;
};

export type EnrollmentRow = {
  id: number;
  studentId: number;
  studentName: string;
  planId: number;
  planName: string;
  priceCents: number;
  durationDays: number;
  startDate: string;
  endDate: string;
  storedStatus: "active" | "cancelled";
  status: EffectiveStatus;
  renewalOf: number | null;
  createdAt: string;
  cancelledAt: string | null;
};

export type AttendanceRow = {
  id: number;
  studentId: number;
  studentName: string;
  planName: string | null;
  date: string;
  time: string;
};

export type UserRow = {
  id: number;
  name: string;
  email: string;
  role: Role;
  studentId: number | null;
  studentName: string | null;
  active: number;
  createdAt: string;
};

export type WeeklyPoint = {
  date: string;
  label: string;
  count: number;
};
