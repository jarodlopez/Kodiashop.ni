const { limits } = require('./config');
const { TONES, ACCENTS, PACES } = require('./promptEngine');

class VoiceError extends Error {
  constructor(code, status, message, extra = {}) { super(message); this.code = code; this.status = status; this.extra = extra; }
}

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
// Quita solo caracteres de control; el guion no se reescribe (se conserva la integridad del texto).
const clean = (s) => String(s == null ? '' : s).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();

function parseRequest(body, provider) {
  const b = body && typeof body === 'object' ? body : {};
  const requestId = String(b.requestId || '');
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(requestId)) throw new VoiceError('invalid_request', 400, 'Solicitud no válida.');

  const text = clean(b.text);
  if (!text) throw new VoiceError('empty_text', 400, 'Escribe el guion.');
  if (text.length > limits.maxChars) throw new VoiceError('text_too_long', 413, `El guion supera el límite de ${limits.maxChars} caracteres.`);

  if (!provider.voices.some((v) => v.id === b.voice)) throw new VoiceError('invalid_voice', 400, 'Voz no válida.');
  if (!has(TONES, b.tone)) throw new VoiceError('invalid_tone', 400, 'Tono no válido.');
  if (!has(ACCENTS, b.accent)) throw new VoiceError('invalid_accent', 400, 'Acento no válido.');
  if (!has(PACES, b.pace)) throw new VoiceError('invalid_pace', 400, 'Ritmo no válido.');

  const custom = clean(b.custom).replace(/\s+/g, ' ');
  if (custom.length > limits.maxCustomChars) throw new VoiceError('custom_too_long', 400, `La indicación extra supera ${limits.maxCustomChars} caracteres.`);

  return { requestId, text, voice: b.voice, tone: b.tone, accent: b.accent, pace: b.pace, custom };
}

module.exports = { VoiceError, parseRequest, clean };
