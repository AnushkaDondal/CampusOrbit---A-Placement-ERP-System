import axios from 'axios';
import { config } from './env.js';

export function createChainCraftClient(apiKey, baseUrl) {
  return axios.create({
    baseURL: baseUrl,
    headers: {
      'X-API-Key': apiKey,
      'Content-Type': 'application/json',
    },
    timeout: 10000,
  });
}

// Default client using env config
export const chaincraftClient = createChainCraftClient(
  config.CHAINCRAFT_API_KEY,
  config.CHAINCRAFT_BASE_URL
);
