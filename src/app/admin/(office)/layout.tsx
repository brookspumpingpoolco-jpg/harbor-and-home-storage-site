import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { OfficeNav } from "@/components/office-nav";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OfficeLayout({ children }: { children: ReactNode }) {
  if (!(await getSession())) redirect("/admin/login");
  return (
    <div className="office">
      <OfficeNav />
      <div className="office-main">{children}</div>
    </div>
  );
}
