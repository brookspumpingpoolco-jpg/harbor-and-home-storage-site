alter table facility_settings add column postal_code text not null default '';

update facility_settings
set street_address = '233 Hiway Drive',
    city = 'Clinton',
    state = 'TN',
    postal_code = '37716',
    phone = '(865) 830-0015'
where id = 1;

delete from units;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '5x5-' || lpad(n::text, 2, '0'), '5×5', 5, 5, 'drive-up', 4000, '', 'available', false
from generate_series(1, 7) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '10x5-' || lpad(n::text, 2, '0'), '10×5', 10, 5, 'drive-up', 8000, '', 'available', false
from generate_series(1, 10) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '10x10-' || lpad(n::text, 2, '0'), '10×10', 10, 10, 'drive-up', 9000, '', 'available', false
from generate_series(1, 20) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '10x15-' || lpad(n::text, 2, '0'), '10×15', 10, 15, 'drive-up', 13000, '', 'available', false
from generate_series(1, 10) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '10x20-' || lpad(n::text, 2, '0'), '10×20', 10, 20, 'drive-up', 16500, '', 'available', false
from generate_series(1, 10) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '10x30-' || lpad(n::text, 2, '0'), '10×30', 10, 30, 'drive-up', 20000, '', 'available', false
from generate_series(1, 10) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select '14x40-' || lpad(n::text, 2, '0'), '14×40', 14, 40, 'drive-up', 28500, '', 'available', false
from generate_series(1, 10) as n;

insert into units (id, size_label, width_ft, length_ft, unit_type, price_cents, notes, status, is_sample)
select 'parking-' || lpad(n::text, 2, '0'), 'Parking', 1, 1, 'parking', 7500, '', 'available', false
from generate_series(1, 8) as n;
