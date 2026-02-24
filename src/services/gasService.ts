import { BatchResponse } from '../types';

const GAS_URL = process.env.VITE_GAS_API_URL;

export const gasService = {
  async init(): Promise<void> {
    const response = await fetch(`${GAS_URL}?action=init`);
    if (!response.ok) throw new Error('Failed to initialize queue');
  },

  async next(): Promise<BatchResponse> {
    const response = await fetch(`${GAS_URL}?action=next`);
    if (!response.ok) throw new Error('Failed to fetch next batch');
    return response.json();
  },

  async reset(): Promise<void> {
    const response = await fetch(`${GAS_URL}?action=reset`);
    if (!response.ok) throw new Error('Failed to reset system');
  }
};
