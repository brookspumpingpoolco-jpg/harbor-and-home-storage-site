import { ADMIN_COOKIE, adminConfigured, createSession, passwordMatches, sessionCookieOptions } from "@/lib/auth";
import { allowRate, hashIp, originGuard, redirectTo, requestIp } from "@/lib/http";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const blocked = originGuard(req);
  if (blocked) return blocked;
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 10_000) return redirectTo("/admin/login?error=1");

  const form = await req.formData();
  const password = String(form.get("password") || "");
  const allowed = await allowRate(`login:${await hashIp(requestIp(req))}`, 8, 15 * 60);
  if (!allowed) return redirectTo("/admin/login?error=rate");
  if (!adminConfigured()) return redirectTo("/admin/login?error=unconfigured");
  if (!(await passwordMatches(password))) return redirectTo("/admin/login?error=1");

  const token = await createSession();
  const response = redirectTo("/admin");
  response.cookies.set(ADMIN_COOKIE, token, sessionCookieOptions());
  return response;
}
