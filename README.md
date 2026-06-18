# TechBot AI — React Edition 🤖

A futuristic IT learning assistant chatbot built with React. The same TechBot you know — now properly componentized, faster, and using modern React 18.

## ✨ Features

- 🔑 **Secure API key setup** screen with validation
- 🛡️ **Client-side content filter** that blocks medical, legal, financial, cooking, and relationship questions BEFORE making an API call (saves money + keeps it focused)
- 🌡️ **Temperature slider** with live mode display (Focused / Balanced / Creative)
- 💬 **Real-time streaming** responses from Claude AI
- 🎨 **Futuristic dark UI** with animated grid background, gradient accents, and smooth transitions
- 📝 **Markdown rendering** for AI responses (bold, code blocks, headers, lists)
- 💭 **Conversation memory** — Claude remembers context across messages
- 🚀 **Quick-start chips** with example IT questions

---

## 🚀 Quick Start

You'll need [Node.js](https://nodejs.org) installed (version 18 or newer).

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

The app will open at **http://localhost:5173** automatically.

To build for production:

```bash
npm run build
npm run preview
```

---

## 🔑 Getting an API Key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up / sign in
3. Navigate to **API Keys** and create a new key
4. Copy it (it starts with `sk-ant-api03-...`)
5. Paste it into TechBot when prompted

Your key is stored only in browser memory — it's never saved to disk or sent anywhere except Anthropic's servers.

---

## 📁 Project Structure

```
techbot-react/
├── index.html                      # Vite entry point
├── package.json                    # Dependencies and scripts
├── vite.config.js                  # Vite configuration
└── src/
    ├── main.jsx                    # React root mount
    ├── App.jsx                     # Top-level app (manages screen state)
    ├── styles.css                  # All visual styles (CSS variables + components)
    ├── components/
    │   ├── SetupScreen.jsx         # API key entry screen
    │   ├── ChatScreen.jsx          # Main chat interface
    │   ├── Header.jsx              # Top bar (logo, status, controls)
    │   ├── WelcomeCard.jsx         # First-message welcome with topic chips
    │   ├── Message.jsx             # Single chat bubble (user/bot/blocked)
    │   ├── TemperatureSlider.jsx   # Temperature control with tooltip
    │   └── InputArea.jsx           # Bottom text input
    └── lib/
        ├── constants.js            # SYSTEM_PROMPT, BLOCKED_PATTERNS, BLOCK_RESPONSES
        ├── api.js                  # Streaming API call to Claude
        └── markdown.js             # Simple markdown → HTML converter
```

---

## 🧩 How it works (architectural overview)

1. **`App.jsx`** holds the API key state and switches between `SetupScreen` and `ChatScreen`.
2. **`ChatScreen.jsx`** owns the conversation: messages array, current temperature, streaming state.
3. When you send a message, `ChatScreen` runs the **client-side filter** from `lib/constants.js`. If the question matches a blocked pattern, it adds a blocked-message bubble and returns — no API call made.
4. If allowed, it calls `streamMessage()` from `lib/api.js`, which uses the **Fetch API** with `stream: true` to talk to Anthropic. The async generator yields text chunks as they arrive.
5. `ChatScreen` updates the streaming bubble's text on every chunk, giving the live "typing" effect.
6. The full conversation history is sent on every request so Claude has context.

---

## 🎨 Customizing

Want to change the colors? Edit the CSS variables at the top of `src/styles.css`:

```css
:root {
  --accent: #00d4ff;   /* cyan */
  --accent2: #7c3aed;  /* purple */
  --accent3: #06ffa5;  /* green */
  ...
}
```

Want to change the AI's personality? Edit `SYSTEM_PROMPT` in `src/lib/constants.js`.

Want to add or remove blocked topics? Edit `BLOCKED_PATTERNS` in `src/lib/constants.js`.

---

## ⚠️ Notes

- The browser-direct API call uses the header `anthropic-dangerous-direct-browser-access: true`. This is **fine for personal use and demos**, but for a production app you should proxy the request through your own backend so your API key never touches the browser.
- All chat history is in-memory only — refreshing the page wipes it.

Built with React 18 + Vite. Have fun! 🚀
