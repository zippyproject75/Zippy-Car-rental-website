/**
 * Primary header navigation (5 items).
 * Desktop header order:
 * 1. Our Cars (/cars)
 * 2. Calculator (/calculator)
 * 3. How It Works (/how-it-works)
 * 4. FAQ (/faq)
 * 5. Grievance & Feedback (/support)
 */
export const headerNavigation = [
  { key: "cars", href: "/cars" },
  { key: "calculator", href: "/calculator" },
  { key: "howItWorks", href: "/how-it-works" },
  { key: "faq", href: "/faq" },
  { key: "support", href: "/support" },
] as const;

export type HeaderNavKey = (typeof headerNavigation)[number]["key"];

/**
 * Mobile drawer navigation.
 */
export const mobileNavigation = [
  { key: "cars", href: "/cars" },
  { key: "calculator", href: "/calculator" },
  { key: "howItWorks", href: "/how-it-works" },
  { key: "faq", href: "/faq" },
  { key: "support", href: "/support" },
  { key: "about", href: "/about" },
] as const;

export type MobileNavKey = (typeof mobileNavigation)[number]["key"];

// Backwards-compatible alias for existing imports
export const mainNavigation = headerNavigation;
export type NavKey = HeaderNavKey;

export const ENQUIRY_PATH = "/book";
