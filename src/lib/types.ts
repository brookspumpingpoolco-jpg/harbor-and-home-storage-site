import type { LeadStatus, UnitStatus, UnitType } from "./constants";

export type FacilitySettings = {
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  phone: string;
  hours: string;
};

export type PublicUnit = {
  id: string;
  sizeLabel: string;
  widthFt: number;
  lengthFt: number;
  unitType: UnitType;
  priceCents: number;
  notes: string;
  status: "available" | "reserved";
  isSample: boolean;
};

export type AdminUnit = {
  id: string;
  sizeLabel: string;
  widthFt: number;
  lengthFt: number;
  unitType: UnitType;
  priceCents: number;
  notes: string;
  status: UnitStatus;
  reservedFor: string;
  reservedOn: string;
  isSample: boolean;
};

export type Lead = {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  email: string;
  unitId: string;
  unitSize: string;
  unitLabel: string;
  moveInDate: string;
  message: string;
  status: LeadStatus;
  smsStatus: string;
  smsDetail: string;
};

export type RangeKey = "today" | "7d" | "30d";
