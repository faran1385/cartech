import axios, { AxiosError } from "axios";

/** One normalized error type for every failed request. */
export class ApiError extends Error {
  status: number;
  data?: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

// Defaults to the local mock routes in app/api. Point NEXT_PUBLIC_API_URL
// at the real backend later; nothing else needs to change.
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "/api",
  timeout: 15_000,
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const status = error.response?.status ?? 0;
    const message =
      error.response?.data?.message ?? error.message ?? "Request failed";
    return Promise.reject(new ApiError(message, status, error.response?.data));
  },
);
