import { useRef, useState } from 'react';
import Icon from '../components/Icon';
import { G } from '../lib/constants';

export default function Upload({ uploadFiles, uploadProgress, notify }) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFiles = (files) => uploadFiles(files, { onNotification: notify });

  return (
    <div style={{ flex: 1, overflow: 'auto', padding: 28 }}>
      <div className="fade-in" style={{ maxWidth: 680, margin: '0 auto' }}>
        <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 24, fontWeight: 800, marginBottom: 6 }}>
          Upload SOP Document
        </h2>
        <p style={{ color: G.textSecondary, fontSize: 14, marginBottom: 26 }}>
          Supports PDF, DOCX, and TXT. Documents are semantically chunked and indexed in the vector store instantly.
        </p>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => { e.preventDefault(); setDragging(false); handleFiles(Array.from(e.dataTransfer.files)); }}
          onClick={() => !uploadProgress && fileInputRef.current?.click()}
          style={{
            border: `2px dashed ${dragging || uploadProgress ? G.accent : G.border}`,
            borderRadius: 16, padding: '52px 24px',
            marginBottom: 22, cursor: uploadProgress ? 'default' : 'pointer',
            textAlign: 'center', transition: 'all .3s',
            background: dragging ? 'rgba(0,212,255,.04)' : 'transparent',
            animation: dragging ? 'glow 2s infinite' : 'none',
          }}
        >
          <input
            ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" multiple
            style={{ display: 'none' }}
            onChange={(e) => handleFiles(Array.from(e.target.files))}
          />

          {uploadProgress ? (
            <>
              <div style={{
                width: 18, height: 18, border: `2px solid ${G.border}`,
                borderTopColor: G.accent, borderRadius: '50%',
                animation: 'spin .7s linear infinite', margin: '0 auto 16px',
              }} />
              <div style={{ fontWeight: 600, marginBottom: 6 }}>{uploadProgress.name}</div>
              <div style={{ color: G.accent, fontSize: 13, marginBottom: 14 }}>{uploadProgress.stage}</div>
              <div style={{ height: 3, borderRadius: 2, background: G.border, maxWidth: 280, margin: '0 auto', overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 2, background: G.gradient, width: `${uploadProgress.pct}%`, transition: 'width .4s ease' }} />
              </div>
            </>
          ) : (
            <>
              <div style={{ color: G.accent, marginBottom: 14, display: 'flex', justifyContent: 'center' }}>
                <Icon name="upload" size={38} />
              </div>
              <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>Drop files here or click to browse</div>
              <div style={{ color: G.textMuted, fontSize: 13 }}>PDF · DOCX · TXT &nbsp;·&nbsp; Multiple files supported</div>
            </>
          )}
        </div>

        {/* Pipeline steps */}
        <div style={{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 12, padding: 20 }}>
          <h4 style={{ fontSize: 12, fontWeight: 600, color: G.textSecondary, textTransform: 'uppercase', letterSpacing: '.07em', marginBottom: 16 }}>
            Processing Pipeline
          </h4>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { step: '1', label: 'Text Extraction',   desc: 'PDF.js for PDFs, Mammoth for DOCX, native for TXT' },
              { step: '2', label: 'Semantic Chunking', desc: 'Split by headings & 400-word size limit' },
              { step: '3', label: 'TF-IDF Embedding',  desc: 'Smoothed IDF vectors per chunk' },
              { step: '4', label: 'Vector Indexing',   desc: 'Cosine-similarity in-memory store' },
            ].map((s) => (
              <div key={s.step} style={{ display: 'flex', gap: 10 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 6, flexShrink: 0, marginTop: 1,
                  background: G.gradient, color: '#000',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 800,
                }}>{s.step}</div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: G.textMuted, marginTop: 2 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
