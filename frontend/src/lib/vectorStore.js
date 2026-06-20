import { STOPWORDS } from './constants';

/**
 * In-memory TF-IDF vector store with cosine similarity search.
 * Suitable for client-side RAG with up to ~500 chunks / ~5 documents.
 * For larger corpora, replace with a server-side pgvector / Pinecone solution.
 */
export class VectorStore {
  constructor() {
    this.chunks = [];   // { ...chunkData, embedding: {word: tfidf} }
    this.idf = {};      // inverse document frequency per word
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  /** Add an array of chunks and rebuild the full index. */
  addChunks(newChunks) {
    this.chunks.push(...newChunks.map((c) => ({ ...c, embedding: null })));
    this._buildIndex();
  }

  /** Remove all chunks belonging to a given file and rebuild the index. */
  removeChunks(fileName) {
    this.chunks = this.chunks.filter((c) => c.fileName !== fileName);
    this._buildIndex();
  }

  /** Return the total number of indexed chunks. */
  get size() {
    return this.chunks.length;
  }

  /**
   * Semantic search over the index.
   *
   * @param {string}        query   - Natural-language query
   * @param {number}        topK    - Maximum results to return
   * @param {Function|null} filterFn - Optional (chunk) => boolean filter
   * @returns {{ chunk, score }[]}
   */
  search(query, topK = 6, filterFn = null) {
    if (this.chunks.length === 0) return [];

    const queryVec = this._tfidf(this._termFreq(this._tokenize(query)));
    let candidates = filterFn ? this.chunks.filter(filterFn) : this.chunks;

    return candidates
      .map((chunk) => ({ chunk, score: this._cosineSim(queryVec, chunk.embedding) }))
      .filter((r) => r.score > 0.001)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  // ── Private helpers ────────────────────────────────────────────────────────

  _tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w));
  }

  _termFreq(tokens) {
    const freq = {};
    for (const t of tokens) freq[t] = (freq[t] || 0) + 1;
    return freq;
  }

  _tfidf(freq) {
    const total = Object.values(freq).reduce((s, v) => s + v, 0) || 1;
    const vec = {};
    for (const [w, c] of Object.entries(freq)) {
      vec[w] = (c / total) * (this.idf[w] || 1);
    }
    return vec;
  }

  _cosineSim(a, b) {
    if (!a || !b) return 0;
    let dot = 0, normA = 0, normB = 0;
    for (const [k, v] of Object.entries(a)) {
      if (b[k]) dot += v * b[k];
      normA += v * v;
    }
    for (const v of Object.values(b)) normB += v * v;
    return normA && normB ? dot / (Math.sqrt(normA) * Math.sqrt(normB)) : 0;
  }

  _buildIndex() {
    if (this.chunks.length === 0) { this.idf = {}; return; }

    // Per-chunk term frequency
    const tfMaps = this.chunks.map((chunk) =>
      this._termFreq(this._tokenize(chunk.text + ' ' + chunk.heading))
    );

    // Document frequency
    const df = {};
    for (const tf of tfMaps) {
      for (const w of Object.keys(tf)) df[w] = (df[w] || 0) + 1;
    }

    // IDF
    const N = this.chunks.length;
    this.idf = {};
    for (const [w, d] of Object.entries(df)) {
      this.idf[w] = Math.log((N + 1) / (d + 1)) + 1; // smoothed IDF
    }

    // Assign embeddings
    for (let i = 0; i < this.chunks.length; i++) {
      this.chunks[i].embedding = this._tfidf(tfMaps[i]);
    }
  }
}
