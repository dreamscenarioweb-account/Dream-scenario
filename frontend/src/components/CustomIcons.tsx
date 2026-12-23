import type { FC, ReactNode } from "react";

interface IconProps {
  className?: string;
  size?: number;
  strokeWidth?: string | number;
}

// Service icons drawn for Dream Scenario: one simple wedding object per service.
// The Home page, the Services page and the admin icon picker all use these.

// A round bouquet of roses, tied at the stems
const weddings = (
  <>
    <circle cx="32" cy="15" r="7.5" />
    <path d="M24.6 17.2a7 7 0 1 0-4.3 12.7M39.4 17.2a7 7 0 1 1 4.3 12.7" />
    <circle cx="26" cy="30.5" r="6" />
    <circle cx="38" cy="30.5" r="6" />
    <path d="M32 12.5a2.5 2.5 0 1 1-2.5 2.5M20 21.5a2 2 0 1 1-2 2M44 21.5a2 2 0 1 1-2 2M26 28.5a2 2 0 1 1-2 2M38 28.5a2 2 0 1 1-2 2" />
    <path d="m25 36.5 6 11.5-4 10M39 36.5 33 48l4 10M32 36v22M28 47.5h8" />
  </>
);

// A diamond ring
const engagements = (
  <>
    <path d="M26.5 28.1a14 14 0 1 0 11 0" />
    <path d="M24 10h16l6 7.5-14 13-14-13ZM18 17.5h28M24 10l3.5 7.5 4.5 13 4.5-13L40 10" />
  </>
);

// A camera
const casualShoots = (
  <>
    <path d="M14 20h8l4-6h12l4 6h8a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V24a4 4 0 0 1 4-4Z" />
    <circle cx="32" cy="35" r="9.5" />
    <path d="M27 35a5 5 0 0 1 5-5M46 27h2" />
  </>
);

// A tiled-roof house with a veranda
const homecomings = (
  <>
    <path d="M4 27 17 12h30l13 15ZM13 17h38M8.5 22h47" />
    <path d="M13 27v25M26 27v25M38 27v25M51 27v25M5 54h54" />
  </>
);

// A clapperboard
const cinematography = (
  <>
    <rect x="13" y="27" width="38" height="24" rx="2" />
    <path d="m13 27-1.7-6.2 36.7-9.8 1.7 6.2Z" />
    <path d="m22.5 17.8 4.3 5.5M33.5 14.9l4.3 5.5" />
    <path d="M29 34.5v9l7.5-4.5Z" />
  </>
);

// A strip of photobooth prints
const photobooths = (
  <>
    <g transform="rotate(7 32 32)">
      <rect x="22" y="8" width="20" height="48" rx="1.5" />
      <rect x="25.5" y="11.5" width="13" height="11.5" />
      <rect x="25.5" y="26.25" width="13" height="11.5" />
      <rect x="25.5" y="41" width="13" height="11.5" />
      <path d="M29 17.5c1.5 2.2 4.5 2.2 6 0" />
      <path d="M32 35c-3-1.9-3.6-3.4-2.8-4.6.8-1 2.2-.8 2.8.4.6-1.2 2-1.4 2.8-.4.8 1.2.2 2.7-2.8 4.6Z" />
      <path d="M29 47.5c1.5 2.2 4.5 2.2 6 0" />
    </g>
  </>
);

// The drawings use a 64-unit canvas. Line widths are given for a 24-unit one,
// like the Lucide icons beside them, so they are scaled up to match.
const asIcon = (drawing: ReactNode): FC<IconProps> => ({ className, size = 48, strokeWidth = 1.2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth={(Number(strokeWidth) * 64) / 24}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {drawing}
  </svg>
);

export const WeddingsIcon = asIcon(weddings);
export const EngagementsIcon = asIcon(engagements);
export const CasualShootsIcon = asIcon(casualShoots);
export const HomecomingsIcon = asIcon(homecomings);
export const CinematographyIcon = asIcon(cinematography);
export const PhotoboothsIcon = asIcon(photobooths);

export const customIconsMap: Record<string, FC<IconProps>> = {
  // Descriptive names (for new selects / admin configuration)
  Weddings: WeddingsIcon,
  Engagements: EngagementsIcon,
  CasualShoots: CasualShootsIcon,
  Homecomings: HomecomingsIcon,
  Cinematography: CinematographyIcon,
  Photobooths: PhotoboothsIcon,

  // Fallback keys (to support older db entries)
  Heart: WeddingsIcon,
  Gem: EngagementsIcon,
  Camera: CasualShootsIcon,
  PartyPopper: HomecomingsIcon,
  Video: CinematographyIcon,
  Smile: PhotoboothsIcon,
};
