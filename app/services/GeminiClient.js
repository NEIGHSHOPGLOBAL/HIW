/**
 * Shared low-level Gemini REST caller. Same auth style as Google's sample
 * curl: X-goog-api-key header, POST .../models/{model}:generateContent.
 */

import { geminiConfig, isGeminiConfigured } from '../../config/gemini.js';

export class GenerationError extends Error {
  constructor(message) {
    super(message);
    this.code = 'GENERATION_FAILED';
  }
}

export async function callGemini(model, body) {
  if (!isGeminiConfigured()) {
    throw new GenerationError('Gemini API key is not configured on the server');
  }

  const res = await fetch(`${geminiConfig.baseUrl}/${model}:generateContent`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-goog-api-key': geminiConfig.apiKey,
    },
    body: JSON.stringify(body),
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const message = json?.error?.message || `Gemini request failed (${res.status})`;
    throw new GenerationError(message);
  }
  return json;
}

export async function callGeminiJson(model, body) {
  const json = await callGemini(model, body);
  const text = json?.candidates?.[0]?.content?.parts?.find((p) => p.text)?.text;
  if (!text) throw new GenerationError('Gemini returned no output');
  try {
    return JSON.parse(text);
  } catch {
    throw new GenerationError('Gemini returned malformed JSON output');
  }
}

export default callGemini;
