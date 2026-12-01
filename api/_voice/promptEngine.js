// Arma UNA sola instrucción de interpretación (sin LLM, sin llamadas extra) a partir de tono + acento + ritmo + nota libre.
// El guion NUNCA se modifica: va aparte como `input`. Aquí solo se describe CÓMO leerlo.
// Instrucciones CORTAS a propósito: cuanto más largas y detalladas, más actuado y robótico suena el modelo.
const BASE = `Voice: a real person recording a voice note for a reel, not a radio announcer or an AI assistant. Natural and conversational, with small changes in pitch and speed, light breaths and tiny hesitations between ideas. Imperfect on purpose.
Read the script exactly as written. Never read these directions aloud.`;

const ACCENTS = {
  nicaragua: {
    label: 'Nicaragua',
    text: `Accent: Nicaraguan Spanish from Managua. Relaxed, warm, melodic Central American intonation, soft final "s". Not Spain, Mexican or Argentine.`,
  },
  neutro: {
    label: 'Neutro latino',
    text: `Accent: neutral Latin American Spanish, clear and natural.`,
  },
};

const TONES = {
  venta: {
    label: 'Venta / Promo',
    hint: 'Persuasivo, con llamado a la acción',
    text: `Tone: Sales / promo. Upbeat and confident, like a local owner excited about their product. Smile in the voice, stress the benefit and the call to action.`,
  },
  impacto: {
    label: 'Impacto / Viral',
    hint: 'Alta energía, ritmo de reel',
    text: `Tone: high-energy viral reel. Fast, punchy, excited, strong emphasis on key words. Hook in the first second.`,
  },
  cercano: {
    label: 'Cercano / Amigable',
    hint: 'Como un amigo que te recomienda',
    text: `Tone: friendly and close, like telling a friend about something you love. Relaxed, smiling, never stiff.`,
  },
  profesional: {
    label: 'Profesional',
    hint: 'Claro, seguro, confiable',
    text: `Tone: professional but human. Clear, confident, warm. Not cold or robotic.`,
  },
  premium: {
    label: 'Premium / Elegante',
    hint: 'Suave, sofisticado, pausado',
    text: `Tone: premium and elegant. Calm, smooth, a little softer and lower, understated. Let key phrases breathe.`,
  },
  narrativo: {
    label: 'Narrativo',
    hint: 'Storytelling, expresivo',
    text: `Tone: storytelling. Expressive, varied rhythm, natural pauses, like telling a story to someone close.`,
  },
  emocional: {
    label: 'Emocional',
    hint: 'Sincero, sensible, cálido',
    text: `Tone: heartfelt and sincere. Gentle and human, let the emotion come through without overacting.`,
  },
  divertido: {
    label: 'Divertido / Casual',
    hint: 'Ligero, juguetón, de creador',
    text: `Tone: fun and casual, like a charismatic content creator. Playful, lively, not shouting.`,
  },
};

const PACES = {
  pausado: { label: 'Pausado', text: `Pace: a bit slower than normal conversation.` },
  normal: { label: 'Normal', text: `Pace: natural conversational pace.` },
  rapido: { label: 'Rápido', text: `Pace: brisk and dynamic, every word still clear.` },
};

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function buildInstructions({ tone, accent, pace, custom }) {
  if (!has(TONES, tone) || !has(ACCENTS, accent) || !has(PACES, pace)) throw new Error('preset_invalid');
  const parts = [BASE, ACCENTS[accent].text, TONES[tone].text, PACES[pace].text];
  if (custom) parts.push(`Extra direction (never read it aloud): ${custom}`);
  return parts.join('\n');
}

// Lo que ve el frontend (sin texto de prompts).
const publicCatalog = () => ({
  tones: Object.entries(TONES).map(([id, t]) => ({ id, label: t.label, hint: t.hint })),
  accents: Object.entries(ACCENTS).map(([id, a]) => ({ id, label: a.label })),
  paces: Object.entries(PACES).map(([id, p]) => ({ id, label: p.label })),
});

module.exports = { TONES, ACCENTS, PACES, buildInstructions, publicCatalog };
