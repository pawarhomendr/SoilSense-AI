/**
 * Reusable server-side Gemini service.
 * The API key NEVER leaves the server. All client calls go through /api/*.
 */

import { GoogleGenAI } from '@google/genai';

let client: GoogleGenAI | null = null;

export function isAiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

function getClient(): GoogleGenAI {
  if (!client) {
    if (!process.env.GEMINI_API_KEY) {
      throw new AiNotConfiguredError();
    }
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return client;
}

export class AiNotConfiguredError extends Error {
  constructor() {
    super('Gemini API key is not configured on the server');
    this.name = 'AiNotConfiguredError';
  }
}

export interface GeminiTextOptions {
  systemPrompt?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
}

/** Generate text with Gemini, JSON-mode requested via responseMimeType. */
export async function generateJson<T>(prompt: string, options: GeminiTextOptions = {}): Promise<T> {
  const ai = getClient();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 30_000);
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
      config: {
        systemInstruction: options.systemPrompt,
        temperature: options.temperature ?? 0.4,
        maxOutputTokens: options.maxOutputTokens ?? 2048,
        responseMimeType: 'application/json',
        abortSignal: controller.signal,
      },
    });

    const text = response.text;
    if (!text) throw new Error('Gemini returned an empty response');
    return JSON.parse(text) as T;
  } finally {
    clearTimeout(timer);
  }
}

/** Analyze an image (inline base64) with a text prompt. Returns parsed JSON. */
export async function analyzeImageJson<T>(
  prompt: string,
  image: { data: string; mimeType: string },
  options: GeminiTextOptions = {}
): Promise<T> {
  const ai = getClient();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 45_000);
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: [
        {
          role: 'user',
          parts: [
            { inlineData: { data: image.data, mimeType: image.mimeType } },
            { text: prompt },
          ],
        },
      ],
      config: {
        systemInstruction: options.systemPrompt,
        temperature: options.temperature ?? 0.2,
        maxOutputTokens: options.maxOutputTokens ?? 2048,
        responseMimeType: 'application/json',
        abortSignal: controller.signal,
      },
    });

    const text = response.text;
    if (!text) throw new Error('Gemini returned an empty response');
    return JSON.parse(text) as T;
  } finally {
    clearTimeout(timer);
  }
}
