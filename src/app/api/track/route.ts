import { NextResponse } from "next/server";
import { allowRate, hashIp, originGuard, readJson, requestIp } from "@/lib/http";
import { pruneOldVisits, recordVisit } from "@/lib/track";
import { cleanLine } from "@/lib/validate";

export const runtime = "nodejs";

function geo(req: Request) {
  const pick = (...names: string[]) => {
    for (const name of names) {
      const value = req.headers.get(name);
      if (!value || value === "undefined") continue;
      try {
        return decodeURIComponent(value).replace(/%/g, "").trim().slice(0, 80);
      } catch {
        return value.trim().slice(0, 80);
      }
    }
    return "";
  };
  return {
    city: pick("x-vercel-ip-city", "cf-ipcity", "x-appengine-city"),
    region: pick("x-vercel-ip-country-region", "cf-region", "x-appengine-region"),
    country: pick("x-vercel-ip-country", "cf-ipcountry", "x-appengine-country"),
  };
}

export async function POST(req: Request) {
  const blocked = originGuard(req);
  if (blocked) return new NextResponse(null, { status: 204 });
  if (req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") {
    return new NextResponse(null, { status: 204 });
  }

  const body = await readJson(req, 4_000);
  if (!body) return new NextResponse(null, { status: 204 });

  try {
    const ip = await hashIp(requestIp(req));
    const [personal, global] = await Promise.all([
      allowRate(`track:${ip}`, 30, 60),
      allowRate("track:all", 600, 60),
    ]);
    if (!personal || !global) return new NextResponse(null, { status: 204 });

    const place = geo(req);
    await recordVisit({
      kind: body.kind === "heartbeat" ? "heartbeat" : "page",
      path: cleanLine(body.path, 200),
      referrer: cleanLine(body.referrer, 300),
      utmSource: cleanLine(body.utmSource, 80),
      utmMedium: cleanLine(body.utmMedium, 80),
      utmCampaign: cleanLine(body.utmCampaign, 80),
      userAgent: (req.headers.get("user-agent") || "").slice(0, 300),
      mobileHint: req.headers.get("sec-ch-ua-mobile"),
      ...place,
    });
    if (Math.random() < 0.02) {
      await pruneOldVisits().catch(() => undefined);
    }
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error(error);
    else console.error("track failed");
  }
  return new NextResponse(null, { status: 204 });
}
