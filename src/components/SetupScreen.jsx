import { useState } from 'react';

export default function SetupScreen({ onLaunch, onOpenHowItWorks, onOpenCodeDocs }) {
  const [keyInput, setKeyInput] = useState('');
  const [error, setError] = useState('');

  const handleLaunch = () => {
    const key = keyInput.trim();
    if (!key) {
      setError('Please enter your Anthropic API key.');
      return;
    }
    if (!key.startsWith('sk-')) {
      setError('That doesn\'t look like a valid API key. It should start with "sk-".');
      return;
    }
    setError('');
    onLaunch(key);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleLaunch();
  };

  return (
    <div id="setup-screen">
      <div className="setup-card">
        <div className="setup-logo">
          <div className="icon">🤖</div>
          <div>
            <h1>TechBot AI</h1>
            <p>Your IT Learning Assistant</p>
          </div>
        </div>

        {error && <div className="setup-error">⚠️ {error}</div>}

        <div className="setup-label">
          <div className="dot"></div>
          Anthropic API Key
        </div>
        <input
          type="password"
          className="setup-input"
          placeholder="sk-ant-api03-..."
          autoComplete="off"
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />

        <button className="setup-btn" onClick={handleLaunch}>
          ⚡ Launch TechBot
        </button>

        <div className="setup-note">
          🔒 Your API key is stored only in memory and never sent anywhere except Anthropic's servers.<br />
          Get your key at <strong>console.anthropic.com</strong>
        </div>

        <button className="setup-link" onClick={onOpenHowItWorks}>
          📚 How does this work? Learn more →
        </button>
        <button className="setup-link" onClick={onOpenCodeDocs}>
          🧾 View the source code, line by line →
        </button>
      </div>
    </div>
  );
}
