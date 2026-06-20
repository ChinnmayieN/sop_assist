import { useState } from 'react';
import Icon from './Icon';
import { G } from '../lib/constants';

function highlightText(chunkText, answerText) {
  if (!answerText || !chunkText) return [{ text: chunkText, highlighted: false }];
  const answerLower = answerText.toLowerCase();
  const sentences   = chunkText.split(/(?<=[.!?])\s+|(?<=\n)/);
  return sentences
    .filter(s => s.trim())
    .map(sentence => {
      const words      = sentence.toLowerCase().split(/\s+/).filter(w => w.length > 3);
      const matchCount = words.filter(w => answerLower.includes(w)).length;
      const ratio      = words.length > 0 ? matchCount / words.length : 0;
      return { text: sentence, highlighted: ratio > 0.45 };
    });
}

function SourceModal({ chunk, answer, onClose }) {
  const parts = highlightText(chunk.text, answer);
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="fade-in"
        style={{
          background: G.card, border: `1px solid ${G.border}`,
          borderRadius: 14, width: '100%', maxWidth: 720,
          maxHeight: '82vh', display: 'flex', flexDirection: 'column',
          boxShadow: '0 24px 64px rgba(0,0,0,.6)',
        }}
      >
        <div style={{ padding: '16px 20px', borderBottom: `1px solid ${G.border}`, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: G.accent, marginBottom: 4 }}>
              {chunk.heading}
            </div>
            <div style={{ fontSize: 12, color: G.textMuted }}>
              {chunk.fileName} &nbsp;·&nbsp; Page {chunk.pageNumber} &nbsp;·&nbsp; {chunk.wordCount} words
            </div>
          </div>
          <button onClick={onClose} style={{ background: G.surface, border: `1px solid ${G.border}`, borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: G.textMuted }}>
            <Icon name="x" size={14} />
          </button>
        </div>

        <div style={{ padding: '10px 20px', borderBottom: `1px solid ${G.border}`, display: 'flex', alignItems: 'center', gap: 16, fontSize: 12 }}>
          <span style={{ color: G.textMuted }}>Legend:</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: 'rgba(0,212,255,.25)', border: '1px solid rgba(0,212,255,.5)' }} />
            <span style={{ color: G.textSecondary }}>Used in answer</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ display: 'inline-block', width: 12, height: 12, borderRadius: 2, background: G.surface, border: `1px solid ${G.border}` }} />
            <span style={{ color: G.textSecondary }}>Additional context</span>
          </span>
        </div>

        <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
          <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 13.5, lineHeight: 1.85, color: G.textSecondary }}>
            {parts.map((part, i) => (
              <span key={i} style={{
                background:   part.highlighted ? 'rgba(0,212,255,.15)' : 'transparent',
                borderBottom: part.highlighted ? '2px solid rgba(0,212,255,.5)' : 'none',
                borderRadius: part.highlighted ? '3px' : '0',
                padding:      part.highlighted ? '1px 3px' : '0',
                color:        part.highlighted ? G.textPrimary : G.textSecondary,
                display: 'inline',
              }}>
                {part.text}{' '}
              </span>
            ))}
          </div>
        </div>

        <div style={{ padding: '12px 20px', borderTop: `1px solid ${G.border}`, fontSize: 11, color: G.textMuted, textAlign: 'center' }}>
          Highlighted sentences were used to generate the answer above
        </div>
      </div>
    </div>
  );
}

function RichText({ content }) {
  return (
    <div>
      {content.split('\n').map((line, i) => {
        if (/^\*\*.+\*\*$/.test(line.trim()))
          return <div key={i} style={{ fontWeight: 700, marginTop: i > 0 ? 8 : 0 }}>{line.trim().slice(2, -2)}</div>;
        if (line.includes('**')) {
          const parts = line.split(/\*\*(.+?)\*\*/g);
          return <p key={i} style={{ margin: i > 0 ? '4px 0 0' : 0 }}>{parts.map((p, j) => j % 2 === 1 ? <strong key={j}>{p}</strong> : p)}</p>;
        }
        if (line.startsWith('• ') || line.startsWith('- '))
          return <div key={i} style={{ display: 'flex', gap: 7, marginTop: 3 }}><span style={{ color: G.accent }}>•</span><span>{line.slice(2)}</span></div>;
        if (/^\d+\.\s/.test(line)) {
          const [num, ...rest] = line.split('. ');
          return <div key={i} style={{ display: 'flex', gap: 7, marginTop: 3 }}><span style={{ color: G.accent, minWidth: 18, fontFamily: "'JetBrains Mono',monospace", fontSize: 12 }}>{num}.</span><span>{rest.join('. ')}</span></div>;
        }
        if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
        return <p key={i} style={{ margin: i > 0 ? '4px 0 0' : 0 }}>{line}</p>;
      })}
    </div>
  );
}

export default function MessageBubble({ msg, onFollowUp }) {
  const [openChunk, setOpenChunk] = useState(null);
  const isUser = msg.role === 'user';

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: isUser ? 'flex-end' : 'flex-start' }}>

        {/* Bot label */}
        {!isUser && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 5 }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: G.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="zap" size={11} color="#000" />
            </div>
            <span style={{ fontSize: 11, color: G.textMuted, fontFamily: "'JetBrains Mono',monospace" }}>SOP·AI</span>
          </div>
        )}

        {/* Bubble */}
        <div style={{
          maxWidth: '82%', padding: '12px 16px', fontSize: 14, lineHeight: 1.65,
          background: isUser ? 'rgba(0,212,255,.1)' : G.card,
          border: `1px solid ${isUser ? 'rgba(0,212,255,.25)' : G.border}`,
          borderRadius: isUser ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
        }}>
          <RichText content={msg.content} />
        </div>

        {/* Citations */}
        {msg.citations?.length > 0 && (
          <div style={{ maxWidth: '82%', marginTop: 8 }}>
            <div style={{ fontSize: 10, color: G.textMuted, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '.06em' }}>
              Sources — click to view highlighted excerpt
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {msg.citations.map((c, ci) => {
                const isOpen = openChunk?.id === c.id;
                return (
                  <span
                    key={ci}
                    onClick={() => setOpenChunk(isOpen ? null : c)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      padding: '4px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer',
                      background: isOpen ? 'rgba(0,212,255,.2)' : 'rgba(0,212,255,.07)',
                      border: `1px solid ${isOpen ? G.accent : 'rgba(0,212,255,.2)'}`,
                      color: G.accent, fontFamily: "'JetBrains Mono',monospace", transition: 'all .2s',
                    }}
                  >
                    <Icon name="quote" size={10} color={G.accent} />
                    {c.fileName.replace(/\.(pdf|docx|txt)$/i, '').slice(0, 20)}… · §{(c.heading || '').slice(0, 20)}
                    <span style={{ marginLeft: 3, fontSize: 10, background: 'rgba(0,212,255,.2)', borderRadius: 3, padding: '0 4px' }}>
                      view ↗
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Follow-up questions ── */}
        {!isUser && msg.followUps && msg.followUps.length > 0 && (
          <div style={{ maxWidth: '90%', marginTop: 12 }}>
            <div style={{ fontSize: 10, color: G.textMuted, marginBottom: 7, textTransform: 'uppercase', letterSpacing: '.06em' }}>
              Ask a follow-up
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {msg.followUps.map((q, i) => (
                <button
                  key={i}
                  onClick={() => onFollowUp && onFollowUp(q)}
                  style={{
                    padding: '8px 14px', borderRadius: 8, fontSize: 13, fontWeight: 400,
                    cursor: 'pointer', border: `1px solid ${G.border}`,
                    background: G.surface, color: G.textSecondary,
                    fontFamily: "'DM Sans',sans-serif", transition: 'all .2s',
                    textAlign: 'left', display: 'flex', alignItems: 'center', gap: 8,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = G.accent;
                    e.currentTarget.style.color = G.textPrimary;
                    e.currentTarget.style.background = 'rgba(0,212,255,.06)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = G.border;
                    e.currentTarget.style.color = G.textSecondary;
                    e.currentTarget.style.background = G.surface;
                  }}
                >
                  <span style={{ color: G.accent, fontSize: 12, fontWeight: 600 }}>↩</span>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Timestamp */}
        <div style={{ fontSize: 10, color: G.textMuted, marginTop: 5, textAlign: isUser ? 'right' : 'left' }}>
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>

      {/* Source modal */}
      {openChunk && (
        <SourceModal chunk={openChunk} answer={msg.content} onClose={() => setOpenChunk(null)} />
      )}
    </>
  );
}