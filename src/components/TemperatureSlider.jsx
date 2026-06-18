import { useState, useEffect, useRef } from 'react';

function getMode(temp) {
  if (temp <= 0.3) return { label: 'Focused', color: '#06ffa5' };
  if (temp <= 0.7) return { label: 'Balanced', color: '#00d4ff' };
  return { label: 'Creative', color: '#ff4d6d' };
}

export default function TemperatureSlider({ temperature, onChange }) {
  const [showHelp, setShowHelp] = useState(false);
  const wrapperRef = useRef(null);
  const mode = getMode(temperature);

  // Close tooltip when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowHelp(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  return (
    <div className="temp-wrapper" ref={wrapperRef}>
      <div className="temp-bar">
        <div className="temp-label">
          <span className="icon">🌡️</span> Temperature
        </div>
        <input
          type="range"
          id="temp-slider"
          min="0"
          max="100"
          value={Math.round(temperature * 100)}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
        />
        <div className="temp-value">
          <span className="num" style={{ color: mode.color }}>{temperature.toFixed(2)}</span>
          <span className="mode">{mode.label}</span>
        </div>
        <button
          className="temp-help"
          onClick={(e) => {
            e.stopPropagation();
            setShowHelp((s) => !s);
          }}
          title="What does this do?"
        >
          ?
        </button>
      </div>
      {showHelp && (
        <div className="temp-tooltip show">
          <strong>🌡️ Temperature</strong> controls how creative or focused the AI's answer is.
          <br /><br />
          <strong style={{ color: '#06ffa5' }}>Low (0.0–0.3):</strong> Focused, predictable, fact-based. Best for definitions and technical answers.<br />
          <strong style={{ color: '#00d4ff' }}>Medium (0.4–0.7):</strong> Balanced — clear but slightly varied. Good for most explanations.<br />
          <strong style={{ color: '#ff4d6d' }}>High (0.8–1.0):</strong> Creative, varied, sometimes surprising. Best for brainstorming or examples.
          <div className="ex">💡 Try asking the same question at different temperatures to see how the answers change!</div>
        </div>
      )}
    </div>
  );
}
