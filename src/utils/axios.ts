import axios from "axios";

/**
 * Centralized API client for same-origin /api calls.
 * Base URL is empty so requests go to the same origin (Next.js API routes).
 */
const API = axios.create({
  baseURL: typeof window !== "undefined" ? "" : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});

export default API;
