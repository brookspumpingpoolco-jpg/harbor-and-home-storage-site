import { ADMIN_COOKIE, destroySession, sessionCookieOptions } from "@/lib/auth";
import { originGuard, redirectTo } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const blocked = originGuard(req);
  if (blocked) return blocked;
  await destroySession();
  const response = redirectTo("/admin/login");
  response.cookies.set(ADMIN_COOKIE, "", sessionCookieOptions(0));
  return response;
}
