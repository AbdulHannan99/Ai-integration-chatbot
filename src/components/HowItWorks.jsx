import { useState, useEffect } from 'react';
import ReactExplainer from './ReactExplainer.jsx';

const STEPS = {
  1: {
    title: '⌨️ Step 1 — You type your question',
    body: 'You sit at your computer and type something into the chat box, like "What is a firewall?" Then you press Enter or click the send arrow. At this point, your question is just text living inside your browser — it hasn\'t gone anywhere yet.',
    note: '<strong>The tech bit:</strong> Your browser captures the keystrokes using JavaScript (the language that makes web pages interactive). Nothing leaves your computer yet.',
  },
  2: {
    title: '🔍 Step 2 — Topic check (the bouncer)',
    body: 'Before sending your question anywhere, TechBot checks the words you used. If it spots words like "medicine," "lawyer," or "recipe," it stops right there and shows a polite "I only handle IT topics" message. If the question looks like IT, it moves on to the next step.',
    note: '<strong>The tech bit:</strong> This is called a "regular expression" — a pattern that scans text for matching words. It runs in your browser in milliseconds, so it feels instant.',
  },
  3: {
    title: '📮 Step 3 — Send to the AI (across the internet)',
    body: 'TechBot packages your question into a small digital envelope and sends it across the internet to Anthropic\'s servers (the company that made Claude AI). Your API key is included to prove you have permission.',
    note: '<strong>The tech bit:</strong> This is called an "HTTP request." It travels over the internet just like loading a normal webpage — just instead of asking for a page, it\'s asking the AI for an answer.',
  },
  4: {
    title: '🧠 Step 4 — The AI thinks and starts answering',
    body: 'Claude (the AI) reads your question, considers what it knows about IT, and starts writing a helpful answer. Because TechBot is set up with special instructions ("you are an IT assistant for beginners"), Claude tailors its answer to be simple and friendly.',
    note: '<strong>The tech bit:</strong> Those special instructions are called a "system prompt" — they shape the AI\'s personality and rules without you needing to repeat them every time.',
  },
  5: {
    title: '💬 Step 5 — The answer streams back, word by word',
    body: 'Instead of waiting for the AI to finish the whole answer, TechBot receives it piece by piece — like watching someone type in real time. Each tiny piece appears on your screen the moment it arrives. That\'s why you see a blinking cursor and words appearing live.',
    note: '<strong>The tech bit:</strong> This is called "streaming." The connection between TechBot and the AI stays open, and chunks of text flow through it continuously until the answer is complete.',
  },
};

const TEMP_EXAMPLES = {
  cold: {
    mode: 'Focused', color: '#06ffa5',
    answer: 'The internet is a global network of connected computers that share information using standardized protocols.',
  },
  warm: {
    mode: 'Balanced', color: '#00d4ff',
    answer: 'Think of the internet as a giant web linking billions of computers worldwide. They all speak a common language so messages, websites, and videos can travel between them.',
  },
  hot: {
    mode: 'Creative', color: '#ff4d6d',
    answer: 'The internet is humanity\'s great digital ocean — a swirling expanse of light and data where every connected device is a tiny island, sending paper boats of information across vast electronic seas to reach distant shores.',
  },
};

const QUIZ = [
  {
    q: '1. The API key is like a...',
    options: [
      { text: 'A library card you share with friends', correct: false },
      { text: 'A hotel keycard — secret and personal', correct: true },
      { text: 'A free coupon anyone can use', correct: false },
    ],
  },
  {
    q: '2. Why does TechBot block off-topic questions before calling the AI?',
    options: [
      { text: 'Because the AI doesn\'t know those topics', correct: false },
      { text: 'To save time, money, and keep the bot focused on IT', correct: true },
      { text: 'Because the internet is slow', correct: false },
    ],
  },
  {
    q: '3. What does "streaming" the answer mean?',
    options: [
      { text: 'Watching a movie while waiting', correct: false },
      { text: 'Sending the answer as one big file', correct: false },
      { text: 'Showing each word as soon as the AI writes it', correct: true },
    ],
  },
  {
    q: '4. If you want the most predictable, factual answer, what temperature should you use?',
    options: [
      { text: 'Low temperature (close to 0.0)', correct: true },
      { text: 'High temperature (close to 1.0)', correct: false },
      { text: 'It doesn\'t matter — temperature only changes the color', correct: false },
    ],
  },
  {
    q: '5. In React, what is a "component"?',
    options: [
      { text: 'A piece of physical hardware in your computer', correct: false },
      { text: 'A reusable building block of UI — like a Lego piece', correct: true },
      { text: 'A type of API key', correct: false },
    ],
  },
  {
    q: '6. To let Claude use tools, which endpoint do you call?',
    options: [
      { text: 'A separate /tools endpoint', correct: false },
      { text: 'The same /v1/messages endpoint, just with a "tools" field added', correct: true },
      { text: 'You email Anthropic to enable it', correct: false },
    ],
  },
  {
    q: '7. When Claude wants to use a CLIENT tool (like the calculator), who actually runs it?',
    options: [
      { text: 'Claude runs it on Anthropic\'s servers', correct: false },
      { text: 'Our app runs it (e.g. in the browser) and sends the result back', correct: true },
      { text: 'Nobody — the AI just imagines the result', correct: false },
    ],
  },
  {
    q: '8. Anthropic\'s built-in tools like web search and code execution are different because...',
    options: [
      { text: 'Anthropic runs them server-side in the same request — no round-trip from our app', correct: true },
      { text: 'They need a completely separate API and login', correct: false },
      { text: 'Our browser downloads a search engine to run them', correct: false },
    ],
  },
  {
    q: '9. True or false: the raw tool output shown in the chat (the purple bubble) is the final answer.',
    options: [
      { text: 'False — it\'s intermediate data fed back to the AI, which then writes the answer', correct: true },
      { text: 'True — whatever the tool prints is exactly what you get', correct: false },
      { text: 'True — the AI never reads tool output', correct: false },
    ],
  },
];

export default function HowItWorks({ onBack }) {
  const [activeStep, setActiveStep] = useState(1);
  const [tempValue, setTempValue] = useState(50);
  const [demoResult, setDemoResult] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});

  // ── Scroll to top when this view is opened ──
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // ── Smooth scroll on nav-pill clicks ──
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // ── Temperature demo ──
  const getTempExample = () => {
    const v = tempValue / 100;
    if (v <= 0.3) return TEMP_EXAMPLES.cold;
    if (v <= 0.7) return TEMP_EXAMPLES.warm;
    return TEMP_EXAMPLES.hot;
  };
  const tempEx = getTempExample();
  const tempReal = (tempValue / 100).toFixed(2);

  // ── Filter demo ──
  const handleDemoClick = (question, type) => {
    const message = type === 'allowed'
      ? 'IT topic detected — sending to Claude AI ✨'
      : 'Blocked by filter — never sent to AI 🛡️';
    setDemoResult({ question, type, message });
  };

  // ── Quiz answer ──
  const handleQuizAnswer = (qIdx, optIdx, correct) => {
    if (quizAnswers[qIdx] !== undefined) return; // already answered
    setQuizAnswers({ ...quizAnswers, [qIdx]: { picked: optIdx, correct } });
  };

  return (
    <div className="howitworks-page">

      {/* ── Sticky top bar with Back button ── */}
      <div className="howitworks-topbar">
        <button className="back-btn" onClick={onBack}>
          ← Back to TechBot
        </button>
      </div>

      <div className="howitworks-container">

        {/* ── HERO ── */}
        <header className="hiw-hero">
          <div className="hiw-badge">
            <div className="dot"></div> Beginner-friendly guide
          </div>
          <h1>How TechBot Actually Works</h1>
          <p>No prior tech knowledge needed. We'll explain everything using simple analogies — like ordering at a restaurant, sending a letter, or asking a librarian a question.</p>
          <div className="nav-pills">
            <button className="nav-pill" onClick={() => scrollTo('big-picture')}>🎯 The big picture</button>
            <button className="nav-pill" onClick={() => scrollTo('flow')}>🔄 Step-by-step flow</button>
            <button className="nav-pill" onClick={() => scrollTo('concepts')}>💡 Key concepts</button>
            <button className="nav-pill" onClick={() => scrollTo('temperature')}>🌡️ Temperature</button>
            <button className="nav-pill" onClick={() => scrollTo('react')}>⚛️ How React works</button>
            <button className="nav-pill" onClick={() => scrollTo('tools')}>🛠️ Tool calling</button>
            <button className="nav-pill" onClick={() => scrollTo('messages-vs-tools')}>📨 Messages vs Tools</button>
            <button className="nav-pill" onClick={() => scrollTo('server-tools')}>🛰️ Built-in tools</button>
            <button className="nav-pill" onClick={() => scrollTo('demo')}>🎮 Try the filter</button>
            <button className="nav-pill" onClick={() => scrollTo('quiz')}>🧠 Quick quiz</button>
          </div>
        </header>

        {/* ── BIG PICTURE ── */}
        <section id="big-picture" className="hiw-section">
          <div className="eyebrow">Section 01</div>
          <h2><span className="emoji">🎯</span>The big picture</h2>
          <p className="lead">Before we get into the details, let's understand what TechBot is in the simplest way possible.</p>

          <div className="analogy">
            <span className="tag">🍽️ Restaurant analogy</span>
            <p>Imagine TechBot is like a <strong>fancy restaurant</strong>. You (the customer) sit at a table and tell the waiter what you want. The waiter takes your order to the kitchen, where the chef prepares your food. The waiter then brings the food back to your table.</p>
            <br />
            <p>In TechBot's world:</p>
            <ul style={{ marginLeft: 20, color: 'var(--text2)', marginTop: 10 }}>
              <li><strong>You</strong> are the customer typing a question</li>
              <li><strong>The chatbot webpage</strong> is the waiter — taking your question, checking it, and delivering the answer</li>
              <li><strong>Claude AI</strong> (made by Anthropic) is the chef — the brain that actually creates the answer</li>
              <li><strong>The API key</strong> is like your VIP membership card — it proves you're allowed to order from this restaurant</li>
            </ul>
          </div>
        </section>

        {/* ── FLOW ── */}
        <section id="flow" className="hiw-section">
          <div className="eyebrow">Section 02</div>
          <h2><span className="emoji">🔄</span>Step-by-step: what happens when you ask a question</h2>
          <p className="lead">Click each step below to see what happens behind the scenes. Follow the journey of a single question.</p>

          <div className="flow">
            <div className="flow-steps">
              {[1, 2, 3, 4, 5].map((n) => (
                <div
                  key={n}
                  className={`flow-step ${activeStep === n ? 'active' : ''}`}
                  onClick={() => setActiveStep(n)}
                >
                  <div className="step-num">{n}</div>
                  <div className="step-icon">{['⌨️', '🔍', '📮', '🧠', '💬'][n - 1]}</div>
                  <div className="step-title">{['You type', 'Topic check', 'Send to AI', 'AI thinks', 'Streams back'][n - 1]}</div>
                  <div className="step-sub">{['Your question', 'Is it IT-related?', 'Across the internet', 'Claude generates reply', 'Word by word'][n - 1]}</div>
                </div>
              ))}
            </div>

            <div className="step-detail show">
              <h4>{STEPS[activeStep].title}</h4>
              <p>{STEPS[activeStep].body}</p>
              <div className="tech-note" dangerouslySetInnerHTML={{ __html: STEPS[activeStep].note }} />
            </div>
          </div>
        </section>

        {/* ── KEY CONCEPTS ── */}
        <section id="concepts" className="hiw-section">
          <div className="eyebrow">Section 03</div>
          <h2><span className="emoji">💡</span>Key concepts, explained like you're 5</h2>
          <p className="lead">These are the four pieces of tech jargon you'll hear when people talk about TechBot. Don't worry — each one has a simple, everyday meaning.</p>

          <div className="concepts-grid">
            <div className="concept-card c-blue">
              <div className="concept-icon">🔑</div>
              <h3>API Key</h3>
              <p><strong>What it is:</strong> A long secret password.</p>
              <p style={{ marginTop: 8 }}><strong>Simple analogy:</strong> Like a hotel keycard. It proves you've paid and lets you into a specific room. Without it, the door (the AI) stays locked. Never share it with anyone.</p>
            </div>
            <div className="concept-card c-purple">
              <div className="concept-icon">📡</div>
              <h3>API</h3>
              <p><strong>What it is:</strong> A way for two computers to talk.</p>
              <p style={{ marginTop: 8 }}><strong>Simple analogy:</strong> Like a drive-through window. You don't go into the kitchen — you just speak into the speaker and food appears at the window.</p>
            </div>
            <div className="concept-card c-green">
              <div className="concept-icon">🌊</div>
              <h3>Streaming</h3>
              <p><strong>What it is:</strong> Receiving the answer in small pieces as it's being made.</p>
              <p style={{ marginTop: 8 }}><strong>Simple analogy:</strong> Like watching someone write on a whiteboard — you see each word appear instead of waiting for the whole essay.</p>
            </div>
            <div className="concept-card c-orange">
              <div className="concept-icon">🛡️</div>
              <h3>Content Filter</h3>
              <p><strong>What it is:</strong> An automatic check that blocks certain words before they're sent to the AI.</p>
              <p style={{ marginTop: 8 }}><strong>Simple analogy:</strong> Like a bouncer at a club. If your question is off-topic, the bouncer turns you away before you reach the chef.</p>
            </div>
          </div>
        </section>

        {/* ── TEMPERATURE ── */}
        <section id="temperature" className="hiw-section">
          <div className="eyebrow">Section 04</div>
          <h2><span className="emoji">🌡️</span>Temperature — the AI's "creativity dial"</h2>
          <p className="lead">Temperature is a setting that decides whether the AI gives you a focused, predictable answer or a creative, surprising one.</p>

          <div className="analogy">
            <span className="tag">☕ Coffee shop analogy</span>
            <p>Imagine you ask a barista for a coffee. <strong>Low temperature</strong> is like saying "make me a regular black coffee" — you get the same predictable drink every time. <strong>High temperature</strong> is like saying "surprise me!" — you might get a caramel latte today and a matcha tomorrow.</p>
            <br />
            <p>Same idea here: the AI is making choices about which words to use, and temperature controls how "adventurous" those choices are. <strong>It's a number between 0 and 1</strong>.</p>
          </div>

          <div className="temp-explainer">
            <h3 style={{ fontSize: 20, marginBottom: 8 }}>🎚️ Try it yourself</h3>
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 20 }}>Drag the slider and watch how the same question gets a different style of answer.</p>

            <div className="temp-slider-demo">
              <div className="temp-display">
                <div className="big-num" style={{ background: `linear-gradient(135deg, ${tempEx.color}, var(--accent2))`, WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{tempReal}</div>
                <div className="mode-tag" style={{ background: tempEx.color + '26', color: tempEx.color }}>{tempEx.mode}</div>
              </div>
              <input
                type="range"
                min="0" max="100"
                value={tempValue}
                onChange={(e) => setTempValue(Number(e.target.value))}
                className="temp-explainer-slider"
              />
              <div className="temp-scale">
                <span>❄️ Focused (0.0)</span>
                <span>⚖️ Balanced (0.5)</span>
                <span>🔥 Creative (1.0)</span>
              </div>
              <div className="temp-output" style={{ borderLeftColor: tempEx.color }}>
                <div className="temp-output-label">Question</div>
                <div className="temp-output-q">"What is the internet?"</div>
                <div className="temp-output-label" style={{ marginTop: 12 }}>AI's answer style</div>
                <div className="temp-output-a">{tempEx.answer}</div>
              </div>
            </div>

            <div className="temp-modes">
              <div className="temp-mode-card cold">
                <div className="mode-icon">❄️</div>
                <h4>Focused mode</h4>
                <div className="range">0.0 — 0.3</div>
                <p>Very predictable. The AI picks the most likely words almost every time.</p>
                <div className="use-for">Best for: facts, definitions, code</div>
              </div>
              <div className="temp-mode-card warm">
                <div className="mode-icon">⚖️</div>
                <h4>Balanced mode</h4>
                <div className="range">0.4 — 0.7</div>
                <p>A mix of accuracy and variety. Answers feel natural and slightly different each time.</p>
                <div className="use-for">Best for: most chats, explanations</div>
              </div>
              <div className="temp-mode-card hot">
                <div className="mode-icon">🔥</div>
                <h4>Creative mode</h4>
                <div className="range">0.8 — 1.0</div>
                <p>The AI takes risks. Answers can be poetic, surprising — sometimes even off-base.</p>
                <div className="use-for">Best for: brainstorming, stories</div>
              </div>
            </div>

            <div className="callout callout-green">
              <strong>💡 Why this matters in TechBot:</strong> The default is <strong>0.7 (balanced)</strong> — friendly explanations without inventing facts.
            </div>
            <div className="callout callout-orange">
              <strong>⚠️ Warning:</strong> Higher temperature isn't always better. When the AI gets too creative, it can make up facts — called "hallucination." For technical answers, keep temperature low.
            </div>
          </div>
        </section>

        {/* ── REACT EXPLAINER ── */}
        <ReactExplainer />

        {/* ── TOOL CALLING (conceptual) ── */}
        <section id="tools" className="hiw-section">
          <div className="eyebrow">Section 06</div>
          <h2><span className="emoji">🛠️</span>Tool calling — turning a chatbot into an agent</h2>
          <p className="lead">A plain chatbot can only <em>talk</em>. An <strong>agent</strong> can also <em>act</em> — it can reach out and use little programs called "tools" to look something up or do a calculation, then use the result in its answer.</p>

          <div className="analogy">
            <span className="tag">🧑‍🔧 Smart assistant analogy</span>
            <p>Imagine you ask a brilliant friend a question. They know a lot, but you've also handed them <strong>a calculator, a clock, and a dictionary</strong>. When you ask "what's 3840 × 2160?", instead of guessing, they pick up the calculator, punch in the numbers, read the result, and then explain it to you.</p>
            <br />
            <p>That's exactly what tool calling is. TechBot gives Claude three tools:</p>
            <ul style={{ marginLeft: 20, color: 'var(--text2)', marginTop: 10 }}>
              <li><strong>🧮 calculator</strong> — does exact arithmetic (AIs are surprisingly bad at math on their own)</li>
              <li><strong>🕐 get_current_time</strong> — reads your device's real date and time (the AI has no clock)</li>
              <li><strong>📖 lookup_it_term</strong> — pulls a definition from a trusted IT glossary built into the app</li>
            </ul>
          </div>

          <p className="lead" style={{ marginTop: 30 }}>Here's the loop that happens behind the scenes. The key idea: <strong>the AI never runs the tool itself</strong> — it just <em>asks</em>, and our app does the work and hands back the result.</p>

          <div className="flow">
            <div className="flow-steps">
              {[
                { n: 1, icon: '⌨️', title: 'You ask', sub: '"What is 3840 × 2160?"' },
                { n: 2, icon: '🤔', title: 'AI requests a tool', sub: 'stop_reason: tool_use' },
                { n: 3, icon: '🧮', title: 'App runs the tool', sub: 'in your browser' },
                { n: 4, icon: '📨', title: 'Result sent back', sub: 'as a tool_result' },
                { n: 5, icon: '💬', title: 'AI explains', sub: 'final answer streams' },
              ].map((s) => (
                <div key={s.n} className="flow-step" style={{ cursor: 'default' }}>
                  <div className="step-num">{s.n}</div>
                  <div className="step-icon">{s.icon}</div>
                  <div className="step-title">{s.title}</div>
                  <div className="step-sub">{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="step-detail show">
              <h4>🔁 Why is it a loop?</h4>
              <p>The app keeps re-asking the AI until it stops requesting tools. The AI might use several tools in a row (calculate, then look up a term, then answer). Each time it asks for a tool, the app runs it, adds the result to the conversation, and sends the whole thing back. When the AI finally has everything it needs, it writes the answer instead of asking for another tool.</p>
              <div className="tech-note"><strong>The tech bit:</strong> The app caps this at a few rounds so a confused AI can't loop forever. In TechBot you'll literally see the tool-call bubbles appear in the chat before the final answer.</div>
            </div>
          </div>

          <div className="callout callout-green">
            <strong>💡 Why this matters:</strong> Tools let the AI stay accurate about things it's bad at — exact math, the current time, and precise definitions — instead of confidently making them up (hallucinating).
          </div>
        </section>

        {/* ── MESSAGES VS TOOLS (technical) ── */}
        <section id="messages-vs-tools" className="hiw-section">
          <div className="eyebrow">Section 07 · For your peers</div>
          <h2><span className="emoji">📨</span>Messages vs Tools — clearing up the confusion</h2>
          <p className="lead">A common misconception: that "tools" are a separate API endpoint, like <code>/tools</code>, sitting next to <code>/messages</code>. <strong>They are not.</strong> There is only ONE endpoint — <code>POST /v1/messages</code>. "Tools" is just an extra field you add to that same request.</p>

          <div className="callout callout-orange">
            <strong>⚠️ The myth:</strong> "You call <code>/messages</code> to chat and <code>/tools</code> to use tools." &nbsp;<strong>The reality:</strong> You always call <code>/v1/messages</code>. Adding a <code>tools</code> array just <em>unlocks</em> the model's ability to request a tool in its reply.
          </div>

          <div className="concepts-grid">
            <div className="concept-card c-blue">
              <div className="concept-icon">💬</div>
              <h3>Plain message request</h3>
              <p><strong>What:</strong> A normal chat. The model can only reply with text.</p>
              <p style={{ marginTop: 8 }}><strong>Endpoint:</strong> <code>POST /v1/messages</code></p>
              <p style={{ marginTop: 8 }}><strong>Body:</strong> <code>model</code>, <code>messages</code>, <code>system</code>… and that's it.</p>
            </div>
            <div className="concept-card c-green">
              <div className="concept-icon">🛠️</div>
              <h3>Tool-enabled request</h3>
              <p><strong>What:</strong> The same chat, but the model is now allowed to ask for a tool.</p>
              <p style={{ marginTop: 8 }}><strong>Endpoint:</strong> <code>POST /v1/messages</code> (identical!)</p>
              <p style={{ marginTop: 8 }}><strong>Body:</strong> everything above <strong>plus a <code>tools</code> array</strong>.</p>
            </div>
          </div>

          <h3 style={{ marginTop: 30, marginBottom: 10, color: 'var(--accent)' }}>1️⃣ What we send (request body)</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}>The only difference from a plain chatbot is the <code>tools</code> field:</p>
          <pre className="code-snippet">{`{
  "model": "claude-sonnet-4-6",
  "system": "You are TechBot...",
  "messages": [
    { "role": "user", "content": "What is 3840 x 2160?" }
  ],
  "tools": [                     // <-- the ONLY new piece
    {
      "name": "calculator",
      "description": "Evaluate an arithmetic expression.",
      "input_schema": {
        "type": "object",
        "properties": {
          "expression": { "type": "string" }
        },
        "required": ["expression"]
      }
    }
  ]
}`}</pre>

          <h3 style={{ marginTop: 24, marginBottom: 10, color: 'var(--accent)' }}>2️⃣ What Claude sends back (it asks for a tool)</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}>Note <code>stop_reason: "tool_use"</code> — that's the signal "please run this and get back to me":</p>
          <pre className="code-snippet">{`{
  "role": "assistant",
  "stop_reason": "tool_use",
  "content": [
    { "type": "text", "text": "Let me calculate that." },
    {
      "type": "tool_use",
      "id": "toolu_01A...",
      "name": "calculator",
      "input": { "expression": "3840 * 2160" }
    }
  ]
}`}</pre>

          <h3 style={{ marginTop: 24, marginBottom: 10, color: 'var(--accent)' }}>3️⃣ What we send next (the tool result)</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}>Our app runs the calculator, then sends a <strong>new</strong> message — same endpoint — containing a <code>tool_result</code> that points back at the tool's <code>id</code>:</p>
          <pre className="code-snippet">{`{
  "role": "user",
  "content": [
    {
      "type": "tool_result",
      "tool_use_id": "toolu_01A...",
      "content": "3840 * 2160 = 8294400"
    }
  ]
}`}</pre>
          <p style={{ color: 'var(--text2)', marginTop: 10 }}>Claude reads the result and finally replies with plain text: <em>"That's 8,294,400 pixels — about 8.3 megapixels per frame."</em> Same <code>/v1/messages</code> call, every single time.</p>

          <div className="callout callout-green">
            <strong>✅ Takeaway for the team:</strong> <code>messages</code> and <code>tools</code> are two <em>fields in one request body</em>, not two endpoints. Tool calling is a conversation pattern (ask → run → return → answer), not a different API.
          </div>
        </section>

        {/* ── ANTHROPIC BUILT-IN (SERVER) TOOLS ── */}
        <section id="server-tools" className="hiw-section">
          <div className="eyebrow">Section 08 · For your peers</div>
          <h2><span className="emoji">🛰️</span>Anthropic's built-in tools — who runs the tool?</h2>
          <p className="lead">There are <strong>two families</strong> of tools. The calculator, clock, and glossary above are <strong>client tools</strong> — <em>we</em> run them in your browser. Anthropic also ships <strong>server tools</strong> that run on <em>Anthropic's</em> own servers. TechBot now enables three of them.</p>

          <div className="analogy">
            <span className="tag">🏢 Two kinds of helpers</span>
            <p>Imagine the AI has two ways to get help. A <strong>client tool</strong> is like the AI handing <em>you</em> a note that says "please calculate this and tell me the answer" — your app does the work and reports back. A <strong>server tool</strong> is like the AI walking into the back office at Anthropic, using their equipment (a search engine, a code sandbox), and coming back with the result already in hand. You never touch it.</p>
          </div>

          <div className="concepts-grid">
            <div className="concept-card c-blue">
              <div className="concept-icon">🌐</div>
              <h3>Web Search</h3>
              <p><strong>What:</strong> Claude searches the live internet and answers with up-to-date info plus source links.</p>
              <p style={{ marginTop: 8 }}><strong>Type:</strong> <code>web_search_20260209</code></p>
            </div>
            <div className="concept-card c-green">
              <div className="concept-icon">🖥️</div>
              <h3>Code Execution</h3>
              <p><strong>What:</strong> Claude writes and runs real code in a secure sandbox — great for math, data, and "script it out" tasks.</p>
              <p style={{ marginTop: 8 }}><strong>Type:</strong> <code>code_execution_20250825</code></p>
            </div>
            <div className="concept-card c-purple">
              <div className="concept-icon">🔗</div>
              <h3>Web Fetch</h3>
              <p><strong>What:</strong> Claude pulls the full content of a specific URL you (or it) point to, then reasons over it.</p>
              <p style={{ marginTop: 8 }}><strong>Type:</strong> <code>web_fetch_20260209</code></p>
            </div>
          </div>

          <div className="callout callout-blue">
            <strong>🔑 The big difference:</strong> A <strong>client tool</strong> pauses the model (<code>stop_reason: "tool_use"</code>) and waits for <em>our</em> app to send a <code>tool_result</code> back — a round-trip. A <strong>server tool</strong> needs no round-trip: Anthropic runs it inside the <em>same</em> request and the answer comes back in one shot (<code>stop_reason: "end_turn"</code>).
          </div>

          <h3 style={{ marginTop: 30, marginBottom: 10, color: 'var(--accent)' }}>How we enable them (still the same endpoint!)</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}>Server tools are just more entries in the same <code>tools</code> array — you only add a <code>type</code> for each. Notice a custom client tool and Anthropic's server tools living side by side:</p>
          <pre className="code-snippet">{`POST /v1/messages
headers: {
  "anthropic-version": "2023-06-01",
  "anthropic-beta": "code-execution-2025-08-25"   // needed for code execution
}
body: {
  "model": "claude-sonnet-4-6",
  "messages": [ ... ],
  "tools": [
    // client tool — WE run it
    { "name": "calculator", "input_schema": { ... } },

    // server tools — ANTHROPIC runs them
    { "type": "web_search_20260209", "name": "web_search" },
    { "type": "web_fetch_20260209",  "name": "web_fetch" }
    // NOTE: no code_execution here on purpose — see below
  ]
}`}</pre>
          <div className="callout callout-blue">
            <strong>🧩 Gotcha worth showing your peers:</strong> The 2026 web tools use <em>dynamic filtering</em>, which needs code execution — so Anthropic <strong>auto-injects</strong> a <code>code_execution</code> tool for you. If you <em>also</em> declare your own <code>code_execution</code>, the request fails with <code>"tool names must be unique"</code>. So we leave it out and let Anthropic add it; Claude can still run code for "script it out" requests.
          </div>

          <h3 style={{ marginTop: 24, marginBottom: 10, color: 'var(--accent)' }}>What streams back</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}>For server tools, the response contains a <code>server_tool_use</code> block (what Claude asked the tool to do) followed by a ready-made result block — no action needed from us:</p>
          <pre className="code-snippet">{`"content": [
  {
    "type": "server_tool_use",
    "name": "web_search",
    "input": { "query": "latest TCP/IP RFCs" }
  },
  {
    "type": "web_search_tool_result",      // already filled in by Anthropic
    "content": [
      { "type": "web_search_result", "title": "...", "url": "https://..." }
    ]
  },
  { "type": "text", "text": "Based on my search, ..." }
]`}</pre>
          <p style={{ color: 'var(--text2)', marginTop: 10 }}>Code execution returns <code>code_execution_tool_result</code> with <code>stdout</code>/<code>stderr</code> instead. In TechBot you'll see these as purple "server-side" bubbles in the chat.</p>

          <h3 style={{ marginTop: 30, marginBottom: 10, color: 'var(--accent)' }}>Then what? The result goes back to the AI</h3>
          <p className="lead">This is the part people miss. The raw blob a tool spits out (the purple bubble) is <strong>not the answer</strong> — it's intermediate data. It gets fed back into Claude, and Claude reads it and writes the friendly reply. No feedback step = no sensible answer.</p>

          <div className="flow">
            <div className="flow-steps">
              {[
                { n: 1, icon: '🛰️', title: 'Claude calls a tool', sub: 'e.g. web_fetch a site' },
                { n: 2, icon: '📦', title: 'Tool returns RAW data', sub: 'JSON / stdout dump' },
                { n: 3, icon: '🔁', title: 'Raw data fed back', sub: 'into Claude\'s context' },
                { n: 4, icon: '💬', title: 'Claude writes the answer', sub: 'human-readable reply' },
              ].map((s) => (
                <div key={s.n} className="flow-step" style={{ cursor: 'default' }}>
                  <div className="step-num">{s.n}</div>
                  <div className="step-icon">{s.icon}</div>
                  <div className="step-title">{s.title}</div>
                  <div className="step-sub">{s.sub}</div>
                </div>
              ))}
            </div>

            <div className="step-detail show">
              <h4>📦 Why the raw blob looks scary</h4>
              <p>When Claude runs code that fetches a page, you might see a big dump like <code>{'{'}"type": "web_fetch_result", "url": "...", "content": {'{'} ... {'}}'}</code> — sometimes even printed after the word <em>"Error:"</em>. That's just Claude's own throwaway code echoing what it got back; it is normal intermediate output, not a real failure. Claude then reads that blob and turns it into a clean summary.</p>
            </div>
          </div>

          <h3 style={{ marginTop: 24, marginBottom: 10, color: 'var(--accent)' }}>Raw result vs. the final answer</h3>
          <p style={{ color: 'var(--text2)', marginBottom: 8 }}><strong>What the tool returned (raw — the purple bubble):</strong></p>
          <pre className="code-snippet">{`{
  "type": "web_fetch_result",
  "url": "https://www.commandstacktech.com",
  "retrieved_at": "2026-06-19T02:17:14Z",
  "content": {
    "type": "document",
    "source": { "type": "text", "media_type": "text/plain",
      "data": "meta-title: CmdStack ... og:description: Command Stack
               Technologies - Code Conquer Dominate the Digital ..." }
  }
}`}</pre>
          <p style={{ color: 'var(--text2)', margin: '12px 0 8px' }}><strong>What Claude says after reading it (the actual answer):</strong></p>
          <pre className="code-snippet">{`"Command Stack Technologies (CmdStack) is an IT company whose tagline is
 'Code. Conquer. Dominate the Digital.' Their site positions them around
 software delivery and digital transformation services. Want me to dig
 into a specific section?"`}</pre>

          <div className="callout callout-green">
            <strong>✅ The universal rule:</strong> Every tool result is fed back to the model before you get a reply — <em>both</em> kinds of tools. For <strong>client tools</strong>, <em>our app</em> sends a <code>tool_result</code> back (the round-trip). For <strong>server tools</strong>, <em>Anthropic</em> feeds the result back inside the same request. The raw bubble is the plumbing; the final text is the product.
          </div>

          <div className="callout callout-orange">
            <strong>💰 Heads up on cost:</strong> Web search and code execution add usage charges on top of normal tokens, and code execution requires the <code>anthropic-beta</code> header. They're powerful, so enable them deliberately.
          </div>
        </section>

        {/* ── FILTER DEMO ── */}
        <section id="demo" className="hiw-section">
          <div className="eyebrow">Section 09</div>
          <h2><span className="emoji">🎮</span>Try the topic filter yourself</h2>
          <p className="lead">TechBot decides which questions to answer <em>before</em> it ever talks to the AI. Click any example to see what happens.</p>

          <div className="demo">
            <div className="demo-stage">
              <div className="demo-side">
                <h4>✅ IT questions (allowed)</h4>
                {['What is an IP address?', 'How does a firewall work?', 'Explain cloud computing simply'].map((q) => (
                  <div key={q} className="demo-question" onClick={() => handleDemoClick(q, 'allowed')}>
                    {q}
                  </div>
                ))}
              </div>
              <div className="demo-side">
                <h4>🚫 Off-topic (blocked)</h4>
                {['What medicine should I take for a headache?', 'Give me a recipe for pasta', 'Should I invest in stocks?'].map((q) => (
                  <div key={q} className="demo-question" onClick={() => handleDemoClick(q, 'blocked')}>
                    {q}
                  </div>
                ))}
              </div>
            </div>

            {demoResult && (
              <div className={`demo-result show ${demoResult.type}`}>
                <span className="label">{demoResult.type === 'allowed' ? '✅ Result' : '🚫 Result'}</span>
                {demoResult.message}
                <br /><br />
                <span style={{ fontSize: 12, opacity: 0.8 }}>Question: "{demoResult.question}"</span>
              </div>
            )}

            <div className="callout callout-green">
              <strong>💡 Why this matters:</strong> Every API call costs a small amount of credit. The filter saves money by rejecting off-topic questions instantly — no AI call needed.
            </div>
          </div>
        </section>

        {/* ── QUIZ ── */}
        <section id="quiz" className="hiw-section">
          <div className="eyebrow">Section 10</div>
          <h2><span className="emoji">🧠</span>Quick knowledge check</h2>
          <p className="lead">Test what you've learned with a tiny quiz. No pressure — just click an answer to see if you got it right.</p>

          <div className="quiz">
            <h3>📝 Pop quiz!</h3>
            {QUIZ.map((q, qIdx) => {
              const answered = quizAnswers[qIdx];
              return (
                <div key={qIdx} className="quiz-q">
                  <div className="quiz-q-text">{q.q}</div>
                  <div className="quiz-options">
                    {q.options.map((opt, optIdx) => {
                      let cls = 'quiz-opt';
                      if (answered) {
                        if (optIdx === answered.picked) {
                          cls += answered.correct ? ' correct' : ' wrong';
                        } else if (opt.correct) {
                          cls += ' correct';
                        }
                      }
                      return (
                        <div
                          key={optIdx}
                          className={cls}
                          onClick={() => handleQuizAnswer(qIdx, optIdx, opt.correct)}
                        >
                          {opt.text}
                        </div>
                      );
                    })}
                  </div>
                  {answered && (
                    <div className="quiz-feedback show">
                      {answered.correct
                        ? '✨ Correct! Nicely done.'
                        : '❌ Not quite. The correct answer is highlighted in green.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── FOOTER ── */}
        <footer className="hiw-footer">
          <p style={{ marginBottom: 20 }}>Now you understand how TechBot works under the hood! 🎉</p>
          <button className="cta-btn" onClick={onBack}>🚀 Back to TechBot</button>
        </footer>

      </div>
    </div>
  );
}
