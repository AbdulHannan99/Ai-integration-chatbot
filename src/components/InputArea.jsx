import { useRef, useEffect } from 'react';

export default function InputArea({ value, onChange, onSend, disabled }) {
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 160) + 'px';
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled) onSend();
    }
  };

  return (
    <>
      <div className="input-row">
        <textarea
          ref={textareaRef}
          id="user-input"
          placeholder="Ask me anything about IT — networking, security, programming, hardware..."
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          className="send-btn"
          onClick={onSend}
          disabled={disabled}
          title="Send"
        >
          ➤
        </button>
      </div>
      <div className="input-hint">
        Press <strong>Enter</strong> to send · <strong>Shift+Enter</strong> for new line ·{' '}
        <span>Off-topic questions are automatically blocked</span>
      </div>
    </>
  );
}
