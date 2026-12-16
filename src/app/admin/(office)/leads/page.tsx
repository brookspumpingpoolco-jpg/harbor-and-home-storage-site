import type { Metadata } from "next";
import { LeadTable } from "@/components/lead-table";
import { listLeads } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inquiries" };

export default async function LeadsPage() {
  const leads = await listLeads();
  return (
    <main>
      <p className="eyebrow">Inquiries</p>
      <h1>People who wrote in</h1>
      <p className="lede narrow">
        Status is for the office. The text column is the result of the alert to the office phone: sent, skipped, or failed.
      </p>
      <LeadTable leads={leads} />
    </main>
  );
}
