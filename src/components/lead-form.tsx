"use client";

import { useMemo, useRef, useState, type FormEvent } from "react";
import { SIZE_PRESETS, unitTypeLabel } from "@/lib/constants";
import { formatSize } from "@/lib/format";
import type { PublicUnit } from "@/lib/types";

export function LeadForm({
  units,
  initialUnitId = "",
  initialSize = "",
  sent = false,
  error = "",
}: {
  units: PublicUnit[];
  initialUnitId?: string;
  initialSize?: string;
  sent?: boolean;
  error?: string;
}) {
  const preset = units.find((unit) => unit.id === initialUnitId);
  const [unitId, setUnitId] = useState(preset?.id ?? "");
  const [size, setSize] = useState(preset?.sizeLabel ?? initialSize);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(sent);
  const [message, setMessage] = useState(error);
  const heading = useRef<HTMLHeadingElement>(null);

  const sizes = useMemo(() => {
    const labels = new Set<string>(SIZE_PRESETS.map((item) => item.label));
    for (const unit of units) labels.add(unit.sizeLabel);
    if (initialSize) labels.add(initialSize);
    return [...labels];
  }, [units, initialSize]);
  const choices = useMemo(() => {
    const grouped = new Map<string, { id: string; sizeLabel: string; unitType: string; status: string; count: number }>();
    for (const unit of units) {
      const key = `${unit.sizeLabel}|${unit.unitType}|${unit.status}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.count += 1;
        if (unit.id === initialUnitId) existing.id = unit.id;
      } else {
        grouped.set(key, {
          id: unit.id,
          sizeLabel: unit.sizeLabel,
          unitType: unit.unitType,
          status: unit.status,
          count: 1,
        });
      }
    }
    return [...grouped.values()];
  }, [units, initialUnitId]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    setPending(true);
    setMessage("");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setMessage(payload.error || "Something went wrong saving that. Please try again.");
        return;
      }
      setDone(true);
      form.reset();
      window.setTimeout(() => heading.current?.focus(), 0);
    } catch {
      setMessage("Something went wrong saving that. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="confirm" role="status">
        <p className="eyebrow">Inquiry received</p>
        <h2 tabIndex={-1} ref={heading}>
          Thank you. We have your note.
        </h2>
        <p>The office has your name and number, and someone will follow up to confirm a unit.</p>
      </div>
    );
  }

  return (
    <form className="inquiry" action="/api/leads" method="post" onSubmit={onSubmit}>
      <div className="hp" aria-hidden="true">
        <label>
          Leave this empty
          <input name="hh_trap_x" type="text" tabIndex={-1} autoComplete="new-password" data-lpignore="true" data-1p-ignore="true" defaultValue="" />
        </label>
      </div>
      <div className="form-grid">
        <label>
          Name
          <input name="name" autoComplete="name" required maxLength={80} />
        </label>
        <label>
          Phone
          <input name="phone" type="tel" autoComplete="tel" required maxLength={30} />
        </label>
        <label>
          Email <span>optional</span>
          <input name="email" type="email" autoComplete="email" maxLength={120} />
        </label>
        <label>
          Move-in date <span>optional</span>
          <input name="move_in_date" type="date" />
        </label>
        <label>
          Specific unit
          <select
            name="unit_id"
            value={unitId}
            onChange={(event) => {
              const next = event.target.value;
              setUnitId(next);
              const unit = units.find((item) => item.id === next);
              if (unit) setSize(unit.sizeLabel);
            }}
          >
            <option value="">No specific unit</option>
            {choices.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {formatSize(unit.sizeLabel)} {unitTypeLabel(unit.unitType)} · {unit.count}{" "}
                {unit.status === "reserved" ? "reserved" : "open"}
              </option>
            ))}
          </select>
        </label>
        <label>
          Size wanted
          <select name="unit_size" value={size} onChange={(event) => setSize(event.target.value)}>
            <option value="">Not sure yet</option>
            {sizes.map((label) => (
              <option key={label} value={label}>
                {formatSize(label)}
              </option>
            ))}
          </select>
        </label>
        <label className="span-2">
          Message <span>optional</span>
          <textarea name="message" rows={4} maxLength={2000} placeholder="What are you storing, and when do you need it?" />
        </label>
      </div>
      {message ? (
        <p className="error-text" role="alert">
          {message}
        </p>
      ) : null}
      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send inquiry"}
        </button>
        <p className="form-note">
          We save your inquiry and text the office with your name, phone number, and what you want. Email stays on the inquiry.
        </p>
      </div>
    </form>
  );
}
