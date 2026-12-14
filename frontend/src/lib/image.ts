import type { SyntheticEvent } from "react";

/**
 * Photo speed helper.
 *
 * Photos uploaded through the admin panel live in Firebase Storage at full
 * camera size (often 2-4 MB, 2000-4000 px wide). Browsers were downloading
 * those originals even for small thumbnails, which made the site slow.
 *
 * In production we ask Vercel's built-in image optimizer (configured in
 * vercel.json -> "images") for a resized, compressed WebP copy at the width
 * we actually display. The picture looks the same, it is just much smaller.
 * If the optimizer ever fails, `imgFallback` swaps back to the original file.
 */

// Must match "sizes" in vercel.json.
const WIDTHS = [256, 640, 828, 1080, 1200, 1920, 2048] as const;
const QUALITY = 80; // Must be listed in "qualities" in vercel.json.

const isOptimizable = (url?: string | null): url is string =>
  !!url && import.meta.env.PROD && url.startsWith("https://firebasestorage.googleapis.com/");

const pickWidth = (w: number) => WIDTHS.find((x) => x >= w) ?? WIDTHS[WIDTHS.length - 1];

/** Resized URL for a Firebase Storage image (original URL elsewhere). */
export const optimizedImage = (url: string | undefined | null, width: number): string => {
  if (!isOptimizable(url)) return url ?? "";
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${pickWidth(width)}&q=${QUALITY}`;
};

/** srcSet so phones download a smaller copy than desktops. */
export const optimizedSrcSet = (url: string | undefined | null, widths: number[]): string | undefined => {
  if (!isOptimizable(url)) return undefined;
  return widths.map((w) => `${optimizedImage(url, w)} ${pickWidth(w)}w`).join(", ");
};

/** onError handler: if the optimized copy fails, load the original photo. */
export const imgFallback = (original: string | undefined | null) => (e: SyntheticEvent<HTMLImageElement>) => {
  const img = e.currentTarget;
  if (!original || img.dataset.fallback) return;
  img.dataset.fallback = "1";
  img.removeAttribute("srcset");
  img.src = original;
};
