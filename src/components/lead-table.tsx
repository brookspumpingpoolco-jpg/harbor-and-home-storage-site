"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LEAD_STATUSES, statusLabel } from "@/lib/constants";
import { formatWhen } from "@/lib/format";
import type { Lead } from "@/lib/types";

export function LeadTable({ leads }: { leads: Lead[] }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function setStatus(id: string, status: string) {
    setError("");
    const response = await fetch(`/api/admin/leads/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      setError("Could not update that inquiry.");
      return;
    }
    router.refresh();
  }

  if (leads.length === 0) {
    return <p className="empty-board">No inquiries yet. They will show up here when someone writes in.</p>;
  }

  return (
    <div>
      {error ? <p className="error-text">{error}</p> : null}
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Received</th>
              <th>Person</th>
              <th>Wants</th>
              <th>Move-in</th>
              <th>Note</th>
              <th>Status</th>
              <th>Text</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>{formatWhen(lead.createdAt)}</td>
                <td>
                  <strong>{lead.name}</strong>
                  <br />
                  {lead.phone}
                  {lead.email ? (
                    <>
                      <br />
                      {lead.email}
                    </>
                  ) : null}
                </td>
                <td>{lead.unitLabel || lead.unitSize || "Not specified"}</td>
                <td>{lead.moveInDate || "—"}</td>
                <td className="note-cell">{lead.message || "—"}</td>
                <td>
                  <select
                    aria-label={`Status for ${lead.name}`}
                    value={lead.status}
                    onChange={(event) => setStatus(lead.id, event.target.value)}
                  >
                    {LEAD_STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  {statusLabel(lead.smsStatus)}
                  {lead.smsDetail ? <span className="sms-detail">{lead.smsDetail}</span> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
