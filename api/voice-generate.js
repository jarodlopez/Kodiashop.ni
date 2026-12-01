// POST /api/voice-generate  — Kodia Voice (texto -> locución MP3 para reels).
// Flujo: verificar admin -> validar -> instrucciones de tono/acento -> proveedor de voz -> registro -> respuesta (MP3 en base64).
// GET devuelve el catálogo (voces, tonos, acentos, ritmos, límites) y un diagnóstico sin secretos.
const { limits } = require('./_voice/config');
const { buildInstructions, publicCatalog } = require('./_voice/promptEngine');
const { VoiceError, parseRequest } = require('./_voice/validation');
const { verifyAdmin } = require('./_voice/auth');
const { getProvider } = require('./_voice/providers');
const { logGeneration, estimateCost, estimateSeconds } = require('./_voice/generationLog');

// Anti doble clic / duplicados (por instancia): en curso + resultados recientes.
const inflight = new Set();
const recent = new Map(); // requestId -> { at, body }
const RECENT_MS = 5 * 60 * 1000;
function remember(id, body) {
  const now = Date.now();
  for (const [k, v] of recent) if (now - v.at > RECENT_MS) recent.delete(k);
  while (recent.size >= 3) recent.delete(recent.keys().next().value);
  recent.set(id, { at: now, body });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    let provider;
    try { provider = getProvider(); } catch (e) { return res.status(e.status || 500).json({ ok: false, error: e.code || 'server_error', message: e.message }); }
    return res.status(200).json({
      ok: true,
      openaiConfigured: !!process.env.OPENAI_API_KEY,
      logConfigured: !!process.env.FIREBASE_SERVICE_ACCOUNT,
      provider: provider.id, model: provider.model, sunset: provider.sunset || null,
      voices: provider.voices, ...publicCatalog(),
      limits: { maxChars: limits.maxChars, maxCustomChars: limits.maxCustomChars, charsPerSecond: limits.charsPerSecond },
      costEstimateEnabled: estimateCost(60) !== null,
    });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  let reqId = null, owns = false;
  try {
    const user = await verifyAdmin(req);
    const provider = getProvider();
    const input = parseRequest(req.body, provider);
    reqId = input.requestId;

    if (recent.has(reqId)) return res.status(200).json({ ...recent.get(reqId).body, duplicate: true });
    if (inflight.has(reqId)) throw new VoiceError('duplicate', 409, 'Esta generación ya está en proceso.');
    if (inflight.size >= 2) throw new VoiceError('busy', 429, 'Hay generaciones en curso. Espera un momento.');
    inflight.add(reqId); owns = true;

    const chars = input.text.length;
    const estSeconds = estimateSeconds(chars);
    const costEstimate = estimateCost(chars);
    const base = {
      provider: provider.id, model: provider.model, voice: input.voice, tone: input.tone, accent: input.accent, pace: input.pace,
      chars, textPreview: input.text.slice(0, 80), estSeconds, costEstimate, requestId: reqId, userEmail: user.email,
    };

    let out;
    try { out = await provider.synthesize({ text: input.text, voice: input.voice, instructions: buildInstructions(input) }); }
    catch (e) { await logGeneration({ ...base, status: 'error', error: e.code || 'unknown' }); throw e; }

    await logGeneration({ ...base, status: 'ok', audioBytes: out.buffer.length, usage: out.usage || null });

    const body = {
      ok: true, audioBase64: out.buffer.toString('base64'), mime: out.mime, ext: out.ext,
      provider: provider.id, model: out.model, voice: input.voice, tone: input.tone, accent: input.accent, pace: input.pace,
      chars, estSeconds, costEstimate, bytes: out.buffer.length, usage: out.usage || null,
    };
    remember(reqId, body);
    return res.status(200).json(body);
  } catch (e) {
    if (e instanceof VoiceError) return res.status(e.status).json({ ok: false, error: e.code, message: e.message, ...e.extra });
    console.error('voice error', e);
    return res.status(500).json({ ok: false, error: 'server_error', message: 'Error inesperado.' });
  } finally {
    if (owns) inflight.delete(reqId);
  }
};
