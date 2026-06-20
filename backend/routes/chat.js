const express = require('express');
const router  = express.Router();

// ── Debug route — visit http://localhost:4000/api/debug to check config ───────
router.get('/debug', (req, res) => {
  const provider = process.env.AI_PROVIDER || 'gemini';
  const keys = {
    AI_PROVIDER:   provider,
    GEMINI_KEY:    process.env.GEMINI_API_KEY    ? '✅ set (' + process.env.GEMINI_API_KEY.slice(0,8) + '...)' : '❌ missing',
    GROQ_KEY:      process.env.GROQ_API_KEY      ? '✅ set (' + process.env.GROQ_API_KEY.slice(0,8)   + '...)' : '❌ missing',
    ANTHROPIC_KEY: process.env.ANTHROPIC_API_KEY ? '✅ set (' + process.env.ANTHROPIC_API_KEY.slice(0,8) + '...)' : '❌ missing',
  };
  res.json(keys);
});

// ── Provider implementations ──────────────────────────────────────────────────

async function callGemini(body) {
  const fetch  = (await import('node-fetch')).default;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in backend/.env');

  const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
  const systemParts = body.system ? [{ text: body.system }] : [];
  const contents = body.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const geminiBody = {
    ...(systemParts.length && { system_instruction: { parts: systemParts } }),
    contents,
    generationConfig: { maxOutputTokens: body.max_tokens || 1024, temperature: 0.2 },
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res  = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(geminiBody),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Gemini error: ${data.error?.message || JSON.stringify(data)}`);

  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  return { content: [{ type: 'text', text }] };
}

async function callGroq(body) {
  const fetch  = (await import('node-fetch')).default;
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error('GROQ_API_KEY is not set in backend/.env');

  const model = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
  const messages = [];
  if (body.system) messages.push({ role: 'system', content: body.system });
  messages.push(...body.messages.map((m) => ({ role: m.role, content: m.content })));

  const res  = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({ model, messages, max_tokens: body.max_tokens || 1024, temperature: 0.2 }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Groq error: ${data.error?.message || JSON.stringify(data)}`);

  const text = data.choices?.[0]?.message?.content || '';
  return { content: [{ type: 'text', text }] };
}

async function callAnthropic(body) {
  const fetch  = (await import('node-fetch')).default;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set in backend/.env');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Anthropic error: ${data.error?.message || JSON.stringify(data)}`);
  return data;
}

// ── Main chat route ───────────────────────────────────────────────────────────

router.post('/chat', async (req, res, next) => {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  try {
    let data;
    if      (provider === 'groq')      data = await callGroq(req.body);
    else if (provider === 'anthropic') data = await callAnthropic(req.body);
    else                               data = await callGemini(req.body);
    res.json(data);
  } catch (err) {
    console.error('❌ API Error:', err.message);
    res.status(500).json({ error: { message: err.message } });
  }
});

module.exports = router;