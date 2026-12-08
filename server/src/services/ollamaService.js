import axios from 'axios';
import { env } from '../config/env.js';

export async function generateLocalText(prompt) {
  try {
    const response = await axios.post(`${env.ollamaBaseUrl}/api/generate`, {
      model: env.ollamaChatModel, prompt, stream: false
    }, { timeout: 8000 });
    return String(response.data?.response || '').trim();
  } catch {
    return '';
  }
}

export async function generateEmbedding(text) {
  if (!text) return [];
  try {
    const response = await axios.post(`${env.ollamaBaseUrl}/api/embeddings`, {
      model: env.ollamaEmbedModel, prompt: text
    }, { timeout: 8000 });
    return Array.isArray(response.data?.embedding) ? response.data.embedding : [];
  } catch {
    return [];
  }
}
