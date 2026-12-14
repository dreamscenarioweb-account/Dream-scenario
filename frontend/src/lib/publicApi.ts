import axios from "axios";

// Public pages don't need a login token, so they use a plain client.
// This keeps the Firebase login code out of the files normal visitors download.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8082";
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

type ApiData = Record<string, unknown>;

// ── Fast start while the server wakes up ─────────────────────────────────────
// The free server sleeps when nobody visits and takes up to a minute to wake.
// Every successful answer is saved in the browser. If the server hasn't
// answered within WAIT_MS, the page uses the saved copy so it opens right
// away; the fresh answer is still saved for the next visit. When the server is
// awake (the normal case) visitors always get fresh data.
const CACHE_PREFIX = "public-api-cache:";
const WAIT_MS = 1500;

const readCache = (path: string): unknown => {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + path);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
};

const writeCache = (path: string, data: unknown) => {
  try {
    window.localStorage.setItem(CACHE_PREFIX + path, JSON.stringify(data));
  } catch {
    // Storage full or blocked (private mode): just skip saving.
  }
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same loose typing as axios had before
const getWithFallback = <T = any>(path: string): Promise<{ data: T }> => {
  const fresh = api.get<T>(path).then((res) => {
    writeCache(path, res.data);
    return { data: res.data };
  });
  const cached = readCache(path);
  if (cached === undefined) return fresh;

  return new Promise((resolve) => {
    let done = false;
    const timer = window.setTimeout(() => {
      if (!done) {
        done = true;
        resolve({ data: cached as T });
      }
    }, WAIT_MS);
    fresh.then(
      (res) => {
        if (!done) {
          done = true;
          window.clearTimeout(timer);
          resolve(res);
        }
      },
      () => {
        if (!done) {
          done = true;
          window.clearTimeout(timer);
          // Server unreachable: show the saved copy instead of an empty page.
          resolve({ data: cached as T });
        }
      },
    );
  });
};

// Public CMS API - fetches data for public-facing pages

export const fetchPublicHeroSlides = () => getWithFallback("/hero-slides");
export const fetchPublicTestimonials = () => getWithFallback("/testimonials");
export const fetchPublicShowcase = () => getWithFallback("/showcase");
export const fetchPublicServices = () => getWithFallback("/services");
export const fetchPublicSettings = () => getWithFallback("/settings");
export const fetchPublicTeamMembers = () => getWithFallback("/team-members");
export const fetchPublicBlogPosts = () => getWithFallback("/blog-posts");
export const fetchPublicAlbums = () => getWithFallback("/albums");
export const fetchPublicAlbumBySlug = (slug: string) => getWithFallback(`/albums/${slug}`);
export const fetchPublicCategories = () => getWithFallback("/album-categories");
export const submitContact = (data: ApiData) => api.post("/contact", data);
export const submitQuote = (data: ApiData) => api.post("/quote-request", data);
