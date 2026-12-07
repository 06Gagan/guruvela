// src/lib/gemini.js
// Communicates with the server-side /api/chat route powered by @google/genai.

export const isGeminiConfigured = true;

/**
 * Sends a counseling question to the server-side Gemini endpoint.
 * @param {string} prompt - The user's message.
 * @param {string} language - Language code ('en' | 'hi-en' | 'te-en').
 * @param {Array<{type: string, content: string}>} history - Prior chat messages.
 * @returns {Promise<{ text: string, error?: string, code?: string }>}
 */
export async function getGenerativeResponse(prompt, language = 'en', history = []) {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: prompt,
        language,
        history,
      }),
    });

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errorMessage =
        payload.error ||
        'Unable to reach Guruvela AI right now. Please try again in a moment.';
      return {
        text: errorMessage,
        error: errorMessage,
        code: payload.code || 'HTTP_ERROR',
      };
    }

    if (!payload.reply) {
      return {
        text: 'No response was generated. Please try rephrasing your question.',
        error: 'EMPTY_REPLY',
      };
    }

    return { text: payload.reply };
  } catch (err) {
    console.error('Chat API network error:', err);
    const msg = 'Could not connect to the Guruvela AI service. Please check your connection and try again.';
    return { text: msg, error: msg, code: 'NETWORK_ERROR' };
  }
}
