"use client";

import Image from "next/image";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Fuel,
  Gauge,
  Images,
  Info,
  Phone,
  RefreshCw,
  ShieldCheck,
  Tag,
  Users,
  X,
} from "lucide-react";
import { LazyMotion, MotionConfig, domAnimation, m } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import QRCode from "qrcode";
import { useRef, useState, useEffect, type FormEvent } from "react";
import { Link } from "@/i18n/navigation";
import { trackEnquirySubmitted } from "@/lib/analytics";
import { bookingRules } from "@/data/booking";
import { packagePricing, pricingConfig } from "@/data/pricing";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/cn";
import type { VisibleContacts } from "@/lib/contacts";
import {
  calculateDiscountPreview,
  getEffectiveCouponStatus,
  normalizeCouponCode,
} from "@/lib/coupons";
import { localizedPath } from "@/lib/routes";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  requestDateBounds,
  timeSlots,
  validateRequest,
  parseBusinessDateTime,
  businessDateKey,
  businessTimeKey,
} from "@/lib/dates";
import { formatDateTime, formatInr, formatTimeKey } from "@/lib/formatting";
import { calculateEstimate } from "@/lib/pricing";
import { loadCoupons } from "@/services/coupons/storage";
import { enquiryService, type EnquiryResult } from "@/services/enquiry";
import type { RequestErrorCode, RequestField } from "@/types/booking";
import type { CarId } from "@/types/car";
import type { Coupon } from "@/types/coupon";
import type { BranchId } from "@/types/site";
import { DateField } from "./DateField";
import { formatDuration } from "./duration";
import { EnquiryResultPanel } from "./EnquiryResultPanel";
import { FieldError, fieldControlClass } from "./fields";

export type BookingCarOption = {
  id: CarId;
  slug?: string;
  make?: string;
  label: string;
  displayName?: string;
  isAvailable?: boolean;
  description?: string | null;
  specs?: {
    seats: string | null;
    transmission: string | null;
    fuel: string | null;
  };
  image?: {
    src: string;
    alt: string;
  } | null;
  images?: {
    src: string;
    alt: string;
  }[];
  rentalPricing?: {
    packageCode: string;
    pricingStatus: "APPROVED" | "PENDING" | "PRICE_ON_REQUEST";
    amountInr: number | null;
    includedKm: number | null;
    extraKmChargeInr: number | null;
  }[];
};
export type BookingBranchOption = { id: BranchId; name: string; pending: boolean };
export type BookingPickupLocationOption = { id: string; name: string; googleMapsUrl: string };

type PackageType = "12-hour" | "24-hour";
type DeliveryModeType = "self-pickup" | "doorstep";
type SecurityDepositType = "cash" | "bike";
type PaymentMethodType = "cash" | "upi";
type FieldKey = RequestField | "pickupLocationId" | "deliveryAddress" | "terms";
type Errors = Partial<Record<FieldKey, string>>;

const BOOKING_AMOUNT_INR = 1000;
const DOORSTEP_DELIVERY_FEE_INR = 200;
const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID ?? "9921208410@ybl";
const UPI_URL = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent("Zippy Car Rental")}&am=${BOOKING_AMOUNT_INR}&cu=INR&tn=${encodeURIComponent("Zippy Car Booking")}`;

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.14c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.26 8.26 0 0 1-1.26-4.37c0-4.54 3.7-8.24 8.24-8.24 2.2 0 4.27.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c.02 4.54-3.68 8.24-8.22 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.12-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.47c-.17 0-.44.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.06.41 1.42.53.6.19 1.14.16 1.57.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.17-.48-.29Z" />
    </svg>
  );
}

function getAuthCallbackUrl(nextPath: string): string {
  const browserOrigin = window.location.origin;
  const hostname = window.location.hostname;
  const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
  let origin = browserOrigin;
  if (!isLocalHost) {
    const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
    if (configured) {
      try {
        origin = new URL(configured).origin;
      } catch {
        // Use browser origin if configured URL is invalid.
      }
    }
  }
  return `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}

const SLOTS = timeSlots(bookingRules.slotMinutes);
const FIELD_ORDER: FieldKey[] = [
  "pickupLocationId",
  "deliveryAddress",
  "pickupDate",
  "pickupTime",
  "returnDate",
  "returnTime",
  "terms",
];

export function BookingForm({
  cars,
  contacts,
  pickupLocations,
  initialCarId = null,
  headingId,
  showCarPreview = true,
  isSignedIn = true,
  userEmail = null,
}: {
  cars: BookingCarOption[];
  branches: BookingBranchOption[];
  contacts: VisibleContacts;
  pickupLocations: BookingPickupLocationOption[];
  initialCarId?: CarId | null;
  headingId?: string;
  showCarPreview?: boolean;
  isSignedIn?: boolean;
  userEmail?: string | null;
}) {
  const t = useTranslations("Booking");
  const tDuration = useTranslations("Duration");
  const tWa = useTranslations("WhatsApp");
  const tc = useTranslations("Common");
  const tSpecs = useTranslations("Specs");
  const locale = useLocale() as Locale;

  const selfPickupLocations = pickupLocations.filter((l) => l.id !== "home-delivery");

  const [carId, setCarId] = useState<CarId | "any">(initialCarId ?? "any");
  const [deliveryMode, setDeliveryMode] = useState<DeliveryModeType>("self-pickup");
  const [pickupLocationId, setPickupLocationId] = useState<string>("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [pickupTime, setPickupTime] = useState("");
  const [returnDate, setReturnDate] = useState("");
  const [returnTime, setReturnTime] = useState("");
  const [selectedPackage, setSelectedPackage] = useState<PackageType>("12-hour");
  const [slideIndex, setSlideIndex] = useState(0);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<{
    tone: "success" | "error";
    text: string;
  } | null>(null);
  const [securityDeposit, setSecurityDeposit] = useState<SecurityDepositType>("cash");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>("cash");
  const [paidBookingAmount, setPaidBookingAmount] = useState(false);
  const [upiQrDataUrl, setUpiQrDataUrl] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [returnTimeManuallyEdited, setReturnTimeManuallyEdited] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [result, setResult] = useState<EnquiryResult | null>(null);
  const [enquiryId, setEnquiryId] = useState<string | null>(null);
  const [submitWarning, setSubmitWarning] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Check if 24-hour package has any pricing configured
  const has24HourPricing = cars.some((car) => {
    if (car.rentalPricing) {
      const price = car.rentalPricing.find((item) => item.packageCode === "24-hour");
      return price?.pricingStatus === "APPROVED" && price.amountInr !== null;
    }
    return (
      Object.hasOwn(packagePricing["24-hour"], car.id) &&
      packagePricing["24-hour"][car.id as keyof (typeof packagePricing)["24-hour"]] !== null
    );
  });

  // Generate real scannable UPI QR code when UPI payment method is active
  useEffect(() => {
    if (paymentMethod !== "upi" || upiQrDataUrl) return;
    let active = true;
    void QRCode.toDataURL(UPI_URL, { width: 176, margin: 1 })
      .then((url) => {
        if (active) setUpiQrDataUrl(url);
      })
      .catch(() => {
        // Keep PAY WITH UPI link usable even if QR generation fails
      });
    return () => {
      active = false;
    };
  }, [paymentMethod, upiQrDataUrl]);

  // Bounds are computed from "now" on the client; the server render uses a stable window.
  const [now] = useState(() => new Date());
  const { first, last } = requestDateBounds(now, bookingRules);

  const draft = { pickupDate, pickupTime, returnDate, returnTime };
  const selectedCar = carId === "any" ? null : carId;
  const selectedCarOption = selectedCar ? cars.find((car) => car.id === selectedCar) : undefined;

  function getPackageInfo(packageType: PackageType) {
    if (!selectedCar) return null;
    if (selectedCarOption?.rentalPricing) {
      const price = selectedCarOption.rentalPricing.find(
        (item) => item.packageCode === packageType,
      );
      return price?.pricingStatus === "APPROVED" && price.amountInr !== null
        ? {
            price: Number(price.amountInr),
            limitKm: price.includedKm,
            extraKmChargeInr: price.extraKmChargeInr,
          }
        : null;
    }
    const stored = Object.hasOwn(packagePricing[packageType], selectedCar)
      ? packagePricing[packageType][selectedCar as keyof (typeof packagePricing)["12-hour"]]
      : null;
    return stored ? { ...stored, extraKmChargeInr: null } : null;
  }

  function getSelectedPricingConfig() {
    if (!selectedCarOption?.rentalPricing) return pricingConfig;
    const priorPricing = pricingConfig[selectedCarOption.id];
    const hourly = selectedCarOption.rentalPricing.find((item) => item.packageCode === "hourly");
    if (
      priorPricing?.status === "approved" &&
      priorPricing.model.kind === "hourly" &&
      hourly?.pricingStatus === "APPROVED" &&
      hourly.amountInr !== null
    ) {
      return {
        ...pricingConfig,
        [selectedCarOption.id]: {
          ...priorPricing,
          model: { ...priorPricing.model, amountInr: Number(hourly.amountInr) },
        },
      };
    }
    return {
      ...pricingConfig,
      [selectedCarOption.id]: {
        status: "pending" as const,
        note: "Complete pricing rules are not configured.",
      },
    };
  }

  // Calculate suggested return date/time based on package
  useEffect(() => {
    if (pickupDate && pickupTime && !returnTimeManuallyEdited) {
      const pickupAt = parseBusinessDateTime(pickupDate, pickupTime);
      if (pickupAt) {
        const packageHours = selectedPackage === "12-hour" ? 12 : 24;
        const suggestedReturn = new Date(pickupAt.getTime() + packageHours * 60 * 60 * 1000);
        const suggestedDate = businessDateKey(suggestedReturn);
        const suggestedTime = businessTimeKey(suggestedReturn);
        // Batch state updates to avoid cascading renders
        requestAnimationFrame(() => {
          setReturnDate(suggestedDate);
          setReturnTime(suggestedTime);
        });
      }
    }
  }, [pickupDate, pickupTime, selectedPackage, returnTimeManuallyEdited]);

  // Reset manual edit flag when package changes to allow auto-suggestion
  useEffect(() => {
    if (returnTimeManuallyEdited) {
      requestAnimationFrame(() => {
        setReturnTimeManuallyEdited(false);
      });
    }
  }, [selectedPackage, returnTimeManuallyEdited]);

  // Detect manual return time edit
  const handleReturnDateChange = (value: string) => {
    setReturnDate(value);
    setReturnTimeManuallyEdited(true);
  };

  const handleReturnTimeChange = (value: string) => {
    setReturnTime(value);
    setReturnTimeManuallyEdited(true);
  };

  // Reset return time auto-management when requested
  const useSuggestedReturn = () => {
    setReturnTimeManuallyEdited(false);
  };

  // Calculate rental summary
  const doorstepFeeInr = deliveryMode === "doorstep" ? DOORSTEP_DELIVERY_FEE_INR : 0;
  const activePickupLocationName =
    deliveryMode === "doorstep"
      ? `${t("doorstepTitle")} (+${formatInr(DOORSTEP_DELIVERY_FEE_INR, locale)})`
      : (selfPickupLocations.find((l) => l.id === pickupLocationId)?.name ?? null);

  const rentalSummary = (() => {
    const check = validateRequest(draft, new Date(), bookingRules);
    if (!check.ok) {
      return {
        valid: false,
        vehicleName: selectedCar
          ? (cars.find((c) => c.id === selectedCar)?.label ?? null)
          : t("anyCar"),
        packageName: selectedPackage === "12-hour" ? t("package12Hour") : t("package24Hour"),
        pickupLocationName: activePickupLocationName,
        doorstepFeeInr,
        pickupDate: null,
        pickupTime: null,
        returnDate: null,
        returnTime: null,
        duration: null,
        packagePrice: null,
        freeKm: null,
      };
    }

    const est = calculateEstimate(
      { carId: selectedCar, pickupAt: check.pickupAt, returnAt: check.returnAt },
      getSelectedPricingConfig(),
    );

    const packageInfo = getPackageInfo(selectedPackage);
    const packagePrice = packageInfo?.price ?? null;
    const freeKm = packageInfo?.limitKm ?? null;

    return {
      valid: true,
      vehicleName: selectedCar
        ? (cars.find((c) => c.id === selectedCar)?.label ?? null)
        : t("anyCar"),
      packageName: selectedPackage === "12-hour" ? t("package12Hour") : t("package24Hour"),
      pickupLocationName: activePickupLocationName,
      doorstepFeeInr,
      pickupDate: formatDateTime(check.pickupAt, locale),
      pickupTime: formatTimeKey(pickupTime, locale),
      returnDate: formatDateTime(check.returnAt, locale),
      returnTime: formatTimeKey(returnTime, locale),
      duration: formatDuration(check.durationMinutes, tDuration),
      packagePrice: packagePrice ? formatInr(packagePrice, locale) : null,
      numericPackagePrice: packagePrice,
      freeKm,
      estimate: est.kind === "estimate" ? formatInr(est.amountInr, locale) : null,
      numericEstimate: est.kind === "estimate" ? est.amountInr : null,
    };
  })();

  function errorText(code: RequestErrorCode): string {
    return t(`errors.${code}`, { days: bookingRules.maxAdvanceDays });
  }

  function collectErrors(): Errors {
    const next: Errors = {};
    const dateResult = validateRequest(draft, new Date(), bookingRules);
    if (!dateResult.ok) {
      for (const [field, code] of Object.entries(dateResult.errors) as [
        RequestField,
        RequestErrorCode,
      ][]) {
        next[field] = errorText(code);
      }
    }
    if (deliveryMode === "self-pickup" && !pickupLocationId) {
      next.pickupLocationId = t("errors.pickupLocationRequired");
    }
    if (deliveryMode === "doorstep" && !deliveryAddress.trim()) {
      next.deliveryAddress = t("errors.deliveryAddressRequired");
    }
    if (!acceptedTerms) next.terms = t("errors.termsRequired");
    return next;
  }

  // After the first submit attempt, errors update live as the visitor corrects fields.
  const liveErrors = submitted ? collectErrors() : errors;

  function buildCheckoutLabels() {
    const depositLabel =
      securityDeposit === "bike" ? `${t("bikeDeposit")} (${t("cashDeposit")} waived)` : t("cashDeposit");
    const paymentLabel =
      paymentMethod === "upi"
        ? paidBookingAmount
          ? `${t("upi")} (${t("paidBookingDone", { amount: BOOKING_AMOUNT_INR })})`
          : `${t("upi")} (${t("payBookingAmount", { amount: BOOKING_AMOUNT_INR })} · ${t("remainingAtPickup")})`
        : t("cash");
    return { depositLabel, paymentLabel };
  }

  async function handleApplyCoupon() {
    const normalized = normalizeCouponCode(couponInput);
    if (!normalized) {
      setCouponMessage({ tone: "error", text: "Enter a coupon code." });
      return;
    }

    const { validatePublicCouponCode } = await import("@/services/coupons/api");
    const remoteResult = await validatePublicCouponCode(normalized);
    if (remoteResult.valid) {
      setCouponInput(remoteResult.coupon.code);
      setAppliedCoupon(remoteResult.coupon);
      setCouponMessage({
        tone: "success",
        text: `${remoteResult.coupon.code} applied — ${remoteResult.coupon.discountPercentage}% OFF!`,
      });
      return;
    }
    if (!remoteResult.unavailable) {
      setAppliedCoupon(null);
      setCouponMessage({ tone: "error", text: remoteResult.error });
      return;
    }

    const storedCoupons = loadCoupons();
    const match = storedCoupons.find((item) => normalizeCouponCode(item.code) === normalized);
    if (!match) {
      setAppliedCoupon(null);
      setCouponMessage({ tone: "error", text: "Invalid coupon code. Please check and try again." });
      return;
    }
    const effective = getEffectiveCouponStatus(match);
    if (effective === "inactive") {
      setAppliedCoupon(null);
      setCouponMessage({ tone: "error", text: "This coupon is currently inactive." });
      return;
    }
    if (effective === "scheduled") {
      setAppliedCoupon(null);
      setCouponMessage({ tone: "error", text: "This coupon is not active yet." });
      return;
    }
    if (effective === "expired") {
      setAppliedCoupon(null);
      setCouponMessage({ tone: "error", text: "This coupon has expired." });
      return;
    }
    setCouponInput(match.code);
    setAppliedCoupon(match);
    setCouponMessage({
      tone: "success",
      text: `${match.code} applied — ${match.discountPercentage}% OFF!`,
    });
  }

  function handleRemoveCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMessage(null);
  }

  function prepareBookingEnquiry() {
    setSubmitted(true);
    setSubmitWarning("");
    const found = collectErrors();
    setErrors(found);
    const check = validateRequest(draft, new Date(), bookingRules);
    if (Object.keys(found).length > 0 || !check.ok) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return null;
    }

    const est = calculateEstimate(
      { carId: selectedCar, pickupAt: check.pickupAt, returnAt: check.returnAt },
      getSelectedPricingConfig(),
    );
    const carLabel = cars.find((c) => c.id === selectedCar)?.label ?? null;
    const pickupLocation =
      deliveryMode === "doorstep"
        ? t("doorstepTitle")
        : (selfPickupLocations.find((l) => l.id === pickupLocationId)?.name ?? null);
    const deliveryOptionLabel =
      deliveryMode === "doorstep"
        ? `${t("doorstepTitle")} (${t("doorstepDesc")})`
        : `${t("selfPickupTitle")} (${t("selfPickupDesc")})`;
    const packageInfo = getPackageInfo(selectedPackage);
    const packageName = selectedPackage === "12-hour" ? t("package12Hour") : t("package24Hour");
    const baseNumeric =
      packageInfo?.price ?? (est.kind === "estimate" ? est.amountInr : null);
    const preview =
      appliedCoupon && baseNumeric !== null && baseNumeric > 0
        ? calculateDiscountPreview(baseNumeric, appliedCoupon.discountPercentage)
        : null;
    const totalNumeric =
      baseNumeric !== null
        ? (preview ? preview.finalAmount : baseNumeric) + doorstepFeeInr
        : doorstepFeeInr > 0
          ? doorstepFeeInr
          : null;
    const finalEstimateText =
      totalNumeric !== null
        ? baseNumeric === null && doorstepFeeInr > 0
          ? `${tc("priceOnRequest")} + ${formatInr(doorstepFeeInr, locale)} ${t("doorstepFeeSummary")}`
          : formatInr(totalNumeric, locale)
        : null;
    const { depositLabel, paymentLabel } = buildCheckoutLabels();

    const prepared = enquiryService.prepare(
      {
        carName: carLabel,
        pickupLocationName: pickupLocation,
        deliveryOptionLabel,
        deliveryAddress: deliveryMode === "doorstep" ? deliveryAddress : null,
        pickup: formatDateTime(check.pickupAt, locale),
        return: formatDateTime(check.returnAt, locale),
        duration: formatDuration(check.durationMinutes, tDuration),
        estimate: finalEstimateText,
        packageName,
        couponCode: appliedCoupon?.code,
        couponDiscount: appliedCoupon
          ? preview
            ? `${appliedCoupon.discountPercentage}% OFF (-${formatInr(preview.discountAmount, locale)})`
            : `${appliedCoupon.discountPercentage}% OFF`
          : undefined,
        securityDeposit: depositLabel,
        paymentMethod: paymentLabel,
      },
      {
        greeting: tWa("greeting"),
        car: tWa("car"),
        anyCar: tWa("anyCar"),
        pickupLocation: tWa("pickupLocation"),
        deliveryOption: tWa("deliveryOption"),
        deliveryAddress: tWa("deliveryAddress"),
        pickup: tWa("pickup"),
        return: tWa("return"),
        duration: tWa("duration"),
        estimate: tWa("estimate"),
        name: tWa("name"),
        note: tWa("note"),
        package: tWa("package"),
        couponApplied: tWa("couponApplied"),
        securityDeposit: tWa("securityDeposit"),
        paymentMethod: tWa("paymentMethod"),
      },
    );

    return { check, prepared, depositLabel, paymentLabel };
  }

  function handleBookThroughWhatsApp() {
    const built = prepareBookingEnquiry();
    if (!built) return;
    if (built.prepared.kind === "whatsapp-ready") {
      trackEnquirySubmitted("whatsapp", selectedCar ?? "any", selectedPackage);
      window.open(built.prepared.url, "_blank", "noopener,noreferrer");
    }
    setResult(built.prepared);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const built = prepareBookingEnquiry();
    if (!built) return;

    const { check, prepared, depositLabel, paymentLabel } = built;

    if (!isSignedIn) {
      setEnquiryId(null);
      setSubmitWarning(t("guestEnquiryNotice"));
      setResult(prepared);
      return;
    }

    const backendLocationSlug =
      deliveryMode === "doorstep"
        ? (pickupLocations.find((l) => l.id === "home-delivery")?.id ?? null)
        : pickupLocationId || null;

    setSubmitting(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          vehicleSlug: selectedCar,
          packageCode: selectedPackage,
          pickupLocationSlug: backendLocationSlug,
          pickupAt: check.pickupAt.toISOString(),
          returnAt: check.returnAt.toISOString(),
          customerNote: [
            deliveryMode === "doorstep"
              ? `Doorstep Delivery (₹${DOORSTEP_DELIVERY_FEE_INR} one side): ${deliveryAddress.trim()}`
              : `Self Pickup: ${pickupLocationId}`,
            `Security Deposit: ${depositLabel}`,
            `Payment: ${paymentLabel}`,
            appliedCoupon
              ? `Coupon: ${appliedCoupon.code} (${appliedCoupon.discountPercentage}% OFF)`
              : null,
          ]
            .filter(Boolean)
            .join(" | "),
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? `Enquiry could not be saved (${response.status}).`);
      }
      const body = (await response.json()) as { enquiry?: { id?: string } };
      setEnquiryId(body.enquiry?.id ?? null);
      trackEnquirySubmitted("account_api", selectedCar ?? "any", selectedPackage);
    } catch (error) {
      setEnquiryId(null);
      setSubmitWarning(
        error instanceof Error
          ? `This enquiry was not saved online: ${error.message} You can still send or copy the WhatsApp message below.`
          : "This enquiry was not saved online. You can still send or copy the WhatsApp message below.",
      );
    } finally {
      setSubmitting(false);
      setResult(prepared);
    }
  }

  async function signInWithGoogle() {
    setAuthError("");
    setAuthLoading(true);
    try {
      const nextPath = `${localizedPath(locale, "/book")}${
        selectedCar ? `?car=${encodeURIComponent(selectedCar)}` : ""
      }`;
      const { error: googleError } = await getSupabaseBrowserClient().auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: getAuthCallbackUrl(nextPath),
        },
      });
      if (googleError) throw googleError;
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Google sign-in could not start.",
      );
      setAuthLoading(false);
    }
  }

  const fieldLabel: Record<FieldKey, string> = {
    pickupLocationId: t("pickupLocation"),
    deliveryAddress: t("deliveryAddress"),
    pickupDate: t("pickupDate"),
    pickupTime: t("pickupTime"),
    returnDate: t("returnDate"),
    returnTime: t("returnTime"),
    terms: t("termsLink"),
  };
  const shownErrors = FIELD_ORDER.filter((f) => liveErrors[f]);
  const activePackageInfo = getPackageInfo(selectedPackage);
  const baseAmountInr =
    activePackageInfo?.price ??
    (rentalSummary.valid ? (rentalSummary.numericEstimate ?? null) : null);
  const discountPreview =
    appliedCoupon && baseAmountInr !== null && baseAmountInr > 0
      ? calculateDiscountPreview(baseAmountInr, appliedCoupon.discountPercentage)
      : null;
  const rentalAfterDiscount = discountPreview
    ? discountPreview.finalAmount
    : baseAmountInr !== null
      ? baseAmountInr
      : null;
  const totalWithDelivery =
    rentalAfterDiscount !== null
      ? rentalAfterDiscount + doorstepFeeInr
      : doorstepFeeInr > 0
        ? doorstepFeeInr
        : null;
  const totalDisplayAmount =
    totalWithDelivery !== null
      ? rentalAfterDiscount === null && doorstepFeeInr > 0
        ? `${tc("priceOnRequest")} + ${formatInr(doorstepFeeInr, locale)}`
        : formatInr(totalWithDelivery, locale)
      : tc("priceOnRequest");
  const originalDisplayAmount =
    discountPreview && baseAmountInr !== null
      ? formatInr(baseAmountInr + doorstepFeeInr, locale)
      : null;

  const sliderImages =
    selectedCarOption?.images && selectedCarOption.images.length > 0
      ? selectedCarOption.images
      : selectedCarOption?.image
        ? [selectedCarOption.image]
        : cars
            .filter((car) => Boolean(car.image))
            .map((car) => ({ src: car.image!.src, alt: car.image!.alt }));
  const safeSlideIndex = sliderImages.length > 0 ? slideIndex % sliderImages.length : 0;
  const activeSlide = sliderImages[safeSlideIndex] ?? null;

  const bookNextPath = `${localizedPath(locale, "/book")}${
    selectedCar ? `?car=${encodeURIComponent(selectedCar)}` : ""
  }`;

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        {result ? (
          <m.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-full overflow-hidden"
          >
            <EnquiryResultPanel
              result={result}
              contacts={contacts}
              pendingLabel={tc("pendingBadge")}
              onEdit={() => {
                setResult(null);
                setEnquiryId(null);
              }}
            />
            {enquiryId ? (
              <p
                role="status"
                className="mt-4 rounded-control border border-line bg-muted p-3 text-sm text-ink"
              >
                {t("recordedEnquiryPrefix", { id: enquiryId })}{" "}
                <Link
                  href="/account/bookings"
                  className="font-semibold text-accent-ink underline underline-offset-4 hover:text-ink"
                >
                  {t("viewMyBookings")}
                </Link>
              </p>
            ) : null}
            {submitWarning ? (
              <p
                role="alert"
                className="mt-4 rounded-control border border-danger/60 bg-danger-surface p-3 text-sm text-ink"
              >
                {submitWarning}
              </p>
            ) : null}
          </m.div>
        ) : (
          <div
            className={cn(
              showCarPreview
                ? "grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start"
                : "w-full",
            )}
          >
            {showCarPreview ? (
              <div
                data-testid="booking-car-preview"
                className="space-y-6 lg:sticky lg:top-24"
              >
                {/* Vehicle Header (Availability Badge + Model Title) */}
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    {selectedCarOption?.isAvailable !== undefined ? (
                      <span className="inline-flex items-center gap-2 rounded-full bg-[#141416] px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-white border border-white/10">
                        <span
                          className={`size-2 rounded-full ${
                            selectedCarOption.isAvailable
                              ? "bg-[#00D26A] shadow-[0_0_8px_#00D26A]"
                              : "bg-[#EF4444] shadow-[0_0_8px_#EF4444]"
                          }`}
                          aria-hidden="true"
                        />
                        {selectedCarOption.isAvailable
                          ? t("availableNowBadge")
                          : t("notAvailableBadge")}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full bg-accent/15 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-accent-ink">
                        {t("zippyFleetBadge")}
                      </span>
                    )}
                    <span className="text-xs font-semibold tracking-[0.12em] uppercase text-ink-3">
                      {selectedCarOption?.make ?? "MARUTI SUZUKI"}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight uppercase text-ink">
                    {selectedCarOption?.displayName ?? selectedCarOption?.label ?? t("chooseYourRide")}
                  </h2>
                </div>

                {/* Car Image Slider */}
                <div className="relative overflow-hidden rounded-card border border-line bg-raised shadow-raised">
                  <div className="relative aspect-[4/3] w-full bg-sunken/70 overflow-hidden">
                    {activeSlide ? (
                      <Image
                        key={activeSlide.src}
                        src={activeSlide.src}
                        alt={activeSlide.alt}
                        fill
                        priority
                        sizes="(min-width: 1024px) 55vw, 100vw"
                        className="object-contain object-center p-1 transition-opacity duration-300"
                      />
                    ) : null}

                    {sliderImages.length > 1 ? (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setSlideIndex(
                              (prev) => (prev - 1 + sliderImages.length) % sliderImages.length,
                            )
                          }
                          aria-label="Previous photo"
                          data-testid="slider-prev"
                          className="absolute left-3 top-1/2 -translate-y-1/2 z-10 inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80"
                        >
                          <ChevronLeft className="size-5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSlideIndex((prev) => (prev + 1) % sliderImages.length)
                          }
                          aria-label="Next photo"
                          data-testid="slider-next"
                          className="absolute right-3 top-1/2 -translate-y-1/2 z-10 inline-flex size-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/80"
                        >
                          <ChevronRight className="size-5" aria-hidden />
                        </button>

                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-xs">
                          {sliderImages.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              data-slider-dot="true"
                              onClick={() => setSlideIndex(idx)}
                              aria-label={`Go to photo ${idx + 1}`}
                              className={cn(
                                "h-1.5 sm:h-2 rounded-full transition-all",
                                idx === safeSlideIndex
                                  ? "w-4 sm:w-5 bg-white"
                                  : "w-1.5 sm:w-2 bg-white/50 hover:bg-white/80",
                              )}
                            />
                          ))}
                        </div>
                      </>
                    ) : null}

                    {sliderImages.length > 0 ? (
                      <div className="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/75 px-3 py-1 text-[11px] font-bold tracking-wider uppercase text-white backdrop-blur-sm border border-white/10">
                        <Images className="size-3.5 text-accent" aria-hidden />
                        <span>{t("photoCount", { count: sliderImages.length })}</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* 4 Spec Cards Row (KSP style) */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-card border border-line bg-raised p-3.5 shadow-xs">
                    <Users className="size-4 text-accent-ink mb-2" aria-hidden />
                    <p className="font-semibold text-sm text-ink truncate">
                      {selectedCarOption?.specs?.seats
                        ? (() => {
                            const n = parseInt(selectedCarOption.specs.seats, 10);
                            return Number.isFinite(n)
                              ? tSpecs("seatsValue", { count: n })
                              : selectedCarOption.specs.seats;
                          })()
                        : tSpecs("seatsValue", { count: 5 })}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold tracking-wider uppercase text-ink-3">
                      {t("capacityLabel")}
                    </p>
                  </div>
                  <div className="rounded-card border border-line bg-raised p-3.5 shadow-xs">
                    <Gauge className="size-4 text-accent-ink mb-2" aria-hidden />
                    <p className="font-semibold text-sm text-ink truncate">
                      {(() => {
                        const raw = selectedCarOption?.specs?.transmission?.toLowerCase();
                        if (raw === "manual" || raw === "automatic") {
                          return tSpecs(`transmissions.${raw}` as "transmissions.manual");
                        }
                        return selectedCarOption?.specs?.transmission ?? tSpecs("transmissions.manual");
                      })()}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold tracking-wider uppercase text-ink-3">
                      {t("transmissionLabel")}
                    </p>
                  </div>
                  <div className="rounded-card border border-line bg-raised p-3.5 shadow-xs">
                    <Fuel className="size-4 text-accent-ink mb-2" aria-hidden />
                    <p className="font-semibold text-sm text-ink truncate">
                      {(() => {
                        const raw = selectedCarOption?.specs?.fuel?.toLowerCase();
                        if (
                          raw === "petrol" ||
                          raw === "diesel" ||
                          raw === "cng" ||
                          raw === "petrol-cng"
                        ) {
                          return tSpecs(`fuels.${raw}` as "fuels.petrol");
                        }
                        return selectedCarOption?.specs?.fuel ?? tSpecs("fuels.petrol-cng");
                      })()}
                    </p>
                    <p className="mt-0.5 text-[10px] font-bold tracking-wider uppercase text-ink-3">
                      {t("fuelLabel")}
                    </p>
                  </div>
                  <div className="rounded-card border border-line bg-raised p-3.5 shadow-xs">
                    <ShieldCheck className="size-4 text-accent-ink mb-2" aria-hidden />
                    <p className="font-semibold text-sm text-ink truncate">{t("insuredValue")}</p>
                    <p className="mt-0.5 text-[10px] font-bold tracking-wider uppercase text-ink-3">
                      {t("safetyLabel")}
                    </p>
                  </div>
                </div>

                {/* About This Vehicle Card */}
                <div className="rounded-card border border-line bg-raised p-5 sm:p-6 shadow-xs space-y-4">
                  <p className="text-xs font-bold tracking-[0.12em] uppercase text-accent-ink">
                    {t("aboutThisVehicle")}
                  </p>
                  <p className="text-sm leading-relaxed text-ink-2">
                    {selectedCarOption?.description ?? t("defaultVehicleDesc")}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-line text-xs font-semibold tracking-wide uppercase text-ink">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-accent-ink shrink-0" aria-hidden />
                      <span>
                        {selectedCarOption?.specs?.seats
                          ? (() => {
                              const n = parseInt(selectedCarOption.specs.seats, 10);
                              return Number.isFinite(n)
                                ? tSpecs("seatsValue", { count: n })
                                : selectedCarOption.specs.seats;
                            })()
                          : tSpecs("seatsValue", { count: 5 })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-accent-ink shrink-0" aria-hidden />
                      <span>
                        {(() => {
                          const raw = selectedCarOption?.specs?.transmission?.toLowerCase();
                          if (raw === "manual" || raw === "automatic") {
                            return tSpecs(`transmissions.${raw}` as "transmissions.manual");
                          }
                          return (
                            selectedCarOption?.specs?.transmission ?? tSpecs("transmissions.manual")
                          );
                        })()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-accent-ink shrink-0" aria-hidden />
                      <span>
                        {(() => {
                          const raw = selectedCarOption?.specs?.fuel?.toLowerCase();
                          if (
                            raw === "petrol" ||
                            raw === "diesel" ||
                            raw === "cng" ||
                            raw === "petrol-cng"
                          ) {
                            return tSpecs(`fuels.${raw}` as "fuels.petrol");
                          }
                          return selectedCarOption?.specs?.fuel ?? tSpecs("fuels.petrol-cng");
                        })()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-accent-ink shrink-0" aria-hidden />
                      <span>
                        {activePackageInfo?.limitKm != null
                          ? t("kmIncludedBadge", { km: activePackageInfo.limitKm })
                          : t("flexibleKmBadge")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-accent-ink shrink-0" aria-hidden />
                      <span>
                        {activePackageInfo?.extraKmChargeInr != null
                          ? t("extraKmBadge", { rate: activePackageInfo.extraKmChargeInr })
                          : t("transparentKmBadge")}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-accent-ink shrink-0" aria-hidden />
                      <span>{t("insuredSanitizedBadge")}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            <form
              noValidate
              onSubmit={handleSubmit}
              aria-labelledby={headingId}
              aria-label={headingId ? undefined : t("formLabel")}
              className={cn(
                "space-y-6 w-full max-w-full overflow-x-hidden",
                showCarPreview &&
                  "rounded-card border border-line bg-raised p-4 sm:p-6 shadow-raised",
              )}
              data-testid="booking-form"
            >
              {showCarPreview ? (
                <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
                  <p className="font-display text-lg font-extrabold tracking-wide uppercase text-ink">
                    {t("bookingHeader")}
                  </p>
                  <div className="text-right">
                    <p className="font-display text-xl sm:text-2xl font-extrabold text-accent-ink tabular-nums">
                      {baseAmountInr !== null ? formatInr(baseAmountInr, locale) : tc("priceOnRequest")}
                    </p>
                    <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-ink-3">
                      {selectedPackage === "12-hour" ? t("package12Hour") : t("package24Hour")}
                    </p>
                  </div>
                </div>
              ) : null}
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              className={cn(
                shownErrors.length && submitted
                  ? "rounded-control border border-danger/60 bg-danger-surface p-4 text-sm text-ink"
                  : "sr-only",
              )}
            >
              {submitted && shownErrors.length ? (
                <>
                  <p className="flex items-center gap-2 font-semibold">
                    <CircleAlert aria-hidden className="size-4 text-danger" />
                    {t("errorSummary", { count: shownErrors.length })}
                  </p>
                  <ul className="mt-2 list-disc space-y-1 pl-6">
                    {shownErrors.map((f) => (
                      <li key={f}>
                        <a href={`#booking-${f}`} className="underline underline-offset-2">
                          {fieldLabel[f]}: {liveErrors[f]}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>

            {/* Optional Sign-In / Create Account Banner for Guest Visitors */}
            {!isSignedIn ? (
              <div
                data-testid="booking-auth-options"
                className="rounded-card border border-line bg-muted/40 p-4 space-y-3"
              >
                <div>
                  <p className="text-sm font-semibold text-ink">{t("signInBannerTitle")}</p>
                  <p className="mt-0.5 text-xs text-ink-2 leading-relaxed">
                    {t("signInBannerDesc")}
                  </p>
                </div>
                <div className="grid gap-2">
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    disabled={authLoading}
                    data-testid="booking-google-signin"
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 whitespace-nowrap rounded-control border border-line bg-canvas px-3.5 text-xs sm:text-sm font-semibold text-ink hover:border-line-strong hover:bg-muted transition-colors disabled:opacity-60"
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="size-4 shrink-0">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>{authLoading ? t("connecting") : t("continueWithGoogle")}</span>
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={`/signup?next=${encodeURIComponent(bookNextPath)}`}
                      className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-control bg-accent px-3 text-xs sm:text-sm font-semibold text-on-accent hover:bg-accent-hover transition-colors"
                    >
                      {t("createAccount")}
                    </Link>
                    <Link
                      href={`/login?next=${encodeURIComponent(bookNextPath)}`}
                      className="inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-control border border-line bg-canvas px-3 text-xs sm:text-sm font-semibold text-ink hover:border-line-strong hover:bg-muted transition-colors"
                    >
                      {t("signIn")}
                    </Link>
                  </div>
                </div>
                {authError ? (
                  <p role="alert" className="text-xs text-danger">
                    {authError}
                  </p>
                ) : null}
              </div>
            ) : userEmail ? (
              <p className="text-xs text-ink-2">
                {t("signedInAs")} <span className="font-semibold text-ink">{userEmail}</span>
              </p>
            ) : null}

            <div className="grid gap-5 sm:grid-cols-2 w-full max-w-full overflow-hidden">
              <div className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
                <label htmlFor="booking-carId" className="text-sm font-semibold text-ink">
                  {t("car")}
                </label>
                <select
                  id="booking-carId"
                  value={carId}
                  onChange={(e) => {
                    setCarId(e.target.value as CarId | "any");
                    setSlideIndex(0);
                  }}
                  aria-describedby="booking-carId-hint"
                  className={fieldControlClass(false)}
                >
                  <option value="any">{t("anyCar")}</option>
                  {cars.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <p id="booking-carId-hint" className="text-xs leading-relaxed text-ink-3">
                  {t("anyCarHint")}
                </p>
              </div>

              {deliveryMode === "self-pickup" ? (
                <div className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
                  <label
                    htmlFor="booking-pickupLocationId"
                    className="text-sm font-semibold text-ink"
                  >
                    {t("pickupLocation")}
                  </label>
                  <select
                    id="booking-pickupLocationId"
                    value={pickupLocationId}
                    onChange={(e) => setPickupLocationId(e.target.value)}
                    aria-invalid={liveErrors.pickupLocationId ? true : undefined}
                    aria-describedby={
                      liveErrors.pickupLocationId ? "booking-pickupLocationId-error" : undefined
                    }
                    className={fieldControlClass(Boolean(liveErrors.pickupLocationId))}
                  >
                    <option value="">{t("pickupLocationPlaceholder")}</option>
                    {selfPickupLocations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <FieldError
                    id="booking-pickupLocationId-error"
                    message={liveErrors.pickupLocationId}
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
                  <label
                    htmlFor="booking-deliveryAddress"
                    className="text-sm font-semibold text-ink"
                  >
                    {t("deliveryAddress")}
                  </label>
                  <input
                    id="booking-deliveryAddress"
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder={t("deliveryAddressPlaceholder")}
                    aria-invalid={liveErrors.deliveryAddress ? true : undefined}
                    aria-describedby={
                      liveErrors.deliveryAddress ? "booking-deliveryAddress-error" : undefined
                    }
                    className={fieldControlClass(Boolean(liveErrors.deliveryAddress))}
                  />
                  <FieldError
                    id="booking-deliveryAddress-error"
                    message={liveErrors.deliveryAddress}
                  />
                </div>
              )}
            </div>

            {/* Delivery / Pickup Mode Selector (Self Pickup ₹0 vs Doorstep Delivery ₹200 one side) */}
            <div className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
              <label className="text-sm font-semibold text-ink">{t("deliveryOptionLabel")}</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeliveryMode("self-pickup")}
                  aria-pressed={deliveryMode === "self-pickup"}
                  data-testid="delivery-self-pickup"
                  className={cn(
                    "flex flex-col items-start rounded-card border p-3.5 text-left transition-all",
                    deliveryMode === "self-pickup"
                      ? "border-accent bg-accent/10 shadow-xs"
                      : "border-line bg-canvas hover:border-line-strong",
                  )}
                >
                  <span className="text-sm font-bold text-ink">{t("selfPickupTitle")}</span>
                  <span className="mt-0.5 text-xs text-ink-2">{t("selfPickupDesc")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMode("doorstep")}
                  aria-pressed={deliveryMode === "doorstep"}
                  data-testid="delivery-doorstep"
                  className={cn(
                    "flex flex-col items-start rounded-card border p-3.5 text-left transition-all",
                    deliveryMode === "doorstep"
                      ? "border-accent bg-accent/10 shadow-xs"
                      : "border-line bg-canvas hover:border-line-strong",
                  )}
                >
                  <span className="text-sm font-bold text-ink">{t("doorstepTitle")}</span>
                  <span className="mt-0.5 text-xs font-semibold text-accent-ink">
                    +{formatInr(DOORSTEP_DELIVERY_FEE_INR, locale)} · {t("doorstepDesc")}
                  </span>
                </button>
              </div>
            </div>

            {/* Rental Package Selector */}
            <div className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
              <label className="text-sm font-semibold text-ink">{t("packageLabel")}</label>
              <div className="flex gap-2 rounded-lg bg-muted p-1.5 w-full max-w-full">
                <button
                  type="button"
                  onClick={() => setSelectedPackage("12-hour")}
                  className={`flex-1 rounded-md px-4 py-3 text-sm font-semibold transition-all duration-150 min-h-[3.5rem] sm:min-h-[3rem] ${
                    selectedPackage === "12-hour"
                      ? "bg-accent text-on-accent shadow-sm scale-[1.02]"
                      : "text-ink-2 hover:text-ink active:scale-95"
                  }`}
                  aria-pressed={selectedPackage === "12-hour"}
                >
                  {t("package12Hour")}
                </button>
                <button
                  type="button"
                  disabled={!has24HourPricing}
                  onClick={() => setSelectedPackage("24-hour")}
                  className={`flex-1 rounded-md px-4 py-3 text-sm font-semibold transition-all duration-150 min-h-[3.5rem] sm:min-h-[3rem] ${
                    selectedPackage === "24-hour"
                      ? "bg-accent text-on-accent shadow-sm scale-[1.02]"
                      : !has24HourPricing
                        ? "text-ink-3 cursor-not-allowed opacity-60"
                        : "text-ink-2 hover:text-ink active:scale-95"
                  }`}
                  aria-pressed={selectedPackage === "24-hour"}
                >
                  {t("package24Hour")}
                  {!has24HourPricing && (
                    <span className="ml-1.5 text-xs font-normal opacity-75 block sm:inline">
                      — {t("comingSoon")}
                    </span>
                  )}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-ink-3">
                {selectedPackage === "12-hour" ? t("package12HourHint") : t("package24HourHint")}
              </p>
            </div>

            <fieldset className="grid gap-5 sm:grid-cols-2 w-full max-w-full overflow-hidden">
              <legend className="sr-only">
                {t("pickup")} / {t("return")}
              </legend>
              {(["pickup", "return"] as const).map((kind) => {
                const dateKey = kind === "pickup" ? "pickupDate" : "returnDate";
                const timeKey = kind === "pickup" ? "pickupTime" : "returnTime";
                const dateValue = kind === "pickup" ? pickupDate : returnDate;
                const timeValue = kind === "pickup" ? pickupTime : returnTime;
                return (
                  <div
                    key={kind}
                    className="rounded-card border border-line bg-muted/50 p-4 sm:p-5 w-full max-w-full overflow-hidden min-w-0"
                  >
                    <p className="eyebrow mb-3">{t(kind)}</p>
                    <div className="grid gap-4 grid-cols-1 w-full max-w-full overflow-hidden min-w-0">
                      <DateField
                        id={`booking-${dateKey}`}
                        label={t(dateKey)}
                        dialogTitle={t(
                          kind === "pickup" ? "pickupDialogTitle" : "returnDialogTitle",
                        )}
                        value={dateValue}
                        first={
                          kind === "return" && pickupDate && pickupDate > first ? pickupDate : first
                        }
                        last={last}
                        error={liveErrors[dateKey]}
                        onChange={(v) => {
                          if (kind === "pickup") {
                            setPickupDate(v);
                            if (returnDate && returnDate < v) setReturnDate("");
                          } else {
                            handleReturnDateChange(v);
                          }
                        }}
                      />
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor={`booking-${timeKey}`}
                          className="text-sm font-semibold text-ink"
                        >
                          {t(timeKey)}
                        </label>
                        <select
                          id={`booking-${timeKey}`}
                          value={timeValue}
                          onChange={(e) => {
                            if (kind === "pickup") {
                              setPickupTime(e.target.value);
                            } else {
                              handleReturnTimeChange(e.target.value);
                            }
                          }}
                          aria-invalid={liveErrors[timeKey] ? true : undefined}
                          aria-describedby={
                            liveErrors[timeKey] ? `booking-${timeKey}-error` : "booking-tz-note"
                          }
                          className={cn(
                            fieldControlClass(Boolean(liveErrors[timeKey])),
                            "tabular-nums",
                          )}
                        >
                          <option value="">{t("selectTime")}</option>
                          {SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {formatTimeKey(slot, locale)}
                            </option>
                          ))}
                        </select>
                        <FieldError id={`booking-${timeKey}-error`} message={liveErrors[timeKey]} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </fieldset>
            <p id="booking-tz-note" className="-mt-3 flex items-center gap-1.5 text-xs text-ink-3">
              <Clock aria-hidden className="size-3.5" />
              {t("timeZoneNote")}
            </p>

            {/* Return time suggestion hint */}
            {returnTimeManuallyEdited && pickupDate && pickupTime && (
              <div className="flex items-start gap-2 rounded-lg bg-muted/50 p-3 sm:p-4 text-sm w-full max-w-full">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0 text-accent-ink" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-ink">{t("returnTimeManuallyEdited")}</p>
                  <button
                    type="button"
                    onClick={useSuggestedReturn}
                    className="mt-1 flex items-center gap-1.5 text-sm font-medium text-accent-ink hover:underline"
                  >
                    <RefreshCw aria-hidden className="size-3.5" />
                    {t("useSuggestedReturn")}
                  </button>
                </div>
              </div>
            )}

            {/* Live Rental Summary */}
            <div className="rounded-card border border-line bg-muted/50 p-4 sm:p-5 w-full max-w-full overflow-hidden">
              <h3 className="font-display text-lg font-bold text-ink">{t("summaryTitle")}</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-ink-2 mb-1 sm:mb-0">{t("car")}</dt>
                  <dd className="font-medium text-ink sm:text-right break-words">
                    {rentalSummary.vehicleName}
                  </dd>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                  <dt className="text-ink-2 mb-1 sm:mb-0">{t("packageLabel")}</dt>
                  <dd className="font-medium text-ink sm:text-right break-words">
                    {rentalSummary.packageName}
                  </dd>
                </div>
                {rentalSummary.pickupLocationName && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("pickupLocation")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.pickupLocationName}
                    </dd>
                  </div>
                )}
                {deliveryMode === "doorstep" && deliveryAddress.trim() ? (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("deliveryAddress")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {deliveryAddress.trim()}
                    </dd>
                  </div>
                ) : null}
                {rentalSummary.pickupDate && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("pickupDate")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.pickupDate}
                    </dd>
                  </div>
                )}
                {rentalSummary.pickupTime && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("pickupTime")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.pickupTime}
                    </dd>
                  </div>
                )}
                {rentalSummary.returnDate && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("returnDate")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.returnDate}
                    </dd>
                  </div>
                )}
                {rentalSummary.returnTime && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("returnTime")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.returnTime}
                    </dd>
                  </div>
                )}
                {rentalSummary.duration && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("durationLabel")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.duration}
                    </dd>
                  </div>
                )}
                {rentalSummary.packagePrice && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4 border-t border-line pt-3">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("packagePrice")}</dt>
                    <dd className="font-display text-lg font-bold text-ink sm:text-right break-words">
                      {rentalSummary.packagePrice}
                    </dd>
                  </div>
                )}
                {rentalSummary.freeKm && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("freeKm")}</dt>
                    <dd className="font-medium text-ink sm:text-right break-words">
                      {rentalSummary.freeKm}
                    </dd>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4 border-t border-line pt-3">
                  <dt className="text-ink-2 mb-1 sm:mb-0">{t("extraHourCharges")}</dt>
                  <dd className="font-medium text-ink sm:text-right break-words">
                    {formatInr(150, locale)} per {tDuration("hours", { count: 1 })}
                  </dd>
                </div>
                <div className="text-xs text-ink-2 leading-relaxed">
                  {t("extraHourNote")}
                </div>
                {!rentalSummary.valid && (
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:gap-4 border-t border-line pt-3">
                    <dt className="text-ink-2 mb-1 sm:mb-0">{t("durationLabel")}</dt>
                    <dd className="text-ink-3 sm:text-right break-words">{t("durationEmpty")}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Checkout Summary & Payment Section (matching reference checkout flow) */}
            <div
              data-testid="checkout-panel"
              className="space-y-5 rounded-card border border-line bg-canvas p-4 sm:p-6"
            >
              {/* Coupon Code Section */}
              <div className="space-y-2" data-testid="coupon-section">
                <label
                  htmlFor="booking-coupon-code"
                  className="flex items-center gap-1.5 text-[11px] font-bold tracking-[0.1em] uppercase text-ink-3"
                >
                  <Tag className="size-3.5 text-accent-ink" aria-hidden />
                  <span>{t("couponCodeLabel")}</span>
                </label>
                <div className="flex gap-2">
                  <input
                    id="booking-coupon-code"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    placeholder={t("couponPlaceholder")}
                    className="min-h-11 flex-1 rounded-control border border-line bg-raised px-3.5 text-sm font-semibold uppercase tracking-wider text-ink placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-ink-3 focus:border-accent focus:outline-none"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      data-testid="coupon-remove"
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-line bg-raised px-3.5 text-xs font-bold uppercase tracking-wide text-ink hover:bg-muted transition-colors"
                    >
                      <X className="size-3.5" aria-hidden />
                      <span>{t("remove")}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      data-testid="coupon-apply"
                      className="inline-flex min-h-11 items-center justify-center rounded-control bg-accent px-4 text-xs sm:text-sm font-bold uppercase tracking-wide text-on-accent hover:bg-accent-hover transition-colors"
                    >
                      {t("apply")}
                    </button>
                  )}
                </div>
                {couponMessage ? (
                  <p
                    role="status"
                    data-testid="coupon-feedback"
                    className={cn(
                      "text-xs font-medium",
                      couponMessage.tone === "success" ? "text-success" : "text-danger",
                    )}
                  >
                    {couponMessage.text}
                  </p>
                ) : null}
              </div>

              {/* Total Amount */}
              <div className="space-y-2 rounded-control border border-line bg-muted/40 px-4 py-3.5">
                {doorstepFeeInr > 0 ? (
                  <div className="flex items-center justify-between text-xs font-medium text-ink-2">
                    <span>{t("doorstepFeeSummary")}</span>
                    <span className="tabular-nums font-semibold text-ink">
                      +{formatInr(doorstepFeeInr, locale)}
                    </span>
                  </div>
                ) : null}
                {discountPreview ? (
                  <div className="flex items-center justify-between text-xs font-medium text-success">
                    <span>
                      {t("couponDiscountLine", {
                        code: appliedCoupon?.code ?? "",
                        percent: discountPreview.discountPercentage,
                      })}
                    </span>
                    <span className="tabular-nums">
                      -{formatInr(discountPreview.discountAmount, locale)}
                    </span>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-bold tracking-[0.1em] uppercase text-accent-ink">
                    {t("totalAmount")}
                  </span>
                  <div className="flex items-baseline gap-2">
                    {originalDisplayAmount ? (
                      <span className="text-sm text-ink-3 line-through tabular-nums">
                        {originalDisplayAmount}
                      </span>
                    ) : null}
                    <span
                      data-testid="checkout-total-amount"
                      className="font-display text-xl sm:text-2xl font-bold text-ink tabular-nums"
                    >
                      {totalDisplayAmount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Flexible Rental Plan CTA */}
              <div className="rounded-card border border-line bg-muted/40 p-4 sm:p-5">
                <h4 className="text-sm font-bold text-ink mb-2">{t("flexiblePlanTitle")}</h4>
                <p className="text-xs text-ink-2 leading-relaxed mb-3">{t("flexiblePlanDesc")}</p>
                {contacts.phones[0] ? (
                  <a
                    href={`tel:${contacts.phones[0].e164}`}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-accent-ink hover:underline"
                  >
                    <Phone aria-hidden className="size-4" />
                    {t("flexiblePlanCta")}
                    {contacts.phones[0].pending ? (
                      <span className="text-xs text-warning">({tc("pendingBadge")})</span>
                    ) : null}
                  </a>
                ) : null}
              </div>

              {/* Security Deposit */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-ink-3">
                  {t("securityDeposit")}
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-control border border-line bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() => setSecurityDeposit("cash")}
                    aria-pressed={securityDeposit === "cash"}
                    className={cn(
                      "min-h-11 rounded-md px-3 py-2 text-xs sm:text-sm font-bold tracking-wide uppercase transition-all",
                      securityDeposit === "cash"
                        ? "bg-accent text-on-accent shadow-sm"
                        : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {t("cashDeposit")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSecurityDeposit("bike")}
                    aria-pressed={securityDeposit === "bike"}
                    className={cn(
                      "min-h-11 rounded-md px-3 py-2 text-xs sm:text-sm font-bold tracking-wide uppercase transition-all",
                      securityDeposit === "bike"
                        ? "bg-accent text-on-accent shadow-sm"
                        : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {t("bikeDeposit")}
                  </button>
                </div>
                {securityDeposit === "bike" ? (
                  <p className="text-xs font-medium text-accent-ink">{t("bikeDepositNote")}</p>
                ) : null}
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold tracking-[0.1em] uppercase text-ink-3">
                  {t("paymentMethod")}
                </p>
                <div className="grid grid-cols-2 gap-2 rounded-control border border-line bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cash")}
                    aria-pressed={paymentMethod === "cash"}
                    className={cn(
                      "min-h-11 rounded-md px-3 py-2 text-xs sm:text-sm font-bold tracking-wide uppercase transition-all",
                      paymentMethod === "cash"
                        ? "bg-accent text-on-accent shadow-sm"
                        : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {t("cash")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("upi")}
                    aria-pressed={paymentMethod === "upi"}
                    className={cn(
                      "min-h-11 rounded-md px-3 py-2 text-xs sm:text-sm font-bold tracking-wide uppercase transition-all",
                      paymentMethod === "upi"
                        ? "bg-accent text-on-accent shadow-sm"
                        : "text-ink-2 hover:text-ink",
                    )}
                  >
                    {t("upi")}
                  </button>
                </div>

                {paymentMethod === "upi" ? (
                  <div
                    data-testid="upi-payment-box"
                    className="space-y-3 rounded-card border border-dashed border-accent/50 bg-muted/30 p-4 text-center"
                  >
                    <div>
                      <p className="text-sm font-bold text-accent-ink">
                        {t("payBookingAmount", { amount: BOOKING_AMOUNT_INR })}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold tracking-wider uppercase text-ink-3">
                        {t("remainingAtPickup")}
                      </p>
                    </div>

                    {upiQrDataUrl ? (
                      <div className="mx-auto w-fit rounded-lg bg-white p-2.5 shadow-xs">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={upiQrDataUrl}
                          alt={t("payBookingAmount", { amount: BOOKING_AMOUNT_INR })}
                          width={160}
                          height={160}
                          className="size-40"
                        />
                      </div>
                    ) : null}

                    <div className="grid gap-2 pt-1">
                      <a
                        href={UPI_URL}
                        className="inline-flex min-h-11 w-full items-center justify-center rounded-control bg-accent px-4 text-xs sm:text-sm font-bold tracking-wide uppercase text-on-accent hover:bg-accent-hover transition-colors"
                      >
                        {t("payWithUpi")}
                      </a>
                      <button
                        type="button"
                        onClick={() => setPaidBookingAmount((prev) => !prev)}
                        aria-pressed={paidBookingAmount}
                        className={cn(
                          "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-control border px-4 text-xs sm:text-sm font-bold tracking-wide uppercase transition-colors",
                          paidBookingAmount
                            ? "border-success bg-success-surface text-success"
                            : "border-line bg-raised text-ink hover:bg-muted",
                        )}
                      >
                        {paidBookingAmount ? <Check aria-hidden className="size-4" /> : null}
                        {paidBookingAmount
                          ? t("paidBookingDone", { amount: BOOKING_AMOUNT_INR })
                          : t("paidBookingConfirm", { amount: BOOKING_AMOUNT_INR })}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Terms & Conditions */}
              <div className="border-t border-line pt-4">
                <label className="flex cursor-pointer items-start gap-3 text-xs sm:text-sm font-semibold uppercase tracking-wide text-ink">
                  <input
                    id="booking-terms"
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    aria-invalid={liveErrors.terms ? true : undefined}
                    className="mt-0.5 size-4 shrink-0 rounded border-line-strong accent-accent"
                  />
                  <span>
                    {t("acceptTermsPrefix")}{" "}
                    <Link
                      href="/terms-and-conditions"
                      target="_blank"
                      className="text-accent-ink underline underline-offset-2 hover:text-ink"
                    >
                      {t("termsLink")}
                    </Link>
                  </span>
                </label>
                <FieldError id="booking-terms-error" message={liveErrors.terms} />
              </div>

              {/* Primary Checkout Actions */}
              <div className="grid gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleBookThroughWhatsApp}
                  data-testid="book-through-whatsapp"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-control bg-[#25D366] px-5 text-sm font-bold tracking-wider uppercase text-white shadow-sm transition-all hover:bg-[#20bd5a] active:scale-[0.99]"
                >
                  <WhatsAppIcon className="size-5 shrink-0" />
                  <span>{t("bookThroughWhatsApp")}</span>
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting ? "true" : undefined}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-control bg-accent px-5 text-sm font-bold tracking-wider uppercase text-on-accent shadow-sm transition-all hover:bg-accent-hover active:scale-[0.99] disabled:opacity-60"
                  data-testid="booking-submit"
                >
                  <span>{submitting ? t("confirming") : t("submit")}</span>
                  <ArrowRight aria-hidden className="size-4" />
                </button>
              </div>
            </div>

            {/* Secure Booking Assurance Card */}
            <div className="flex items-center gap-3.5 rounded-card border border-line bg-muted/40 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/10 text-accent-ink">
                <ShieldCheck aria-hidden className="size-5" />
              </div>
              <div>
                <p className="text-xs font-bold tracking-wider uppercase text-ink">
                  {t("secureBookingTitle")}
                </p>
                <p className="text-[11px] font-medium tracking-wide uppercase text-ink-3">
                  {t("secureBookingDesc")}
                </p>
              </div>
            </div>
          </form>
          </div>
        )}
      </LazyMotion>
    </MotionConfig>
  );
}
