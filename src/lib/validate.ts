import { SIZE_PRESETS, UNIT_TYPES, type UnitType } from "./constants";

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function cleanLine(input: unknown, max: number): string {
  return String(input ?? "")
    .replace(CONTROL, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function cleanBlock(input: unknown, max: number): string {
  return String(input ?? "")
    .replace(CONTROL, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, max);
}

export function validPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function validEmail(email: string): boolean {
  if (!email) return true;
  if (email.length > 120) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function validMoveIn(value: string): boolean {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return false;
  const today = new Date();
  const min = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 1);
  const max = Date.UTC(today.getUTCFullYear() + 2, today.getUTCMonth(), today.getUTCDate());
  const time = date.getTime();
  return time >= min && time <= max;
}

export function isUnitType(value: string): value is UnitType {
  return UNIT_TYPES.some((item) => item.value === value);
}

export function sizeFromParts(width: number, length: number): string | null {
  if (!Number.isInteger(width) || !Number.isInteger(length)) return null;
  if (width < 1 || length < 1 || width > 40 || length > 60) return null;
  return `${width}×${length}`;
}

export function presetSize(label: string): { width: number; length: number } | null {
  const found = SIZE_PRESETS.find((item) => item.label === label);
  return found ? { width: found.width, length: found.length } : null;
}

export function dollarsToCents(input: unknown): number | null {
  const raw = String(input ?? "").trim().replace(/[$,]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  const cents = Math.round(Number(raw) * 100);
  if (!Number.isFinite(cents) || cents < 0 || cents > 1_000_000) return null;
  return cents;
}

export function safePath(input: unknown): string {
  const path = cleanLine(input, 200);
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || path.includes("..")) return "/";
  return path;
}

export function safeToken(input: unknown, max = 80): string {
  return cleanLine(input, max).replace(/[^\w .+\-:/@]/g, "").slice(0, max);
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function isRecordId(value: string): boolean {
  return /^[A-Za-z0-9-]{1,80}$/.test(value);
}
