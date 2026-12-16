import "server-only";
import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";

const COOKIE = "hh_admin";
const SESSION_SECONDS = 60 * 60 * 24 * 14;

type Cache = { password: string; salt: Buffer; hash: Buffer };
const memory = globalThis as unknown as { adminHash?: Cache };

function scrypt(password: string, salt: Buffer): Buffer {
  return scryptSync(password, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
}

async function salt(): Promise<Buffer> {
  const rows = await sql<{ value: string }>("select value from app_state where key = $1", ["admin_salt"]);
  if (rows[0]?.value) return Buffer.from(rows[0].value, "hex");
  const value = randomBytes(16).toString("hex");
  await sql("insert into app_state (key, value) values ($1, $2) on conflict (key) do nothing", ["admin_salt", value]);
  const again = await sql<{ value: string }>("select value from app_state where key = $1", ["admin_salt"]);
  return Buffer.from(again[0]?.value ?? value, "hex");
}

export function adminConfigured(): boolean {
  return (process.env.HARBOR_ADMIN_PASSWORD?.trim() ?? "").length > 0;
}

async function expectedHash(): Promise<Cache | null> {
  const password = process.env.HARBOR_ADMIN_PASSWORD?.trim() ?? "";
  if (!password) return null;
  if (memory.adminHash && memory.adminHash.password === password) return memory.adminHash;
  const saltBytes = await salt();
  const hash = scrypt(password, saltBytes);
  memory.adminHash = { password, salt: saltBytes, hash };
  return memory.adminHash;
}

export async function passwordMatches(input: string): Promise<boolean> {
  if (!input || input.length > 200) return false;
  const expected = await expectedHash();
  if (!expected) return false;
  const actual = scrypt(input, expected.salt);
  return timingSafeEqual(actual, expected.hash);
}

function tokenHash(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function sessionCookieOptions(maxAge = SESSION_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function createSession(): Promise<string> {
  await sql("delete from admin_sessions where expires_at < now()");
  const token = randomBytes(32).toString("base64url");
  await sql(
    "insert into admin_sessions (token_hash, expires_at) values ($1, now() + ($2 * interval '1 second'))",
    [tokenHash(token), SESSION_SECONDS],
  );
  return token;
}

export async function getSession(): Promise<{ ok: true } | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  if (token.length < 20 || token.length > 200) return null;
  const rows = await sql<{ token_hash: string }>(
    "select token_hash from admin_sessions where token_hash = $1 and expires_at > now()",
    [tokenHash(token)],
  );
  return rows[0] ? { ok: true } : null;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  if (token) await sql("delete from admin_sessions where token_hash = $1", [tokenHash(token)]);
}

export const ADMIN_COOKIE = COOKIE;
