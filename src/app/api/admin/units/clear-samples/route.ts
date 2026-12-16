import { NextResponse } from "next/server";
import { deleteSampleUnits } from "@/lib/data";
import { requireAdmin } from "@/lib/guard";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const removed = await deleteSampleUnits();
  return NextResponse.json({ ok: true, removed });
}
