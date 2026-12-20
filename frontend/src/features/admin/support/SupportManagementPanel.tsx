"use client";

import { AlertTriangle, MessageSquareHeart, Star, Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type GrievanceRow = {
  id: string;
  referenceCode: string;
  customerName: string;
  contactPhone: string;
  contactEmail: string | null;
  bookingReference: string | null;
  category: string;
  subject: string;
  description: string;
  status: "OPEN" | "IN_REVIEW" | "RESOLVED";
  adminNotes: string;
  createdAt: string;
};

type FeedbackRow = {
  id: string;
  customerName: string;
  contactPhone: string | null;
  vehicleSlug: string | null;
  rating: number;
  comment: string;
  isPublished: boolean;
  createdAt: string;
};

type TowingRow = {
  id: string;
  referenceCode: string;
  serviceType: string;
  vehicleDetails: string;
  pickupLocation: string;
  contactPhone: string;
  notes: string;
  status: "OPEN" | "DISPATCHED" | "RESOLVED";
  createdAt: string;
};

export function SupportManagementPanel() {
  const [tab, setTab] = useState<"grievances" | "feedback" | "towing">("grievances");
  const [grievances, setGrievances] = useState<GrievanceRow[]>([]);
  const [feedback, setFeedback] = useState<FeedbackRow[]>([]);
  const [towing, setTowing] = useState<TowingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [gRes, fRes, tRes] = await Promise.all([
        fetch("/api/admin/grievances", { credentials: "same-origin", cache: "no-store" }),
        fetch("/api/admin/feedback", { credentials: "same-origin", cache: "no-store" }),
        fetch("/api/admin/towing", { credentials: "same-origin", cache: "no-store" }),
      ]);
      if (!gRes.ok || !fRes.ok || !tRes.ok) {
        throw new Error("Could not load support submissions.");
      }
      const [gJson, fJson, tJson] = (await Promise.all([
        gRes.json(),
        fRes.json(),
        tRes.json(),
      ])) as [
        { grievances?: GrievanceRow[] },
        { feedback?: FeedbackRow[] },
        { towing?: TowingRow[] },
      ];
      setGrievances(gJson.grievances ?? []);
      setFeedback(fJson.feedback ?? []);
      setTowing(tJson.towing ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load support submissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAll();
  }, [loadAll]);

  async function updateGrievanceStatus(id: string, status: GrievanceRow["status"]) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/grievances/${encodeURIComponent(id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update status.");
      const data = (await res.json()) as { grievance?: GrievanceRow };
      if (data.grievance) {
        setGrievances((prev) => prev.map((g) => (g.id === id ? data.grievance! : g)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeedbackPublished(item: FeedbackRow) {
    setBusyId(item.id);
    try {
      const res = await fetch(`/api/admin/feedback/${encodeURIComponent(item.id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: !item.isPublished }),
      });
      if (!res.ok) throw new Error("Failed to update feedback visibility.");
      const data = (await res.json()) as { feedback?: FeedbackRow };
      if (data.feedback) {
        setFeedback((prev) => prev.map((f) => (f.id === item.id ? data.feedback! : f)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  async function updateTowingStatus(id: string, status: TowingRow["status"]) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/towing/${encodeURIComponent(id)}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed to update towing status.");
      const data = (await res.json()) as { towing?: TowingRow };
      if (data.towing) {
        setTowing((prev) => prev.map((row) => (row.id === id ? data.towing! : row)));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-card border border-line bg-raised p-2 shadow-xs">
        <button
          type="button"
          onClick={() => setTab("grievances")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors",
            tab === "grievances" ? "bg-accent text-on-accent" : "text-ink-2 hover:bg-muted",
          )}
        >
          <AlertTriangle aria-hidden className="size-4" />
          <span>Grievances ({grievances.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("feedback")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors",
            tab === "feedback" ? "bg-accent text-on-accent" : "text-ink-2 hover:bg-muted",
          )}
        >
          <MessageSquareHeart aria-hidden className="size-4" />
          <span>Customer Feedback ({feedback.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab("towing")}
          className={cn(
            "inline-flex min-h-10 items-center gap-2 rounded-control px-4 text-sm font-semibold transition-colors",
            tab === "towing" ? "bg-accent text-on-accent" : "text-ink-2 hover:bg-muted",
          )}
        >
          <Truck aria-hidden className="size-4" />
          <span>Towing Requests ({towing.length})</span>
        </button>
      </div>

      {error ? (
        <p role="alert" className="rounded-control border border-danger/50 bg-danger-surface p-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      {loading ? (
        <div className="h-40 animate-pulse rounded-card border border-line bg-raised" />
      ) : tab === "grievances" ? (
        <div className="divide-y divide-line rounded-card border border-line bg-raised px-5 shadow-raised">
          {grievances.map((item) => (
            <article key={item.id} className="py-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-accent-ink mr-2">
                    {item.referenceCode}
                  </span>
                  <span className="font-semibold text-ink">{item.subject}</span>
                </div>
                <select
                  aria-label={`Status for ${item.referenceCode}`}
                  value={item.status}
                  disabled={busyId === item.id}
                  onChange={(e) =>
                    void updateGrievanceStatus(item.id, e.target.value as GrievanceRow["status"])
                  }
                  className="rounded-control border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_REVIEW">IN_REVIEW</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>
              <p className="text-xs text-ink-3">
                {item.customerName} · {item.contactPhone}
                {item.contactEmail ? ` · ${item.contactEmail}` : ""}
                {item.bookingReference ? ` · Ref: ${item.bookingReference}` : ""} · Category:{" "}
                {item.category}
              </p>
              <p className="text-sm text-ink-2 whitespace-pre-line">{item.description}</p>
            </article>
          ))}
          {grievances.length === 0 ? (
            <p className="py-6 text-sm text-ink-2">No grievances submitted yet.</p>
          ) : null}
        </div>
      ) : tab === "feedback" ? (
        <div className="divide-y divide-line rounded-card border border-line bg-raised px-5 shadow-raised">
          {feedback.map((item) => (
            <article key={item.id} className="py-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink">{item.customerName}</span>
                  <span className="inline-flex items-center gap-0.5 text-accent-ink">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star key={idx} aria-hidden className="size-3.5 fill-current" />
                    ))}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={busyId === item.id}
                  onClick={() => void toggleFeedbackPublished(item)}
                  className="rounded-control border border-line bg-canvas px-3 py-1 text-xs font-semibold text-ink hover:bg-muted"
                >
                  {item.isPublished ? "Published (Click to hide)" : "Hidden (Click to publish)"}
                </button>
              </div>
              <p className="text-xs text-ink-3">
                {item.vehicleSlug ? `Vehicle: ${item.vehicleSlug} · ` : ""}
                {item.contactPhone ? `Phone: ${item.contactPhone} · ` : ""}
                {new Date(item.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
              </p>
              <p className="text-sm text-ink-2">{item.comment}</p>
            </article>
          ))}
          {feedback.length === 0 ? (
            <p className="py-6 text-sm text-ink-2">No customer feedback yet.</p>
          ) : null}
        </div>
      ) : (
        <div className="divide-y divide-line rounded-card border border-line bg-raised px-5 shadow-raised">
          {towing.map((item) => (
            <article key={item.id} className="py-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-bold text-accent-ink mr-2">
                    {item.referenceCode}
                  </span>
                  <span className="font-semibold text-ink">{item.serviceType}</span>
                </div>
                <select
                  aria-label={`Status for ${item.referenceCode}`}
                  value={item.status}
                  disabled={busyId === item.id}
                  onChange={(e) =>
                    void updateTowingStatus(item.id, e.target.value as TowingRow["status"])
                  }
                  className="rounded-control border border-line bg-canvas px-3 py-1.5 text-xs font-semibold text-ink"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="DISPATCHED">DISPATCHED</option>
                  <option value="RESOLVED">RESOLVED</option>
                </select>
              </div>
              <p className="text-xs text-ink-3">
                Vehicle: {item.vehicleDetails} · Location: {item.pickupLocation} · Phone:{" "}
                {item.contactPhone}
              </p>
              {item.notes ? <p className="text-sm text-ink-2">{item.notes}</p> : null}
            </article>
          ))}
          {towing.length === 0 ? (
            <p className="py-6 text-sm text-ink-2">No towing requests logged yet.</p>
          ) : null}
        </div>
      )}
    </section>
  );
}
