import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMessage, getChatHistory } from '../api/api';
import { useAuth } from '../context/AuthContext';
import MessageBubble from '../components/MessageBubble';
import LoadingScreen from '../components/LoadingScreen';

import { MessageCircle, Frown, AlertCircle, Sparkles, PenSquare, Lightbulb, AlertTriangle } from 'lucide-react';

const STARTER_PROMPTS = [
  { icon: <MessageCircle size={16} />, text: 'I\'ve been feeling really anxious lately', msg: "I've been feeling really anxious lately and I'm not sure how to manage it." },
  { icon: <Frown size={16} />, text: 'I feel lonely and disconnected', msg: "I feel lonely and disconnected from everyone around me." },
  { icon: <AlertCircle size={16} />, text: 'Work is stressing me out', msg: "Work is stressing me out and I feel overwhelmed by everything." },
  { icon: <Sparkles size={16} />, text: 'I want to build better habits', msg: "I want to build better mental health habits and improve my wellbeing." },
];

export default function Chat() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Load chat history on mount
  useEffect(() => {
    getChatHistory()
      .then(({ data }) => setMessages(data.messages || []))
      .catch(() => {})
      .finally(() => setHistoryLoading(false));
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [input]);

  const handleSend = async (text) => {
    const messageText = (text || input).trim();
    if (!messageText || loading) return;

    const userMsg = { role: 'user', content: messageText, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setIsTyping(true);

    try {
      const { data } = await sendMessage({ message: messageText });
      
      // Calculate human-like typing delay (30ms per char, min 800ms, max 2500ms)
      const typingDuration = Math.min(Math.max(data.response.length * 30, 800), 2500);
      
      setTimeout(() => {
        setIsTyping(false);

        const botMsg = {
          role: 'bot',
          content: data.response,
          resources: data.resources,
          options: data.options,
          timestamp: new Date(),
        };

        // Update the user message with sentiment
        setMessages(prev => {
          const updated = [...prev];
          // Find the index of the user message we just sent (last one usually)
          const lastUserIdx = updated.findLastIndex(m => m.role === 'user');
          if (lastUserIdx !== -1) {
            updated[lastUserIdx] = { ...updated[lastUserIdx], sentiment: data.sentiment };
          }
          return [...updated, botMsg];
        });
        setLoading(false);
      }, typingDuration);

    } catch (err) {
      setIsTyping(false);
      setLoading(false);
      setMessages(prev => [...prev, {
        role: 'bot',
        content: "I'm having trouble connecting right now. Please check your connection and try again.",
        timestamp: new Date(),
      }]);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleNewChat = () => {
    setMessages([]);
  };

  if (historyLoading) {
    return <LoadingScreen text="Loading your session..." />;
  }

  return (
    <div className="chat-page">
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      {/* Sidebar */}
      <aside className="chat-sidebar">
        <div
          id="new-chat-btn"
          className="sidebar-new-chat"
          onClick={handleNewChat}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <PenSquare size={18} />
          New Conversation
        </div>

        <p className="sidebar-heading">Your Space</p>

        <div style={{ padding: '12px', background: 'var(--accent-gradient-soft)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-active)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.6, display: 'flex', gap: '8px' }}>
            <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>This is a safe, judgment-free space. Share what's on your mind and receive personalized support.</span>
          </p>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.5, display: 'flex', gap: '8px' }}>
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} /> <span>MindEase is an AI assistant and not a substitute for professional mental health care.</span>
          </p>
        </div>
      </aside>

      {/* Main Chat */}
      <main className="chat-main">
        <div className="chat-messages">
          {messages.length === 0 ? (
            <div className="chat-welcome">
              <div className="welcome-icon">
                <img src="/logo.png" alt="MindEase" style={{ width: '72px', height: '72px', objectFit: 'contain', filter: 'drop-shadow(0 0 24px rgba(139,92,246,0.5))' }} />
              </div>
              <h2 className="welcome-title">Hi {user?.name?.split(' ')[0]}, how are you feeling?</h2>
              <p className="welcome-subtitle">
                I'm MindEase, your compassionate AI companion. Share whatever is on your mind — I'm here to listen, understand, and support you.
              </p>
              <div className="starter-prompts">
                {STARTER_PROMPTS.map((p, i) => (
                  <button
                    key={i}
                    className="starter-prompt"
                    onClick={() => handleSend(p.msg)}
                    id={`starter-prompt-${i}`}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                  >
                    {p.icon} {p.text}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <MessageBubble
                  key={i}
                  role={msg.role}
                  content={msg.content}
                  sentiment={msg.sentiment}
                  resources={msg.resources}
                  options={msg.options}
                  onOptionClick={handleSend}
                />
              ))}
              {isTyping && (
                <motion.div
                  className="message-row bot"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                >
                  <div className="msg-avatar bot-avatar">
                    <img src="/logo.png" alt="MindEase" style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                  </div>
                  <div className="typing-indicator">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="chat-input-area">
          <form
            className="chat-input-form"
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          >
            <textarea
              ref={textareaRef}
              id="chat-message-input"
              className="chat-input-field"
              placeholder="Share what's on your mind…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              disabled={loading}
            />
            <button
              id="chat-send-btn"
              type="submit"
              className="chat-send-btn"
              disabled={!input.trim() || loading}
              aria-label="Send message"
            >
              {loading ? (
                <div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }} />
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </button>
          </form>
          <p className="chat-input-hint">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </main>
    </div>
  );
}
