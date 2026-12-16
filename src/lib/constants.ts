export const SIZE_PRESETS = [
  { label: "5×5", width: 5, length: 5 },
  { label: "10×5", width: 10, length: 5 },
  { label: "10×10", width: 10, length: 10 },
  { label: "10×15", width: 10, length: 15 },
  { label: "10×20", width: 10, length: 20 },
  { label: "10×30", width: 10, length: 30 },
  { label: "14×40", width: 14, length: 40 },
] as const;

export const UNIT_TYPES = [
  { value: "drive-up", label: "Drive-up" },
  { value: "indoor", label: "Indoor" },
  { value: "parking", label: "Parking" },
] as const;

export const UNIT_STATUSES = ["available", "reserved", "rented"] as const;
export const LEAD_STATUSES = ["new", "contacted", "reserved", "closed"] as const;

export type UnitType = (typeof UNIT_TYPES)[number]["value"];
export type UnitStatus = (typeof UNIT_STATUSES)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export function unitTypeLabel(value: string): string {
  return UNIT_TYPES.find((item) => item.value === value)?.label ?? value;
}

export function statusLabel(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}
