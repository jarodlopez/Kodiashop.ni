const { VoiceError } = require('../validation');

// Proveedor OpenAI (POST /v1/audio/speech). Contrato común de proveedores:
//   { id, name, model, sunset, voices:[{id,label}], synthesize({ text, voice, instructions }) -> { buffer, mime, ext, model, usage } }
// Para añadir otro proveedor (ej. ElevenLabs) crea un archivo con esta misma forma y regístralo en providers/index.js.
const MODEL = process.env.VOICE_MODEL || 'gpt-4o-mini-tts';
const ENDPOINT = 'https://api.openai.com/v1/audio/speech';
const TIMEOUT_MS = 50000; // la función tiene maxDuration 60 s (vercel.json)

const VOICES = ['marin', 'cedar', 'coral', 'sage', 'ash', 'ballad', 'verse', 'alloy', 'echo', 'fable', 'nova', 'onyx', 'shimmer']
  .map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }));

// Solo los modelos gpt-4o-*-tts aceptan `instructions` (tono/acento). tts-1 y tts-1-hd las ignoran.
const supportsInstructions = (m) => /^gpt-4o-.*tts/.test(m);

// Un archivo MP3 empieza con "ID3" o con un frame sync (0xFF 0xEx).
const looksLikeMp3 = (b) => b.length > 1000 && ((b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0));

async function synthesize({ text, voice, instructions }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new VoiceError('config_missing', 500, 'Falta OPENAI_API_KEY en Vercel.');

  const payload = { model: MODEL, input: text, voice, response_format: 'mp3' };
  if (supportsInstructions(MODEL) && instructions) payload.instructions = instructions;

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(ENDPOINT, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
  } catch (e) {
    if (e && e.name === 'AbortError') throw new VoiceError('openai_timeout', 504, 'OpenAI tardó demasiado. Intenta de nuevo (o con un guion más corto).');
    throw new VoiceError('openai_network', 502, 'No se pudo contactar a OpenAI.');
  } finally { clearTimeout(timer); }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const err = data.error || {};
    const code = err.code || err.type || String(res.status);
    console.error('openai tts error', res.status, code, String(err.message || '').slice(0, 200));
    if (code === 'moderation_blocked' || /safety|moderation|content policy/i.test(err.message || '')) throw new VoiceError('moderation', 422, 'OpenAI bloqueó este texto por sus filtros de seguridad. Ajusta el guion.');
    if (res.status === 401) throw new VoiceError('openai_auth', 502, 'La clave de OpenAI no es válida.');
    if (res.status === 429 || /quota|billing/i.test(code + (err.message || ''))) throw new VoiceError('openai_quota', 429, 'OpenAI rechazó la solicitud por límite o saldo. Revisa tu cuenta.');
    if (res.status === 404 || res.status === 403) throw new VoiceError('openai_model', 502, `Tu cuenta no tiene acceso al modelo ${MODEL} (o ya fue retirado). Revisa VOICE_MODEL.`, { detail: String(err.message || '').slice(0, 160) });
    throw new VoiceError('openai_error', 502, 'OpenAI no pudo generar el audio.', { detail: String(err.message || '').slice(0, 160) });
  }

  const buffer = Buffer.from(await res.arrayBuffer());
  if (!looksLikeMp3(buffer)) throw new VoiceError('openai_empty', 502, 'OpenAI no devolvió un audio válido.');
  // /v1/audio/speech devuelve el audio crudo: no trae `usage`.
  return { buffer, mime: 'audio/mpeg', ext: 'mp3', model: MODEL, usage: null };
}

module.exports = {
  id: 'openai',
  name: 'OpenAI',
  model: MODEL,
  // Retiro anunciado por OpenAI para tts-1, tts-1-hd y gpt-4o-mini-tts (verificado el 30-nov-2026 en su página de deprecaciones).
  sunset: '2027-01-06',
  voices: VOICES,
  synthesize,
};
