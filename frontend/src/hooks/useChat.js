import { useState, useCallback, useRef } from 'react';
import { generateId } from '../lib/utils';
import { callClaude, buildSystemPrompt, generateFollowUps } from '../lib/claudeApi';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hello! I'm your SOP Assistant. I answer questions **exclusively** from your uploaded Standard Operating Procedures — no hallucinations, always cited.\n\nI currently have **2 demo SOPs** loaded:\n• IT Incident Response SOP v2.1\n• Employee Onboarding SOP v3.0\n\nHow can I help you today?",
  citations: [],
  followUps: [],
  timestamp: new Date(),
};

export function useChat(vectorStore) {
  const [messages, setMessages]   = useState([WELCOME_MESSAGE]);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef                  = useRef(null);

  const sendMessage = useCallback(
    async (text, { filterDoc = 'all', explainMode = 'technical' } = {}) => {
      const q = text.trim();
      if (!q || isLoading) return;

      const userMsg = { id: generateId(), role: 'user', content: q, timestamp: new Date() };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      abortRef.current?.abort();
      abortRef.current = new AbortController();

      try {
        // 1. Retrieve relevant chunks
        const filterFn     = filterDoc !== 'all' ? (c) => c.fileName === filterDoc : null;
        const results      = vectorStore.search(q, 6, filterFn);

        if (results.length === 0) {
          setMessages((prev) => [...prev, noContextMsg('I could not find this information in the uploaded SOP documents.')]);
          setIsLoading(false);
          return;
        }

        // 2. Build context for the AI
        const contextBlocks = results.map((r, i) => ({ idx: i + 1, chunk: r.chunk }));
        const contextText   = contextBlocks
          .map(b => `[SOURCE ${b.idx}] File: ${b.chunk.fileName} | Section: ${b.chunk.heading} | Page: ${b.chunk.pageNumber}\n${b.chunk.text}`)
          .join('\n\n---\n\n');

        // 3. Build messages
        const systemPrompt = buildSystemPrompt(contextText, explainMode);
        const history      = messages
          .filter(m => m.id !== 'welcome')
          .slice(-8)
          .map(m => ({ role: m.role, content: m.content }));
        const apiMessages  = [...history, { role: 'user', content: q }];

        // 4. Generate main answer
        const reply = await callClaude(apiMessages, systemPrompt, abortRef.current.signal);

        // 5. Parse citations
        const citedIdxs = [...new Set([...reply.matchAll(/\[SOURCE (\d+)\]/g)].map(m => parseInt(m[1], 10) - 1))];
        const citations  = citedIdxs
          .filter(i => i >= 0 && i < contextBlocks.length)
          .map(i => contextBlocks[i].chunk);

        // 6. Clean display text
        const displayText = reply
          .replace(/\[SOURCE \d+\](,\s*|\s+and\s+|\s*)/g, '')
          .replace(/According to\s*,?\s*,/g, 'According to the SOP,')
          .replace(/ {2,}/g, ' ')
          .trim();

        // 7. Show answer immediately
        const msgId = generateId();
        setMessages((prev) => [...prev, {
          id: msgId,
          role: 'assistant',
          content: displayText || reply,
          citations,
          followUps: [],
          timestamp: new Date(),
        }]);

        setIsLoading(false);

        // 8. Generate follow-ups using the SAME chunks — guaranteed answerable
        const retrievedChunks = contextBlocks.map(b => b.chunk);
        generateFollowUps(q, displayText, retrievedChunks)
          .then(followUps => {
            if (followUps && followUps.length > 0) {
              setMessages(prev => prev.map(m =>
                m.id === msgId ? { ...m, followUps } : m
              ));
            }
          })
          .catch(err => console.warn('Follow-up generation failed:', err));

      } catch (err) {
        setIsLoading(false);
        if (err.name !== 'AbortError') {
          setMessages((prev) => [...prev, noContextMsg(`Error: ${err.message}. Please check your API connection and try again.`)]);
        }
      }
    },
    [messages, isLoading, vectorStore]
  );

  const clearChat = useCallback(() => {
    abortRef.current?.abort();
    setMessages([WELCOME_MESSAGE]);
    setIsLoading(false);
  }, []);

  return { messages, isLoading, sendMessage, clearChat };
}

function noContextMsg(content) {
  return { id: generateId(), role: 'assistant', content, citations: [], followUps: [], timestamp: new Date() };
}