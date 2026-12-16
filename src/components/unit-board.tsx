"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { unitTypeLabel } from "@/lib/constants";
import { formatMonthly, formatSize } from "@/lib/format";
import type { PublicUnit } from "@/lib/types";

type UnitGroup = PublicUnit & { count: number };

function groupUnits(units: PublicUnit[]): UnitGroup[] {
  const groups = new Map<string, UnitGroup>();
  for (const unit of units) {
    const key = [unit.sizeLabel, unit.unitType, unit.priceCents, unit.status].join("|");
    const existing = groups.get(key);
    if (existing) existing.count += 1;
    else groups.set(key, { ...unit, count: 1 });
  }
  return [...groups.values()];
}

export function UnitBoard({ units }: { units: PublicUnit[] }) {
  const groups = useMemo(() => groupUnits(units), [units]);
  const sizes = useMemo(() => {
    const labels = new Set(groups.map((unit) => unit.sizeLabel));
    return ["All", ...labels];
  }, [groups]);
  const [size, setSize] = useState("All");
  const shown = size === "All" ? groups : groups.filter((unit) => unit.sizeLabel === size);
  const open = units.filter((unit) => unit.status === "available").length;
  const reserved = units.length - open;

  if (units.length === 0) {
    return (
      <div className="empty-board">
        <p>No units are listed yet.</p>
        <Link className="btn btn-primary" href="/contact">
          Tell us what you need
        </Link>
      </div>
    );
  }

  return (
    <div>
      {units.some((unit) => unit.isSample) ? (
        <p className="sample-note">
          A few listings are samples, marked Sample, so this page is not empty. The office can remove them.
        </p>
      ) : null}
      <p className="inventory-count">
        {open} open
        {reserved ? ` · ${reserved} reserved` : ""}
      </p>
      <div className="filters" role="group" aria-label="Filter by size">
        {sizes.map((label) => (
          <button
            key={label}
            type="button"
            className={label === size ? "filter on" : "filter"}
            aria-pressed={label === size}
            onClick={() => setSize(label)}
          >
            {label === "All" ? "All" : formatSize(label)}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="empty-board">
          Nothing in that size right now. <Link href="/contact">Ask the office</Link> and we will see what can be done.
        </p>
      ) : (
        <ul className="unit-list">
          {shown.map((unit) => {
            const reservedUnit = unit.status === "reserved";
            return (
              <li key={unit.id} className="unit">
                <div>
                  <p className="unit-size">{formatSize(unit.sizeLabel)}</p>
                  {unit.isSample ? <p className="sample-flag">Sample</p> : null}
                </div>
                <p className="unit-type">{unitTypeLabel(unit.unitType)}</p>
                <p className="unit-notes">
                  {unit.count} {unit.status === "reserved" ? "reserved" : "available"}
                  {unit.notes ? ` · ${unit.notes}` : ""}
                </p>
                <p className="unit-price">
                  {formatMonthly(unit.priceCents)}
                  <span> / month</span>
                </p>
                {reservedUnit ? (
                  <Link className="btn btn-quiet" href={`/contact?unit=${encodeURIComponent(unit.id)}#inquire`}>
                    Reserved · Inquire
                  </Link>
                ) : (
                  <Link className="btn btn-primary" href={`/contact?unit=${encodeURIComponent(unit.id)}#inquire`}>
                    Reserve
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="form-note">Reserving sends an inquiry. The office confirms the hold.</p>
    </div>
  );
}
