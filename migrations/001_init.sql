create table facility_settings (
  id integer primary key check (id = 1),
  street_address text not null default '',
  city text not null default '',
  state text not null default '',
  phone text not null default '',
  hours text not null default ''
);

insert into facility_settings (id, city, state) values (1, 'Clinton', 'Tennessee');

create table units (
  id text primary key,
  size_label text not null,
  width_ft integer not null,
  length_ft integer not null,
  unit_type text not null,
  price_cents integer not null,
  notes text not null default '',
  status text not null,
  reserved_for text not null default '',
  reserved_on date,
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status in ('available', 'reserved', 'rented')),
  check (unit_type in ('climate-controlled', 'drive-up', 'indoor', 'parking')),
  check (price_cents >= 0 and price_cents <= 1000000),
  check (width_ft > 0 and length_ft > 0)
);

insert into units (
  id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample
) values
  ('sample-5x5-cc', '5×5', 5, 5, 'climate-controlled', 4900, 'Sample listing — safe to delete.', 'available', true),
  ('sample-5x10-du', '5×10', 5, 10, 'drive-up', 6900, 'Sample listing — safe to delete.', 'available', true),
  ('sample-10x10-cc', '10×10', 10, 10, 'climate-controlled', 9900, 'Sample listing — safe to delete.', 'available', true),
  ('sample-10x15-du', '10×15', 10, 15, 'drive-up', 12900, 'Sample listing — safe to delete.', 'available', true);

insert into units (
  id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, reserved_for, reserved_on, is_sample
) values (
  'sample-10x20-du', '10×20', 10, 20, 'drive-up', 15900,
  'Sample listing — safe to delete.',
  'reserved', 'Sample hold', current_date, true
);

insert into units (
  id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample
) values (
  'sample-10x30-du', '10×30', 10, 30, 'drive-up', 19900,
  'Sample listing — safe to delete. Rented units stay off the public list.',
  'rented', true
);

create table leads (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  phone text not null,
  email text not null default '',
  unit_id text not null default '',
  unit_size text not null default '',
  unit_label text not null default '',
  move_in_date date,
  message text not null default '',
  status text not null default 'new',
  sms_status text not null default 'pending',
  sms_detail text not null default '',
  check (status in ('new', 'contacted', 'reserved', 'closed')),
  check (sms_status in ('pending', 'sent', 'skipped', 'failed'))
);

create index leads_created_at_idx on leads (created_at desc);

create table visitors (
  id text primary key,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  landing_path text not null default '',
  referrer_host text not null default '',
  referrer_label text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  device_type text not null default '',
  city text not null default '',
  region text not null default '',
  country text not null default ''
);

create table sessions (
  id text primary key,
  visitor_id text not null,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  duration_seconds integer not null default 0,
  landing_path text not null default '',
  referrer_host text not null default '',
  referrer_label text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  device_type text not null default '',
  city text not null default '',
  region text not null default '',
  country text not null default '',
  page_count integer not null default 0,
  is_returning boolean not null default false
);

create index sessions_last_seen_idx on sessions (last_seen_at desc);
create index sessions_visitor_idx on sessions (visitor_id);

create table page_views (
  id text primary key,
  visitor_id text not null,
  session_id text not null,
  path text not null,
  viewed_at timestamptz not null default now(),
  viewed_on text not null,
  duration_seconds integer not null default 0
);

create index page_views_viewed_at_idx on page_views (viewed_at desc);
create index page_views_session_idx on page_views (session_id);
create index page_views_on_idx on page_views (viewed_on);

create table admin_sessions (
  token_hash text primary key,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table rate_limits (
  bucket text primary key,
  hits integer not null,
  reset_at timestamptz not null
);

create table app_state (
  key text primary key,
  value text not null
);
