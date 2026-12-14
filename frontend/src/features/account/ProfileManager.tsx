"use client";

import {
  Calendar,
  Camera,
  CheckCircle2,
  CircleAlert,
  Lock,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import type { Locale } from "@/i18n/routing";
import { authApiUrl } from "@/lib/auth-api";
import type { AuthenticatedUser } from "@/lib/auth-types";
import { cn } from "@/lib/cn";
import { isValidEmailFormat, isValidMobileFormat } from "@/lib/customer-bookings";
import { formatDateTime } from "@/lib/formatting";
import { localizedPath } from "@/lib/routes";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

const fieldClass =
  "mt-1.5 w-full rounded-control border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus-visible:ring-2 focus-visible:ring-focus";

type FieldErrors = {
  displayName?: string;
  phone?: string;
  email?: string;
};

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

function getInitials(displayName: string | null, email: string): string {
  const source = (displayName ?? "").trim() || email;
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase() || "ZC";
}

export function ProfileManager({
  initialUser,
  emailVerifiedNotice = false,
}: {
  initialUser: AuthenticatedUser;
  emailVerifiedNotice?: boolean;
}) {
  const router = useRouter();
  const locale = useLocale() as Locale;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<AuthenticatedUser>(initialUser);
  const [editing, setEditing] = useState(false);

  const [displayName, setDisplayName] = useState(initialUser.displayName ?? "");
  const [phone, setPhone] = useState(initialUser.phone ?? "");
  const [email, setEmail] = useState(initialUser.email);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const [saving, setSaving] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>(
    emailVerifiedNotice ? "Your email address has been verified and updated." : "",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function startEditing() {
    setDisplayName(user.displayName ?? "");
    setPhone(user.phone ?? "");
    setEmail(user.email);
    setFieldErrors({});
    setError("");
    setNotice("");
    setEditing(true);
  }

  function cancelEditing() {
    setDisplayName(user.displayName ?? "");
    setPhone(user.phone ?? "");
    setEmail(user.email);
    setFieldErrors({});
    setError("");
    setEditing(false);
  }

  function validateForm(): FieldErrors {
    const next: FieldErrors = {};
    const trimmedName = displayName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      next.displayName = "Full name is required.";
    } else if (trimmedName.length > 100) {
      next.displayName = "Full name must be 100 characters or fewer.";
    }

    if (!trimmedPhone) {
      next.phone = "Mobile number is required.";
    } else if (!isValidMobileFormat(trimmedPhone)) {
      next.phone = "Enter a valid 10-digit Indian mobile number (e.g. 9876543210 or +91 98765 43210).";
    }

    if (!trimmedEmail) {
      next.email = "Email address is required.";
    } else if (!isValidEmailFormat(trimmedEmail)) {
      next.email = "Enter a valid email address.";
    }

    return next;
  }

  async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");

    const validationErrors = validateForm();
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const trimmedName = displayName.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const currentEmail = user.email.trim().toLowerCase();
    const emailChanged = trimmedEmail !== currentEmail;

    setSaving(true);
    try {
      const response = await fetch(authApiUrl("/api/account"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          displayName: trimmedName,
          phone: trimmedPhone,
        }),
      });
      const result = (await response.json().catch(() => null)) as {
        user?: AuthenticatedUser;
        error?: string;
      } | null;
      if (!response.ok || !result?.user) {
        throw new Error(result?.error ?? "Profile could not be updated.");
      }

      let updatedUser = result.user;

      if (emailChanged) {
        const redirectTo = getAuthCallbackUrl(
          `${localizedPath(locale, "/account/profile")}?emailUpdated=1`,
        );
        const { data: authUpdateData, error: emailError } =
          await getSupabaseBrowserClient().auth.updateUser(
            { email: trimmedEmail },
            { emailRedirectTo: redirectTo },
          );
        if (emailError) {
          throw new Error(
            `Name and mobile were saved, but email change could not start: ${emailError.message}`,
          );
        }
        updatedUser = {
          ...updatedUser,
          pendingEmail: authUpdateData.user?.new_email ?? trimmedEmail,
        };
        setNotice(
          `Profile details saved. A verification link has been sent to ${trimmedEmail}. Your email address will update once verified.`,
        );
      } else {
        setNotice("Your profile details have been updated.");
      }

      setUser(updatedUser);
      setEditing(false);
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Profile could not be updated.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setNotice("");

    if (!ALLOWED_AVATAR_TYPES.has(file.type)) {
      setError("Please select a PNG, JPEG, or WebP image.");
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setError("Profile picture must be 2 MB or smaller.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return objectUrl;
    });

    setAvatarBusy(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const response = await fetch(authApiUrl("/api/account/avatar"), {
        method: "POST",
        credentials: "include",
        body: formData,
      });
      const result = (await response.json().catch(() => null)) as {
        user?: AuthenticatedUser;
        error?: string;
      } | null;
      if (!response.ok || !result?.user) {
        throw new Error(result?.error ?? "Profile picture could not be uploaded.");
      }
      setUser(result.user);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setNotice("Profile picture updated.");
      router.refresh();
    } catch (uploadError) {
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      setError(
        uploadError instanceof Error ? uploadError.message : "Profile picture could not be uploaded.",
      );
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleRemoveAvatar() {
    setError("");
    setNotice("");
    setAvatarBusy(true);
    try {
      const response = await fetch(authApiUrl("/api/account/avatar"), {
        method: "DELETE",
        credentials: "include",
      });
      const result = (await response.json().catch(() => null)) as {
        user?: AuthenticatedUser;
        error?: string;
      } | null;
      if (!response.ok || !result?.user) {
        throw new Error(result?.error ?? "Profile picture could not be removed.");
      }
      setUser(result.user);
      setNotice("Profile picture removed.");
      router.refresh();
    } catch (removeError) {
      setError(
        removeError instanceof Error ? removeError.message : "Profile picture could not be removed.",
      );
    } finally {
      setAvatarBusy(false);
    }
  }

  const activeAvatarSrc = previewUrl ?? user.avatarUrl ?? null;
  const fullNameText = user.displayName?.trim() || "Not provided";
  const mobileText = user.phone?.trim() || "Not provided";
  const createdAtText = user.createdAt
    ? formatDateTime(new Date(user.createdAt), locale)
    : "Unavailable";

  return (
    <div className="space-y-6">
      {notice ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-card border border-success/40 bg-success-surface p-4 text-sm text-success"
        >
          <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p className="font-medium">{notice}</p>
        </div>
      ) : null}

      {error ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-card border border-danger/50 bg-danger-surface p-4 text-sm text-danger"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
          <p className="font-medium">{error}</p>
        </div>
      ) : null}

      {/* Profile Picture Card */}
      <div className="rounded-card border border-line bg-raised p-5 shadow-raised sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {activeAvatarSrc ? (
              <Image
                src={activeAvatarSrc}
                alt={fullNameText}
                width={80}
                height={80}
                unoptimized
                className="size-20 shrink-0 rounded-full border border-line object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex size-20 shrink-0 items-center justify-center rounded-full border border-accent/40 bg-accent/15 font-display text-xl font-bold text-accent-ink"
              >
                {getInitials(user.displayName, user.email)}
              </div>
            )}
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Profile Picture</h2>
              <p className="mt-1 text-xs text-ink-2">
                PNG, JPEG, or WebP up to 2 MB. Optional personal avatar for your account.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => void handleAvatarChange(event)}
              className="sr-only"
              aria-label="Upload profile picture"
            />
            <button
              type="button"
              disabled={avatarBusy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line bg-canvas px-4 py-2 text-xs font-semibold text-ink hover:bg-muted disabled:opacity-60 sm:text-sm"
            >
              <Camera aria-hidden className="size-4 text-accent-ink" />
              <span>
                {avatarBusy
                  ? "Uploading…"
                  : user.avatarUrl
                    ? "Replace Photo"
                    : "Upload Photo"}
              </span>
            </button>
            {user.avatarUrl ? (
              <button
                type="button"
                disabled={avatarBusy}
                onClick={() => void handleRemoveAvatar()}
                className="inline-flex min-h-10 items-center gap-2 rounded-control border border-line bg-canvas px-4 py-2 text-xs font-semibold text-danger hover:bg-danger-surface disabled:opacity-60 sm:text-sm"
              >
                <Trash2 aria-hidden className="size-4" />
                <span>Remove</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Customer Information & Edit Form */}
      <div className="rounded-card border border-line bg-raised p-5 shadow-raised sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-ink">Customer Information</h2>
            <p className="mt-1 text-sm text-ink-2">
              Your personal contact details used for rental enquiries and confirmations.
            </p>
          </div>
          {!editing ? (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex min-h-10 items-center gap-2 rounded-control bg-accent px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:bg-accent-hover"
            >
              <Pencil aria-hidden className="size-4" />
              <span>Edit Profile</span>
            </button>
          ) : null}
        </div>

        {editing ? (
          <form className="mt-6 space-y-5" onSubmit={(event) => void handleSaveProfile(event)} noValidate>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-ink" htmlFor="profile-display-name">
                  Full Name <span className="text-danger">*</span>
                </label>
                <input
                  id="profile-display-name"
                  name="displayName"
                  type="text"
                  value={displayName}
                  onChange={(event) => {
                    setDisplayName(event.target.value);
                    if (fieldErrors.displayName) {
                      setFieldErrors((prev) => ({ ...prev, displayName: undefined }));
                    }
                  }}
                  autoComplete="name"
                  maxLength={100}
                  required
                  aria-invalid={fieldErrors.displayName ? true : undefined}
                  aria-describedby={fieldErrors.displayName ? "profile-name-error" : undefined}
                  className={cn(fieldClass, fieldErrors.displayName && "border-danger")}
                />
                {fieldErrors.displayName ? (
                  <p id="profile-name-error" className="mt-1.5 text-xs font-medium text-danger" role="alert">
                    {fieldErrors.displayName}
                  </p>
                ) : null}
              </div>

              <div>
                <label className="block text-sm font-medium text-ink" htmlFor="profile-phone">
                  Mobile Number <span className="text-danger">*</span>
                </label>
                <input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    if (fieldErrors.phone) {
                      setFieldErrors((prev) => ({ ...prev, phone: undefined }));
                    }
                  }}
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  maxLength={30}
                  required
                  aria-invalid={fieldErrors.phone ? true : undefined}
                  aria-describedby={fieldErrors.phone ? "profile-phone-error" : "profile-phone-hint"}
                  className={cn(fieldClass, fieldErrors.phone && "border-danger")}
                />
                {fieldErrors.phone ? (
                  <p id="profile-phone-error" className="mt-1.5 text-xs font-medium text-danger" role="alert">
                    {fieldErrors.phone}
                  </p>
                ) : (
                  <p id="profile-phone-hint" className="mt-1.5 text-xs text-ink-3">
                    10-digit Indian mobile or international format (e.g. +91 98765 43210).
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-ink" htmlFor="profile-email">
                Email Address <span className="text-danger">*</span>
              </label>
              <input
                id="profile-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined }));
                  }
                }}
                autoComplete="email"
                maxLength={254}
                required
                aria-invalid={fieldErrors.email ? true : undefined}
                aria-describedby={fieldErrors.email ? "profile-email-error" : "profile-email-hint"}
                className={cn(fieldClass, fieldErrors.email && "border-danger")}
              />
              {fieldErrors.email ? (
                <p id="profile-email-error" className="mt-1.5 text-xs font-medium text-danger" role="alert">
                  {fieldErrors.email}
                </p>
              ) : (
                <p id="profile-email-hint" className="mt-1.5 text-xs text-ink-3">
                  Changing your email sends a verification link to your new address before updating
                  your sign-in email.
                </p>
              )}
            </div>

            <div className="grid gap-4 rounded-control border border-line bg-canvas p-4 sm:grid-cols-2">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
                  <Lock aria-hidden className="size-3.5" />
                  <span>Customer ID (Protected)</span>
                </p>
                <p className="mt-1 break-all font-mono text-xs text-ink-2">{user.id}</p>
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-3">
                  <Lock aria-hidden className="size-3.5" />
                  <span>Account Created (Protected)</span>
                </p>
                <p className="mt-1 text-xs text-ink-2 tabular-nums">{createdAtText}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-11 items-center justify-center rounded-control bg-accent px-5 py-2.5 text-sm font-bold text-on-accent transition-colors hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
              >
                {saving ? "Saving Changes…" : "Save Changes"}
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={cancelEditing}
                className="inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-canvas px-5 py-2.5 text-sm font-semibold text-ink hover:bg-muted disabled:opacity-60"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="rounded-control border border-line bg-canvas p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-3">
                <User aria-hidden className="size-3.5 text-accent-ink" />
                <span>Full Name</span>
              </dt>
              <dd className="mt-1.5 text-base font-semibold text-ink">{fullNameText}</dd>
            </div>

            <div className="rounded-control border border-line bg-canvas p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-3">
                <Phone aria-hidden className="size-3.5 text-accent-ink" />
                <span>Mobile Number</span>
              </dt>
              <dd className="mt-1.5 text-base font-semibold text-ink tabular-nums">{mobileText}</dd>
            </div>

            <div className="rounded-control border border-line bg-canvas p-4 sm:col-span-2">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-3">
                <Mail aria-hidden className="size-3.5 text-accent-ink" />
                <span>Email Address</span>
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center gap-2 text-base font-semibold text-ink">
                <span className="break-all">{user.email}</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-success/40 bg-success-surface px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-success">
                  <ShieldCheck aria-hidden className="size-3" />
                  Verified
                </span>
              </dd>
              {user.pendingEmail ? (
                <p className="mt-2 rounded-control border border-warning/40 bg-warning-surface px-3 py-2 text-xs text-warning">
                  Email verification pending for <strong>{user.pendingEmail}</strong>. Check your
                  inbox and click the confirmation link to complete the update.
                </p>
              ) : null}
            </div>

            <div className="rounded-control border border-line bg-canvas p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-3">
                <Lock aria-hidden className="size-3.5 text-accent-ink" />
                <span>Customer ID</span>
              </dt>
              <dd className="mt-1.5 break-all font-mono text-xs text-ink-2">{user.id}</dd>
            </div>

            <div className="rounded-control border border-line bg-canvas p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-3">
                <Calendar aria-hidden className="size-3.5 text-accent-ink" />
                <span>Account Created</span>
              </dt>
              <dd className="mt-1.5 text-sm font-medium text-ink tabular-nums">{createdAtText}</dd>
            </div>
          </dl>
        )}
      </div>
    </div>
  );
}
