// Calls Google's Gemini API with a JSON schema. The key stays on the server (Cloudflare secret).
export class ModelError extends Error {
  constructor(message, { status = 502, code = 'model_error', retryable = false } = {}) {
    super(message);
    Object.assign(this, { status, code, retryable });
  }
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function callOnce(env, system, prompt, schema) {
  let res;
  try {
    res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL)}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseJsonSchema: schema,
            temperature: 0.2,
            maxOutputTokens: 2500,
          },
        }),
        signal: AbortSignal.timeout(25000),
      },
    );
  } catch (e) {
    throw new ModelError('The AI service could not be reached.', { code: 'unavailable', retryable: true });
  }
  if (!res.ok) {
    const s = res.status;
    if (s === 429) throw new ModelError('The AI quota or rate limit was reached.', { status: 429, code: 'quota', retryable: false });
    throw new ModelError(`The AI service returned an error (${s}).`, { code: 'upstream', retryable: [500, 502, 503, 504].includes(s) });
  }
  const json = await res.json();
  const cand = json.candidates?.[0];
  if (cand?.finishReason && cand.finishReason !== 'STOP') throw new ModelError('The AI reply was cut off or blocked.', { code: 'incomplete' });
  const text = cand?.content?.parts?.filter(p => p.text).map(p => p.text).join('') || '';
  try {
    return JSON.parse(text);
  } catch {
    throw new ModelError('The AI reply was not valid JSON.', { code: 'invalid_json', retryable: true });
  }
}

export async function callModel(env, system, prompt, schema) {
  if (env.MOCK_MODEL) return env.MOCK_MODEL(system, prompt, schema);
  for (let i = 0; ; i++) {
    try {
      return await callOnce(env, system, prompt, schema);
    } catch (e) {
      if (i >= 1 || !(e instanceof ModelError) || !e.retryable) throw e;
      await sleep(1200);
    }
  }
}
