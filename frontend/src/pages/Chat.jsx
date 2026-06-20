import { useState, useRef, useEffect } from 'react';
import Icon from '../components/Icon';
import MessageBubble from '../components/MessageBubble';
import { G, SUGGESTED_PROMPTS } from '../lib/constants';

export default function Chat({ messages, isLoading, sendMessage, clearChat, documents }) {
  const [input, setInput]         = useState('');
  const [filterDoc, setFilterDoc] = useState('all');
  const [mode, setMode]           = useState('technical'); // 'simple' | 'technical'
  const chatEndRef                = useRef(null);
  const textareaRef               = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = () => {
    const q = input.trim();
    if (!q || isLoading) return;
    setInput('');
    sendMessage(q, { filterDoc, explainMode: mode });
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
  };

  const handleSuggestion = (p) => sendMessage(p, { filterDoc, explainMode: mode });

  const showSuggestions = messages.length <= 1;

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

      {/* ── Top bar ── */}
      <div style={{
        padding: '11px 20px', borderBottom: `1px solid ${G.border}`,
        display: 'flex', alignItems: 'center', gap: 12, background: G.surface,
        flexShrink: 0,
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15 }}>SOP Chat Assistant</div>
          <div style={{ fontSize: 11, color: G.textMuted }}>
            Grounded exclusively in {documents.length} uploaded SOP{documents.length !== 1 ? 's' : ''}
          </div>
        </div>

        {/* Document filter */}
        <select
          className="input"
          value={filterDoc}
          onChange={(e) => setFilterDoc(e.target.value)}
          style={{ width: 'auto', minWidth: 170, fontSize: 12, padding: '5px 10px' }}
        >
          <option value="all">All Documents</option>
          {documents.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name.replace(/\.(pdf|docx|txt)$/i, '').slice(0, 30)}
            </option>
          ))}
        </select>

        {/* Mode toggle */}
        <div style={{ display: 'flex', gap: 3, background: G.bg, padding: 3, borderRadius: 8, border: `1px solid ${G.border}` }}>
          {['simple', 'technical'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '5px 12px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                cursor: 'pointer', border: 'none', fontFamily: "'DM Sans',sans-serif",
                background: mode === m ? G.gradient : 'transparent',
                color: mode === m ? '#000' : G.textSecondary,
                transition: 'all .2s', textTransform: 'capitalize',
              }}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Clear */}
        <button
          onClick={clearChat}
          title="Clear conversation"
          style={{ background: 'none', border: `1px solid ${G.border}`, borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: G.textMuted, transition: 'all .2s' }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = G.textMuted; e.currentTarget.style.color = G.textPrimary; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.color = G.textMuted; }}
        >
          <Icon name="refresh" size={14} />
        </button>
      </div>

      {/* ── Messages ── */}
      <div style={{ flex: 1, overflow: 'auto', padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
        {messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }} className="fade-in">
            <div style={{
              width: 22, height: 22, borderRadius: 6, background: G.gradient,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 6,
            }}>
              <Icon name="zap" size={11} color="#000" />
            </div>
            <div style={{
              background: G.card, border: `1px solid ${G.border}`,
              borderRadius: '12px 12px 12px 4px', padding: '14px 18px',
            }}>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center', marginBottom: 10 }}>
                {[0, 200, 400].map((delay) => (
                  <div key={delay} style={{
                    width: 6, height: 6, borderRadius: '50%', background: G.accent,
                    animation: `pulse 1.2s ease ${delay}ms infinite`,
                  }} />
                ))}
                <span style={{ fontSize: 12, color: G.textMuted, marginLeft: 6 }}>Searching SOP context…</span>
              </div>
              {[240, 180, 210].map((w, i) => (
                <div key={i} style={{
                  height: 11, borderRadius: 5, marginBottom: i < 2 ? 6 : 0,
                  width: w, background: `linear-gradient(90deg, ${G.card} 25%, ${G.border} 50%, ${G.card} 75%)`,
                  backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite',
                }} />
              ))}
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* ── Suggested prompts ── */}
      {showSuggestions && (
        <div style={{ padding: '0 24px 12px', display: 'flex', gap: 6, flexWrap: 'wrap', flexShrink: 0 }}>
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => handleSuggestion(p)}
              style={{
                padding: '6px 12px', borderRadius: 7, fontSize: 12, fontWeight: 500,
                cursor: 'pointer', border: `1px solid ${G.border}`,
                background: G.card, color: G.textSecondary,
                transition: 'all .2s', fontFamily: "'DM Sans',sans-serif",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = G.accent; e.currentTarget.style.color = G.textPrimary; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.color = G.textSecondary; }}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* ── Input bar ── */}
      <div style={{ padding: '12px 20px', borderTop: `1px solid ${G.border}`, background: G.surface, flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <textarea
            ref={textareaRef}
            className="input"
            placeholder="Ask anything about your SOPs…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            disabled={isLoading}
            style={{ resize: 'none', minHeight: 44, maxHeight: 130, lineHeight: 1.55, paddingTop: 11 }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            style={{
              padding: '11px 16px', borderRadius: 8, border: 'none',
              background: !input.trim() || isLoading ? G.border : G.gradient,
              color: '#000', cursor: !input.trim() || isLoading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              transition: 'all .2s',
            }}
          >
            {isLoading
              ? <div style={{ width: 16, height: 16, border: `2px solid ${G.border}`, borderTopColor: G.accent, borderRadius: '50%', animation: 'spin .7s linear infinite' }} />
              : <Icon name="send" size={15} color={!input.trim() ? G.textMuted : '#000'} />
            }
          </button>
        </div>
        <div style={{ fontSize: 11, color: G.textMuted, marginTop: 6 }}>
          Responses grounded exclusively in uploaded SOPs · {mode === 'simple' ? 'Simple' : 'Technical'} mode · Enter to send
        </div>
      </div>
    </div>
  );
}
