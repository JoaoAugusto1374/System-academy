import { getDb } from "@/lib/db";
import { addDaysISO, lastNDays, todayISO, weekdayShort } from "@/lib/date";
import type {
  AttendanceRow,
  EnrollmentRow,
  Plan,
  StudentRow,
  UserRow,
  WeeklyPoint,
} from "@/lib/types";

const STATUS_CASE = `
  CASE
    WHEN e.id IS NULL THEN 'sem_matricula'
    WHEN e.status = 'cancelled' THEN 'cancelada'
    WHEN e.end_date < date('now', 'localtime') THEN 'vencida'
    ELSE 'ativa'
  END
`;

const LATEST_ENROLLMENT_JOIN = `
  LEFT JOIN enrollments e ON e.id = (
    SELECT id FROM enrollments
    WHERE student_id = s.id
    ORDER BY start_date DESC, id DESC
    LIMIT 1
  )
  LEFT JOIN plans p ON p.id = e.plan_id
`;

export function listStudents(search = "") {
  const term = `%${search.trim().toLowerCase()}%`;
  const rows = getDb()
    .prepare(
      `SELECT s.id, s.name, s.cpf, s.birth_date AS birthDate, s.phone,
              s.email, s.joined_at AS joinedAt, s.active, s.notes,
              p.id AS planId, p.name AS planName,
              e.id AS enrollmentId, e.start_date AS startDate, e.end_date AS endDate,
              ${STATUS_CASE} AS status,
              (SELECT COUNT(*) FROM attendance a WHERE a.student_id = s.id) AS visits,
              (SELECT MAX(a.date) FROM attendance a WHERE a.student_id = s.id) AS lastVisit
       FROM students s
       ${LATEST_ENROLLMENT_JOIN}
       WHERE (? = '%%' OR lower(s.name) LIKE ? OR s.cpf LIKE ? OR s.phone LIKE ?)
       ORDER BY s.name COLLATE NOCASE`,
    )
    .all(term, term, term, term) as unknown as StudentRow[];
  return rows;
}

export function getStudent(id: number) {
  const row = getDb()
    .prepare(
      `SELECT s.id, s.name, s.cpf, s.birth_date AS birthDate, s.phone,
              s.email, s.joined_at AS joinedAt, s.active, s.notes,
              p.id AS planId, p.name AS planName,
              e.id AS enrollmentId, e.start_date AS startDate, e.end_date AS endDate,
              ${STATUS_CASE} AS status,
              (SELECT COUNT(*) FROM attendance a WHERE a.student_id = s.id) AS visits,
              (SELECT MAX(a.date) FROM attendance a WHERE a.student_id = s.id) AS lastVisit
       FROM students s
       ${LATEST_ENROLLMENT_JOIN}
       WHERE s.id = ?`,
    )
    .get(id) as unknown as StudentRow | undefined;
  return row ?? null;
}

export function listPlans() {
  const rows = getDb()
    .prepare(
      `SELECT p.id, p.name, p.duration_days AS durationDays, p.price_cents AS priceCents,
              p.description, p.active,
              (SELECT COUNT(DISTINCT e.student_id) FROM enrollments e
               WHERE e.plan_id = p.id AND e.status = 'active'
                 AND e.end_date >= date('now', 'localtime')) AS students
       FROM plans p
       ORDER BY p.price_cents`,
    )
    .all() as unknown as Plan[];
  return rows;
}

export function getPlan(id: number) {
  const row = getDb()
    .prepare(
      `SELECT p.id, p.name, p.duration_days AS durationDays, p.price_cents AS priceCents,
              p.description, p.active, 0 AS students
       FROM plans p WHERE p.id = ?`,
    )
    .get(id) as unknown as Plan | undefined;
  return row ?? null;
}

export function activePlans() {
  return getDb()
    .prepare(
      `SELECT id, name, duration_days AS durationDays, price_cents AS priceCents,
              description, active, 0 AS students
       FROM plans WHERE active = 1 ORDER BY price_cents`,
    )
    .all() as unknown as Plan[];
}

export function activeStudentOptions() {
  return getDb()
    .prepare(
      `SELECT id, name FROM students WHERE active = 1 ORDER BY name COLLATE NOCASE`,
    )
    .all() as unknown as Array<{ id: number; name: string }>;
}

export function listEnrollments() {
  const rows = getDb()
    .prepare(
      `SELECT e.id, e.student_id AS studentId, s.name AS studentName,
              e.plan_id AS planId, p.name AS planName,
              p.price_cents AS priceCents, p.duration_days AS durationDays,
              e.start_date AS startDate, e.end_date AS endDate,
              e.status AS storedStatus, ${STATUS_CASE} AS status,
              e.renewal_of AS renewalOf, e.created_at AS createdAt,
              e.cancelled_at AS cancelledAt
       FROM enrollments e
       JOIN students s ON s.id = e.student_id
       JOIN plans p ON p.id = e.plan_id
       ORDER BY e.start_date DESC, e.id DESC`,
    )
    .all() as unknown as EnrollmentRow[];
  return rows;
}

export function listStudentEnrollments(studentId: number) {
  return listEnrollments().filter((row) => row.studentId === studentId);
}

export function getEnrollment(id: number) {
  const rows = listEnrollments();
  return rows.find((row) => row.id === id) ?? null;
}

export function currentEnrollment(studentId: number) {
  return listStudentEnrollments(studentId)[0] ?? null;
}

export function listAttendance(options: {
  from: string;
  to: string;
  studentId?: number;
  limit?: number;
}) {
  const params: Array<string | number> = [options.from, options.to];
  let filter = "";
  if (options.studentId) {
    filter = "AND a.student_id = ?";
    params.push(options.studentId);
  }
  if (options.limit) {
    params.push(options.limit);
  }
  const rows = getDb()
    .prepare(
      `SELECT a.id, a.student_id AS studentId, s.name AS studentName,
              p.name AS planName, a.date, a.time
       FROM attendance a
       JOIN students s ON s.id = a.student_id
       LEFT JOIN enrollments e ON e.id = (
         SELECT id FROM enrollments WHERE student_id = s.id
         ORDER BY start_date DESC, id DESC LIMIT 1
       )
       LEFT JOIN plans p ON p.id = e.plan_id
       WHERE a.date BETWEEN ? AND ? ${filter}
       ORDER BY a.date DESC, a.time DESC
       ${options.limit ? "LIMIT ?" : ""}`,
    )
    .all(...params) as unknown as AttendanceRow[];
  return rows;
}

export function weeklyFrequency(days = 7): WeeklyPoint[] {
  const today = todayISO();
  const start = addDaysISO(today, -(days - 1));
  const rows = getDb()
    .prepare(
      `SELECT date, COUNT(*) AS total FROM attendance
       WHERE date BETWEEN ? AND ?
       GROUP BY date`,
    )
    .all(start, today) as unknown as Array<{ date: string; total: number }>;
  const counts = new Map(rows.map((row) => [row.date, Number(row.total)]));
  return lastNDays(days, today).map((date) => ({
    date,
    label: weekdayShort(date),
    count: counts.get(date) ?? 0,
  }));
}

export function dashboardData() {
  const db = getDb();
  const today = todayISO();
  const limit = addDaysISO(today, 7);
  const activeStudents = db
    .prepare(
      `SELECT COUNT(DISTINCT student_id) AS total FROM enrollments
       WHERE status = 'active' AND end_date >= ?`,
    )
    .get(today) as { total: number };
  const totalStudents = db
    .prepare(`SELECT COUNT(*) AS total FROM students WHERE active = 1`)
    .get() as { total: number };
  const presentToday = db
    .prepare(`SELECT COUNT(*) AS total FROM attendance WHERE date = ?`)
    .get(today) as { total: number };
  const pendingRenewals = db
    .prepare(
      `SELECT COUNT(*) AS total FROM enrollments
       WHERE status = 'active' AND end_date >= ? AND end_date <= ?`,
    )
    .get(today, limit) as { total: number };

  return {
    activeStudents: Number(activeStudents.total),
    totalStudents: Number(totalStudents.total),
    presentToday: Number(presentToday.total),
    pendingRenewals: Number(pendingRenewals.total),
    todayAttendance: listAttendance({ from: today, to: today, limit: 6 }),
    weekly: weeklyFrequency(7),
    plans: listPlans(),
    students: activeStudentOptions(),
  };
}

export function userRows() {
  const rows = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.student_id AS studentId,
              s.name AS studentName, u.active, u.created_at AS createdAt
       FROM users u
       LEFT JOIN students s ON s.id = u.student_id
       ORDER BY
         CASE u.role WHEN 'admin' THEN 0 WHEN 'reception' THEN 1
              WHEN 'instructor' THEN 2 ELSE 3 END,
         u.name COLLATE NOCASE`,
    )
    .all() as unknown as UserRow[];
  return rows;
}

export function attendanceRanking(from: string, to: string) {
  const rows = getDb()
    .prepare(
      `SELECT s.id, s.name, s.phone, p.name AS planName,
              ${STATUS_CASE} AS status,
              COUNT(a.id) AS total, MAX(a.date) AS lastVisit
       FROM students s
       ${LATEST_ENROLLMENT_JOIN}
       LEFT JOIN attendance a ON a.student_id = s.id AND a.date BETWEEN ? AND ?
       GROUP BY s.id
       ORDER BY total DESC, s.name COLLATE NOCASE`,
    )
    .all(from, to) as unknown as Array<{
    id: number;
    name: string;
    phone: string;
    planName: string | null;
    status: StudentRow["status"];
    total: number;
    lastVisit: string | null;
  }>;
  return rows;
}

export function studentFrequencySummary(studentId: number, from: string, to: string) {
  const row = getDb()
    .prepare(
      `SELECT COUNT(*) AS total, MAX(date) AS lastVisit
       FROM attendance WHERE student_id = ? AND date BETWEEN ? AND ?`,
    )
    .get(studentId, from, to) as { total: number; lastVisit: string | null };
  return {
    total: Number(row.total),
    lastVisit: row.lastVisit ?? null,
  };
}
