export type CouponAdminStatus = "active" | "inactive";

export type CouponEffectiveStatus = "active" | "scheduled" | "expired" | "inactive";

export interface Coupon {
  id: string;
  code: string;
  discountPercentage: number;
  description?: string;
  startDate: string;
  expiryDate: string;
  status: CouponAdminStatus;
  maxUses?: number;
  createdAt: string;
  updatedAt: string;
  isDemo?: boolean;
}

export interface CouponDraft {
  code: string;
  discountPercentage: string;
  description: string;
  startDate: string;
  expiryDate: string;
  status: CouponAdminStatus;
  maxUses: string;
}

export type CouponValidationField =
  | "code"
  | "discountPercentage"
  | "description"
  | "startDate"
  | "expiryDate"
  | "maxUses";

export type CouponValidationErrors = Partial<Record<CouponValidationField, string>>;

export interface CouponStats {
  total: number;
  active: number;
  inactive: number;
  expired: number;
  scheduled: number;
}

export type CouponStatusFilter = "all" | CouponEffectiveStatus;

export type CouponSortField = "createdAt" | "expiryDate";

export type CouponSortDirection = "asc" | "desc";

export interface DiscountPreview {
  referenceAmount: number;
  discountPercentage: number;
  discountAmount: number;
  finalAmount: number;
}
