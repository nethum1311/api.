import axios from 'axios';
import { GEMINI_API_KEY, GEMINI_MODEL, SUPUN_API_URL, SUPUN_API_KEY } from '../config';
import { buildShortPrompt } from './aiKnowledge';

// Gemini - Sinhala හොඳට, photos support, conversation history එක්ක
async function askGemini(system, messages) {
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [
      ...(m.images || []).map((d) => {
        const [, mime, data] = d.match(/^data:(image\/[a-z+.-]+);base64,(.+)$/i) || [];
        return mime ? { inline_data: { mime_type: mime, data } } : null;
      }).filter(Boolean),
      { text: m.text || (m.images?.length ? 'Please look at this image.' : ' ') },
    ],
  }));

  const generationConfig = { temperature: 0.6, maxOutputTokens: 4096 };
  if (/2\.5-flash/.test(GEMINI_MODEL)) generationConfig.thinkingConfig = { thinkingBudget: 0 }; // speed

  const r = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    { system_instruction: { parts: [{ text: system }] }, contents, generationConfig },
    { headers: { 'x-goog-api-key': GEMINI_API_KEY, 'Content-Type': 'application/json' }, timeout: 45000 }
  );
  const text = r.data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
  if (!text) throw new Error('Empty Gemini response');
  return text;
}

// Backup - text only
async function askBackup(messages) {
  const history = messages.slice(-6).map((m) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${(m.text || '').slice(0, 600)}`).join('\n');
  const prompt = `${buildShortPrompt()}\n\n${history}\nAssistant:`.slice(-3500);

  const tries = [
    { path: 'api/ai/chatgpt-ai', param: 'q', pick: (d) => d?.result?.response || d?.result },
    { path: 'api/ai/deepseek', param: 'prompt', pick: (d) => d?.result },
  ];
  for (const t of tries) {
    try {
      const r = await axios.get(`${SUPUN_API_URL}/${t.path}`, { params: { [t.param]: prompt, apikey: SUPUN_API_KEY }, timeout: 30000 });
      const out = t.pick(r.data);
      if (typeof out === 'string' && out.trim()) return out.trim();
    } catch (e) {}
  }
  throw new Error('All AI providers failed');
}

export async function askAI(system, messages) {
  const hasImages = messages.some((m) => m.images?.length);
  if (GEMINI_API_KEY) {
    try {
      return { text: await askGemini(system, messages), provider: 'gemini' };
    } catch (e) {
      console.error('Gemini error:', e.response?.data?.error?.message || e.message);
      if (hasImages) throw new Error('IMAGE_FAILED');
    }
  } else if (hasImages) {
    throw new Error('IMAGES_DISABLED');
  }
  return { text: await askBackup(messages), provider: 'backup' };
}
