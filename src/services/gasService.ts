import { BatchResponse } from '../types';

const GAS_URL = process.env.VITE_GAS_API_URL;

const fetchWithProxy = async (url: string) => {
  const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
  const response = await fetch(proxyUrl);
  if (!response.ok) throw new Error(`Fetch failed: ${response.statusText}`);
  return response;
};

export const gasService = {
  async init(): Promise<void> {
    const response = await fetchWithProxy(`${GAS_URL}?action=init`);
    if (!response.ok) throw new Error('Failed to initialize queue');
  },

  async next(): Promise<BatchResponse> {
    const response = await fetchWithProxy(`${GAS_URL}?action=next`);
    if (!response.ok) throw new Error('Failed to fetch next batch');
    return response.json();
  },

  async reset(): Promise<void> {
    const response = await fetchWithProxy(`${GAS_URL}?action=reset`);
    if (!response.ok) throw new Error('Failed to reset system');
  }
};
