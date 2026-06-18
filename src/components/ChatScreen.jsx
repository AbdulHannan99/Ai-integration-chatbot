import { useState, useRef, useEffect } from 'react';
import Header from './Header.jsx';
import WelcomeCard from './WelcomeCard.jsx';
import Message from './Message.jsx';
import TemperatureSlider from './TemperatureSlider.jsx';
import InputArea from './InputArea.jsx';
import { isBlocked, getRandomBlockResponse } from '../lib/constants.js';
import { streamMessage } from '../lib/api.js';
import { formatTime } from '../lib/markdown.js';

export default function ChatScreen({ apiKey, onResetKey, onOpenHowItWorks, onOpenCodeDocs }) {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [temperature, setTemperature] = useState(0.7);
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesEndRef = useRef(null);
  const conversationHistoryRef = useRef([]); // sent to API; kept separate from UI state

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
      id: Date.now(),
      role: 'user',
      content: text,
      time: formatTime(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Client-side filter — block off-topic without an API call
    if (isBlocked(text)) {
      const blockedMessage = {
        id: Date.now() + 1,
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
    const thinkingId = Date.now() + 2;
    setMessages((prev) => [...prev, { id: thinkingId, role: 'bot', thinking: true }]);
    setIsStreaming(true);

    try {
      let accumulated = '';
      // Assign the bot message id ONCE, outside any setState updater.
      // Updater functions must stay pure — React StrictMode invokes them
      // twice in dev to catch side effects, which would otherwise cause
      // the message id to be set on a discarded run and lost.
      const botMessageId = thinkingId + 1;
      let firstChunkSeen = false;

      await streamMessage({
        apiKey,
        messages: conversationHistoryRef.current,
        temperature,
        onChunk: (_chunk, full) => {
          accumulated = full;
          if (!firstChunkSeen) {
            firstChunkSeen = true;
            // First chunk arrived — swap the thinking bubble for the real bot bubble.
            setMessages((prev) =>
              prev
                .filter((m) => m.id !== thinkingId)
                .concat({
                  id: botMessageId,
                  role: 'bot',
                  content: full,
                  streaming: true,
                  time: formatTime(),
                })
            );
          } else {
            // Subsequent chunks — just update the bot bubble's content.
            setMessages((prev) =>
              prev.map((m) =>
                m.id === botMessageId ? { ...m, content: full } : m
              )
            );
          }
        },
      });

      // Finalize - remove streaming flag
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botMessageId ? { ...m, streaming: false, content: accumulated } : m
        )
      );
      conversationHistoryRef.current.push({ role: 'assistant', content: accumulated });
    } catch (err) {
      setMessages((prev) =>
        prev
          .filter((m) => m.id !== thinkingId)
          .concat({
            id: Date.now() + 4,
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
