import type { Metadata } from "next";
import { UnitManager } from "@/components/unit-manager";
import { listAllUnits } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Units" };

export default async function UnitsAdminPage() {
  const units = await listAllUnits();
  return (
    <main>
      <p className="eyebrow">Inventory</p>
      <h1>Units</h1>
      <p className="lede narrow">
        Available units show on the site, grouped by size. Reserved units show as reserved, without the customer’s name.
        Rented units stay off the public list.
      </p>
      <UnitManager units={units} />
    </main>
  );
}
