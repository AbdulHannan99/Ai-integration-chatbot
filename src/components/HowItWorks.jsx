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

        {/* ── FILTER DEMO ── */}
        <section id="demo" className="hiw-section">
          <div className="eyebrow">Section 06</div>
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
          <div className="eyebrow">Section 07</div>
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
