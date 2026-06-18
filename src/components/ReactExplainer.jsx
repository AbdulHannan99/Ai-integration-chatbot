import { useState } from 'react';

// ── Node definitions for the component tree of THIS app ──
const NODES = {
  app: {
    label: 'App',
    type: 'root',
    x: 400, y: 60,
    description: 'The root component. Knows the API key and which view to show (chat or how-it-works).',
    state: ['apiKey', 'view'],
    file: 'src/App.jsx',
  },
  setup: {
    label: 'SetupScreen',
    type: 'screen',
    x: 150, y: 200,
    description: 'Shown when no API key is set. Validates the key and tells App to launch.',
    state: ['keyInput', 'error'],
    file: 'src/components/SetupScreen.jsx',
  },
  chat: {
    label: 'ChatScreen',
    type: 'screen',
    x: 650, y: 200,
    description: 'The main chat orchestrator. Owns the conversation, temperature, and streaming state.',
    state: ['messages', 'inputValue', 'temperature', 'isStreaming'],
    file: 'src/components/ChatScreen.jsx',
  },
  header: {
    label: 'Header',
    type: 'leaf',
    x: 460, y: 360,
    description: 'The top bar with the logo, status badge, and action buttons.',
    state: [],
    file: 'src/components/Header.jsx',
  },
  welcome: {
    label: 'WelcomeCard',
    type: 'leaf',
    x: 580, y: 360,
    description: 'The intro card with quick-start topic chips. Calls a prop when a chip is clicked.',
    state: [],
    file: 'src/components/WelcomeCard.jsx',
  },
  message: {
    label: 'Message',
    type: 'leaf',
    x: 700, y: 360,
    description: 'Renders a single chat bubble (user, bot, blocked, or thinking).',
    state: [],
    file: 'src/components/Message.jsx',
  },
  temp: {
    label: 'TemperatureSlider',
    type: 'leaf',
    x: 820, y: 360,
    description: 'The temperature slider with live mode display and help tooltip.',
    state: ['showHelp'],
    file: 'src/components/TemperatureSlider.jsx',
  },
  input: {
    label: 'InputArea',
    type: 'leaf',
    x: 940, y: 360,
    description: 'The auto-resizing textarea at the bottom and the send button.',
    state: [],
    file: 'src/components/InputArea.jsx',
  },
};

const LINKS = [
  ['app', 'setup'],
  ['app', 'chat'],
  ['chat', 'header'],
  ['chat', 'welcome'],
  ['chat', 'message'],
  ['chat', 'temp'],
  ['chat', 'input'],
];

export default function ReactExplainer() {
  const [selectedNode, setSelectedNode] = useState('app');
  const [hoveredNode, setHoveredNode] = useState(null);
  const [flowStep, setFlowStep] = useState(0);

  const node = NODES[selectedNode];

  return (
    <section id="react" className="hiw-section">
      <div className="eyebrow">Section 05 · Bonus</div>
      <h2><span className="emoji">⚛️</span>How React actually works</h2>
      <p className="lead">React is the JavaScript library that powers this app's user interface. Here's what makes it special — explained simply.</p>

      {/* ── The Big Idea ── */}
      <div className="analogy">
        <span className="tag">🧱 Lego analogy</span>
        <p>Think of React as <strong>Lego blocks for websites</strong>. Instead of building the entire page as one giant chunk of HTML, you break it into small, reusable pieces called <strong>components</strong>. Each piece knows how to render itself and what to do when clicked.</p>
        <br />
        <p>This whole app is built from <strong>8 components</strong>. Each one is a small JavaScript function in its own file. When something changes (like you typing a message), React figures out the smallest possible update and re-paints just that piece — not the whole page.</p>
      </div>

      {/* ── Three Core Concepts ── */}
      <div className="react-concepts">
        <div className="react-concept">
          <div className="rc-num">1</div>
          <h4>🧩 Components</h4>
          <p>A component is a function that returns some UI. You can use it like a custom HTML tag: <code>&lt;Header /&gt;</code>. Need ten chat bubbles? Use <code>&lt;Message /&gt;</code> ten times.</p>
        </div>
        <div className="react-concept">
          <div className="rc-num">2</div>
          <h4>📥 Props</h4>
          <p>Props are how a parent component passes data DOWN to a child. Like function arguments. <code>&lt;Message text="Hello" /&gt;</code> — the child receives <code>text</code> and renders it.</p>
        </div>
        <div className="react-concept">
          <div className="rc-num">3</div>
          <h4>🔄 State</h4>
          <p>State is data that can change over time (like the list of messages, or what you're typing). When state changes, React automatically re-renders the affected components.</p>
        </div>
      </div>

      {/* ── Interactive Component Tree ── */}
      <div className="component-tree-wrap">
        <h3 style={{ fontSize: 20, marginBottom: 8 }}>🌳 The component tree of THIS app</h3>
        <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 20 }}>
          Hover over a box to highlight it. Click to see what that component does. Every component you're using right now is in this tree.
        </p>

        <div className="tree-diagram">
          <svg viewBox="0 0 1100 440" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">
            {/* Connection lines */}
            {LINKS.map(([from, to]) => {
              const f = NODES[from];
              const t = NODES[to];
              const isActive = selectedNode === to || selectedNode === from || hoveredNode === to || hoveredNode === from;
              return (
                <line
                  key={`${from}-${to}`}
                  x1={f.x} y1={f.y + 40}
                  x2={t.x} y2={t.y - 30}
                  stroke={isActive ? 'var(--accent)' : 'rgba(0,212,255,0.2)'}
                  strokeWidth={isActive ? 2 : 1}
                  strokeDasharray={isActive ? '0' : '4 4'}
                  style={{ transition: 'all 0.2s' }}
                />
              );
            })}

            {/* Arrow markers for data flow indicators */}
            <defs>
              <marker id="arrow-down" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
              </marker>
            </defs>

            {/* Nodes */}
            {Object.entries(NODES).map(([id, n]) => {
              const isSelected = selectedNode === id;
              const isHovered = hoveredNode === id;
              const w = n.label.length * 8 + 30;
              const h = 40;
              return (
                <g
                  key={id}
                  transform={`translate(${n.x - w / 2}, ${n.y - h / 2})`}
                  onClick={() => setSelectedNode(id)}
                  onMouseEnter={() => setHoveredNode(id)}
                  onMouseLeave={() => setHoveredNode(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    width={w} height={h}
                    rx="10"
                    fill={isSelected ? 'var(--accent)' : isHovered ? 'var(--surface2)' : 'var(--surface)'}
                    stroke={isSelected ? 'var(--accent)' : 'var(--border)'}
                    strokeWidth={isSelected ? 2 : 1}
                    style={{ transition: 'all 0.2s' }}
                  />
                  <text
                    x={w / 2} y={h / 2 + 5}
                    textAnchor="middle"
                    fill={isSelected ? '#000' : 'var(--text)'}
                    fontSize="13"
                    fontWeight={isSelected ? '700' : '500'}
                    fontFamily="'Courier New', monospace"
                    style={{ pointerEvents: 'none' }}
                  >
                    &lt;{n.label}/&gt;
                  </text>
                </g>
              );
            })}

            {/* Flow direction labels */}
            <text x="80" y="135" fill="var(--text3)" fontSize="11" fontStyle="italic">props ↓</text>
            <text x="80" y="150" fill="var(--text3)" fontSize="11" fontStyle="italic">flow down</text>

            <text x="1010" y="135" fill="var(--accent3)" fontSize="11" fontStyle="italic">events ↑</text>
            <text x="1010" y="150" fill="var(--accent3)" fontSize="11" fontStyle="italic">bubble up</text>
          </svg>
        </div>

        {/* Node details panel */}
        <div className="node-details">
          <div className="node-details-header">
            <div className="node-pill">{node.type === 'root' ? '🏠 Root' : node.type === 'screen' ? '📱 Screen' : '🧩 Leaf'}</div>
            <code className="node-file">{node.file}</code>
          </div>
          <h4>&lt;{node.label}/&gt;</h4>
          <p>{node.description}</p>
          {node.state.length > 0 ? (
            <div className="node-state">
              <span className="node-state-label">State this component owns:</span>
              {node.state.map((s) => (
                <code key={s}>{s}</code>
              ))}
            </div>
          ) : (
            <div className="node-state">
              <span className="node-state-label">This component is "stateless" — it just receives props and renders.</span>
            </div>
          )}
        </div>
      </div>

      {/* ── Data Flow Animation ── */}
      <div className="data-flow-section">
        <h3 style={{ fontSize: 20, marginBottom: 8 }}>📨 What happens when you press "Send"</h3>
        <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 20 }}>
          This is the magic of React in action. Click "Next step" to walk through what really happens.
        </p>

        <div className="flow-anim">
          <FlowAnimation step={flowStep} />
          <div className="flow-anim-controls">
            <button
              className="back-btn"
              onClick={() => setFlowStep(Math.max(0, flowStep - 1))}
              disabled={flowStep === 0}
              style={{ opacity: flowStep === 0 ? 0.4 : 1 }}
            >
              ← Previous
            </button>
            <div className="flow-anim-pos">Step {flowStep + 1} of 5</div>
            <button
              className="back-btn"
              onClick={() => setFlowStep(Math.min(4, flowStep + 1))}
              disabled={flowStep === 4}
              style={{ opacity: flowStep === 4 ? 0.4 : 1 }}
            >
              Next step →
            </button>
          </div>
        </div>
      </div>

      <div className="callout callout-purple">
        <strong>🎓 The big takeaway:</strong> In React, you don't manually update HTML. You change <strong>state</strong>, and React figures out what HTML needs to change. This is called the <strong>"declarative"</strong> approach — you describe what the UI should look like for any given state, and React handles the rest.
      </div>
    </section>
  );
}

// ── Sub-component: the data flow animation ──
function FlowAnimation({ step }) {
  const steps = [
    {
      title: '1. You type in InputArea',
      body: 'You type "What is DNS?" in the textarea. The InputArea component calls its onChange prop on every keystroke.',
      highlight: 'input',
      flow: 'down',
    },
    {
      title: '2. ChatScreen updates its state',
      body: 'ChatScreen receives the change and calls setInputValue("What is DNS?"). This updates React state.',
      highlight: 'chat',
      flow: 'up',
    },
    {
      title: '3. React triggers a re-render',
      body: 'Because state changed, React re-runs ChatScreen\'s function. New props are passed down to all children.',
      highlight: 'chat',
      flow: 'down',
    },
    {
      title: '4. You click Send → API call happens',
      body: 'ChatScreen calls streamMessage() which talks to Claude. As each chunk arrives, ChatScreen calls setMessages(...) to add the new text.',
      highlight: 'chat',
      flow: 'up',
    },
    {
      title: '5. Message component re-renders with new text',
      body: 'React sees that messages changed. Only the affected Message component re-renders — not the whole app. That\'s why it feels so fast!',
      highlight: 'message',
      flow: 'down',
    },
  ];
  const s = steps[step];

  return (
    <div className="flow-anim-stage">
      <div className="flow-anim-title">{s.title}</div>
      <div className="flow-anim-body">{s.body}</div>
      <div className="flow-anim-visual">
        <div className={`flow-node ${s.highlight === 'app' ? 'active' : ''}`}>&lt;App/&gt;</div>
        <div className={`flow-arrow ${s.flow}`}>{s.flow === 'down' ? '↓' : '↑'}</div>
        <div className={`flow-node ${s.highlight === 'chat' ? 'active' : ''}`}>&lt;ChatScreen/&gt;</div>
        <div className={`flow-arrow ${s.flow}`}>{s.flow === 'down' ? '↓' : '↑'}</div>
        <div className="flow-row">
          <div className={`flow-node small ${s.highlight === 'input' ? 'active' : ''}`}>&lt;InputArea/&gt;</div>
          <div className={`flow-node small ${s.highlight === 'message' ? 'active' : ''}`}>&lt;Message/&gt;</div>
        </div>
      </div>
    </div>
  );
}
