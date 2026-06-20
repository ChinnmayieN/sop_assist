const MODEL   = 'claude-sonnet-4-20250514';
const MAX_TOK = 1024;

export async function callClaude(messages, systemPrompt, signal) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: MAX_TOK,
      system: systemPrompt,
      messages,
    }),
    signal,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  return data.content.map((b) => b.text || '').join('');
}

/**
 * Generate follow-up questions that are GUARANTEED to be answerable
 * because they are derived directly from the retrieved chunks.
 *
 * @param {string} question       - What the user asked
 * @param {string} answer         - What the AI answered
 * @param {Array}  contextChunks  - The actual retrieved SOP chunks used to answer
 * @param {AbortSignal} signal
 */
export async function generateFollowUps(question, answer, contextChunks, signal) {
  // Build a compact summary of what the chunks actually contain
  const chunkSummary = contextChunks
    .slice(0, 4)
    .map((c, i) => `[CHUNK ${i + 1}] Section: "${c.heading}"\n${c.text.slice(0, 300)}`)
    .join('\n\n---\n\n');

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 300,
      system: `You generate follow-up questions for an SOP chatbot.

CRITICAL RULE: Every follow-up question you generate MUST be directly answerable using the SOP CHUNKS provided. Do not suggest questions about topics not present in the chunks.

Your follow-ups should:
1. Be specific to what IS in the chunks — pick out details, names, timelines, contacts, steps that were not covered in the main answer
2. Help the user explore related parts of the SAME topic they asked about
3. Be written as natural user questions ("What happens if...", "Who do I...", "How long...")
4. Be SHORT — max 12 words
5. Be 3 questions covering different aspects visible in the chunks

Reply with ONLY a raw JSON array of 3 strings. No markdown, no explanation.`,
      messages: [
        {
          role: 'user',
          content: `User asked: "${question}"

Answer already given: "${answer.slice(0, 400)}"

SOP content available to answer follow-ups:
${chunkSummary}

Generate 3 follow-up questions that can be answered from the SOP content above and were NOT already covered in the answer.`
        }
      ],
    }),
    signal,
  });

  if (!response.ok) return [];
  const data = await response.json();
  const text = data.content?.map(b => b.text || '').join('') || '[]';
  try {
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
  } catch {
    return [];
  }
}

export function buildSystemPrompt(contextText, mode) {
  const modeInstruction =
    mode === 'simple'
      ? 'Use plain, simple language. Avoid jargon. Use short bullet points. Explain as if to someone with no technical background.'
      : 'Use precise technical language appropriate for professionals. Include specific steps, names, timelines, and contact details exactly as written in the SOPs.';

  return `You are a strict SOP Assistant. Your ONLY job is to answer questions using the SOURCE CONTEXT provided below.

ABSOLUTE RULES:
1. Answer ONLY from the SOURCE CONTEXT. Never use outside knowledge.
2. If the answer is not present in the sources, respond with exactly:
   "I could not find this information in the uploaded SOP documents."
3. Always reference sources using [SOURCE N] inline in your response.
4. Quote exact names, contacts, times, and steps from the documents when relevant.
5. Never fabricate, infer, or guess beyond what is written.
6. ${modeInstruction}
7. Structure procedural answers as numbered steps.

SOURCE CONTEXT:
${contextText}`;
}