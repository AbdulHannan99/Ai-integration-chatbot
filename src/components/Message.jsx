import { renderMarkdown } from '../lib/markdown.js';

const TOOL_META = {
  calculator: { icon: '🧮', label: 'Calculator' },
  get_current_time: { icon: '🕐', label: 'Clock' },
  lookup_it_term: { icon: '📖', label: 'IT Glossary' },
};

const SERVER_TOOL_META = {
  web_search: { icon: '🌐', label: 'Web Search' },
  web_fetch: { icon: '🔗', label: 'Web Fetch' },
  code_execution: { icon: '🖥️', label: 'Code Execution' },
  bash_code_execution: { icon: '🖥️', label: 'Code Execution' },
  text_editor_code_execution: { icon: '📝', label: 'File Edit' },
};

function formatToolInput(input) {
  if (!input || Object.keys(input).length === 0) return '';
  return Object.entries(input)
    .map(([k, v]) => `${k}: ${JSON.stringify(v)}`)
    .join(', ');
}

// Renders the result payload of an Anthropic server tool by block type.
function ServerToolResult({ blockType, content }) {
  // Web search — content is an array of result items (or an error object).
  if (blockType === 'web_search_tool_result') {
    if (!Array.isArray(content)) {
      return <div className="tool-status">No results ({content?.error_code || 'error'}).</div>;
    }
    const results = content.filter((c) => c.type === 'web_search_result');
    return (
      <div className="tool-sources">
        <div className="tool-sources-label">Sources ({results.length})</div>
        <ul>
          {results.map((r, i) => (
            <li key={i}>
              <a href={r.url} target="_blank" rel="noreferrer">{r.title || r.url}</a>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Web fetch — a single fetched document.
  if (blockType === 'web_fetch_tool_result') {
    const url = content?.url || content?.content?.url;
    return (
      <div className="tool-sources">
        <div className="tool-sources-label">Fetched page</div>
        {url ? (
          <a href={url} target="_blank" rel="noreferrer">{url}</a>
        ) : (
          <span className="tool-status">Page content retrieved.</span>
        )}
      </div>
    );
  }

  // Code execution (python / bash) — stdout & stderr.
  const result = Array.isArray(content) ? content[0] : content;
  const stdout = result?.stdout ?? '';
  const stderr = result?.stderr ?? '';
  return (
    <div className="tool-exec">
      {stdout && (
        <pre className="tool-exec-out">{stdout}</pre>
      )}
      {stderr && (
        <pre className="tool-exec-err">{stderr}</pre>
      )}
      {!stdout && !stderr && <div className="tool-status">Executed (no output).</div>}
    </div>
  );
}

export default function Message({ message }) {
  const { role, content, time, streaming, blocked, thinking } = message;

  // ── Tool call (agent used a tool) ──
  if (message.toolCall) {
    const meta = TOOL_META[message.toolName] || { icon: '🛠️', label: message.toolName };
    const args = formatToolInput(message.toolInput);
    return (
      <div className="msg-row bot">
        <div className="avatar tool-av">{meta.icon}</div>
        <div className="msg-inner">
          <div className={`bubble tool-bubble ${message.pending ? 'pending' : ''}`}>
            <div className="tool-head">
              <span className="tool-name">{meta.label}</span>
              <span className="tool-tag">tool call</span>
            </div>
            <div className="tool-call-line">
              <code>{message.toolName}({args})</code>
            </div>
            {message.pending ? (
              <div className="tool-status">running…</div>
            ) : (
              <>
                <div className="tool-result">
                  <span className="tool-arrow">↳</span>
                  <code>{message.toolOutput}</code>
                </div>
                <div className="tool-feedback-note">Sent back to Claude to finish the answer.</div>
              </>
            )}
          </div>
          <div className="timestamp">{time}</div>
        </div>
      </div>
    );
  }

  // ── Server tool (Anthropic ran it server-side) ──
  if (message.serverTool) {
    const meta = SERVER_TOOL_META[message.toolName] || { icon: '🛰️', label: message.toolName };
    const args = formatToolInput(message.toolInput);
    return (
      <div className="msg-row bot">
        <div className="avatar tool-av server">{meta.icon}</div>
        <div className="msg-inner">
          <div className={`bubble tool-bubble server ${message.pending ? 'pending' : ''}`}>
            <div className="tool-head">
              <span className="tool-name">{meta.label}</span>
              <span className="tool-tag">server-side</span>
            </div>
            {args && (
              <div className="tool-call-line">
                <code>{args}</code>
              </div>
            )}
            {message.pending && !message.serverResult ? (
              <div className="tool-status">running on Anthropic…</div>
            ) : message.serverResult ? (
              <>
                <ServerToolResult
                  blockType={message.serverResult.blockType}
                  content={message.serverResult.content}
                />
                <div className="tool-feedback-note">Raw result — sent back to Claude, which uses it to write the answer below.</div>
              </>
            ) : null}
          </div>
          <div className="timestamp">{time}</div>
        </div>
      </div>
    );
  }

  // ── User message ──
  if (role === 'user') {
    return (
      <div className="msg-row user">
        <div className="msg-inner user-inner">
          <div className="bubble user-bubble">{content}</div>
          <div className="timestamp">{time}</div>
        </div>
        <div className="avatar user-av">👤</div>
      </div>
    );
  }

  // ── Thinking indicator ──
  if (thinking) {
    return (
      <div className="msg-row bot">
        <div className="avatar bot-av">🤖</div>
        <div className="bubble bot-bubble">
          <div className="thinking-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    );
  }

  // ── Blocked message ──
  if (blocked) {
    return (
      <div className="msg-row bot">
        <div className="avatar bot-av">🚫</div>
        <div className="msg-inner">
          <div
            className="bubble blocked-bubble"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
          />
          <div className="timestamp">{time}</div>
        </div>
      </div>
    );
  }

  // ── Bot message (streaming or finished) ──
  const html = renderMarkdown(content) + (streaming ? '<span class="cursor"></span>' : '');
  return (
    <div className="msg-row bot">
      <div className="avatar bot-av">🤖</div>
      <div className="msg-inner">
        <div
          className="bubble bot-bubble"
          dangerouslySetInnerHTML={{ __html: html }}
        />
        <div className="timestamp">{time}</div>
      </div>
    </div>
  );
}
