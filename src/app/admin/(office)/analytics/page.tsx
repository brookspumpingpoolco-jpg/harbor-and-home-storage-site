import type { Metadata } from "next";
import Link from "next/link";
import { RefreshEvery } from "@/components/refresh";
import { getAnalytics, type NamedCount } from "@/lib/data";
import { formatDay, formatDuration, formatWhen, percent } from "@/lib/format";
import type { RangeKey } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Visitors" };

const RANGES: { key: RangeKey; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 days" },
  { key: "30d", label: "30 days" },
];

function Bars({ rows }: { rows: NamedCount[] }) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  if (rows.length === 0) return <p className="empty-board">Nothing in this period yet.</p>;
  return (
    <ul className="bars">
      {rows.map((row) => (
        <li key={row.label}>
          <span>{row.label}</span>
          <span className="bar" aria-hidden="true">
            <span style={{ width: `${(row.count / max) * 100}%` }} />
          </span>
          <strong>{row.count}</strong>
        </li>
      ))}
    </ul>
  );
}

function ViewsChart({ days }: { days: { day: string; views: number }[] }) {
  const max = Math.max(1, ...days.map((day) => day.views));
  const width = 640;
  const height = 160;
  const step = days.length > 1 ? width / (days.length - 1) : width;
  const points = days.map((day, index) => {
    const x = index * step;
    const y = height - 12 - (day.views / max) * (height - 28);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const last = points[points.length - 1] ?? `0,${height}`;
  const area = `M0,${height} L${points.join(" L")} L${last.split(",")[0]},${height} Z`;
  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Page views for each of the last 30 days">
        <path d={area} className="chart-area" />
        <polyline points={points.join(" ")} className="chart-line" />
      </svg>
      <figcaption>Page views for the last 30 days, counted in Eastern time.</figcaption>
    </figure>
  );
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const params = await searchParams;
  const range: RangeKey = params.range === "today" || params.range === "30d" ? params.range : "7d";
  const data = await getAnalytics(range);
  const card = data.cards[range];
  const rangeLabel = range === "today" ? "Today" : range === "7d" ? "the last 7 days" : "the last 30 days";
  const now = Date.now();

  return (
    <main>
      <RefreshEvery ms={30000} />
      <p className="eyebrow">Visitors</p>
      <h1>Who has been on the site</h1>
      <p className="lede narrow">
        First-party counts only. A visitor is a browser we have seen before, not a name. City and region come from the
        host’s connection headers when they are present. IP addresses are not stored.
      </p>

      <div className="stats">
        {RANGES.map((item) => {
          const counts = data.cards[item.key];
          return (
            <Link key={item.key} className={item.key === range ? "stat on" : "stat"} href={`/admin/analytics?range=${item.key}`}>
              <span className="stat-label">{item.label}</span>
              <span className="stat-num">{counts.visitors}</span>
              <span className="stat-meta">
                {counts.views} views · {counts.leads} inquiries · {percent(counts.leads, counts.visitors)} conversion
              </span>
            </Link>
          );
        })}
      </div>

      <h2>During {rangeLabel}</h2>
      <div className="stats stats-4">
        <div className="stat">
          <span className="stat-num">{data.uniqueVisitors}</span>
          <span className="stat-label">Unique visitors</span>
        </div>
        <div className="stat">
          <span className="stat-num">{data.newVisitors}</span>
          <span className="stat-label">New</span>
        </div>
        <div className="stat">
          <span className="stat-num">{data.returningVisitors}</span>
          <span className="stat-label">Returning</span>
        </div>
        <div className="stat">
          <span className="stat-num">{formatDuration(data.averageSeconds)}</span>
          <span className="stat-label">Average time on site</span>
        </div>
      </div>
      <p className="form-note">
        New means the first visit fell in this period. Returning means they had been here before it. Time on site is
        measured while a page stays open, and pauses after two quiet minutes. Conversion is inquiries divided by unique
        visitors.
      </p>

      <div className="split">
        <section>
          <h2>Live and recent</h2>
          <p className="stat-num live-count">{data.liveVisitors}</p>
          <p className="stat-label">On the site in the last 2 minutes</p>
          {data.recent.length === 0 ? (
            <p className="empty-board">No visits yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Seen</th>
                    <th>Visit</th>
                    <th>Source</th>
                    <th>Place</th>
                    <th>Device</th>
                    <th>Pages</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent.map((visit) => {
                    const live = now - new Date(visit.lastSeen).getTime() < 2 * 60 * 1000;
                    return (
                      <tr key={visit.id}>
                        <td>
                          {formatWhen(visit.lastSeen)}
                          {live ? <span className="sample-flag"> Live</span> : null}
                        </td>
                        <td>{visit.returning ? "Returning" : "New"}</td>
                        <td>{visit.source}</td>
                        <td>{visit.place}</td>
                        <td>{visit.device}</td>
                        <td>{visit.pages.join(" · ") || visit.landingPath}</td>
                        <td>{formatDuration(visit.durationSeconds)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <div className="split">
        <section>
          <h2>Where they came from</h2>
          <Bars rows={data.sources} />
        </section>
        <section>
          <h2>Device</h2>
          <Bars rows={data.devices} />
        </section>
      </div>

      <div className="split">
        <section>
          <h2>Rough location</h2>
          <Bars rows={data.places} />
          <p className="form-note">Unknown means the host did not send a city or region with the request.</p>
        </section>
        <section>
          <h2>Top pages</h2>
          {data.pages.length === 0 ? (
            <p className="empty-board">No page views in this period.</p>
          ) : (
            <div className="table-wrap">
              <table className="data">
                <thead>
                  <tr>
                    <th>Page</th>
                    <th>Views</th>
                    <th>Visitors</th>
                  </tr>
                </thead>
                <tbody>
                  {data.pages.map((page) => (
                    <tr key={page.path}>
                      <td>{page.path}</td>
                      <td>{page.views}</td>
                      <td>{page.visitors}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <h2>Page views</h2>
      <ViewsChart days={data.days} />
      {data.days.some((day) => day.views > 0) ? (
        <div className="table-wrap">
          <table className="data">
            <caption className="sr-only">Daily page views for the last 30 days</caption>
            <thead>
              <tr>
                <th>Day</th>
                <th>Views</th>
              </tr>
            </thead>
            <tbody>
              {data.days
                .filter((day) => day.views > 0)
                .slice(-10)
                .map((day) => (
                  <tr key={day.day}>
                    <td>{formatDay(day.day)}</td>
                    <td>{day.views}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <div className="split">
        <section>
          <h2>Inquiries by size</h2>
          <p className="form-note">
            {card.leads} inquiries from {card.visitors} unique visitors ({percent(card.leads, card.visitors)}).
          </p>
          <Bars rows={data.leadsBySize} />
        </section>
        <section>
          <h2>Units right now</h2>
          <Bars
            rows={[
              { label: "Available", count: data.units.available },
              { label: "Reserved", count: data.units.reserved },
              { label: "Rented", count: data.units.rented },
            ]}
          />
          <p className="form-note">
            Occupancy is rented units divided by all units: {data.units.rented} of {data.units.total} (
            {percent(data.units.rented, data.units.total)}).
          </p>
        </section>
      </div>
    </main>
  );
}
