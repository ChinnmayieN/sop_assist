import Icon from './Icon';
import { G } from '../lib/constants';

const NAV_ITEMS = [
  { id: 'dashboard', icon: 'dashboard', label: 'Dashboard' },
  { id: 'chat',      icon: 'chat',      label: 'AI Chat'    },
  { id: 'upload',    icon: 'upload',    label: 'Upload SOP' },
  { id: 'manage',    icon: 'doc',       label: 'Manage SOPs'},
];

export default function Sidebar({ page, setPage, documents, totalChunks }) {
  return (
    <aside style={{
      width: 224, flexShrink: 0,
      background: G.surface,
      borderRight: `1px solid ${G.border}`,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Logo */}
      <div style={{ padding: '20px 16px 16px', borderBottom: `1px solid ${G.border}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: G.gradient,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name="layers" size={16} color="#000" />
          </div>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 15, letterSpacing: '-.01em' }}>
              SOP·AI
            </div>
            <div style={{ fontSize: 10, color: G.textMuted }}>Document Intelligence</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding: '12px 10px', flex: 1 }}>
        {NAV_ITEMS.map((item) => (
          <div
            key={item.id}
            className={`nav-item ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            <Icon name={item.icon} size={15} />
            <span>{item.label}</span>
            {item.id === 'chat' && documents.length > 0 && (
              <span style={{
                marginLeft: 'auto',
                background: G.accent, color: '#000',
                borderRadius: 10, padding: '1px 6px',
                fontSize: 10, fontWeight: 700,
              }}>
                {documents.length}
              </span>
            )}
          </div>
        ))}
      </nav>

      {/* Vector DB stats */}
      <div style={{ padding: '14px', borderTop: `1px solid ${G.border}` }}>
        <div style={{ fontSize: 11, color: G.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.05em' }}>
          Vector DB
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: G.textSecondary }}>{documents.length} SOPs</span>
          <span style={{ fontSize: 12, color: G.accent, fontFamily: "'JetBrains Mono', monospace" }}>
            {totalChunks} chunks
          </span>
        </div>
        <div style={{ height: 3, borderRadius: 2, background: G.border, overflow: 'hidden' }}>
          <div style={{
            height: '100%', borderRadius: 2,
            background: G.gradient,
            width: `${Math.min(documents.length * 15, 100)}%`,
            transition: 'width .5s ease',
          }} />
        </div>
      </div>
    </aside>
  );
}
