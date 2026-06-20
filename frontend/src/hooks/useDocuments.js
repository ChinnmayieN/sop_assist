import { useState, useCallback, useRef } from 'react';
import { generateId, extractTextFromFile } from '../lib/utils';
import { chunkDocument } from '../lib/chunker';
import { VectorStore } from '../lib/vectorStore';
import { DEMO_SOPS } from '../lib/constants';

/**
 * Central hook that manages:
 *  - the document registry (metadata list)
 *  - the shared VectorStore instance
 *  - upload + deletion logic
 */
export function useDocuments() {
  const storeRef = useRef(new VectorStore());
  const [documents, setDocuments] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(null); // { name, stage, pct }
  const [initialized, setInitialized] = useState(false);

  // ── Load demo SOPs once ────────────────────────────────────────────────────
  const initDemos = useCallback(() => {
    if (initialized) return;
    setInitialized(true);

    const loaded = [];
    for (const demo of DEMO_SOPS) {
      const meta = { sopType: demo.sopType, department: demo.department, version: demo.version };
      const chunks = chunkDocument(demo.content, demo.name, meta);
      storeRef.current.addChunks(chunks);
      loaded.push({
        id: generateId(),
        name: demo.name,
        ...meta,
        uploadDate: new Date().toISOString(),
        size: demo.content.length,
        chunks: chunks.length,
        status: 'ready',
        isDemo: true,
      });
    }
    setDocuments(loaded);
  }, [initialized]);

  // ── Upload files ───────────────────────────────────────────────────────────
  const uploadFiles = useCallback(async (files, { onNotification } = {}) => {
    const notify = onNotification || (() => {});

    for (const file of Array.from(files)) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'docx', 'txt'].includes(ext)) {
        notify(`Unsupported file type: .${ext}`, 'error');
        continue;
      }

      setUploadProgress({ name: file.name, stage: 'Extracting text…', pct: 10 });
      try {
        const text = await extractTextFromFile(file);

        setUploadProgress({ name: file.name, stage: 'Semantic chunking…', pct: 38 });
        await tick(250);

        const meta = { sopType: 'General', department: 'Unknown', version: '1.0' };
        const chunks = chunkDocument(text, file.name, meta);

        setUploadProgress({ name: file.name, stage: 'Building vector index…', pct: 68 });
        await tick(300);

        storeRef.current.addChunks(chunks);

        setUploadProgress({ name: file.name, stage: 'Finalising…', pct: 92 });
        await tick(200);

        const doc = {
          id: generateId(),
          name: file.name,
          ...meta,
          uploadDate: new Date().toISOString(),
          size: file.size,
          chunks: chunks.length,
          status: 'ready',
          isDemo: false,
        };
        setDocuments((prev) => [...prev, doc]);
        notify(`✓ ${file.name} processed — ${chunks.length} chunks indexed`);
      } catch (err) {
        notify(`Failed to process "${file.name}": ${err.message}`, 'error');
      } finally {
        setUploadProgress(null);
      }
    }
  }, []);

  // ── Delete a document ──────────────────────────────────────────────────────
  const deleteDocument = useCallback((docId, { onNotification } = {}) => {
    setDocuments((prev) => {
      const doc = prev.find((d) => d.id === docId);
      if (doc) {
        storeRef.current.removeChunks(doc.name);
        onNotification?.(`"${doc.name}" removed`);
      }
      return prev.filter((d) => d.id !== docId);
    });
  }, []);

  return {
    documents,
    vectorStore: storeRef.current,
    uploadProgress,
    uploadFiles,
    deleteDocument,
    initDemos,
    totalChunks: documents.reduce((s, d) => s + d.chunks, 0),
  };
}

// tiny helper to keep the progress UI from flickering past too fast
function tick(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
