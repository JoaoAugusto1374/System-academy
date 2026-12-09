"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import {
  destroySession,
  createSession,
  requireRole,
} from "@/lib/session";
import { verifyPassword, hashPassword } from "@/lib/password";
import { addDaysISO, nowTime, todayISO } from "@/lib/date";
import { parsePriceToCents } from "@/lib/format";
import { getEnrollment, getPlan } from "@/lib/data";
import type { Role } from "@/lib/types";

const ROLES: Role[] = ["admin", "reception", "instructor", "student"];

function field(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function numberField(form: FormData, name: string) {
  const value = Number(field(form, name));
  return Number.isFinite(value) ? value : 0;
}

function go(path: string, key: "ok" | "erro", message: string): never {
  redirect(`${path}?${key}=${encodeURIComponent(message)}`);
}

function isDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function revalidateAll() {
  revalidatePath("/dashboard");
  revalidatePath("/alunos");
  revalidatePath("/matriculas");
  revalidatePath("/frequencia");
  revalidatePath("/planos");
  revalidatePath("/relatorios");
  revalidatePath("/minha-area");
}

export async function loginAction(form: FormData) {
  const email = field(form, "email").toLowerCase();
  const password = field(form, "password");

  if (!email || !password) {
    go("/login", "erro", "Informe e-mail e senha para entrar.");
  }

  const row = getDb()
    .prepare(
      `SELECT id, password_hash AS passwordHash, role FROM users
       WHERE email = ? AND active = 1`,
    )
    .get(email) as
    | { id: number; passwordHash: string; role: Role }
    | undefined;

  if (!row || !verifyPassword(password, row.passwordHash)) {
    go("/login", "erro", "E-mail ou senha inválidos. Verifique os dados.");
  }

  await createSession(Number(row.id));
  if (row.role === "student") redirect("/minha-area");
  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function createStudentAction(form: FormData) {
  await requireRole(["admin", "reception"]);
  const name = field(form, "name");
  const cpf = field(form, "cpf");
  const phone = field(form, "phone");
  const birthDate = field(form, "birthDate");
  const email = field(form, "email");
  const notes = field(form, "notes");
  const joinedAt = field(form, "joinedAt") || todayISO();

  if (!name || !cpf || !phone) {
    go("/alunos", "erro", "Nome, CPF e telefone são obrigatórios.");
  }
  if (birthDate && !isDate(birthDate)) {
    go("/alunos", "erro", "Data de nascimento inválida.");
  }
  if (!isDate(joinedAt)) {
    go("/alunos", "erro", "Data de entrada inválida.");
  }

  try {
    getDb()
      .prepare(
        `INSERT INTO students (name, cpf, birth_date, phone, email, joined_at, active, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
      )
      .run(
        name,
        cpf,
        birthDate || null,
        phone,
        email || null,
        joinedAt,
        notes || null,
        new Date().toISOString(),
      );
  } catch {
    go("/alunos", "erro", "Não foi possível cadastrar. Verifique se o CPF já existe.");
  }

  revalidateAll();
  go("/alunos", "ok", `Aluno "${name}" cadastrado com sucesso.`);
}

export async function updateStudentAction(form: FormData) {
  await requireRole(["admin", "reception"]);
  const id = numberField(form, "id");
  const name = field(form, "name");
  const cpf = field(form, "cpf");
  const phone = field(form, "phone");
  const birthDate = field(form, "birthDate");
  const email = field(form, "email");
  const notes = field(form, "notes");
  const joinedAt = field(form, "joinedAt");

  if (!id || !name || !cpf || !phone) {
    go(`/alunos?editar=${id}`, "erro", "Nome, CPF e telefone são obrigatórios.");
  }
  if (birthDate && !isDate(birthDate)) {
    go(`/alunos?editar=${id}`, "erro", "Data de nascimento inválida.");
  }

  try {
    getDb()
      .prepare(
        `UPDATE students
         SET name = ?, cpf = ?, birth_date = ?, phone = ?, email = ?,
             joined_at = COALESCE(NULLIF(?, ''), joined_at), notes = ?
         WHERE id = ?`,
      )
      .run(
        name,
        cpf,
        birthDate || null,
        phone,
        email || null,
        joinedAt,
        notes || null,
        id,
      );
  } catch {
    go(`/alunos?editar=${id}`, "erro", "Não foi possível salvar. CPF já cadastrado?");
  }

  revalidateAll();
  go("/alunos", "ok", "Dados do aluno atualizados.");
}

export async function toggleStudentAction(form: FormData) {
  await requireRole(["admin", "reception"]);
  const id = numberField(form, "id");
  getDb()
    .prepare(`UPDATE students SET active = CASE active WHEN 1 THEN 0 ELSE 1 END WHERE id = ?`)
    .run(id);
  revalidateAll();
  go("/alunos", "ok", "Situação do cadastro atualizada.");
}

export async function createPlanAction(form: FormData) {
  await requireRole(["admin"]);
  const name = field(form, "name");
  const duration = numberField(form, "durationDays");
  const price = parsePriceToCents(field(form, "price"));
  const description = field(form, "description");

  if (!name || duration <= 0 || price === null) {
    go("/planos", "erro", "Informe nome, duração e valor do plano.");
  }

  try {
    getDb()
      .prepare(
        `INSERT INTO plans (name, duration_days, price_cents, description, active, created_at)
         VALUES (?, ?, ?, ?, 1, ?)`,
      )
      .run(name, duration, price, description, new Date().toISOString());
  } catch {
    go("/planos", "erro", "Já existe um plano com esse nome.");
  }

  revalidateAll();
  go("/planos", "ok", `Plano "${name}" criado.`);
}

export async function updatePlanAction(form: FormData) {
  await requireRole(["admin"]);
  const id = numberField(form, "id");
  const name = field(form, "name");
  const duration = numberField(form, "durationDays");
  const price = parsePriceToCents(field(form, "price"));
  const description = field(form, "description");

  if (!id || !name || duration <= 0 || price === null) {
    go(`/planos?editar=${id}`, "erro", "Preencha todos os campos do plano.");
  }

  try {
    getDb()
      .prepare(
        `UPDATE plans SET name = ?, duration_days = ?, price_cents = ?, description = ?
         WHERE id = ?`,
      )
      .run(name, duration, price, description, id);
  } catch {
    go(`/planos?editar=${id}`, "erro", "Já existe um plano com esse nome.");
  }

  revalidateAll();
  go("/planos", "ok", "Plano atualizado.");
}

export async function togglePlanAction(form: FormData) {
  await requireRole(["admin"]);
  const id = numberField(form, "id");
  getDb()
    .prepare(`UPDATE plans SET active = CASE active WHEN 1 THEN 0 ELSE 1 END WHERE id = ?`)
    .run(id);
  revalidateAll();
  go("/planos", "ok", "Situação do plano atualizada.");
}

export async function createEnrollmentAction(form: FormData) {
  await requireRole(["admin", "reception"]);
  const studentId = numberField(form, "studentId");
  const planId = numberField(form, "planId");
  const startDate = field(form, "startDate");
  const plan = planId ? getPlan(planId) : null;

  if (!studentId || !plan || !isDate(startDate)) {
    go("/matriculas", "erro", "Selecione o aluno, o plano e a data de início.");
  }

  const endDate = addDaysISO(startDate, plan.durationDays - 1);
  getDb()
    .prepare(
      `INSERT INTO enrollments (student_id, plan_id, start_date, end_date, status, created_at)
       VALUES (?, ?, ?, ?, 'active', ?)`,
    )
    .run(studentId, planId, startDate, endDate, new Date().toISOString());

  revalidateAll();
  go(
    "/matriculas",
    "ok",
    `Matrícula criada no plano ${plan.name} (${startDate} a ${endDate}).`,
  );
}

export async function renewEnrollmentAction(form: FormData) {
  await requireRole(["admin", "reception"]);
  const enrollmentId = numberField(form, "enrollmentId");
  const planId = numberField(form, "planId");
  const startDate = field(form, "startDate");
  const previous = enrollmentId ? getEnrollment(enrollmentId) : null;
  const plan = planId ? getPlan(planId) : null;

  if (!previous || !plan || !isDate(startDate)) {
    go("/matriculas", "erro", "Informe o novo plano e o novo período de vigência.");
  }

  const endDate = addDaysISO(startDate, plan.durationDays - 1);
  getDb()
    .prepare(
      `INSERT INTO enrollments
         (student_id, plan_id, start_date, end_date, status, renewal_of, created_at)
       VALUES (?, ?, ?, ?, 'active', ?, ?)`,
    )
    .run(
      previous.studentId,
      planId,
      startDate,
      endDate,
      previous.id,
      new Date().toISOString(),
    );

  revalidateAll();
  go(
    "/matriculas",
    "ok",
    `Matrícula de ${previous.studentName} renovada até ${endDate}.`,
  );
}

export async function cancelEnrollmentAction(form: FormData) {
  await requireRole(["admin", "reception"]);
  const id = numberField(form, "id");
  const row = id ? getEnrollment(id) : null;

  if (!row || row.storedStatus === "cancelled") {
    go("/matriculas", "erro", "Matrícula não encontrada ou já cancelada.");
  }

  getDb()
    .prepare(
      `UPDATE enrollments SET status = 'cancelled', cancelled_at = ? WHERE id = ?`,
    )
    .run(new Date().toISOString(), id);

  revalidateAll();
  go("/matriculas", "ok", `Matrícula de ${row.studentName} cancelada.`);
}

export async function registerAttendanceAction(form: FormData) {
  const session = await requireRole(["admin", "reception"]);
  const studentId = numberField(form, "studentId");
  const date = todayISO();
  const time = nowTime();

  const student = getDb()
    .prepare(`SELECT id, name, active FROM students WHERE id = ?`)
    .get(studentId) as { id: number; name: string; active: number } | undefined;

  if (!student || !student.active) {
    go("/frequencia", "erro", "Selecione um aluno ativo para registrar a presença.");
  }

  const duplicate = getDb()
    .prepare(`SELECT id FROM attendance WHERE student_id = ? AND date = ?`)
    .get(studentId, date);

  if (duplicate) {
    go(
      "/frequencia",
      "erro",
      `Presença de ${student.name} já registrada hoje (${date}).`,
    );
  }

  getDb()
    .prepare(
      `INSERT INTO attendance (student_id, date, time, recorded_by, created_at)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(studentId, date, time, session.id, new Date().toISOString());

  revalidateAll();
  go(
    "/frequencia",
    "ok",
    `Presença de ${student.name} registrada às ${time}.`,
  );
}

export async function createUserAction(form: FormData) {
  await requireRole(["admin"]);
  const name = field(form, "name");
  const email = field(form, "email").toLowerCase();
  const password = field(form, "password");
  const role = field(form, "role") as Role;
  const studentId = numberField(form, "studentId");

  if (!name || !email || !ROLES.includes(role)) {
    go("/usuarios", "erro", "Informe nome, e-mail e perfil válidos.");
  }
  if (password.length < 6) {
    go("/usuarios", "erro", "A senha deve ter pelo menos 6 caracteres.");
  }
  if (role === "student" && !studentId) {
    go("/usuarios", "erro", "Vincule um aluno ao criar um acesso de aluno.");
  }
  if (role === "student") {
    const linked = getDb()
      .prepare(`SELECT id FROM users WHERE student_id = ? AND role = 'student'`)
      .get(studentId);
    if (linked) go("/usuarios", "erro", "Este aluno já possui um acesso vinculado.");
  }

  try {
    getDb()
      .prepare(
        `INSERT INTO users (name, email, password_hash, role, student_id, active, created_at)
         VALUES (?, ?, ?, ?, ?, 1, ?)`,
      )
      .run(
        name,
        email,
        hashPassword(password),
        role,
        role === "student" ? studentId : null,
        new Date().toISOString(),
      );
  } catch {
    go("/usuarios", "erro", "Não foi possível criar: e-mail já cadastrado.");
  }

  revalidatePath("/usuarios");
  go("/usuarios", "ok", `Usuário ${name} criado com perfil ${role}.`);
}

export async function updateUserAction(form: FormData) {
  const session = await requireRole(["admin"]);
  const id = numberField(form, "id");
  const name = field(form, "name");
  const email = field(form, "email").toLowerCase();
  const role = field(form, "role") as Role;
  const studentId = numberField(form, "studentId");

  if (!id || !name || !email || !ROLES.includes(role)) {
    go("/usuarios", "erro", "Dados do usuário inválidos.");
  }
  if (id === session.id && role !== "admin") {
    go("/usuarios", "erro", "Você não pode remover seu próprio acesso de administrador.");
  }
  if (role === "student" && !studentId) {
    go("/usuarios", "erro", "Selecione o aluno vinculado a este acesso.");
  }

  try {
    getDb()
      .prepare(
        `UPDATE users SET name = ?, email = ?, role = ?, student_id = ? WHERE id = ?`,
      )
      .run(
        name,
        email,
        role,
        role === "student" ? studentId : null,
        id,
      );
  } catch {
    go("/usuarios", "erro", "Não foi possível atualizar: e-mail já cadastrado.");
  }

  revalidatePath("/usuarios");
  go("/usuarios", "ok", "Usuário atualizado.");
}

export async function toggleUserAction(form: FormData) {
  const session = await requireRole(["admin"]);
  const id = numberField(form, "id");

  if (id === session.id) {
    go("/usuarios", "erro", "Você não pode desativar o próprio acesso.");
  }

  getDb()
    .prepare(`UPDATE users SET active = CASE active WHEN 1 THEN 0 ELSE 1 END WHERE id = ?`)
    .run(id);
  revalidatePath("/usuarios");
  go("/usuarios", "ok", "Acesso do usuário atualizado.");
}

export async function resetPasswordAction(form: FormData) {
  await requireRole(["admin"]);
  const id = numberField(form, "id");
  const password = field(form, "password");

  if (!id || password.length < 6) {
    go("/usuarios", "erro", "A nova senha deve ter pelo menos 6 caracteres.");
  }

  getDb()
    .prepare(`UPDATE users SET password_hash = ? WHERE id = ?`)
    .run(hashPassword(password), id);
  revalidatePath("/usuarios");
  go("/usuarios", "ok", "Senha redefinida com sucesso.");
}
