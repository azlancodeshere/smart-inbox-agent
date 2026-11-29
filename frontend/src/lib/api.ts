import axios from "axios";

/**
 * Origin of the Express API, without a trailing slash and without an `/api`
 * suffix — the suffix is appended below so request paths can stay relative
 * to the API root (e.g. `api.post("/user/register")` → `<origin>/api/user/register`).
 *
 * `NEXT_PUBLIC_API_URL` may be configured with or without `/api`; both work,
 * and `dashboard-client.tsx` keeps building its own `<origin>/api/me` URLs from
 * the raw value.
 */
const API_ORIGIN = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

/** Absolute base URL for the Express API — always ends in `/api`. */
export const BASE_URL = `${API_ORIGIN}/api`;

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
