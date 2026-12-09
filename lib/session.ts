import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import type { Role, SessionUser } from "@/lib/types";

const COOKIE_NAME = "fitcontrol_session";
const MAX_AGE_SECONDS = 60 * 60 * 12;
const SECRET = process.env.SESSION_SECRET ?? "fitcontrol-demo-secret-ifce-taua";

type SessionPayload = {
  uid: number;
  exp: number;
};

function sign(value: string) {
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

function serialize(payload: SessionPayload) {
  const value = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${value}.${sign(value)}`;
}

function deserialize(raw: string | undefined): SessionPayload | null {
  if (!raw) return null;
  const [value, signature] = raw.split(".");
  if (!value || !signature) return null;

  const expected = Buffer.from(sign(value));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(value, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (!payload?.uid || !payload?.exp) return null;
    if (payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function createSession(userId: number) {
  const store = await cookies();
  store.set(
    COOKIE_NAME,
    serialize({ uid: userId, exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE_SECONDS,
      secure: process.env.NODE_ENV === "production",
    },
  );
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const payload = deserialize(store.get(COOKIE_NAME)?.value);
  if (!payload) return null;

  const row = getDb()
    .prepare(
      `SELECT id, name, email, role, student_id AS studentId
       FROM users WHERE id = ? AND active = 1`,
    )
    .get(payload.uid) as SessionUser | undefined;

  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    role: String(row.role) as Role,
    studentId: row.studentId === null ? null : Number(row.studentId),
  };
}

export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!roles.includes(session.role)) {
    if (session.role === "student") redirect("/minha-area");
    redirect(
      `/dashboard?erro=${encodeURIComponent(
        "Seu perfil não tem permissão para acessar essa área.",
      )}`,
    );
  }
  return session;
}

export const STAFF_ROLES: Role[] = ["admin", "reception", "instructor"];
