import { NextResponse } from "next/server";
import { unitTypeLabel } from "@/lib/constants";
import { countSentSmsSince, createLead, getUnit, setLeadSms } from "@/lib/data";
import { allowRate, hashIp, originGuard, readJson, redirectTo, requestIp } from "@/lib/http";
import { sendLeadAlert } from "@/lib/sms";
import { cleanBlock, cleanLine, isRecordId, validEmail, validMoveIn, validPhone } from "@/lib/validate";

export const runtime = "nodejs";

function redirect(_req: Request, path: string) {
  return redirectTo(path);
}

export async function POST(req: Request) {
  const blocked = originGuard(req);
  if (blocked) return blocked;

  const json = (req.headers.get("content-type") || "").includes("application/json");
  let body: Record<string, unknown> | null = null;
  if (json) {
    body = await readJson(req);
    if (!body) return NextResponse.json({ error: "That was too large." }, { status: 413 });
  } else {
    const length = Number(req.headers.get("content-length") || 0);
    if (length > 20_000) return redirect(req, "/contact?error=1");
    const form = await req.formData();
    body = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === "string") body[key] = value;
    }
  }

  const fail = (status: number, path: string, error: string) =>
    json ? NextResponse.json({ error }, { status }) : redirect(req, path);

  if (cleanLine(body.company_website, 200)) {
    return json ? NextResponse.json({ ok: true }) : redirect(req, "/contact?sent=1");
  }

  const ip = await hashIp(requestIp(req));
  const [personal, global] = await Promise.all([
    allowRate(`lead:${ip}`, 5, 60 * 60),
    allowRate("lead:all", 40, 60 * 60),
  ]);
  if (!personal || !global) {
    return fail(429, "/contact?error=rate", "Please wait a little while before sending another note.");
  }

  const name = cleanLine(body.name, 80);
  const phone = cleanLine(body.phone, 30);
  const email = cleanLine(body.email, 120);
  const message = cleanBlock(body.message, 2000);
  const moveIn = cleanLine(body.move_in_date, 10);
  const requestedSize = cleanLine(body.unit_size, 20);
  const requestedUnit = cleanLine(body.unit_id, 80);

  if (name.length < 2 || !validPhone(phone)) {
    return fail(400, "/contact?error=1", "Please add your name and a phone number.");
  }
  if (!validEmail(email) || !validMoveIn(moveIn)) {
    return fail(400, "/contact?error=1", "Check the email and move-in date.");
  }

  let unitId = "";
  let unitSize = requestedSize;
  let unitLabel = requestedSize;
  if (requestedUnit && isRecordId(requestedUnit)) {
    const unit = await getUnit(requestedUnit);
    if (unit && unit.status !== "rented") {
      unitId = unit.id;
      unitSize = unit.sizeLabel;
      unitLabel = `${unit.sizeLabel} ${unitTypeLabel(unit.unitType)}`;
    }
  }
  if (!unitLabel) unitLabel = unitSize || "a unit";

  try {
    const id = await createLead({
      name,
      phone,
      email,
      unitId,
      unitSize,
      unitLabel: unitId ? unitLabel : unitSize,
      moveInDate: moveIn,
      message,
    });

    const sentToday = await countSentSmsSince(new Date(Date.now() - 24 * 60 * 60 * 1000));
    const sms =
      sentToday >= 30
        ? { status: "skipped" as const, detail: "Daily text limit reached" }
        : await sendLeadAlert({
            name,
            phone,
            want: unitLabel,
            moveInDate: moveIn,
            message,
          });
    if (sentToday >= 30) console.info("SMS skipped: daily text limit reached");
    await setLeadSms(id, sms.status, sms.detail);
  } catch (error) {
    if (process.env.NODE_ENV !== "production") console.error(error);
    else console.error("lead save failed");
    return fail(500, "/contact?error=1", "Something went wrong saving that. Please try again.");
  }

  return json ? NextResponse.json({ ok: true }) : redirect(req, "/contact?sent=1");
}
