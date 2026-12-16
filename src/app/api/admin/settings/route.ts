import { NextResponse } from "next/server";
import { saveSettings } from "@/lib/data";
import { requireAdmin } from "@/lib/guard";
import { readJson } from "@/lib/http";
import { cleanBlock, cleanLine } from "@/lib/validate";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "That was too large." }, { status: 413 });
  await saveSettings({
    streetAddress: cleanLine(body.streetAddress, 200),
    city: cleanLine(body.city, 80),
    state: cleanLine(body.state, 40),
    postalCode: cleanLine(body.postalCode, 12),
    phone: cleanLine(body.phone, 40),
    hours: cleanBlock(body.hours, 500),
  });
  return NextResponse.json({ ok: true });
}
