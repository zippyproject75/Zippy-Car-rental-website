export const INSTAGRAM_URL =
  "https://www.instagram.com/zippycarrental?evlk=MTh0dTBpaWJrMnF1dw==";
export const FACEBOOK_URL = "https://www.facebook.com/share/1JTtQXKwo8/";
export const OFFICIAL_EMAIL = "zippycarrental.official@gmail.com";

export function InstagramIcon({
  className,
  colored = false,
  gradientId = "zippy-ig-gradient",
}: {
  className?: string;
  colored?: boolean;
  gradientId?: string;
}) {
  const stroke = colored ? `url(#${gradientId})` : "currentColor";
  const dotFill = colored ? "#d62976" : "currentColor";
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {colored ? (
        <defs>
          <linearGradient
            id={gradientId}
            x1="2.5"
            y1="21.5"
            x2="21.5"
            y2="2.5"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#f58529" />
            <stop offset="35%" stopColor="#dd2a7b" />
            <stop offset="70%" stopColor="#8134af" />
            <stop offset="100%" stopColor="#515bd4" />
          </linearGradient>
        </defs>
      ) : null}
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.25" />
      <circle cx="17.5" cy="6.5" r="0.6" fill={dotFill} stroke="none" />
    </svg>
  );
}

export function FacebookIcon({
  className,
  colored = false,
}: {
  className?: string;
  colored?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={colored ? "#1877F2" : "currentColor"}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.5 2.5h-2.8a4.7 4.7 0 0 0-4.7 4.7v2.8H7v3.8h3V21.5h3.9v-7.7h2.9l.8-3.8h-3.7V7.4a1.1 1.1 0 0 1 1.1-1.1h2.5z" />
    </svg>
  );
}

export function WhatsAppIcon({
  className,
  strokeWidth = 1.5,
  "aria-hidden": ariaHidden = true,
}: {
  className?: string;
  strokeWidth?: number;
  "aria-hidden"?: boolean | "true" | "false";
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={ariaHidden}
      className={className}
    >
      <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" />
      <path d="M9.6 8.8c.2-.3.5-.3.7-.3h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.4-.1.6l-.5.6c-.1.1-.1.3 0 .5a6.6 6.6 0 0 0 3 2.6c.2.1.4.1.5-.1l.6-.7c.2-.2.4-.2.6-.1l1.5.7c.2.1.4.3.3.6-.1.7-.6 1.3-1.3 1.5-.6.2-1.3.1-2.1-.2a10.4 10.4 0 0 1-5-4.4c-.5-.8-.7-1.6-.6-2.3.1-.4.3-.7.6-1Z" />
    </svg>
  );
}
