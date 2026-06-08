import { motion } from 'framer-motion';
import { Sparkles, Leaf, Heart, PlayCircle, Activity, Star, Link as LinkIcon, User } from 'lucide-react';

const SENTIMENT_CONFIG = {
  positive: { icon: <Sparkles size={14} />, label: 'Positive', cls: 'positive' },
  neutral:  { icon: <Leaf size={14} />, label: 'Neutral',  cls: 'neutral'  },
  negative: { icon: <Heart size={14} />, label: 'Difficult', cls: 'negative' },
};

const RESOURCE_ICONS = {
  'youtube.com': <PlayCircle size={16} />,
  'mentalhealth': <Activity size={16} />,
  'mindease.io': <Star size={16} />,
};

function getResourceIcon(url) {
  for (const [key, icon] of Object.entries(RESOURCE_ICONS)) {
    if (url.includes(key)) return icon;
  }
  return <LinkIcon size={16} />;
}

const msgVariants = {
  hidden:  { opacity: 0, y: 16, scale: 0.97 },
  visible: { opacity: 1, y: 0,  scale: 1,
    transition: { duration: 0.35, ease: [0.4, 0, 0.2, 1] } },
};

import ReactMarkdown from 'react-markdown';

export default function MessageBubble({ role, content, sentiment, resources, options, onOptionClick }) {
  const isUser = role === 'user';
  const sentCfg = sentiment ? SENTIMENT_CONFIG[sentiment] : null;

  return (
    <motion.div
      className={`message-row ${role}`}
      variants={msgVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Avatar */}
      <div className={`msg-avatar ${isUser ? 'user-avatar' : 'bot-avatar'}`}>
        {isUser ? <User size={18} /> : <img src="/logo.png" alt="MindEase" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />}
      </div>

      <div className="msg-content">
        {/* Sentiment badge for user messages */}
        {isUser && sentCfg && (
          <span className={`sentiment-badge ${sentCfg.cls}`}>
            {sentCfg.icon} {sentCfg.label}
          </span>
        )}

        {/* Message Bubble */}
        <div className={`msg-bubble ${role}`}>
          <ReactMarkdown>{content}</ReactMarkdown>
        </div>

        {/* Options / Buttons (bot only) */}
        {!isUser && options && options.length > 0 && (
          <div className="msg-options">
            {options.map((opt, i) => (
              <button
                key={i}
                className="msg-option-btn"
                onClick={() => onOptionClick(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {/* Resources (bot only) */}
        {!isUser && resources && resources.length > 0 && (
          <div className="resources-card">
            <div className="resources-title">📚 Recommended Resources</div>
            {resources.map((r, i) => (
              <a
                key={i}
                href={r.link}
                target="_blank"
                rel="noopener noreferrer"
                className="resource-link"
              >
                <span className="resource-icon">{getResourceIcon(r.link)}</span>
                {r.title}
              </a>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
