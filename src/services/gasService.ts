import { BatchResponse } from "../types";

const GAS_URL = import.meta.env.VITE_GAS_API_URL;
const IS_DEV = import.meta.env.DEV;
const DEV_PROXY_BASE = "/api/gas";

const getApiBaseUrl = () => {
  if (!GAS_URL) {
    throw new Error(
      "VITE_GAS_API_URL is missing. Add it to your .env.local file.",
    );
  }

  return GAS_URL;
};

const buildActionUrl = (action: "init" | "next" | "reset") => {
  const baseUrl = getApiBaseUrl();

  if (IS_DEV) {
    return `${DEV_PROXY_BASE}/${action}`;
  }

  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}action=${action}`;
};

const parseResponse = async <T>(response: Response) => {
  const contentType = response.headers.get("content-type") || "";
  const body = await response.text();

  if (response.status === 0) {
    throw new Error(
      "Browser blocked the API response (status 0). Restart dev server to apply proxy changes and confirm VITE_GAS_API_URL points to the latest anonymous deployment.",
    );
  }

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  if (!contentType.includes("application/json")) {
    if (
      body.includes("accounts.google.com/ServiceLogin") ||
      body.includes("Moved Temporarily")
    ) {
      throw new Error(
        "GAS returned login HTML instead of JSON. The deployment is private or URL is stale.",
      );
    }

    throw new Error(
      "Expected JSON from GAS but received a different response.",
    );
  }

  try {
    return JSON.parse(body) as T;
  } catch {
    throw new Error("GAS returned invalid JSON.");
  }
};

const fetchJson = async <T>(url: string) => {
  try {
    const response = await fetch(url);
    return parseResponse<T>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Could not reach GAS endpoint. In dev, restart Vite and verify proxy/env URL; in production, verify deployment access and endpoint URL.",
      );
    }

    throw error;
  }
};

export const gasService = {
  async init() {
    const data = await fetchJson<{ error?: string }>(buildActionUrl("init"));
    if (data.error) {
      throw new Error(data.error);
    }
  },

  async next() {
    return fetchJson<BatchResponse>(buildActionUrl("next"));
  },

  async reset() {
    const data = await fetchJson<{ error?: string }>(buildActionUrl("reset"));
    if (data.error) {
      throw new Error(data.error);
    }
  },
};
