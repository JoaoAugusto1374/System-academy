import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "@/lib/password";
import { addDaysISO, todayISO } from "@/lib/date";

declare global {
  // eslint-disable-next-line no-var
  var __fitControlDb: DatabaseSync | undefined;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  cpf TEXT NOT NULL UNIQUE,
  birth_date TEXT,
  phone TEXT NOT NULL,
  email TEXT,
  joined_at TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  duration_days INTEGER NOT NULL,
  price_cents INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS enrollments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id),
  plan_id INTEGER NOT NULL REFERENCES plans(id),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
  renewal_of INTEGER REFERENCES enrollments(id),
  cancelled_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS attendance (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL REFERENCES students(id),
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  recorded_by INTEGER,
  created_at TEXT NOT NULL,
  UNIQUE (student_id, date)
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'reception', 'instructor', 'student')),
  student_id INTEGER REFERENCES students(id) ON DELETE SET NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_end ON enrollments(end_date);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(date);
CREATE INDEX IF NOT EXISTS idx_attendance_student ON attendance(student_id);
`;

type PersonSeed = {
  name: string;
  birth: string;
  phone: string;
  email: string;
  joined: number;
  notes?: string;
  enrollments: Array<{
    plan: number;
    start: number;
    end: number;
    cancelled?: number;
    renewalOf?: number;
  }>;
};

const PEOPLE: PersonSeed[] = [
  {
    name: "Ana Clara Souza",
    birth: "1998-03-12",
    phone: "(88) 99911-2030",
    email: "ana.souza@email.com",
    joined: -190,
    notes: "Prefere treinar no período da manhã.",
    enrollments: [{ plan: 3, start: -60, end: 119 }],
  },
  {
    name: "João Silva",
    birth: "1995-07-08",
    phone: "(88) 99872-4411",
    email: "joao.silva@email.com",
    joined: -120,
    enrollments: [{ plan: 1, start: -24, end: 5 }],
  },
  {
    name: "Maria Santos",
    birth: "1992-11-21",
    phone: "(88) 99654-8820",
    email: "maria.santos@email.com",
    joined: -260,
    enrollments: [{ plan: 2, start: -44, end: 45 }],
  },
  {
    name: "Marcos Pereira",
    birth: "1990-01-30",
    phone: "(88) 99923-1177",
    email: "marcos.pereira@email.com",
    joined: -95,
    notes: "Acompanhamento com o instrutor Diego.",
    enrollments: [{ plan: 1, start: -29, end: 0 }],
  },
  {
    name: "Beatriz Lima",
    birth: "2000-05-17",
    phone: "(88) 99781-3302",
    email: "beatriz.lima@email.com",
    joined: -210,
    enrollments: [{ plan: 3, start: -119, end: 60 }],
  },
  {
    name: "Carlos Eduardo",
    birth: "1988-09-02",
    phone: "(88) 99640-7712",
    email: "carlos.eduardo@email.com",
    joined: -300,
    enrollments: [{ plan: 1, start: -39, end: -10 }],
  },
  {
    name: "Fernanda Alves",
    birth: "1997-12-09",
    phone: "(88) 99902-6650",
    email: "fernanda.alves@email.com",
    joined: -80,
    enrollments: [{ plan: 2, start: -9, end: 80 }],
  },
  {
    name: "Rafael Costa",
    birth: "1994-04-25",
    phone: "(88) 99833-9145",
    email: "rafael.costa@email.com",
    joined: -150,
    enrollments: [{ plan: 1, start: -23, end: 6 }],
  },
  {
    name: "Juliana Rocha",
    birth: "1999-08-14",
    phone: "(88) 99712-5540",
    email: "juliana.rocha@email.com",
    joined: -60,
    enrollments: [{ plan: 3, start: -29, end: 150 }],
  },
  {
    name: "Pedro Henrique",
    birth: "2001-02-18",
    phone: "(88) 99655-1098",
    email: "pedro.henrique@email.com",
    joined: -220,
    enrollments: [{ plan: 1, start: -80, end: -51, cancelled: -40 }],
  },
  {
    name: "Larissa Martins",
    birth: "1996-06-06",
    phone: "(88) 99988-7421",
    email: "larissa.martins@email.com",
    joined: -140,
    enrollments: [
      { plan: 1, start: -100, end: -71 },
      { plan: 2, start: -64, end: 25, renewalOf: 0 },
    ],
  },
  {
    name: "Gabriel Nunes",
    birth: "1993-10-11",
    phone: "(88) 99827-6034",
    email: "gabriel.nunes@email.com",
    joined: -35,
    enrollments: [{ plan: 1, start: -9, end: 20 }],
  },
  {
    name: "Camila Ferreira",
    birth: "1991-03-28",
    phone: "(88) 99733-2289",
    email: "camila.ferreira@email.com",
    joined: -330,
    enrollments: [{ plan: 3, start: -149, end: 30 }],
  },
  {
    name: "Lucas Barbosa",
    birth: "1989-07-19",
    phone: "(88) 99614-8850",
    email: "lucas.barbosa@email.com",
    joined: -400,
    enrollments: [{ plan: 1, start: -49, end: -20 }],
  },
  {
    name: "Isabela Castro",
    birth: "2002-01-05",
    phone: "(88) 99906-4417",
    email: "isabela.castro@email.com",
    joined: -200,
    enrollments: [{ plan: 2, start: -87, end: 2 }],
  },
  {
    name: "Thiago Ribeiro",
    birth: "1990-11-23",
    phone: "(88) 99841-7702",
    email: "thiago.ribeiro@email.com",
    joined: -25,
    enrollments: [{ plan: 1, start: -4, end: 25 }],
  },
  {
    name: "Patrícia Gomes",
    birth: "1985-05-31",
    phone: "(88) 99768-1193",
    email: "patricia.gomes@email.com",
    joined: -45,
    enrollments: [{ plan: 3, start: -19, end: 160 }],
  },
  {
    name: "Bruno Carvalho",
    birth: "1998-09-27",
    phone: "(88) 99672-3378",
    email: "bruno.carvalho@email.com",
    joined: -70,
    enrollments: [{ plan: 1, start: -14, end: 15 }],
  },
];

const PLANS = [
  {
    name: "Mensal",
    duration_days: 30,
    price_cents: 7000,
    description: "Acesso livre à musculação e área de cardio por 30 dias.",
  },
  {
    name: "Trimestral",
    duration_days: 90,
    price_cents: 18000,
    description: "Três meses de acesso com economia de R$ 30 no período.",
  },
  {
    name: "Semestral",
    duration_days: 180,
    price_cents: 32000,
    description: "Seis meses de acesso com o melhor valor por mês.",
  },
];

function seed(db: DatabaseSync) {
  const existing = db.prepare("SELECT COUNT(*) AS total FROM users").get() as {
    total: number;
  };
  if (existing.total > 0) return;

  const today = todayISO();
  const createdAt = new Date().toISOString();

  const planIds: number[] = [];
  const insertPlan = db.prepare(
    `INSERT INTO plans (name, duration_days, price_cents, description, active, created_at)
     VALUES (?, ?, ?, ?, 1, ?)`,
  );
  for (const plan of PLANS) {
    const result = insertPlan.run(
      plan.name,
      plan.duration_days,
      plan.price_cents,
      plan.description,
      createdAt,
    );
    planIds.push(Number(result.lastInsertRowid));
  }

  const enrollmentRows: Array<{
    id: number;
    studentId: number;
    start: string;
    end: string;
    cancelled: boolean;
  }> = [];

  const insertStudent = db.prepare(
    `INSERT INTO students (name, cpf, birth_date, phone, email, joined_at, active, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
  );
  const insertEnrollment = db.prepare(
    `INSERT INTO enrollments (student_id, plan_id, start_date, end_date, status, renewal_of, cancelled_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const studentIds: number[] = [];
  PEOPLE.forEach((person, index) => {
    const cpf = `${String(110 + index).padStart(3, "0")}.${String(
      220 + index,
    ).padStart(3, "0")}.${String(330 + index).padStart(3, "0")}-${String(
      10 + (index % 80),
    ).padStart(2, "0")}`;
    const result = insertStudent.run(
      person.name,
      cpf,
      person.birth,
      person.phone,
      person.email,
      addDaysISO(today, person.joined),
      person.notes ?? null,
      createdAt,
    );
    const studentId = Number(result.lastInsertRowid);
    studentIds.push(studentId);

    const idsInOrder: number[] = [];
    person.enrollments.forEach((enrollment, order) => {
      const start = addDaysISO(today, enrollment.start);
      const end = addDaysISO(today, enrollment.end);
      const cancelled = enrollment.cancelled !== undefined;
      const result2 = insertEnrollment.run(
        studentId,
        planIds[enrollment.plan - 1],
        start,
        end,
        cancelled ? "cancelled" : "active",
        enrollment.renewalOf !== undefined
          ? idsInOrder[enrollment.renewalOf]
          : null,
        cancelled ? addDaysISO(today, enrollment.cancelled ?? 0) : null,
        createdAt,
      );
      const enrollmentId = Number(result2.lastInsertRowid);
      idsInOrder.push(enrollmentId);
      enrollmentRows.push({
        id: enrollmentId,
        studentId,
        start,
        end,
        cancelled,
      });
    });
  });

  const users = [
    {
      name: "Alice Maria",
      email: "admin@fitcontrol.com",
      password: "admin123",
      role: "admin",
      studentId: null,
    },
    {
      name: "Bruna Lima",
      email: "recepcao@fitcontrol.com",
      password: "recepcao123",
      role: "reception",
      studentId: null,
    },
    {
      name: "Diego Ramos",
      email: "instrutor@fitcontrol.com",
      password: "instrutor123",
      role: "instructor",
      studentId: null,
    },
    {
      name: "Ana Clara Souza",
      email: "aluno@fitcontrol.com",
      password: "aluno123",
      role: "student",
      studentId: studentIds[0],
    },
  ];
  const insertUser = db.prepare(
    `INSERT INTO users (name, email, password_hash, role, student_id, active, created_at)
     VALUES (?, ?, ?, ?, ?, 1, ?)`,
  );
  for (const user of users) {
    insertUser.run(
      user.name,
      user.email,
      hashPassword(user.password),
      user.role,
      user.studentId,
      createdAt,
    );
  }

  const insertAttendance = db.prepare(
    `INSERT OR IGNORE INTO attendance (student_id, date, time, recorded_by, created_at)
     VALUES (?, ?, ?, NULL, ?)`,
  );

  const validOn = (studentId: number, day: string) =>
    enrollmentRows.some(
      (row) =>
        row.studentId === studentId &&
        !row.cancelled &&
        row.start <= day &&
        row.end >= day,
    );

  const cadences = [2, 3, 2, 4, 3, 2, 5, 3, 4, 2, 3, 4, 2, 5, 3, 2, 4, 3];
  for (let offset = 29; offset >= 1; offset -= 1) {
    const day = addDaysISO(today, -offset);
    studentIds.forEach((studentId, index) => {
      if (!validOn(studentId, day)) return;
      const cadence = cadences[index % cadences.length];
      if ((offset * 7 + index * 11) % cadence !== 0) return;
      const hour = 6 + ((offset + index) % 14);
      const minute = (offset * 13 + index * 7) % 60;
      insertAttendance.run(
        studentId,
        day,
        `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
        createdAt,
      );
    });
  }

  const todayVisits: Array<[number, string]> = [
    [0, "06:52"],
    [2, "07:18"],
    [4, "08:05"],
    [6, "08:27"],
    [8, "08:52"],
    [11, "09:05"],
    [12, "09:41"],
    [15, "10:18"],
  ];
  for (const [index, time] of todayVisits) {
    const studentId = studentIds[index];
    if (validOn(studentId, today)) {
      insertAttendance.run(studentId, today, time, createdAt);
    }
  }
}

export function getDb() {
  if (globalThis.__fitControlDb) return globalThis.__fitControlDb;

  const directory = path.join(process.cwd(), "data");
  fs.mkdirSync(directory, { recursive: true });
  const database = new DatabaseSync(
    process.env.FITCONTROL_DB ?? path.join(directory, "fitcontrol.db"),
  );
  database.exec("PRAGMA journal_mode = WAL;");
  database.exec("PRAGMA foreign_keys = ON;");
  database.exec(SCHEMA);
  seed(database);

  globalThis.__fitControlDb = database;
  return database;
}
