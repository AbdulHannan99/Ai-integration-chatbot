import { SYSTEM_PROMPT } from './constants.js';
import { TOOLS, SERVER_TOOLS, CODE_EXECUTION_BETA, executeTool } from './tools.js';

const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';
const MAX_TOOL_TURNS = 5; // safety cap so a misbehaving model can't loop forever

// Content-block types that carry the RESULT of an Anthropic server-side tool.
// These arrive already populated (the server ran the tool for us), so we only
// display them — we never execute anything.
const SERVER_RESULT_TYPES = new Set([
  'web_search_tool_result',
  'web_fetch_tool_result',
  'code_execution_tool_result',
  'bash_code_execution_tool_result',
  'text_editor_code_execution_tool_result',
]);

/**
 * Stream a SINGLE turn from Claude (one HTTP request).
 *
 * Parses the full streaming event set so we can capture the text the model
 * writes, the client tools it asks us to run, AND the server-side tools that
 * Anthropic runs on its own infrastructure (web search, code execution, etc.).
 *
 * @returns {Promise<{ contentBlocks: Array, stopReason: string|null }>}
 *   contentBlocks is the assistant's content array (text + tool_use +
 *   server_tool_use + *_tool_result blocks), ready to be echoed straight back
 *   into the conversation history.
 */
async function streamTurn({
  apiKey,
  messages,
  temperature,
  onChunk,
  onServerToolUse,
  onServerToolResult,
}) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-beta': CODE_EXECUTION_BETA,
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4096, // server tools (search/code) produce larger responses
      temperature,
      system: SYSTEM_PROMPT,
      // Client tools (we run them) + Anthropic's server tools (they run them).
      tools: [...TOOLS, ...SERVER_TOOLS],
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
  let buffer = '';
  let stopReason = null;

  // Blocks are streamed by index. We assemble them here.
  //   text block:        { type: 'text', text }
  //   tool_use block:    { type: 'tool_use', id, name, input }      (client tool)
  //   server_tool_use:   { type: 'server_tool_use', id, name, input }
  //   *_tool_result:     { type, ...raw } captured straight from the server
  const blocks = {};

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || ''; // keep the incomplete line for the next chunk

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]' || !data) continue;

      let event;
      try {
        event = JSON.parse(data);
      } catch {
        continue; // ignore unparseable lines
      }

      switch (event.type) {
        case 'content_block_start': {
          const block = event.content_block;
          const type = block?.type;

          if (type === 'tool_use') {
            blocks[event.index] = { type: 'tool_use', id: block.id, name: block.name, _json: '' };
          } else if (type === 'server_tool_use') {
            blocks[event.index] = { type: 'server_tool_use', id: block.id, name: block.name, _json: '' };
          } else if (SERVER_RESULT_TYPES.has(type)) {
            // Server already ran the tool — the result is delivered whole.
            blocks[event.index] = { ...block };
            onServerToolResult?.({
              toolUseId: block.tool_use_id,
              blockType: type,
              content: block.content,
            });
          } else {
            blocks[event.index] = { type: 'text', text: '' };
          }
          break;
        }

        case 'content_block_delta': {
          const block = blocks[event.index];
          if (!block) break;
          if (event.delta?.type === 'text_delta') {
            block.text += event.delta.text;
            onChunk?.(event.delta.text);
          } else if (event.delta?.type === 'input_json_delta') {
            block._json += event.delta.partial_json || '';
          }
          break;
        }

        case 'content_block_stop': {
          const block = blocks[event.index];
          if (block && (block.type === 'tool_use' || block.type === 'server_tool_use')) {
            try {
              block.input = block._json ? JSON.parse(block._json) : {};
            } catch {
              block.input = {};
            }
            delete block._json;
            if (block.type === 'server_tool_use') {
              onServerToolUse?.({ id: block.id, name: block.name, input: block.input });
            }
          }
          break;
        }

        case 'message_delta': {
          if (event.delta?.stop_reason) stopReason = event.delta.stop_reason;
          break;
        }

        default:
          break;
      }
    }
  }

  // Return blocks in index order, preserving exactly what's needed to echo
  // the turn back to the API (server result blocks keep their full payload,
  // including encrypted_content for citations on later turns).
  const contentBlocks = Object.keys(blocks)
    .sort((a, b) => Number(a) - Number(b))
    .map((i) => {
      const b = blocks[i];
      if (b.type === 'tool_use') {
        return { type: 'tool_use', id: b.id, name: b.name, input: b.input ?? {} };
      }
      if (b.type === 'server_tool_use') {
        return { type: 'server_tool_use', id: b.id, name: b.name, input: b.input ?? {} };
      }
      if (b.type === 'text') {
        return { type: 'text', text: b.text };
      }
      return b; // *_tool_result blocks: echo back as-is
    });

  return { contentBlocks, stopReason };
}

/**
 * Run the agentic loop: stream a turn, and if Claude asks to use a CLIENT tool,
 * execute it in the browser, feed the result back, and stream again — repeating
 * until Claude produces a final answer (or we hit MAX_TOOL_TURNS).
 *
 * SERVER tools (web search, code execution, web fetch) need no loop: Anthropic
 * runs them inside the same request, so they arrive as result blocks and the
 * turn finishes with stop_reason "end_turn". We just surface them to the UI.
 *
 * All of this targets the SAME /v1/messages endpoint; "tools" is just an extra
 * field on the request, not a separate API.
 *
 * @param {Object} options
 * @param {string} options.apiKey - User's Anthropic API key
 * @param {Array} options.messages - Conversation history (string or block content)
 * @param {number} options.temperature - 0.0 to 1.0
 * @param {(chunk: string) => void} [options.onChunk] - Each text chunk as it streams
 * @param {(call: {id, name, input}) => void} [options.onToolUse] - Client tool requested
 * @param {(result: {id, name, input, output}) => void} [options.onToolResult] - Client tool ran
 * @param {(call: {id, name, input}) => void} [options.onServerToolUse] - Server tool invoked
 * @param {(result: {toolUseId, blockType, content}) => void} [options.onServerToolResult] - Server tool result
 * @returns {Promise<Array>} The full updated conversation history (including tool turns)
 */
export async function runAgent({
  apiKey,
  messages,
  temperature,
  onChunk,
  onToolUse,
  onToolResult,
  onServerToolUse,
  onServerToolResult,
}) {
  // Work on a copy so we can hand back the complete, updated history.
  const working = [...messages];

  for (let turn = 0; turn < MAX_TOOL_TURNS; turn++) {
    const { contentBlocks, stopReason } = await streamTurn({
      apiKey,
      messages: working,
      temperature,
      onChunk,
      onServerToolUse,
      onServerToolResult,
    });

    // Record the assistant's turn (text + any tool blocks).
    working.push({ role: 'assistant', content: contentBlocks });

    // Only CLIENT tools require us to act and loop again.
    if (stopReason !== 'tool_use') break;

    const toolUses = contentBlocks.filter((b) => b.type === 'tool_use');
    const toolResults = [];

    for (const call of toolUses) {
      onToolUse?.({ id: call.id, name: call.name, input: call.input });
      const output = executeTool(call.name, call.input);
      onToolResult?.({ id: call.id, name: call.name, input: call.input, output });
      toolResults.push({
        type: 'tool_result',
        tool_use_id: call.id,
        content: output,
      });
    }

    // Feed the client tool results back as a user turn, then loop.
    working.push({ role: 'user', content: toolResults });
  }

  return working;
}
