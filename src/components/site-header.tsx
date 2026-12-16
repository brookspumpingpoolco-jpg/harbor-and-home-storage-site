"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
export function SiteHeader({ phone }: { phone: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const tel = phone.replace(/[^\d+]/g, "");

  return (
    <header className="site-header">
      <div className="wrap header-bar">
        <Link className="brand" href="/">
          <img className="brand-logo" src="/logo.jpg" alt="Harbor & Home Storage" />
        </Link>
        <button
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
        <nav id="site-nav" className={open ? "site-nav open" : "site-nav"}>
          <Link href="/units">Units</Link>
          <Link href="/#sizes">Sizes</Link>
          <Link href="/contact">Contact</Link>
          {tel ? <a href={`tel:${tel}`}>{phone}</a> : null}
          <Link className="nav-cta" href="/contact">
            Inquire
          </Link>
        </nav>
      </div>
    </header>
  );
}
