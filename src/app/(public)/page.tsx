import Link from "next/link";
import { LeadForm } from "@/components/lead-form";
import { UnitBoard } from "@/components/unit-board";
import { SIZE_PRESETS } from "@/lib/constants";
import { getSettings, listPublicUnits } from "@/lib/data";
import { formatSize } from "@/lib/format";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

const FITS: Record<string, string> = {
  "5×5": "A closet. Boxes, a season of clothes, a few small pieces.",
  "10×5": "A walk-in closet, or the back of a van.",
  "10×10": "A bedroom. A sofa, a mattress, and the boxes around them.",
  "10×15": "A small apartment’s worth of furniture.",
  "10×20": "A two-bedroom apartment, or a garage of tools and toys.",
  "10×30": "A house move, when most of a home has to wait.",
  "14×40": "A large bay for a vehicle, a workshop, or most of a household.",
};

export default async function HomePage() {
  const [settings, units] = await Promise.all([getSettings(), listPublicUnits()]);
  const place = [settings.city, settings.state].filter(Boolean).join(", ") || "Clinton, Tennessee";
  const json = {
    "@context": "https://schema.org",
    "@type": "SelfStorage",
    name: "Harbor & Home Storage",
    url: siteUrl(),
    address: {
      "@type": "PostalAddress",
      addressLocality: settings.city || undefined,
      addressRegion: settings.state || undefined,
      streetAddress: settings.streetAddress || undefined,
      postalCode: settings.postalCode || undefined,
      addressCountry: "US",
    },
    ...(settings.phone ? { telephone: settings.phone } : {}),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(json).replace(/</g, "\\u003c") }}
      />
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Self storage · {place}</p>
            <h1>
              A quieter kind
              <em> of storage.</em>
            </h1>
            <p className="lede">
              Drive-up storage and vehicle parking at 233 Hiway Drive in Clinton. See what is open, or tell us the size
              you need.
            </p>
            <div className="actions">
              <a className="btn btn-primary" href="#available">
                See available units
              </a>
              <a className="btn btn-quiet" href="#inquire">
                Inquire
              </a>
            </div>
          </div>
          <figure className="plate plate-photo">
            <img src="/facility.jpg" alt="A row of gray roll-up storage units at Harbor and Home Storage" />
          </figure>
        </div>
      </section>

      <section className="section" id="why">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Why Harbor & Home</p>
            <h2>Kept by the people who own it.</h2>
          </div>
          <ol className="why">
            <li>
              <span>01</span>
              <h3>In Clinton</h3>
              <p>
                The facility is at 233 Hiway Drive. An inquiry comes to the people who run it.
              </p>
            </li>
            <li>
              <span>02</span>
              <h3>Drive-up units and parking</h3>
              <p>
                Roll-up units you can pull up to, and parking spots for a vehicle or trailer.
              </p>
            </li>
            <li>
              <span>03</span>
              <h3>Prices you can read</h3>
              <p>Every open unit shows its size and monthly rate. Nothing is hidden behind a callback.</p>
            </li>
            <li>
              <span>04</span>
              <h3>A direct reply</h3>
              <p>Leave your name and number. The office gets a text with what you asked for, and your note is saved here.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section section-alt" id="sizes">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Unit sizes</p>
            <h2>A guide to what fits.</h2>
            <p className="lede narrow">
              These are typical fits, not a promise of stock. The units actually open are listed below, with their rates.
            </p>
          </div>
          <ul className="sizes">
            {SIZE_PRESETS.map((size) => (
              <li key={size.label}>
                <p className="size-name">{formatSize(size.label)}</p>
                <p>{FITS[size.label]}</p>
                <Link href={`/contact?size=${encodeURIComponent(size.label)}#inquire`}>Ask about {formatSize(size.label)}</Link>
              </li>
            ))}
            <li>
              <p className="size-name">Parking</p>
              <p>A spot for a vehicle, trailer, or boat.</p>
              <Link href="/contact?size=Parking#inquire">Ask about parking</Link>
            </li>
          </ul>
        </div>
      </section>

      <section className="section" id="available">
        <div className="wrap">
          <div className="section-head">
            <p className="eyebrow">Available units</p>
            <h2>What is open right now.</h2>
          </div>
          <UnitBoard units={units} />
        </div>
      </section>

      <section className="section section-alt" id="inquire">
        <div className="wrap inquire-grid">
          <div>
            <p className="eyebrow">Contact</p>
            <h2>Tell us what you need held.</h2>
            <p className="lede narrow">
              Name and phone are enough. Add a size, a specific unit, or a move-in date if you know them.
            </p>
          </div>
          <LeadForm units={units} />
        </div>
      </section>
    </main>
  );
}
