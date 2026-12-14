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
// Every successful answer is saved in the browser. The saved copy is used only
// when the server is slow (no answer within WAIT_MS) or can't be reached at
// all; any real answer from the server, including "not found", always wins.
// Saved copies older than MAX_AGE_MS are ignored. When the server is awake
// (the normal case) visitors always get fresh data.
const CACHE_PREFIX = "public-api-cache:";
const WAIT_MS = 1500;
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const readCache = (path: string): unknown => {
  try {
    const raw = window.localStorage.getItem(CACHE_PREFIX + path);
    if (!raw) return undefined;
    const saved = JSON.parse(raw) as { t?: number; data?: unknown };
    if (!saved || typeof saved.t !== "number" || Date.now() - saved.t > MAX_AGE_MS) return undefined;
    return saved.data;
  } catch {
    return undefined;
  }
};

const writeCache = (path: string, data: unknown) => {
  try {
    window.localStorage.setItem(CACHE_PREFIX + path, JSON.stringify({ t: Date.now(), data }));
  } catch {
    // Storage full or blocked (private mode): just skip saving.
  }
};

const dropCache = (path: string) => {
  try {
    window.localStorage.removeItem(CACHE_PREFIX + path);
  } catch {
    // ignore
  }
};

// True when the server never answered (asleep, offline, timed out).
const isNoAnswer = (err: unknown) => axios.isAxiosError(err) && !err.response;

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same loose typing as axios had before
const getWithFallback = <T = any>(path: string): Promise<{ data: T }> => {
  const fresh = api.get<T>(path).then(
    (res) => {
      writeCache(path, res.data);
      return { data: res.data };
    },
    (err) => {
      // The server answered with an error (e.g. a deleted album): forget the copy.
      if (!isNoAnswer(err)) dropCache(path);
      throw err;
    },
  );
  const cached = readCache(path);
  if (cached === undefined) return fresh;

  return new Promise((resolve, reject) => {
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
      (err) => {
        if (done) return;
        done = true;
        window.clearTimeout(timer);
        if (isNoAnswer(err)) {
          // Server unreachable: show the saved copy instead of an empty page.
          resolve({ data: cached as T });
        } else {
          reject(err);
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
