import { UNIT_STATUSES, type UnitStatus, type UnitType } from "./constants";
import { cleanBlock, cleanLine, dollarsToCents, isUnitType, sizeFromParts } from "./validate";

export type ParsedUnit = {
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

export function parseUnit(body: Record<string, unknown>): { ok: true; value: ParsedUnit } | { ok: false; error: string } {
  const unitType = String(body.unitType || "");
  if (!isUnitType(unitType)) return { ok: false, error: "Choose a unit type." };
  const width = unitType === "parking" ? 1 : Number(body.widthFt);
  const length = unitType === "parking" ? 1 : Number(body.lengthFt);
  const sizeLabel = unitType === "parking" ? "Parking" : sizeFromParts(width, length);
  if (!sizeLabel) return { ok: false, error: "Enter a width and length in feet." };
  const priceCents = dollarsToCents(body.price);
  if (priceCents == null) return { ok: false, error: "Enter a monthly price." };
  const status = String(body.status || "");
  if (!UNIT_STATUSES.includes(status as UnitStatus)) return { ok: false, error: "Choose a status." };
  const reservedFor = cleanLine(body.reservedFor, 120);
  const reservedOn = cleanLine(body.reservedOn, 10);
  if (status === "reserved") {
    if (reservedFor.length < 2) return { ok: false, error: "Add who the unit is reserved for." };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reservedOn)) return { ok: false, error: "Add the reservation date." };
  }
  return {
    ok: true,
    value: {
      sizeLabel,
      widthFt: width,
      lengthFt: length,
      unitType,
      priceCents,
      notes: cleanBlock(body.notes, 500),
      status: status as UnitStatus,
      reservedFor,
      reservedOn: status === "reserved" ? reservedOn : "",
    },
  };
}
