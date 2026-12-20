// Serverless function: turns a topic into slide JSON using Google's Gemini API (free tier).
// Your key lives ONLY here, as the GEMINI_API_KEY environment variable.
const MODEL = 'gemini-3.8-flash'; // a model listed as free on Google's pricing page

function extractText(data) {
  if (typeof data.output_text === 'string') return data.output_text;
  const steps = Array.isArray(data.steps) ? data.steps : [];
  for (let i = steps.length - 1; i >= 0; i--) {
    const c = steps[i] && steps[i].content;
    if (Array.isArray(c)) {
      const t = c.map(p => (p && p.text) || '').join('');
      if (t) return t;
    }
  }
  return '';
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const b = req.body || {};
  const topic = String(b.topic || '').trim().slice(0, 200);
  const notes = String(b.notes || '').trim().slice(0, 500);
  const who = b.who === 'Student' ? 'student' : 'teacher';
  const n = [5, 8, 10].includes(Number(b.n)) ? Number(b.n) : 8;
  if (!topic) return res.status(400).json({ error: 'Topic required' });

  const prompt =
    `Draft a PowerPoint for a ${who}. Topic: ${topic}. Number of slides: exactly ${n} ` +
    `(slide 1 is a title slide whose single bullet is a subtitle). ` +
    (notes ? `Extra notes: ${notes}. ` : '') +
    `Use clear, short bullets (max 4 per slide, under 14 words each). ` +
    `Reply with ONLY JSON, no other text: {"title": string, "slides": [{"title": string, "bullets": [string]}]}`;

  try {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ model: MODEL, input: prompt, store: false })
    });
    if (r.status === 429) return res.status(429).json({ error: 'Busy, try again soon' });
    if (!r.ok) return res.status(502).json({ error: 'AI error' });
    const data = await r.json();
    let text = extractText(data).replace(/```json|```/g, '').trim();
    const a = text.indexOf('{'), z = text.lastIndexOf('}');
    if (a < 0 || z < a) return res.status(502).json({ error: 'Bad AI reply' });
    return res.status(200).json(JSON.parse(text.slice(a, z + 1)));
  } catch (e) {
    return res.status(500).json({ error: 'Failed' });
  }
};
