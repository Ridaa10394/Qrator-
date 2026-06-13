// Gemini 2.5-flash JSON wrapper. (Free tier on this account is 2.5-flash only.)
const GEMINI_KEY = Deno.env.get('GEMINI_API_KEY')!;
const MODEL = 'gemini-2.5-flash';

// Pass thinkingBudget: 0 to disable thinking (fast/cheap); omit to let the model
// think dynamically (better for reasoning-heavy, evidence-grounded prompts).
export async function callGemini(
  prompt: string,
  schema: unknown,
  opts: { thinkingBudget?: number } = {},
): Promise<any> {
  const generationConfig: Record<string, unknown> = {
    responseMimeType: 'application/json',
    responseSchema: schema,
  };
  if (opts.thinkingBudget !== undefined) generationConfig.thinkingConfig = { thinkingBudget: opts.thinkingBudget };

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig }),
    },
  );
  const body = await res.json();
  if (!res.ok) throw new Error(`Gemini: ${body?.error?.message || res.status}`);
  const text = body?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no content');
  return JSON.parse(text);
}
