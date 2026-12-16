import type { Metadata } from "next";
import { SettingsForm } from "@/components/settings-form";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Facility" };

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <main>
      <p className="eyebrow">Facility</p>
      <h1>Address, phone, and hours</h1>
      <SettingsForm settings={settings} />
    </main>
  );
}
