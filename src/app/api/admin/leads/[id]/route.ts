import { NextResponse } from "next/server";
import { LEAD_STATUSES, type LeadStatus } from "@/lib/constants";
import { updateLeadStatus } from "@/lib/data";
import { requireAdmin } from "@/lib/guard";
import { readJson } from "@/lib/http";
import { isUuid } from "@/lib/validate";

export const runtime = "nodejs";

export async function PATCH(req: Request, context: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const { id } = await context.params;
  if (!isUuid(id)) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "That was too large." }, { status: 413 });
  const status = String(body.status || "");
  if (!LEAD_STATUSES.includes(status as LeadStatus)) {
    return NextResponse.json({ error: "Choose a status." }, { status: 400 });
  }
  const updated = await updateLeadStatus(id, status as LeadStatus);
  if (!updated) return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
