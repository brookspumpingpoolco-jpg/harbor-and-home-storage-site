import { NextResponse } from "next/server";
import { deleteUnit, updateUnit } from "@/lib/data";
import { requireAdmin } from "@/lib/guard";
import { readJson } from "@/lib/http";
import { parseUnit } from "@/lib/unit-input";
import { isRecordId } from "@/lib/validate";

export const runtime = "nodejs";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, context: Context) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await context.params;
  if (!isRecordId(id)) return NextResponse.json({ error: "Unit not found." }, { status: 404 });
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "That was too large." }, { status: 413 });
  const parsed = parseUnit(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const updated = await updateUnit(id, parsed.value);
  if (!updated) return NextResponse.json({ error: "Unit not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request, context: Context) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await context.params;
  if (!isRecordId(id)) return NextResponse.json({ error: "Unit not found." }, { status: 404 });
  await deleteUnit(id);
  return NextResponse.json({ ok: true });
}
