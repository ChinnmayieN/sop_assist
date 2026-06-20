import Icon from '../components/Icon';
import { G } from '../lib/constants';
import { formatDate, formatBytes } from '../lib/utils';

export default function Dashboard({ documents, totalChunks, messages, setPage, sendMessage }) {
  const departments = new Set(documents.map((d) => d.department)).size;
  const userMsgCount = messages.filter((m) => m.role === 'user').length;

  const quickActions = [
    { label: 'What is the P1 escalation process?', icon: 'zap',   q: 'What is the escalation process for P1 incidents?' },
    { label: 'Summarize the onboarding SOP',        icon: 'book',  q: 'Summarize the employee onboarding process' },
    { label: 'Who approves new hire access?',        icon: 'info',  q: 'Who approves system access for new hires?' },
    { label: 'IT incident contact details',          icon: 'search',q: 'What are the contact details for IT incident escalation?' },
  ];

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 28 }}>
      <div className="fade-in">
        {/* Header */}
        <div style={{ marginBottom: 26 }}>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, letterSpacing: '-.02em' }}>
            Welcome back
            <span style={{ background: G.gradient, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>.</span>
          </h1>
          <p style={{ color: G.textSecondary, fontSize: 14, marginTop: 4 }}>
            {documents.length} SOP{documents.length !== 1 ? 's' : ''} indexed · {totalChunks} semantic chunks in vector store
          </p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'SOPs Indexed',    value: documents.length, icon: 'book',      color: G.accent  },
            { label: 'Vector Chunks',   value: totalChunks,      icon: 'layers',    color: G.green   },
            { label: 'Questions Asked', value: userMsgCount,     icon: 'chat',      color: G.amber   },
            { label: 'Departments',     value: departments,      icon: 'dashboard', color: G.purple  },
          ].map((s) => (
            <div key={s.label} style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 10, padding: '16px 18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Syne',sans-serif", color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: G.textSecondary, marginTop: 2 }}>{s.label}</div>
                </div>
                <div style={{ color: s.color, opacity: .7 }}><Icon name={s.icon} size={18} /></div>
              </div>
            </div>
          ))}
        </div>

        {/* Recent docs + Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16 }}>
          {/* Recent docs */}
          <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 12, padding: 20 }}>
            <h3 style={{ fontSize: 12, fontWeight: 600, color: G.textSecondary, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>
              Recent Documents
            </h3>
            {documents.length === 0 ? (
              <div style={{ color: G.textMuted, fontSize: 13, padding: '20px 0', textAlign: 'center' }}>
                No documents yet.{' '}
                <span style={{ color: G.accent, cursor: 'pointer' }} onClick={() => setPage('upload')}>
                  Upload your first SOP →
                </span>
              </div>
            ) : (
              [...documents].reverse().slice(0, 5).map((doc) => (
                <div key={doc.id} className="slide-in" style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 0', borderBottom: `1px solid ${G.border}`,
                }}>
                  <div style={{ color: G.accent }}><Icon name="file" size={14} /></div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {doc.name}
                    </div>
                    <div style={{ fontSize: 11, color: G.textMuted }}>
                      {doc.department} · {doc.chunks} chunks · {formatDate(doc.uploadDate)}
                    </div>
                  </div>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 3,
                    padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500,
                    background: 'rgba(0,255,148,.08)', color: G.green,
                    fontFamily: "'JetBrains Mono',monospace",
                  }}>
                    <Icon name="check" size={10} color={G.green} /> ready
                  </span>
                </div>
              ))
            )}
          </div>

          {/* Quick actions */}
          <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 12, padding: 20 }}>
            <h3 style={{ fontSize: 12, fontWeight: 600, color: G.textSecondary, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 14 }}>
              Quick Actions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {quickActions.map((a) => (
                <button
                  key={a.label}
                  onClick={() => { setPage('chat'); setTimeout(() => sendMessage(a.q), 80); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '9px 12px', borderRadius: 8, fontSize: 12, fontWeight: 500,
                    cursor: 'pointer', border: `1px solid ${G.border}`,
                    background: G.surface, color: G.textSecondary,
                    textAlign: 'left', transition: 'all .2s', fontFamily: "'DM Sans',sans-serif",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = G.accent; e.currentTarget.style.color = G.textPrimary; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.color = G.textSecondary; }}
                >
                  <Icon name={a.icon} size={13} color={G.accent} />
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
