"use client";

import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  MessageSquareHeart,
  PhoneCall,
  Send,
  Star,
  Truck,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/data/site";
import { buildWhatsAppUrl } from "@/services/enquiry/whatsapp";

type SupportTab = "grievance" | "feedback" | "towing";

export interface PublicFeedbackItem {
  id: string;
  customerName: string;
  vehicleSlug: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

const VALID_TABS: SupportTab[] = ["grievance", "feedback", "towing"];

const fieldClass =
  "min-h-11 w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-3 focus:border-accent focus:outline-none";

export function SupportCenter({
  initialFeedback,
  cars,
}: {
  initialFeedback: PublicFeedbackItem[];
  cars: { slug: string; displayName: string }[];
}) {
  const t = useTranslations("Support");
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab") as SupportTab | null;
  const [activeTab, setActiveTab] = useState<SupportTab>(
    requestedTab && VALID_TABS.includes(requestedTab) ? requestedTab : "grievance",
  );

  // ── Grievance State ──
  const [gName, setGName] = useState("");
  const [gPhone, setGPhone] = useState("");
  const [gEmail, setGEmail] = useState("");
  const [gBookingRef, setGBookingRef] = useState("");
  const [gCategory, setGCategory] = useState("vehicle");
  const [gSubject, setGSubject] = useState("");
  const [gDescription, setGDescription] = useState("");
  const [gSubmitting, setGSubmitting] = useState(false);
  const [gError, setGError] = useState("");
  const [gResult, setGResult] = useState<{ referenceCode: string; phone: string } | null>(null);

  // ── Feedback State ──
  const [feedbackList, setFeedbackList] = useState<PublicFeedbackItem[]>(initialFeedback);
  const [fName, setFName] = useState("");
  const [fPhone, setFPhone] = useState("");
  const [fVehicleSlug, setFVehicleSlug] = useState("");
  const [fRating, setFRating] = useState(5);
  const [fComment, setFComment] = useState("");
  const [fSubmitting, setFSubmitting] = useState(false);
  const [fError, setFError] = useState("");
  const [fSuccess, setFSuccess] = useState(false);

  // ── Towing State ──
  const [tServiceType, setTServiceType] = useState("towing");
  const [tVehicle, setTVehicle] = useState("");
  const [tLocation, setTLocation] = useState("");
  const [tPhone, setTPhone] = useState("");
  const [tNotes, setTNotes] = useState("");
  const [tSubmitting, setTSubmitting] = useState(false);
  const [tError, setTError] = useState("");
  const [tCopied, setTCopied] = useState(false);
  const [tSavedRef, setTSavedRef] = useState<string | null>(null);

  const phoneDisplay =
    site.contacts.primaryPhone.status === "confirmed"
      ? site.contacts.primaryPhone.value.display
      : "+91 99212 08410";
  const phoneE164 =
    site.contacts.primaryPhone.status === "confirmed"
      ? site.contacts.primaryPhone.value.e164
      : "+919921208410";
  const whatsappE164 =
    site.contacts.whatsapp.status === "confirmed"
      ? site.contacts.whatsapp.value.e164
      : phoneE164;

  const serviceLabels: Record<string, string> = {
    towing: t("towing.services.towing"),
    breakdown: t("towing.services.breakdown"),
    flatTyre: t("towing.services.flatTyre"),
    battery: t("towing.services.battery"),
    accident: t("towing.services.accident"),
    keysLocked: t("towing.services.keysLocked"),
  };

  const towingEnquiryMessage = [
    t("towing.waGreeting"),
    "",
    `${t("towing.waService")}: ${serviceLabels[tServiceType] ?? tServiceType}`,
    `${t("towing.waVehicle")}: ${tVehicle.trim() || "—"}`,
    `${t("towing.waLocation")}: ${tLocation.trim() || "—"}`,
    `${t("towing.waPhone")}: ${tPhone.trim() || "—"}`,
    ...(tNotes.trim() ? [`${t("towing.waNotes")}: ${tNotes.trim()}`] : []),
  ].join("\n");

  async function handleGrievanceSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setGError("");
    if (
      gName.trim().length < 2 ||
      gPhone.trim().length < 7 ||
      gSubject.trim().length < 3 ||
      gDescription.trim().length < 10
    ) {
      setGError(t("grievance.validationError"));
      return;
    }

    setGSubmitting(true);
    try {
      const response = await fetch("/api/public/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: gName.trim(),
          contactPhone: gPhone.trim(),
          contactEmail: gEmail.trim(),
          bookingReference: gBookingRef.trim(),
          category: gCategory,
          subject: gSubject.trim(),
          description: gDescription.trim(),
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        grievance?: { referenceCode?: string };
        error?: string;
      } | null;
      if (!response.ok || !body?.grievance?.referenceCode) {
        throw new Error(body?.error ?? "Unable to save grievance.");
      }
      setGResult({ referenceCode: body.grievance.referenceCode, phone: gPhone.trim() });
      setGSubject("");
      setGDescription("");
      setGBookingRef("");
    } catch (err) {
      setGError(err instanceof Error ? err.message : "Unable to save grievance.");
    } finally {
      setGSubmitting(false);
    }
  }

  async function handleFeedbackSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFError("");
    setFSuccess(false);
    if (fName.trim().length < 2 || fComment.trim().length < 5) {
      setFError(t("feedback.validationError"));
      return;
    }

    setFSubmitting(true);
    try {
      const response = await fetch("/api/public/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: fName.trim(),
          contactPhone: fPhone.trim(),
          vehicleSlug: fVehicleSlug,
          rating: fRating,
          comment: fComment.trim(),
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        feedback?: PublicFeedbackItem;
        error?: string;
      } | null;
      if (!response.ok || !body?.feedback) {
        throw new Error(body?.error ?? "Unable to save feedback.");
      }
      setFeedbackList((prev) => [body.feedback!, ...prev]);
      setFSuccess(true);
      setFComment("");
      setFPhone("");
    } catch (err) {
      setFError(err instanceof Error ? err.message : "Unable to save feedback.");
    } finally {
      setFSubmitting(false);
    }
  }

  async function handleSendTowingWhatsApp() {
    setTError("");
    setTSavedRef(null);
    if (tVehicle.trim().length < 2 || tLocation.trim().length < 3 || tPhone.trim().length < 7) {
      setTError(t("towing.validationError"));
      return;
    }

    const whatsappUrl = buildWhatsAppUrl(whatsappE164, towingEnquiryMessage);
    setTSubmitting(true);
    try {
      const response = await fetch("/api/public/towing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType: serviceLabels[tServiceType] ?? tServiceType,
          vehicleDetails: tVehicle.trim(),
          pickupLocation: tLocation.trim(),
          contactPhone: tPhone.trim(),
          notes: tNotes.trim(),
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        towing?: { referenceCode?: string };
      } | null;
      if (body?.towing?.referenceCode) {
        setTSavedRef(body.towing.referenceCode);
      }
    } catch {
      // Even if logging fails offline, still open WhatsApp with prepared towing enquiry.
    } finally {
      setTSubmitting(false);
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
  }

  async function handleCopyTowing() {
    try {
      await navigator.clipboard.writeText(towingEnquiryMessage);
      setTCopied(true);
      window.setTimeout(() => setTCopied(false), 2500);
    } catch {
      setTCopied(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Tab Switcher */}
      <div
        role="tablist"
        aria-label={t("title")}
        className="grid gap-2 rounded-card border border-line bg-muted/50 p-1.5 sm:grid-cols-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "grievance"}
          data-testid="support-tab-grievance"
          onClick={() => setActiveTab("grievance")}
          className={cn(
            "inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-4 py-2.5 text-sm font-bold transition-all",
            activeTab === "grievance"
              ? "bg-accent text-on-accent shadow-xs"
              : "text-ink-2 hover:bg-raised hover:text-ink",
          )}
        >
          <AlertTriangle aria-hidden className="size-4 shrink-0" />
          <span>{t("tabs.grievance")}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "feedback"}
          data-testid="support-tab-feedback"
          onClick={() => setActiveTab("feedback")}
          className={cn(
            "inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-4 py-2.5 text-sm font-bold transition-all",
            activeTab === "feedback"
              ? "bg-accent text-on-accent shadow-xs"
              : "text-ink-2 hover:bg-raised hover:text-ink",
          )}
        >
          <MessageSquareHeart aria-hidden className="size-4 shrink-0" />
          <span>{t("tabs.feedback")}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "towing"}
          data-testid="support-tab-towing"
          onClick={() => setActiveTab("towing")}
          className={cn(
            "inline-flex min-h-12 items-center justify-center gap-2 rounded-control px-4 py-2.5 text-sm font-bold transition-all",
            activeTab === "towing"
              ? "bg-accent text-on-accent shadow-xs"
              : "text-ink-2 hover:bg-raised hover:text-ink",
          )}
        >
          <Truck aria-hidden className="size-4 shrink-0" />
          <span>{t("tabs.towing")}</span>
        </button>
      </div>

      {/* ── TAB 1: RAISE A GRIEVANCE ── */}
      {activeTab === "grievance" ? (
        <section
          role="tabpanel"
          aria-label={t("tabs.grievance")}
          className="rounded-card border border-line bg-raised p-6 sm:p-8 shadow-raised"
        >
          <h2 className="font-display text-2xl font-bold text-ink">{t("grievance.heading")}</h2>
          <p className="mt-2 text-sm text-ink-2 max-w-2xl">{t("grievance.subtitle")}</p>

          {gResult ? (
            <div
              data-testid="grievance-success"
              className="mt-6 rounded-card border border-success/40 bg-success-surface p-5 space-y-3"
            >
              <p className="flex items-center gap-2 font-display text-lg font-bold text-success">
                <CheckCircle2 aria-hidden className="size-5" />
                {t("grievance.successTitle")}
              </p>
              <p className="text-sm text-ink">
                {t("grievance.successBody", {
                  ref: gResult.referenceCode,
                  phone: gResult.phone,
                })}
              </p>
              <button
                type="button"
                onClick={() => setGResult(null)}
                className="inline-flex min-h-10 items-center rounded-control border border-line bg-canvas px-4 text-xs font-bold uppercase tracking-wide text-ink hover:bg-muted"
              >
                {t("grievance.submitAnother")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleGrievanceSubmit} className="mt-6 space-y-5 max-w-2xl">
              {gError ? (
                <p
                  role="alert"
                  className="rounded-control border border-danger/50 bg-danger-surface p-3 text-sm text-danger"
                >
                  {gError}
                </p>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="grv-name" className="text-sm font-semibold text-ink">
                    {t("grievance.name")} *
                  </label>
                  <input
                    id="grv-name"
                    type="text"
                    required
                    value={gName}
                    onChange={(e) => setGName(e.target.value)}
                    placeholder={t("grievance.namePlaceholder")}
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="grv-phone" className="text-sm font-semibold text-ink">
                    {t("grievance.phone")} *
                  </label>
                  <input
                    id="grv-phone"
                    type="tel"
                    required
                    value={gPhone}
                    onChange={(e) => setGPhone(e.target.value)}
                    placeholder={t("grievance.phonePlaceholder")}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="grv-email" className="text-sm font-semibold text-ink">
                    {t("grievance.email")}
                  </label>
                  <input
                    id="grv-email"
                    type="email"
                    value={gEmail}
                    onChange={(e) => setGEmail(e.target.value)}
                    placeholder={t("grievance.emailPlaceholder")}
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="grv-booking" className="text-sm font-semibold text-ink">
                    {t("grievance.bookingRef")}
                  </label>
                  <input
                    id="grv-booking"
                    type="text"
                    value={gBookingRef}
                    onChange={(e) => setGBookingRef(e.target.value)}
                    placeholder={t("grievance.bookingRefPlaceholder")}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="grv-category" className="text-sm font-semibold text-ink">
                    {t("grievance.category")}
                  </label>
                  <select
                    id="grv-category"
                    value={gCategory}
                    onChange={(e) => setGCategory(e.target.value)}
                    className={fieldClass}
                  >
                    <option value="vehicle">{t("grievance.categories.vehicle")}</option>
                    <option value="billing">{t("grievance.categories.billing")}</option>
                    <option value="pickupDelivery">{t("grievance.categories.pickupDelivery")}</option>
                    <option value="staff">{t("grievance.categories.staff")}</option>
                    <option value="safety">{t("grievance.categories.safety")}</option>
                    <option value="other">{t("grievance.categories.other")}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="grv-subject" className="text-sm font-semibold text-ink">
                    {t("grievance.subject")} *
                  </label>
                  <input
                    id="grv-subject"
                    type="text"
                    required
                    value={gSubject}
                    onChange={(e) => setGSubject(e.target.value)}
                    placeholder={t("grievance.subjectPlaceholder")}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="grv-desc" className="text-sm font-semibold text-ink">
                  {t("grievance.description")} *
                </label>
                <textarea
                  id="grv-desc"
                  required
                  rows={5}
                  value={gDescription}
                  onChange={(e) => setGDescription(e.target.value)}
                  placeholder={t("grievance.descriptionPlaceholder")}
                  className={cn(fieldClass, "resize-y")}
                />
              </div>

              <button
                type="submit"
                disabled={gSubmitting}
                data-testid="grievance-submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-accent px-6 text-sm font-bold uppercase tracking-wider text-on-accent hover:bg-accent-hover disabled:opacity-60"
              >
                <Send aria-hidden className="size-4" />
                <span>{gSubmitting ? t("grievance.submitting") : t("grievance.submit")}</span>
              </button>
            </form>
          )}
        </section>
      ) : null}

      {/* ── TAB 2: SHARE FEEDBACK ── */}
      {activeTab === "feedback" ? (
        <section
          role="tabpanel"
          aria-label={t("tabs.feedback")}
          className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start"
        >
          <div className="rounded-card border border-line bg-raised p-6 sm:p-8 shadow-raised">
            <h2 className="font-display text-2xl font-bold text-ink">{t("feedback.heading")}</h2>
            <p className="mt-2 text-sm text-ink-2">{t("feedback.subtitle")}</p>

            {fSuccess ? (
              <div
                data-testid="feedback-success"
                className="mt-5 rounded-card border border-success/40 bg-success-surface p-4 text-sm text-ink"
              >
                <p className="font-bold text-success">{t("feedback.successTitle")}</p>
                <p className="mt-1">{t("feedback.successBody")}</p>
              </div>
            ) : null}

            <form onSubmit={handleFeedbackSubmit} className="mt-6 space-y-5">
              {fError ? (
                <p
                  role="alert"
                  className="rounded-control border border-danger/50 bg-danger-surface p-3 text-sm text-danger"
                >
                  {fError}
                </p>
              ) : null}

              <div className="space-y-2">
                <span className="block text-sm font-semibold text-ink">{t("feedback.rating")}</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFRating(star)}
                      aria-label={t("feedback.ratingStars", { count: star })}
                      aria-pressed={fRating === star}
                      className={cn(
                        "inline-flex size-11 items-center justify-center rounded-control border transition-colors",
                        star <= fRating
                          ? "border-accent bg-accent/15 text-accent-ink"
                          : "border-line bg-canvas text-ink-3 hover:text-ink",
                      )}
                    >
                      <Star
                        aria-hidden
                        className={cn("size-5", star <= fRating ? "fill-current" : "")}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-semibold text-ink-2">
                    {t("feedback.ratingStars", { count: fRating })}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="fb-name" className="text-sm font-semibold text-ink">
                    {t("feedback.name")} *
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    required
                    value={fName}
                    onChange={(e) => setFName(e.target.value)}
                    placeholder={t("feedback.namePlaceholder")}
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="fb-phone" className="text-sm font-semibold text-ink">
                    {t("feedback.phone")}
                  </label>
                  <input
                    id="fb-phone"
                    type="tel"
                    value={fPhone}
                    onChange={(e) => setFPhone(e.target.value)}
                    placeholder={t("feedback.phonePlaceholder")}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="fb-car" className="text-sm font-semibold text-ink">
                  {t("feedback.vehicle")}
                </label>
                <select
                  id="fb-car"
                  value={fVehicleSlug}
                  onChange={(e) => setFVehicleSlug(e.target.value)}
                  className={fieldClass}
                >
                  <option value="">{t("feedback.vehicleAny")}</option>
                  {cars.map((car) => (
                    <option key={car.slug} value={car.slug}>
                      {car.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="fb-comment" className="text-sm font-semibold text-ink">
                  {t("feedback.comment")} *
                </label>
                <textarea
                  id="fb-comment"
                  required
                  rows={4}
                  value={fComment}
                  onChange={(e) => setFComment(e.target.value)}
                  placeholder={t("feedback.commentPlaceholder")}
                  className={cn(fieldClass, "resize-y")}
                />
              </div>

              <button
                type="submit"
                disabled={fSubmitting}
                data-testid="feedback-submit"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control bg-accent px-6 text-sm font-bold uppercase tracking-wider text-on-accent hover:bg-accent-hover disabled:opacity-60"
              >
                <Send aria-hidden className="size-4" />
                <span>{fSubmitting ? t("feedback.submitting") : t("feedback.submit")}</span>
              </button>
            </form>
          </div>

          <aside className="rounded-card border border-line bg-raised p-6 sm:p-7 shadow-xs space-y-4">
            <h3 className="font-display text-lg font-bold text-ink">
              {t("feedback.recentTitle")}
            </h3>
            {feedbackList.length === 0 ? (
              <p className="text-sm text-ink-2">{t("feedback.emptyRecent")}</p>
            ) : (
              <ul className="space-y-3">
                {feedbackList.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-control border border-line bg-canvas p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-ink">{item.customerName}</span>
                      <span className="inline-flex items-center gap-0.5 text-accent-ink">
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} aria-hidden className="size-3.5 fill-current" />
                        ))}
                      </span>
                    </div>
                    <p className="text-sm text-ink-2 leading-relaxed">{item.comment}</p>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </section>
      ) : null}

      {/* ── TAB 3: TOWING & ROADSIDE ASSISTANCE ── */}
      {activeTab === "towing" ? (
        <section
          role="tabpanel"
          aria-label={t("tabs.towing")}
          className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start"
        >
          <div className="rounded-card border border-line bg-raised p-6 sm:p-8 shadow-raised space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-ink">{t("towing.heading")}</h2>
                <p className="mt-1.5 text-sm text-ink-2">{t("towing.subtitle")}</p>
              </div>
              <a
                href={`tel:${phoneE164}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line bg-canvas px-3.5 text-xs font-bold text-accent-ink hover:bg-muted"
              >
                <PhoneCall aria-hidden className="size-4" />
                <span>{t("towing.callHelpline", { phone: phoneDisplay })}</span>
              </a>
            </div>

            {tError ? (
              <p
                role="alert"
                className="rounded-control border border-danger/50 bg-danger-surface p-3 text-sm text-danger"
              >
                {tError}
              </p>
            ) : null}

            {tSavedRef ? (
              <p
                role="status"
                data-testid="towing-success"
                className="rounded-control border border-success/40 bg-success-surface p-3 text-sm text-ink"
              >
                {t("towing.savedConfirmation", { ref: tSavedRef })}
              </p>
            ) : null}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="tow-service" className="text-sm font-semibold text-ink">
                  {t("towing.serviceType")}
                </label>
                <select
                  id="tow-service"
                  value={tServiceType}
                  onChange={(e) => setTServiceType(e.target.value)}
                  className={fieldClass}
                >
                  <option value="towing">{t("towing.services.towing")}</option>
                  <option value="breakdown">{t("towing.services.breakdown")}</option>
                  <option value="flatTyre">{t("towing.services.flatTyre")}</option>
                  <option value="battery">{t("towing.services.battery")}</option>
                  <option value="accident">{t("towing.services.accident")}</option>
                  <option value="keysLocked">{t("towing.services.keysLocked")}</option>
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="tow-vehicle" className="text-sm font-semibold text-ink">
                    {t("towing.vehicleDetails")} *
                  </label>
                  <input
                    id="tow-vehicle"
                    type="text"
                    value={tVehicle}
                    onChange={(e) => setTVehicle(e.target.value)}
                    placeholder={t("towing.vehicleDetailsPlaceholder")}
                    className={fieldClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="tow-phone" className="text-sm font-semibold text-ink">
                    {t("towing.contactPhone")} *
                  </label>
                  <input
                    id="tow-phone"
                    type="tel"
                    value={tPhone}
                    onChange={(e) => setTPhone(e.target.value)}
                    placeholder={t("towing.contactPhonePlaceholder")}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tow-location" className="text-sm font-semibold text-ink">
                  {t("towing.pickupLocation")} *
                </label>
                <input
                  id="tow-location"
                  type="text"
                  value={tLocation}
                  onChange={(e) => setTLocation(e.target.value)}
                  placeholder={t("towing.pickupLocationPlaceholder")}
                  className={fieldClass}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="tow-notes" className="text-sm font-semibold text-ink">
                  {t("towing.notes")}
                </label>
                <textarea
                  id="tow-notes"
                  rows={3}
                  value={tNotes}
                  onChange={(e) => setTNotes(e.target.value)}
                  placeholder={t("towing.notesPlaceholder")}
                  className={cn(fieldClass, "resize-y")}
                />
              </div>
            </div>
          </div>

          <div className="rounded-card border border-line bg-raised p-6 sm:p-7 shadow-raised space-y-4">
            <label htmlFor="tow-preview" className="block text-sm font-bold text-ink">
              {t("towing.previewLabel")}
            </label>
            <textarea
              id="tow-preview"
              readOnly
              rows={8}
              value={towingEnquiryMessage}
              className="w-full resize-none rounded-control border border-line bg-canvas p-3.5 font-mono text-xs leading-relaxed text-ink"
            />
            <div className="grid gap-3">
              <button
                type="button"
                disabled={tSubmitting}
                onClick={() => void handleSendTowingWhatsApp()}
                data-testid="towing-whatsapp-send"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-control bg-[#25D366] px-5 text-sm font-bold uppercase tracking-wider text-white hover:bg-[#20bd5a] disabled:opacity-60"
              >
                <Truck aria-hidden className="size-4" />
                <span>{tSubmitting ? t("towing.saving") : t("towing.sendWhatsApp")}</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyTowing()}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border border-line bg-canvas px-4 text-xs font-bold uppercase tracking-wider text-ink hover:bg-muted"
              >
                {tCopied ? <Check aria-hidden className="size-4 text-success" /> : <Copy aria-hidden className="size-4" />}
                <span>{tCopied ? t("towing.copied") : t("towing.copyMessage")}</span>
              </button>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
