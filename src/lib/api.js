import { SYSTEM_PROMPT } from './constants.js';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

/**
 * Stream a chat completion from Claude.
 *
 * @param {Object} options
 * @param {string} options.apiKey - User's Anthropic API key
 * @param {Array<{role: string, content: string}>} options.messages - Conversation history
 * @param {number} options.temperature - 0.0 to 1.0
 * @param {(chunk: string, full: string) => void} options.onChunk - Called as each text chunk arrives
 * @returns {Promise<string>} Full final text
 */
export async function streamMessage({ apiKey, messages, temperature, onChunk }) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 1500,
      temperature,
      system: SYSTEM_PROMPT,
      stream: true,
      messages,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `API error: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // Keep incomplete line for next iteration

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]' || !data) continue;

      try {
        const event = JSON.parse(data);
        if (event.type === 'content_block_delta' && event.delta?.text) {
          const chunk = event.delta.text;
          fullText += chunk;
          onChunk(chunk, fullText);
        }
      } catch {
        // Ignore unparseable lines
      }
    }
  }

  return fullText;
}
