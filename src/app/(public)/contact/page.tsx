import type { Metadata } from "next";
import { LeadForm } from "@/components/lead-form";
import { VisitFacts } from "@/components/site-footer";
import { getSettings, listPublicUnits } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Ask Harbor & Home Storage in Clinton, Tennessee about a unit, a size, or a move-in date.",
  alternates: { canonical: "/contact" },
  openGraph: { title: "Contact", url: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ unit?: string; size?: string; sent?: string; error?: string }>;
}) {
  const params = await searchParams;
  const [settings, units] = await Promise.all([getSettings(), listPublicUnits()]);
  const error =
    params.error === "rate"
      ? "Please wait a little while before sending another note."
      : params.error
        ? "Please check your name and phone, then try again."
        : "";

  return (
    <main className="section page-top">
      <div className="wrap inquire-grid" id="inquire">
        <div>
          <p className="eyebrow">Contact</p>
          <h1>Inquire about a unit.</h1>
          <p className="lede narrow">
            The office confirms holds. Sending this form does not charge a card or lock a unit by itself.
          </p>
          <div className="contact-facts">
            <p className="foot-label">Visit</p>
            <VisitFacts settings={settings} />
          </div>
        </div>
        <LeadForm
          units={units}
          initialUnitId={params.unit ?? ""}
          initialSize={params.size ?? ""}
          sent={params.sent === "1"}
          error={error}
        />
      </div>
    </main>
  );
}
