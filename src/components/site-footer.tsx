import Link from "next/link";
import type { FacilitySettings } from "@/lib/types";

export function VisitFacts({ settings }: { settings: FacilitySettings }) {
  const cityLine = [settings.city, settings.state].filter(Boolean).join(", ");
  const place = [cityLine, settings.postalCode].filter(Boolean).join(" ");
  const tel = settings.phone.replace(/[^\d+]/g, "");
  return (
    <div className="visit-facts">
      <p>{settings.streetAddress || <span className="placeholder">Street address to be added</span>}</p>
      <p>{place || <span className="placeholder">City to be added</span>}</p>
      <p>
        {settings.phone && tel.length >= 10 ? (
          <a href={`tel:${tel}`}>{settings.phone}</a>
        ) : (
          <span className="placeholder">Phone to be added</span>
        )}
      </p>
      <p className="hours">{settings.hours || <span className="placeholder">Hours to be added</span>}</p>
    </div>
  );
}

export function SiteFooter({ settings }: { settings: FacilitySettings }) {
  return (
    <footer className="site-footer">
      <div className="wrap foot-grid">
        <div>
          <p className="brand-lockup">Harbor & Home Storage</p>
          <p className="foot-note">Clinton, Tennessee</p>
        </div>
        <div>
          <p className="foot-label">Visit</p>
          <VisitFacts settings={settings} />
        </div>
        <div>
          <p className="foot-label">Office</p>
          <p>
            <Link href="/admin">Staff sign-in</Link>
          </p>
          <p className="foot-note">
            Visit counts stay on this site. No third-party advertising trackers.
          </p>
        </div>
      </div>
    </footer>
  );
}
