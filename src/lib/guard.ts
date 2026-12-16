import "server-only";
import { NextResponse } from "next/server";
import { getSession } from "./auth";
import { originGuard } from "./http";

export async function requireAdmin(req: Request): Promise<NextResponse | null> {
  const blocked = originGuard(req);
  if (blocked) return blocked;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  return null;
}
