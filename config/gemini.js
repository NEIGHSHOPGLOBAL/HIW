/**
 * Google Gemini — AI Design Studio analyze + generate pipeline.
 */

export const geminiConfig = {
  apiKey: process.env.GEMINI_API_KEY || '',
  model: process.env.GEMINI_MODEL || 'gemini-flash-latest',
  imageModel: process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image',
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',
};

export const isGeminiConfigured = () => Boolean(geminiConfig.apiKey);

export default geminiConfig;
