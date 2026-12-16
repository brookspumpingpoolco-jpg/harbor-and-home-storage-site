"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { FacilitySettings } from "@/lib/types";

export function SettingsForm({ settings }: { settings: FacilitySettings }) {
  const router = useRouter();
  const [draft, setDraft] = useState(settings);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(draft),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(payload.error || "Could not save.");
      setMessage("Saved. These details show on the public site.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="office-form" onSubmit={onSubmit}>
      <p className="form-note">
        The address and phone appear on the public site. Hours stay as a placeholder until you add them.
      </p>
      <div className="form-grid">
        <label className="span-2">
          Street address
          <input
            value={draft.streetAddress}
            onChange={(event) => setDraft({ ...draft, streetAddress: event.target.value })}
            placeholder="Street address to be added"
          />
        </label>
        <label>
          City
          <input value={draft.city} onChange={(event) => setDraft({ ...draft, city: event.target.value })} />
        </label>
        <label>
          State
          <input value={draft.state} onChange={(event) => setDraft({ ...draft, state: event.target.value })} />
        </label>
        <label>
          ZIP
          <input value={draft.postalCode} onChange={(event) => setDraft({ ...draft, postalCode: event.target.value })} />
        </label>
        <label>
          Phone
          <input
            value={draft.phone}
            onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
            placeholder="Phone to be added"
          />
        </label>
        <label className="span-2">
          Hours
          <textarea
            rows={4}
            value={draft.hours}
            onChange={(event) => setDraft({ ...draft, hours: event.target.value })}
            placeholder="Hours to be added"
          />
        </label>
      </div>
      {error ? <p className="error-text">{error}</p> : null}
      {message ? <p className="form-note">{message}</p> : null}
      <button className="btn btn-primary" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save facility details"}
      </button>
    </form>
  );
}
