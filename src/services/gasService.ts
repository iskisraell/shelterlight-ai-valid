import { BatchResponse } from "../types";

const GAS_URL = process.env.VITE_GAS_API_URL;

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
  const separator = baseUrl.includes("?") ? "&" : "?";
  return `${baseUrl}${separator}action=${action}`;
};

const fetchWithProxy = async (url: string) => {
  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
  const response = await fetch(proxyUrl);
  if (!response.ok) throw new Error(`Fetch failed: ${response.statusText}`);
  return response;
};

export const gasService = {
  async init(): Promise<void> {
    const response = await fetchWithProxy(buildActionUrl("init"));
    if (!response.ok) throw new Error("Failed to initialize queue");
    const data = await response.json();
    if (data.error) throw new Error(data.error);
  },

  async next(): Promise<BatchResponse> {
    const response = await fetchWithProxy(buildActionUrl("next"));
    if (!response.ok) throw new Error("Failed to fetch next batch");
    return response.json();
  },

  async reset(): Promise<void> {
    const response = await fetchWithProxy(buildActionUrl("reset"));
    if (!response.ok) throw new Error("Failed to reset system");
    const data = await response.json();
    if (data.error) throw new Error(data.error);
  },
};
