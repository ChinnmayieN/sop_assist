import { useState } from 'react';
import Icon from '../components/Icon';
import { G } from '../lib/constants';
import { formatDate, formatBytes } from '../lib/utils';

export default function Manage({ documents, deleteDocument, setPage, notify }) {
  const [search, setSearch] = useState('');

  const filtered = documents.filter(
    (d) =>
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.department.toLowerCase().includes(search.toLowerCase()) ||
      d.sopType.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 28 }}>
      <div className="fade-in">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 800, flex: 1 }}>Manage SOPs</h2>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
              <Icon name="search" size={13} color={G.textMuted} />
            </span>
            <input
              className="input"
              placeholder="Search…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: 32, width: 200 }}
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setPage('upload')}
          >
            <Icon name="upload" size={13} color="#000" /> Upload New
          </button>
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0', color: G.textMuted }}>
            <Icon name="doc" size={34} color={G.textMuted} />
            <div style={{ marginTop: 12, fontSize: 14 }}>
              {documents.length === 0 ? 'No documents yet.' : 'No results for your search.'}
            </div>
            {documents.length === 0 && (
              <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setPage('upload')}>
                <Icon name="upload" size={13} color="#000" /> Upload your first SOP
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((doc) => (
              <div key={doc.id} className="card fade-in" style={{ padding: '15px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Icon */}
                <div style={{
                  width: 42, height: 42, borderRadius: 9, flexShrink: 0,
                  background: 'rgba(0,212,255,.08)', border: `1px solid rgba(0,212,255,.18)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon name="doc" size={18} color={G.accent} />
                </div>

                {/* Meta */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {doc.name}
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12, color: G.textMuted }}>{doc.department}</span>
                    <span style={{ fontSize: 12, color: G.textMuted }}>·</span>
                    <span style={{ fontSize: 12, color: G.textMuted }}>v{doc.version}</span>
                    <span style={{ fontSize: 12, color: G.textMuted }}>·</span>
                    <span style={{ fontSize: 12, color: G.textMuted }}>{formatDate(doc.uploadDate)}</span>
                    {doc.size && (
                      <>
                        <span style={{ fontSize: 12, color: G.textMuted }}>·</span>
                        <span style={{ fontSize: 12, color: G.textMuted }}>{formatBytes(doc.size)}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Badges */}
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace", background: 'rgba(0,255,148,.08)', color: G.green }}>
                    {doc.chunks} chunks
                  </span>
                  <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace", background: 'rgba(0,212,255,.08)', color: G.accent }}>
                    {doc.sopType}
                  </span>
                  {doc.isDemo && (
                    <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 500, fontFamily: "'JetBrains Mono',monospace", background: 'rgba(255,184,0,.08)', color: G.amber }}>
                      demo
                    </span>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button
                    title="Chat with this SOP"
                    onClick={() => setPage('chat')}
                    style={{ background: 'none', border: `1px solid ${G.border}`, borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: G.textMuted, transition: 'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = G.accent; e.currentTarget.style.color = G.accent; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.color = G.textMuted; }}
                  >
                    <Icon name="chat" size={13} />
                  </button>
                  <button
                    title="Delete"
                    onClick={() => deleteDocument(doc.id, { onNotification: notify })}
                    style={{ background: 'none', border: `1px solid ${G.border}`, borderRadius: 7, padding: '6px 8px', cursor: 'pointer', color: G.textMuted, transition: 'all .2s' }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = G.red; e.currentTarget.style.color = G.red; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = G.border; e.currentTarget.style.color = G.textMuted; }}
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
