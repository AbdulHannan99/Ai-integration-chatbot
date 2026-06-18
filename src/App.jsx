import { useState } from 'react';
import SetupScreen from './components/SetupScreen.jsx';
import ChatScreen from './components/ChatScreen.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import CodeDocs from './components/CodeDocs.jsx';

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const [view, setView] = useState('chat'); // 'chat' | 'howitworks' | 'codedocs'

  const handleLaunch = (key) => setApiKey(key);
  const handleReset = () => setApiKey('');
  const showHowItWorks = () => setView('howitworks');
  const showCodeDocs = () => setView('codedocs');
  const showChat = () => setView('chat');

  // Not authenticated — show setup, but allow viewing learning pages.
  if (!apiKey) {
    if (view === 'howitworks') return <HowItWorks onBack={showChat} />;
    if (view === 'codedocs') return <CodeDocs onBack={showChat} />;
    return (
      <SetupScreen
        onLaunch={handleLaunch}
        onOpenHowItWorks={showHowItWorks}
        onOpenCodeDocs={showCodeDocs}
      />
    );
  }

  // Authenticated — render all three views, hide inactive ones via CSS to preserve state.
  return (
    <>
      <div style={{ display: view === 'chat' ? 'flex' : 'none', flexDirection: 'column', height: '100vh' }}>
        <ChatScreen
          apiKey={apiKey}
          onResetKey={handleReset}
          onOpenHowItWorks={showHowItWorks}
          onOpenCodeDocs={showCodeDocs}
        />
      </div>
      <div style={{ display: view === 'howitworks' ? 'block' : 'none' }}>
        <HowItWorks onBack={showChat} />
      </div>
      <div style={{ display: view === 'codedocs' ? 'block' : 'none' }}>
        <CodeDocs onBack={showChat} />
      </div>
    </>
  );
}
