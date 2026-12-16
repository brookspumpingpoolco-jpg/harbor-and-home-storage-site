import "server-only";
import { cache } from "react";
import { randomUUID } from "node:crypto";
import type { LeadStatus, UnitStatus, UnitType } from "./constants";
import { sql } from "./db";
import { easternDate, easternMidnight } from "./format";
import type { AdminUnit, FacilitySettings, Lead, PublicUnit, RangeKey } from "./types";

function text(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  return value == null ? "" : String(value);
}

function dateOnly(value: unknown): string {
  if (!value) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function flag(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1;
}

function num(value: unknown): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

type UnitRow = {
  id: string;
  size_label: string;
  width_ft: number;
  length_ft: number;
  unit_type: string;
  price_cents: number;
  notes: string;
  status: string;
  reserved_for: string;
  reserved_on: unknown;
  is_sample: unknown;
};

function toAdmin(row: UnitRow): AdminUnit {
  return {
    id: row.id,
    sizeLabel: row.size_label,
    widthFt: num(row.width_ft),
    lengthFt: num(row.length_ft),
    unitType: row.unit_type as UnitType,
    priceCents: num(row.price_cents),
    notes: row.notes,
    status: row.status as UnitStatus,
    reservedFor: row.reserved_for ?? "",
    reservedOn: dateOnly(row.reserved_on),
    isSample: flag(row.is_sample),
  };
}

export const getSettings = cache(async (): Promise<FacilitySettings> => {
  const rows = await sql<{
    street_address: string;
    city: string;
    state: string;
    postal_code: string;
    phone: string;
    hours: string;
  }>("select street_address, city, state, postal_code, phone, hours from facility_settings where id = 1");
  const row = rows[0];
  return {
    streetAddress: row?.street_address ?? "",
    city: row?.city ?? "",
    state: row?.state ?? "",
    postalCode: row?.postal_code ?? "",
    phone: row?.phone ?? "",
    hours: row?.hours ?? "",
  };
});

export async function saveSettings(settings: FacilitySettings): Promise<void> {
  await sql(
    `update facility_settings
     set street_address = $1, city = $2, state = $3, postal_code = $4, phone = $5, hours = $6
     where id = 1`,
    [settings.streetAddress, settings.city, settings.state, settings.postalCode, settings.phone, settings.hours],
  );
}

const UNIT_COLUMNS = `id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, reserved_for, reserved_on, is_sample`;

export const listPublicUnits = cache(async (): Promise<PublicUnit[]> => {
  const rows = await sql<UnitRow>(
    `select ${UNIT_COLUMNS} from units
     where status in ('available', 'reserved')
     order by case when unit_type = 'parking' then 1 else 0 end, width_ft * length_ft, length_ft, unit_type`,
  );
  return rows.map((row) => {
    const unit = toAdmin(row);
    return {
      id: unit.id,
      sizeLabel: unit.sizeLabel,
      widthFt: unit.widthFt,
      lengthFt: unit.lengthFt,
      unitType: unit.unitType,
      priceCents: unit.priceCents,
      notes: unit.notes,
      status: unit.status === "reserved" ? "reserved" : "available",
      isSample: unit.isSample,
    };
  });
});

export async function listAllUnits(): Promise<AdminUnit[]> {
  const rows = await sql<UnitRow>(
    `select ${UNIT_COLUMNS} from units order by case when unit_type = 'parking' then 1 else 0 end, width_ft * length_ft, length_ft, id`,
  );
  return rows.map(toAdmin);
}

export async function getUnit(id: string): Promise<AdminUnit | null> {
  const rows = await sql<UnitRow>(`select ${UNIT_COLUMNS} from units where id = $1`, [id]);
  return rows[0] ? toAdmin(rows[0]) : null;
}

export type UnitInput = {
  sizeLabel: string;
  widthFt: number;
  lengthFt: number;
  unitType: UnitType;
  priceCents: number;
  notes: string;
  status: UnitStatus;
  reservedFor: string;
  reservedOn: string;
};

export async function createUnit(input: UnitInput): Promise<string> {
  const id = randomUUID();
  await sql(
    `insert into units (
      id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, reserved_for, reserved_on, is_sample
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,false)`,
    [
      id,
      input.sizeLabel,
      input.widthFt,
      input.lengthFt,
      input.unitType,
      input.priceCents,
      input.notes,
      input.status,
      input.status === "reserved" ? input.reservedFor : "",
      input.status === "reserved" && input.reservedOn ? input.reservedOn : null,
    ],
  );
  return id;
}

export async function updateUnit(id: string, input: UnitInput): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `update units set
      size_label = $2,
      width_ft = $3,
      length_ft = $4,
      unit_type = $5,
      price_cents = $6,
      notes = $7,
      status = $8,
      reserved_for = $9,
      reserved_on = $10,
      updated_at = now()
     where id = $1
     returning id`,
    [
      id,
      input.sizeLabel,
      input.widthFt,
      input.lengthFt,
      input.unitType,
      input.priceCents,
      input.notes,
      input.status,
      input.status === "reserved" ? input.reservedFor : "",
      input.status === "reserved" && input.reservedOn ? input.reservedOn : null,
    ],
  );
  return Boolean(rows[0]);
}

export async function deleteUnit(id: string): Promise<void> {
  await sql("delete from units where id = $1", [id]);
}

export async function deleteSampleUnits(): Promise<number> {
  const rows = await sql<{ id: string }>("delete from units where is_sample = true returning id");
  return rows.length;
}

export type NewLead = {
  name: string;
  phone: string;
  email: string;
  unitId: string;
  unitSize: string;
  unitLabel: string;
  moveInDate: string;
  message: string;
};

export async function createLead(input: NewLead): Promise<string> {
  const id = randomUUID();
  await sql(
    `insert into leads (
      id, name, phone, email, unit_id, unit_size, unit_label, move_in_date, message, status, sms_status, sms_detail
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'new','pending','')`,
    [
      id,
      input.name,
      input.phone,
      input.email,
      input.unitId,
      input.unitSize,
      input.unitLabel,
      input.moveInDate || null,
      input.message,
    ],
  );
  return id;
}

export async function setLeadSms(id: string, status: string, detail: string): Promise<void> {
  await sql("update leads set sms_status = $2, sms_detail = $3 where id = $1", [id, status, detail.slice(0, 200)]);
}

export async function countSentSmsSince(since: Date): Promise<number> {
  const rows = await sql<{ n: number }>(
    "select count(*)::int as n from leads where sms_status = 'sent' and created_at >= $1",
    [since.toISOString()],
  );
  return num(rows[0]?.n);
}

export async function listLeads(): Promise<Lead[]> {
  const rows = await sql<{
    id: string;
    created_at: unknown;
    name: string;
    phone: string;
    email: string;
    unit_id: string;
    unit_size: string;
    unit_label: string;
    move_in_date: unknown;
    message: string;
    status: string;
    sms_status: string;
    sms_detail: string;
  }>("select * from leads order by created_at desc limit 500");
  return rows.map((row) => ({
    id: row.id,
    createdAt: text(row.created_at),
    name: row.name,
    phone: row.phone,
    email: row.email,
    unitId: row.unit_id,
    unitSize: row.unit_size,
    unitLabel: row.unit_label,
    moveInDate: dateOnly(row.move_in_date),
    message: row.message,
    status: row.status as LeadStatus,
    smsStatus: row.sms_status,
    smsDetail: row.sms_detail,
  }));
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<boolean> {
  const rows = await sql<{ id: string }>("update leads set status = $2 where id = $1 returning id", [id, status]);
  return Boolean(rows[0]);
}

export type CountCard = {
  visitors: number;
  views: number;
  leads: number;
};

export type NamedCount = { label: string; count: number };

export type RecentVisit = {
  id: string;
  lastSeen: string;
  startedAt: string;
  durationSeconds: number;
  landingPath: string;
  source: string;
  device: string;
  place: string;
  returning: boolean;
  pages: string[];
};

export type Analytics = {
  cards: Record<RangeKey, CountCard>;
  range: RangeKey;
  uniqueVisitors: number;
  newVisitors: number;
  returningVisitors: number;
  liveVisitors: number;
  averageSeconds: number;
  sources: NamedCount[];
  devices: NamedCount[];
  places: NamedCount[];
  pages: { path: string; views: number; visitors: number }[];
  days: { day: string; views: number }[];
  recent: RecentVisit[];
  leadsBySize: NamedCount[];
  units: { available: number; reserved: number; rented: number; total: number };
};

function rangeStart(range: RangeKey): Date {
  if (range === "today") return easternMidnight();
  const days = range === "7d" ? 7 : 30;
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

async function cardSince(since: Date): Promise<CountCard> {
  const [views, leads] = await Promise.all([
    sql<{ visitors: number; views: number }>(
      `select count(distinct visitor_id)::int as visitors, count(*)::int as views
       from page_views where viewed_at >= $1`,
      [since.toISOString()],
    ),
    sql<{ n: number }>("select count(*)::int as n from leads where created_at >= $1", [since.toISOString()]),
  ]);
  return {
    visitors: num(views[0]?.visitors),
    views: num(views[0]?.views),
    leads: num(leads[0]?.n),
  };
}

export async function getAnalytics(range: RangeKey): Promise<Analytics> {
  const start = rangeStart(range);
  const startIso = start.toISOString();
  const liveSince = new Date(Date.now() - 2 * 60 * 1000).toISOString();
  const chartStart = easternDate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000));

  const [today, week, month, mix, live, duration, sources, devices, places, pages, days, recentRows, leadsBySize, unitRows] =
    await Promise.all([
      cardSince(easternMidnight()),
      cardSince(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)),
      cardSince(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)),
      sql<{ unique_visitors: number; new_visitors: number; returning_visitors: number }>(
        `select count(*)::int as unique_visitors,
                count(*) filter (where v.first_seen >= $1)::int as new_visitors,
                count(*) filter (where v.first_seen < $1)::int as returning_visitors
         from (select distinct visitor_id from page_views where viewed_at >= $1) seen
         join visitors v on v.id = seen.visitor_id`,
        [startIso],
      ),
      sql<{ n: number }>("select count(*)::int as n from sessions where last_seen_at >= $1", [liveSince]),
      sql<{ avg: number }>(
        `select coalesce(avg(duration_seconds), 0)::int as avg
         from sessions where started_at >= $1 and duration_seconds > 0`,
        [startIso],
      ),
      sql<{ label: string; n: number }>(
        `select coalesce(nullif(referrer_label, ''), 'Direct') as label, count(*)::int as n
         from sessions where started_at >= $1
         group by 1 order by n desc limit 8`,
        [startIso],
      ),
      sql<{ label: string; n: number }>(
        `select coalesce(nullif(device_type, ''), 'Unknown') as label, count(*)::int as n
         from sessions where started_at >= $1
         group by 1 order by n desc`,
        [startIso],
      ),
      sql<{ label: string; n: number }>(
        `select case
                  when city = '' and region = '' then 'Unknown'
                  when city = '' then region
                  when region = '' then city
                  else city || ', ' || region
                end as label,
                count(*)::int as n
         from sessions where started_at >= $1
         group by 1 order by n desc limit 8`,
        [startIso],
      ),
      sql<{ path: string; views: number; visitors: number }>(
        `select path, count(*)::int as views, count(distinct visitor_id)::int as visitors
         from page_views where viewed_at >= $1
         group by path order by views desc limit 8`,
        [startIso],
      ),
      sql<{ viewed_on: string; views: number }>(
        `select viewed_on, count(*)::int as views
         from page_views where viewed_on >= $1
         group by viewed_on order by viewed_on`,
        [chartStart],
      ),
      sql<{
        id: string;
        last_seen_at: unknown;
        started_at: unknown;
        duration_seconds: number;
        landing_path: string;
        referrer_label: string;
        utm_source: string;
        device_type: string;
        city: string;
        region: string;
        country: string;
        is_returning: unknown;
      }>(
        `select id, last_seen_at, started_at, duration_seconds, landing_path, referrer_label, utm_source,
                device_type, city, region, country, is_returning
         from sessions order by last_seen_at desc limit 12`,
      ),
      sql<{ label: string; n: number }>(
        `select coalesce(nullif(trim(unit_size), ''), 'Not specified') as label, count(*)::int as n
         from leads where created_at >= $1
         group by 1 order by n desc`,
        [startIso],
      ),
      sql<{ status: string; n: number }>("select status, count(*)::int as n from units group by status"),
    ]);

  const recentIds = recentRows.map((row) => row.id);
  let pageRows: { session_id: string; path: string }[] = [];
  if (recentIds.length > 0) {
    const placeholders = recentIds.map((_, index) => `$${index + 1}`).join(",");
    pageRows = await sql<{ session_id: string; path: string }>(
      `select session_id, path from page_views
       where session_id in (${placeholders})
       order by viewed_at`,
      recentIds,
    );
  }
  const pagesBySession = new Map<string, string[]>();
  for (const row of pageRows) {
    const list = pagesBySession.get(row.session_id) ?? [];
    if (list[list.length - 1] !== row.path) list.push(row.path);
    pagesBySession.set(row.session_id, list);
  }

  const dayMap = new Map(days.map((row) => [String(row.viewed_on).slice(0, 10), num(row.views)]));
  const filled: { day: string; views: number }[] = [];
  for (let i = 29; i >= 0; i -= 1) {
    const day = easternDate(new Date(Date.now() - i * 24 * 60 * 60 * 1000));
    filled.push({ day, views: dayMap.get(day) ?? 0 });
  }

  const units = { available: 0, reserved: 0, rented: 0, total: 0 };
  for (const row of unitRows) {
    const count = num(row.n);
    units.total += count;
    if (row.status === "available") units.available = count;
    if (row.status === "reserved") units.reserved = count;
    if (row.status === "rented") units.rented = count;
  }

  return {
    cards: { today, "7d": week, "30d": month },
    range,
    uniqueVisitors: num(mix[0]?.unique_visitors),
    newVisitors: num(mix[0]?.new_visitors),
    returningVisitors: num(mix[0]?.returning_visitors),
    liveVisitors: num(live[0]?.n),
    averageSeconds: num(duration[0]?.avg),
    sources: sources.map((row) => ({ label: row.label, count: num(row.n) })),
    devices: devices.map((row) => ({ label: row.label, count: num(row.n) })),
    places: places.map((row) => ({ label: row.label, count: num(row.n) })),
    pages: pages.map((row) => ({ path: row.path, views: num(row.views), visitors: num(row.visitors) })),
    days: filled,
    recent: recentRows.map((row) => ({
      id: row.id,
      lastSeen: text(row.last_seen_at),
      startedAt: text(row.started_at),
      durationSeconds: num(row.duration_seconds),
      landingPath: row.landing_path,
      source: row.utm_source || row.referrer_label || "Direct",
      device: row.device_type || "Unknown",
      place: [row.city, row.region].filter(Boolean).join(", ") || row.country || "Unknown",
      returning: flag(row.is_returning),
      pages: pagesBySession.get(row.id) ?? (row.landing_path ? [row.landing_path] : []),
    })),
    leadsBySize: leadsBySize.map((row) => ({ label: row.label, count: num(row.n) })),
    units,
  };
}

export async function getBriefing(): Promise<{
  openUnits: number;
  newLeads: number;
  visitorsToday: number;
}> {
  const [units, leads, visitors] = await Promise.all([
    sql<{ n: number }>("select count(*)::int as n from units where status = 'available'"),
    sql<{ n: number }>("select count(*)::int as n from leads where status = 'new'"),
    sql<{ n: number }>(
      "select count(distinct visitor_id)::int as n from page_views where viewed_at >= $1",
      [easternMidnight().toISOString()],
    ),
  ]);
  return {
    openUnits: num(units[0]?.n),
    newLeads: num(leads[0]?.n),
    visitorsToday: num(visitors[0]?.n),
  };
}
