declare global {
  interface Window {
    hideSiteLoader?: () => void;
  }
}

/** Fades out the full-screen loading screen defined in index.html. Safe to call more than once. */
export const hideSiteLoader = () => window.hideSiteLoader?.();
