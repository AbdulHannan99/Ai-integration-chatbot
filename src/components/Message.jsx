import { renderMarkdown } from '../lib/markdown.js';

export default function Message({ message }) {
  const { role, content, time, streaming, blocked, thinking } = message;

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
