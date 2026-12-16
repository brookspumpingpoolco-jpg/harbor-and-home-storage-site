import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { sql } from "./db";
import { easternDate } from "./format";
import { siteUrl } from "./site";
import { isUuid, safePath, safeToken } from "./validate";

const VISITOR = "hh_vid";
const SESSION = "hh_sid";
const IDLE_MS = 30 * 60 * 1000;

export type TrackInput = {
  kind: "page" | "heartbeat";
  path: string;
  referrer: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  userAgent: string;
  mobileHint: string | null;
  city: string;
  region: string;
  country: string;
};

function cookieOptions(days: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * days,
  };
}

function deviceType(ua: string, mobileHint: string | null): string {
  const agent = ua.toLowerCase();
  if (/ipad|tablet/.test(agent)) return "Tablet";
  if (mobileHint === "?1" || /iphone|ipod|android.+mobile|windows phone|mobile/.test(agent)) return "Mobile";
  if (!ua) return "Unknown";
  return "Desktop";
}

function referrerHost(raw: string): string {
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.hostname.replace(/^www\./, "").slice(0, 120);
  } catch {
    return "";
  }
}

function sourceLabel(host: string, utmSource: string): string {
  const source = utmSource.toLowerCase();
  if (source) {
    if (source.includes("google")) return "Google";
    if (source.includes("facebook") || source === "fb" || source.includes("instagram") || source === "meta") {
      return "Facebook";
    }
    if (source.includes("bing")) return "Bing";
    if (source === "direct") return "Direct";
    return utmSource.slice(0, 80);
  }
  if (!host) return "Direct";
  if (host.includes("google.")) return "Google";
  if (host.includes("facebook.") || host === "fb.com" || host.endsWith(".fb.com") || host.includes("instagram.")) {
    return "Facebook";
  }
  if (host.includes("bing.")) return "Bing";
  if (host.includes("yahoo.")) return "Yahoo";
  if (host === "t.co" || host.includes("twitter.") || host === "x.com") return "X";
  return host;
}

function ownHost(host: string): boolean {
  if (!host) return false;
  try {
    const siteHost = new URL(siteUrl()).hostname.replace(/^www\./, "");
    if (host === siteHost) return true;
  } catch {
    /* ignore */
  }
  return host === "localhost" || host.startsWith("127.");
}

export async function recordVisit(input: TrackInput): Promise<void> {
  const jar = await cookies();
  const now = new Date();
  const path = safePath(input.path);
  if (path.startsWith("/admin") || path.startsWith("/api")) return;

  let visitorId = jar.get(VISITOR)?.value ?? "";
  if (!isUuid(visitorId)) visitorId = "";
  let sessionId = jar.get(SESSION)?.value ?? "";
  if (!isUuid(sessionId)) sessionId = "";

  const host = referrerHost(input.referrer);
  const externalHost = ownHost(host) ? "" : host;
  const utmSource = safeToken(input.utmSource);
  const utmMedium = safeToken(input.utmMedium);
  const utmCampaign = safeToken(input.utmCampaign);
  const label = sourceLabel(externalHost, utmSource);
  const device = deviceType(input.userAgent, input.mobileHint);
  const city = safeToken(input.city, 80);
  const region = safeToken(input.region, 80);
  const country = safeToken(input.country, 80);

  if (!visitorId) {
    visitorId = randomUUID();
    await sql(
      `insert into visitors (
        id, landing_path, referrer_host, referrer_label, utm_source, utm_medium, utm_campaign,
        device_type, city, region, country
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [visitorId, path, externalHost, label, utmSource, utmMedium, utmCampaign, device, city, region, country],
    );
    jar.set(VISITOR, visitorId, cookieOptions(400));
  } else {
    const existing = await sql<{ id: string }>("select id from visitors where id = $1", [visitorId]);
    if (!existing[0]) {
      visitorId = randomUUID();
      await sql(
        `insert into visitors (
          id, landing_path, referrer_host, referrer_label, utm_source, utm_medium, utm_campaign,
          device_type, city, region, country
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
        [visitorId, path, externalHost, label, utmSource, utmMedium, utmCampaign, device, city, region, country],
      );
      jar.set(VISITOR, visitorId, cookieOptions(400));
      sessionId = "";
    }
  }

  type SessionRow = { id: string; last_seen_at: string | Date; is_returning: boolean };
  let session: SessionRow | undefined;
  if (sessionId) {
    const rows = await sql<SessionRow>(
      "select id, last_seen_at, is_returning from sessions where id = $1 and visitor_id = $2",
      [sessionId, visitorId],
    );
    session = rows[0];
    if (session) {
      const last = new Date(session.last_seen_at).getTime();
      if (Number.isNaN(last) || now.getTime() - last > IDLE_MS) session = undefined;
    }
  }

  if (!session) {
    const prior = await sql<{ n: number }>("select count(*)::int as n from sessions where visitor_id = $1", [visitorId]);
    const returning = Number(prior[0]?.n ?? 0) > 0;
    sessionId = randomUUID();
    await sql(
      `insert into sessions (
        id, visitor_id, landing_path, referrer_host, referrer_label, utm_source, utm_medium, utm_campaign,
        device_type, city, region, country, is_returning
      ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
      [
        sessionId,
        visitorId,
        path,
        externalHost,
        label,
        utmSource,
        utmMedium,
        utmCampaign,
        device,
        city,
        region,
        country,
        returning,
      ],
    );
    jar.set(SESSION, sessionId, cookieOptions(30));
    session = { id: sessionId, last_seen_at: now, is_returning: returning };
  }

  if (input.kind === "heartbeat") {
    const last = new Date(session.last_seen_at).getTime();
    const gap = Math.floor((now.getTime() - last) / 1000);
    if (gap >= 5) {
      const add = Math.min(45, Math.max(0, gap));
      await sql(
        `update sessions set last_seen_at = $2, duration_seconds = duration_seconds + $3 where id = $1`,
        [session.id, now.toISOString(), add],
      );
      await sql(
        `update page_views set duration_seconds = duration_seconds + $2
         where id = (
           select id from page_views where session_id = $1 order by viewed_at desc limit 1
         )`,
        [session.id, add],
      );
    }
    await sql("update visitors set last_seen = $2 where id = $1", [visitorId, now.toISOString()]);
    return;
  }

  const recent = await sql<{ id: string }>(
    `select id from page_views
     where session_id = $1 and path = $2 and viewed_at > now() - interval '2 seconds'
     limit 1`,
    [session.id, path],
  );
  if (!recent[0]) {
    await sql(
      `insert into page_views (id, visitor_id, session_id, path, viewed_on)
       values ($1,$2,$3,$4,$5)`,
      [randomUUID(), visitorId, session.id, path, easternDate(now)],
    );
    await sql(
      `update sessions set last_seen_at = $2, page_count = page_count + 1, landing_path = case when landing_path = '' then $3 else landing_path end
       where id = $1`,
      [session.id, now.toISOString(), path],
    );
  } else {
    await sql("update sessions set last_seen_at = $2 where id = $1", [session.id, now.toISOString()]);
  }
  await sql("update visitors set last_seen = $2 where id = $1", [visitorId, now.toISOString()]);
}

export async function pruneOldVisits(): Promise<void> {
  await sql("delete from page_views where viewed_at < now() - interval '540 days'");
  await sql("delete from sessions where last_seen_at < now() - interval '540 days'");
  await sql("delete from visitors where last_seen < now() - interval '540 days'");
  await sql("delete from rate_limits where reset_at < now() - interval '2 days'");
}
