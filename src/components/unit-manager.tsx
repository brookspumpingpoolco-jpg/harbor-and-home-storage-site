"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { SIZE_PRESETS, UNIT_TYPES, unitTypeLabel } from "@/lib/constants";
import { formatMonthly } from "@/lib/format";
import type { AdminUnit } from "@/lib/types";

type Draft = {
  preset: string;
  widthFt: string;
  lengthFt: string;
  unitType: string;
  price: string;
  notes: string;
  status: string;
  reservedFor: string;
  reservedOn: string;
};

const EMPTY: Draft = {
  preset: "10×10",
  widthFt: "10",
  lengthFt: "10",
  unitType: "drive-up",
  price: "",
  notes: "",
  status: "available",
  reservedFor: "",
  reservedOn: "",
};

function draftFrom(unit: AdminUnit | null): Draft {
  if (!unit) return EMPTY;
  const preset =
    unit.unitType === "parking"
      ? "custom"
      : SIZE_PRESETS.some((item) => item.width === unit.widthFt && item.length === unit.lengthFt)
        ? unit.sizeLabel
        : "custom";
  return {
    preset,
    widthFt: String(unit.widthFt),
    lengthFt: String(unit.lengthFt),
    unitType: unit.unitType,
    price: (unit.priceCents / 100).toFixed(unit.priceCents % 100 === 0 ? 0 : 2),
    notes: unit.notes,
    status: unit.status,
    reservedFor: unit.reservedFor,
    reservedOn: unit.reservedOn,
  };
}

async function send(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const payload = (await response.json().catch(() => ({}))) as { error?: string };
  if (!response.ok) throw new Error(payload.error || "That did not save.");
}

export function UnitManager({ units }: { units: AdminUnit[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = units.find((unit) => unit.id === editingId) ?? null;
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setDraft(draftFrom(editing));
    setError("");
  }, [editingId, editing]);

  function setPreset(label: string) {
    const match = SIZE_PRESETS.find((item) => item.label === label);
    setDraft((current) => ({
      ...current,
      preset: label,
      widthFt: match ? String(match.width) : current.widthFt,
      lengthFt: match ? String(match.length) : current.lengthFt,
    }));
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const body = {
      widthFt: Number(draft.widthFt),
      lengthFt: Number(draft.lengthFt),
      unitType: draft.unitType,
      price: draft.price,
      notes: draft.notes,
      status: draft.status,
      reservedFor: draft.reservedFor,
      reservedOn: draft.reservedOn,
    };
    try {
      if (editing) await send(`/api/admin/units/${editing.id}`, "PATCH", body);
      else await send("/api/admin/units", "POST", body);
      setEditingId(null);
      setDraft(EMPTY);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "That did not save.");
    } finally {
      setPending(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this unit?")) return;
    setError("");
    try {
      await send(`/api/admin/units/${id}`, "DELETE");
      if (editingId === id) setEditingId(null);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete that unit.");
    }
  }

  async function clearSamples() {
    if (!window.confirm("Remove every sample unit? Units you added will stay.")) return;
    setError("");
    try {
      await send("/api/admin/units/clear-samples", "POST");
      setEditingId(null);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not remove the samples.");
    }
  }

  return (
    <div className="manager">
      <form className="office-form" onSubmit={onSubmit}>
        <div className="office-head">
          <h2>{editing ? `Edit ${editing.sizeLabel}` : "Add a unit"}</h2>
          {editing ? (
            <button
              type="button"
              className="text-btn"
              onClick={() => setEditingId(null)}
            >
              Cancel edit
            </button>
          ) : null}
        </div>
        <div className="form-grid">
          {draft.unitType === "parking" ? null : (
            <label>
              Size
              <select value={draft.preset} onChange={(event) => setPreset(event.target.value)}>
                {SIZE_PRESETS.map((item) => (
                  <option key={item.label} value={item.label}>
                    {item.label}
                  </option>
                ))}
                <option value="custom">Custom</option>
              </select>
            </label>
          )}
          <label>
            Type
            <select value={draft.unitType} onChange={(event) => setDraft({ ...draft, unitType: event.target.value })}>
              {UNIT_TYPES.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          {draft.unitType !== "parking" && draft.preset === "custom" ? (
            <>
              <label>
                Width (ft)
                <input
                  inputMode="numeric"
                  value={draft.widthFt}
                  onChange={(event) => setDraft({ ...draft, widthFt: event.target.value })}
                  required
                />
              </label>
              <label>
                Length (ft)
                <input
                  inputMode="numeric"
                  value={draft.lengthFt}
                  onChange={(event) => setDraft({ ...draft, lengthFt: event.target.value })}
                  required
                />
              </label>
            </>
          ) : null}
          <label>
            Monthly price
            <input
              inputMode="decimal"
              value={draft.price}
              onChange={(event) => setDraft({ ...draft, price: event.target.value })}
              placeholder="99"
              required
            />
          </label>
          <label>
            Status
            <select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="rented">Rented</option>
            </select>
          </label>
          {draft.status === "reserved" ? (
            <>
              <label>
                Reserved for
                <input
                  value={draft.reservedFor}
                  onChange={(event) => setDraft({ ...draft, reservedFor: event.target.value })}
                  required
                />
              </label>
              <label>
                Reserved on
                <input
                  type="date"
                  value={draft.reservedOn}
                  onChange={(event) => setDraft({ ...draft, reservedOn: event.target.value })}
                  required
                />
              </label>
            </>
          ) : null}
          <label className="span-2">
            Public notes
            <textarea
              rows={3}
              value={draft.notes}
              onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
              placeholder="Shown on the public listing. Keep names in Reserved for."
            />
          </label>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Saving…" : editing ? "Save unit" : "Add unit"}
        </button>
      </form>

      <div className="office-head">
        <h2>All units</h2>
        {units.some((unit) => unit.isSample) ? (
          <button type="button" className="text-btn" onClick={clearSamples}>
            Remove sample units
          </button>
        ) : null}
      </div>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Size</th>
              <th>Type</th>
              <th>Price</th>
              <th>Status</th>
              <th>Hold</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {units.map((unit) => (
              <tr key={unit.id}>
                <td>
                  {unit.sizeLabel}
                  {unit.isSample ? <span className="sample-flag"> Sample</span> : null}
                </td>
                <td>{unitTypeLabel(unit.unitType)}</td>
                <td>{formatMonthly(unit.priceCents)}</td>
                <td>{unit.status}</td>
                <td>
                  {unit.status === "reserved"
                    ? `${unit.reservedFor}${unit.reservedOn ? ` · ${unit.reservedOn}` : ""}`
                    : "—"}
                </td>
                <td className="row-actions">
                  <button type="button" onClick={() => setEditingId(unit.id)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(unit.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
