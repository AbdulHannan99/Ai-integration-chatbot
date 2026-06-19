import { useState, useRef, useEffect } from 'react';
import Header from './Header.jsx';
import WelcomeCard from './WelcomeCard.jsx';
import Message from './Message.jsx';
import TemperatureSlider from './TemperatureSlider.jsx';
import InputArea from './InputArea.jsx';
import { isBlocked, getRandomBlockResponse } from '../lib/constants.js';
import { runAgent } from '../lib/api.js';
import { formatTime } from '../lib/markdown.js';

export default function ChatScreen({ apiKey, onResetKey, onOpenHowItWorks, onOpenCodeDocs }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesEndRef = useRef(null);
  const conversationHistoryRef = useRef([]); // sent to API; kept separate from UI state
  const idRef = useRef(0); // monotonic ids for message bubbles (stable React keys)
  const uid = () => `m${++idRef.current}`;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Send the user's question ──
  const handleSend = async (overrideText) => {
    if (isStreaming) return;
    const text = (overrideText ?? inputValue).trim();
    if (!text) return;

    setInputValue('');

    // Append user message
    const userMessage = {
      id: uid(),
      role: 'user',
      content: text,
      time: formatTime(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Client-side filter — block off-topic without an API call
    if (isBlocked(text)) {
      const blockedMessage = {
        id: uid(),
        role: 'bot',
        blocked: true,
        content: getRandomBlockResponse(),
        time: formatTime(),
      };
      setMessages((prev) => [...prev, blockedMessage]);
      return;
    }

    // Add to API history
    conversationHistoryRef.current.push({ role: 'user', content: text });

    // Add a thinking placeholder
    const thinkingId = uid();
    setMessages((prev) => [...prev, { id: thinkingId, role: 'bot', thinking: true }]);
    setIsStreaming(true);

    // Per-send mutable state shared across the streaming callbacks.
    // NOTE: these are mutated ONLY in callback bodies, never inside a
    // setMessages updater. React StrictMode double-invokes updaters in dev,
    // so any mutation inside one would run twice (doubled text, stray bubbles).
    let currentBotId = null; // the bot text bubble currently streaming
    let accumulated = '';

    // Idempotent: removing an absent id is a harmless no-op, so this is safe
    // to run on every updater and on a StrictMode double-invocation.
    const withoutThinking = (prev) => prev.filter((m) => m.id !== thinkingId);

    try {
      const finalHistory = await runAgent({
        apiKey,
        messages: conversationHistoryRef.current,
        temperature,

        onChunk: (chunk) => {
          if (currentBotId === null) {
            // Start a fresh streaming bubble for this turn's text.
            const botId = uid();
            currentBotId = botId;
            accumulated = chunk;
            const content = chunk;
            setMessages((prev) =>
              withoutThinking(prev).concat({
                id: botId,
                role: 'bot',
                content,
                streaming: true,
                time: formatTime(),
              })
            );
          } else {
            accumulated += chunk;
            const botId = currentBotId;
            const content = accumulated;
            setMessages((prev) =>
              prev.map((m) => (m.id === botId ? { ...m, content } : m))
            );
          }
        },

        onToolUse: ({ id, name, input }) => {
          const finishedBotId = currentBotId;
          currentBotId = null;
          accumulated = '';
          setMessages((prev) => {
            let next = withoutThinking(prev);
            if (finishedBotId !== null) {
              next = next.map((m) =>
                m.id === finishedBotId ? { ...m, streaming: false } : m
              );
            }
            return next.concat({
              id: `tool-${id}`,
              role: 'bot',
              toolCall: true,
              toolName: name,
              toolInput: input,
              pending: true,
              time: formatTime(),
            });
          });
        },

        onToolResult: ({ id, output }) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === `tool-${id}` ? { ...m, toolOutput: output, pending: false } : m
            )
          );
        },

        onServerToolUse: ({ id, name, input }) => {
          const finishedBotId = currentBotId;
          currentBotId = null;
          accumulated = '';
          setMessages((prev) => {
            let next = withoutThinking(prev);
            if (finishedBotId !== null) {
              next = next.map((m) =>
                m.id === finishedBotId ? { ...m, streaming: false } : m
              );
            }
            return next.concat({
              id: `server-${id}`,
              role: 'bot',
              serverTool: true,
              toolName: name,
              toolInput: input,
              pending: true,
              time: formatTime(),
            });
          });
        },

        onServerToolResult: ({ toolUseId, blockType, content }) => {
          setMessages((prev) => {
            const targetId = `server-${toolUseId}`;
            const exists = prev.some((m) => m.id === targetId);
            const patch = { serverResult: { blockType, content }, pending: false };
            if (exists) {
              return prev.map((m) => (m.id === targetId ? { ...m, ...patch } : m));
            }
            // Fallback: result arrived without a matching "use" bubble.
            return prev.concat({
              id: targetId,
              role: 'bot',
              serverTool: true,
              toolName: blockType,
              time: formatTime(),
              ...patch,
            });
          });
        },
      });

      // Finalize any still-streaming bubble.
      if (currentBotId !== null) {
        const botId = currentBotId;
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, streaming: false } : m))
        );
      } else {
        // No text ever streamed (edge case) — clear any leftover thinking bubble.
        setMessages((prev) => withoutThinking(prev));
      }

      // Persist the full updated history (including tool turns).
      conversationHistoryRef.current = finalHistory;
    } catch (err) {
      setMessages((prev) =>
        withoutThinking(prev).concat({
          id: uid(),
          role: 'bot',
          blocked: true,
          content: `⚠️ **Connection error:** ${err.message}\n\nPlease check your API key and try again.`,
          time: formatTime(),
        })
      );
    } finally {
      setIsStreaming(false);
    }
  };

  // ── Reset chat ──
  const handleClear = () => {
    setMessages([]);
    conversationHistoryRef.current = [];
  };

  // ── Quick topic click ──
  const handleTopicClick = (question) => {
    handleSend(question);
  };

  return (
    <div id="chat-screen">
      <Header onClear={handleClear} onResetKey={onResetKey} onOpenHowItWorks={onOpenHowItWorks} onOpenCodeDocs={onOpenCodeDocs} />

      <div id="messages">
        <WelcomeCard onTopicClick={handleTopicClick} />
        {messages.map((m) => (
          <Message key={m.id} message={m} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="input-area">
        <TemperatureSlider temperature={temperature} onChange={setTemperature} />
        <InputArea
          value={inputValue}
          onChange={setInputValue}
          onSend={() => handleSend()}
          disabled={isStreaming}
        />
      </div>
    </div>
  );
}
