import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { sql } from "./db";

export function redirectTo(path: string, status = 303) {
  return new NextResponse(null, { status, headers: { Location: path } });
}

export function originGuard(req: Request): NextResponse | null {
  if (req.method === "GET" || req.method === "HEAD") return null;
  const site = req.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (site) return NextResponse.json({ error: "Blocked." }, { status: 403 });
  const origin = req.headers.get("origin");
  if (!origin || origin === "null") return NextResponse.json({ error: "Blocked." }, { status: 403 });
  return null;
}

export function requestIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = (forwarded ? forwarded.split(",")[0] : req.headers.get("x-real-ip"))?.trim() || "unknown";
  return ip.slice(0, 80);
}

async function pepper(): Promise<string> {
  const rows = await sql<{ value: string }>("select value from app_state where key = $1", ["pepper"]);
  if (rows[0]?.value) return rows[0].value;
  const value = randomBytes(32).toString("hex");
  await sql("insert into app_state (key, value) values ($1, $2) on conflict (key) do nothing", ["pepper", value]);
  const again = await sql<{ value: string }>("select value from app_state where key = $1", ["pepper"]);
  return again[0]?.value ?? value;
}

export async function hashIp(ip: string): Promise<string> {
  const secret = await pepper();
  return createHash("sha256").update(`${secret}|${ip}`).digest("hex").slice(0, 24);
}

/** Returns true when the caller is still inside the limit. */
export async function allowRate(bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const rows = await sql<{ hits: number }>(
    `insert into rate_limits (bucket, hits, reset_at)
     values ($1, 1, now() + ($2 * interval '1 second'))
     on conflict (bucket) do update set
       hits = case when rate_limits.reset_at <= now() then 1 else rate_limits.hits + 1 end,
       reset_at = case when rate_limits.reset_at <= now() then now() + ($2 * interval '1 second') else rate_limits.reset_at end
     returning hits`,
    [bucket, windowSeconds],
  );
  return Number(rows[0]?.hits ?? 1) <= limit;
}

export async function readJson(req: Request, max = 20_000): Promise<Record<string, unknown> | null> {
  const length = Number(req.headers.get("content-length") || 0);
  if (length > max) return null;
  const text = await req.text();
  if (text.length > max) return null;
  try {
    const body = JSON.parse(text) as unknown;
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function tooLarge(): NextResponse {
  return NextResponse.json({ error: "That was too large." }, { status: 413 });
}
