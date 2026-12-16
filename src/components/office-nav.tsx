"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/units", label: "Units" },
  { href: "/admin/leads", label: "Inquiries" },
  { href: "/admin/analytics", label: "Visitors" },
  { href: "/admin/settings", label: "Facility" },
];

export function OfficeNav() {
  const pathname = usePathname();
  return (
    <nav className="office-nav" aria-label="Office">
      <Link className="office-brand" href="/admin">
        Harbor & Home
        <span>Office</span>
      </Link>
      <div className="office-links">
        {LINKS.map((link) => {
          const active = link.href === "/admin" ? pathname === "/admin" : pathname.startsWith(link.href);
          return (
            <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}>
              {link.label}
            </Link>
          );
        })}
      </div>
      <form action="/api/admin/logout" method="post">
        <button type="submit">Sign out</button>
      </form>
      <Link className="office-site" href="/">
        View the site
      </Link>
    </nav>
  );
}
