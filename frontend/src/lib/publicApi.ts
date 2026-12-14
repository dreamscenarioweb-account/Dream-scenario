import axios from "axios";

// Public pages don't need a login token, so they use a plain client.
// This keeps the Firebase login code out of the files normal visitors download.
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8082";
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: { "Content-Type": "application/json" },
});

type ApiData = Record<string, unknown>;

// Public CMS API - fetches data for public-facing pages

export const fetchPublicHeroSlides = () => api.get("/hero-slides");
export const fetchPublicTestimonials = () => api.get("/testimonials");
export const fetchPublicShowcase = () => api.get("/showcase");
export const fetchPublicServices = () => api.get("/services");
export const fetchPublicSettings = () => api.get("/settings");
export const fetchPublicTeamMembers = () => api.get("/team-members");
export const fetchPublicBlogPosts = () => api.get("/blog-posts");
export const fetchPublicAlbums = () => api.get("/albums");
export const fetchPublicAlbumBySlug = (slug: string) => api.get(`/albums/${slug}`);
export const fetchPublicCategories = () => api.get("/album-categories");
export const submitContact = (data: ApiData) => api.post("/contact", data);
export const submitQuote = (data: ApiData) => api.post("/quote-request", data);
