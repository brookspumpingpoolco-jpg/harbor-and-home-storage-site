import type { Metadata } from "next";
import Link from "next/link";
import { getBriefing } from "@/lib/data";
import { twilioReady } from "@/lib/sms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Overview" };

export default async function OfficeHome() {
  const briefing = await getBriefing();
  const texts = twilioReady();
  return (
    <main>
      <p className="eyebrow">Office</p>
      <h1>Today at the facility</h1>
      <div className="stats">
        <Link className="stat" href="/admin/units">
          <span className="stat-num">{briefing.openUnits}</span>
          <span className="stat-label">Units open</span>
        </Link>
        <Link className="stat" href="/admin/leads">
          <span className="stat-num">{briefing.newLeads}</span>
          <span className="stat-label">New inquiries</span>
        </Link>
        <Link className="stat" href="/admin/analytics">
          <span className="stat-num">{briefing.visitorsToday}</span>
          <span className="stat-label">Visitors today</span>
        </Link>
      </div>
      <p className={texts ? "form-note" : "banner"}>
        {texts
          ? "Text alerts are on. A new inquiry texts the office phone."
          : "Text alerts are off until the Twilio secrets are added. Inquiries are still saved here."}
      </p>
    </main>
  );
}
