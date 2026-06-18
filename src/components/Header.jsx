export default function Header({ onClear, onResetKey, onOpenHowItWorks, onOpenCodeDocs }) {
  return (
    <div className="header">
      <div className="header-left">
        <div className="header-icon">🤖</div>
        <div>
          <div className="header-title">TechBot AI</div>
          <div className="header-sub">IT Learning Assistant</div>
        </div>
      </div>
      <div className="status-badge">
        <div className="status-dot"></div>
        Online
      </div>
      <div className="header-right">
        <button className="icon-btn" onClick={onOpenCodeDocs} title="View source code line-by-line">
          🧾 Code Docs
        </button>
        <button className="icon-btn" onClick={onOpenHowItWorks} title="How does this work?">
          📚 How it works
        </button>
        <button className="icon-btn" onClick={onClear} title="Clear chat">
          🗑 Clear
        </button>
        <button className="icon-btn" onClick={onResetKey} title="Change API key">
          🔑 API Key
        </button>
      </div>
    </div>
  );
}
