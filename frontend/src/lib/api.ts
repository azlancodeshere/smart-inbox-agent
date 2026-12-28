import axios from "axios";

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
