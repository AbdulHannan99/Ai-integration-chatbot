import { QUICK_TOPICS } from '../lib/constants.js';

export default function WelcomeCard({ onTopicClick }) {
  return (
    <div className="welcome-card">
      <h2>👋 Welcome to TechBot AI</h2>
      <p>
        I'm your dedicated <strong>Information Technology assistant</strong> — designed to help beginners and enthusiasts explore the world of IT. Ask me anything about networking, programming, cybersecurity, hardware, operating systems, databases, cloud computing, and more!
      </p>
      <p className="welcome-warning">
        ⚠️ <strong>Scope Notice:</strong> I only answer IT-related questions. Questions about medical, legal, financial, or other non-IT topics will not be processed.
      </p>
      <div className="welcome-subhead">Try asking about...</div>
      <div className="topics-grid">
        {QUICK_TOPICS.map((topic) => (
          <div
            key={topic.label}
            className="topic-chip"
            onClick={() => onTopicClick(topic.question)}
          >
            <span className="chip-icon">{topic.icon}</span> {topic.label}
          </div>
        ))}
      </div>
    </div>
  );
}
