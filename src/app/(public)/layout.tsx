import type { ReactNode } from "react";
import { Tracker } from "@/components/tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Tracker />
      <SiteHeader phone={settings.phone} />
      <div id="content">{children}</div>
      <SiteFooter settings={settings} />
    </>
  );
}
