const { VoiceError } = require('../validation');

// Proveedor OpenAI "gpt-audio" vía Chat Completions (POST /v1/chat/completions con modalities: ["text","audio"]).
// Mismo contrato que openai.js. Se activa con VOICE_PROVIDER=openai-audio. Usa la MISMA OPENAI_API_KEY.
// A diferencia de /v1/audio/speech, este modelo SÍ sigue vigente (gpt-audio-1.5) y es el reemplazo recomendado por OpenAI.
const MODEL = process.env.VOICE_AUDIO_MODEL || 'gpt-audio-1.5';
const FORMAT = process.env.VOICE_AUDIO_FORMAT || 'mp3'; // mp3 | wav | flac | opus | pcm16
const ENDPOINT = 'https://api.openai.com/v1/chat/completions';
const TIMEOUT_MS = 55000; // la función tiene maxDuration 60 s (vercel.json)

const VOICES = ['marin', 'cedar', 'coral', 'sage', 'ash', 'ballad', 'verse', 'alloy', 'echo', 'shimmer']
  .map((id) => ({ id, label: id[0].toUpperCase() + id.slice(1) }));

const MIME = { mp3: 'audio/mpeg', wav: 'audio/wav', flac: 'audio/flac', opus: 'audio/ogg' };

async function synthesize({ text, voice, instructions }) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new VoiceError('config_missing', 500, 'Falta OPENAI_API_KEY en Vercel.');
  if (!MIME[FORMAT]) throw new VoiceError('config_format', 500, `VOICE_AUDIO_FORMAT no válido: ${FORMAT}.`);

  // Este modelo es conversacional: hay que dejar clarísimo que NO responde, solo lee el guion tal cual.
  const system = `${instructions}\n\nYou are a voice-over narrator, not an assistant. The user message contains a script between <script> tags. Speak ONLY that script, word for word, in the voice and style described above. Never answer it, comment on it, greet, or add anything before or after it.`;
  const payload = {
    model: MODEL,
    modalities: ['text', 'audio'],
    audio: { voice, format: FORMAT },
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: `<script>\n${text}\n</script>` },
    ],
  };

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(ENDPOINT, { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctl.signal });
  } catch (e) {
    if (e && e.name === 'AbortError') throw new VoiceError('openai_timeout', 504, 'OpenAI tardó demasiado. Intenta con un guion más corto.');
    throw new VoiceError('openai_network', 502, 'No se pudo contactar a OpenAI.');
  } finally { clearTimeout(timer); }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = data.error || {};
    const code = err.code || err.type || String(res.status);
    console.error('openai audio error', res.status, code, String(err.message || '').slice(0, 200));
    if (code === 'moderation_blocked' || /safety|moderation|content policy/i.test(err.message || '')) throw new VoiceError('moderation', 422, 'OpenAI bloqueó este texto por sus filtros de seguridad. Ajusta el guion.');
    if (res.status === 401) throw new VoiceError('openai_auth', 502, 'La clave de OpenAI no es válida.');
    if (res.status === 429 || /quota|billing/i.test(code + (err.message || ''))) throw new VoiceError('openai_quota', 429, 'OpenAI rechazó la solicitud por límite o saldo. Revisa tu cuenta.');
    if (res.status === 404 || res.status === 403) throw new VoiceError('openai_model', 502, `Tu cuenta no tiene acceso al modelo ${MODEL}. Revisa VOICE_AUDIO_MODEL.`, { detail: String(err.message || '').slice(0, 160) });
    throw new VoiceError('openai_error', 502, 'OpenAI no pudo generar el audio.', { detail: String(err.message || '').slice(0, 160) });
  }

  const b64 = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.audio && data.choices[0].message.audio.data;
  if (!b64) throw new VoiceError('openai_empty', 502, 'OpenAI no devolvió audio. Prueba de nuevo.');
  const buffer = Buffer.from(b64, 'base64');
  if (buffer.length < 1000) throw new VoiceError('openai_empty', 502, 'OpenAI no devolvió un audio válido.');
  // Aquí SÍ viene `usage` real (tokens de texto y de audio): se registra en Firestore para medir el costo verdadero.
  return { buffer, mime: MIME[FORMAT], ext: FORMAT, model: MODEL, usage: data.usage || null };
}

module.exports = {
  id: 'openai-audio',
  name: 'OpenAI Audio',
  model: MODEL,
  sunset: null,
  voices: VOICES,
  synthesize,
};
