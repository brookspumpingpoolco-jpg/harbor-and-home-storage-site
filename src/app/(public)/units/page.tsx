import type { Metadata } from "next";
import { UnitBoard } from "@/components/unit-board";
import { listPublicUnits } from "@/lib/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Available units",
  description: "Drive-up storage units and vehicle parking currently listed at Harbor & Home Storage in Clinton, Tennessee.",
  alternates: { canonical: "/units" },
  openGraph: { title: "Available units", url: "/units" },
};

export default async function UnitsPage() {
  const units = await listPublicUnits();
  return (
    <main className="section page-top">
      <div className="wrap">
        <p className="eyebrow">Inventory</p>
        <h1>Available units</h1>
        <p className="lede narrow">
          Filter by size. Reserved units stay visible so you can ask about them. Rented units come off this list.
        </p>
        <UnitBoard units={units} />
      </div>
    </main>
  );
}
