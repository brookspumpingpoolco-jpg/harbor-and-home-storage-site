import { NextResponse } from "next/server";
import { createUnit } from "@/lib/data";
import { requireAdmin } from "@/lib/guard";
import { readJson } from "@/lib/http";
import { parseUnit } from "@/lib/unit-input";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "That was too large." }, { status: 413 });
  const parsed = parseUnit(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const id = await createUnit(parsed.value);
  return NextResponse.json({ ok: true, id });
}
