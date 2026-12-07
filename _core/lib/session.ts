import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { localMode } from "./db";

/** Sessione firmata in un cookie httpOnly. L'identità viene verificata una volta con il codice email (Supabase Auth). */

export type Session = { uid: string; email: string; exp: number };

const COOKIE = "sessione";
const MAX_AGE = 60 * 60 * 24 * 30;

/** Chiave di firma: SESSION_SECRET se impostata, altrimenti derivata dalla chiave service role di Supabase (anch'essa segreta). */
function secret(): string | null {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY).update("firma-sessione-v1").digest("base64url");
  }
  return localMode() ? "solo-sviluppo-locale" : null;
}

function sign(body: string, key: string) {
  return createHmac("sha256", key).update(body).digest("base64url");
}

export function encodeSession(s: Session): string {
  const key = secret();
  if (!key) throw new Error("Imposta SESSION_SECRET.");
  const body = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${body}.${sign(body, key)}`;
}

export function decodeSession(value: string | undefined): Session | null {
  const key = secret();
  if (!value || !key) return null;
  const [body, mac] = value.split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(body, key));
  const got = Buffer.from(mac);
  if (expected.length !== got.length || !timingSafeEqual(expected, got)) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    return s.exp > Date.now() ? s : null;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  return decodeSession((await cookies()).get(COOKIE)?.value);
}

export async function startSession(uid: string, email: string) {
  const value = encodeSession({ uid, email, exp: Date.now() + MAX_AGE * 1000 });
  (await cookies()).set(COOKIE, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
