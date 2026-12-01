// Arma UNA sola instrucción de interpretación (sin LLM, sin llamadas extra) a partir de tono + acento + ritmo + nota libre.
// El guion NUNCA se modifica: va aparte como `input`. Aquí solo se describe CÓMO leerlo.
// Instrucciones CORTAS a propósito: cuanto más largas y detalladas, más actuado y robótico suena el modelo.
const BASE = `Voice-over for a social media reel. Sound like a real human performer, not a text-to-speech system: natural breathing, small variations in pitch and speed, never monotone. The tone below decides the style, so follow it fully.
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
    text: `Tone: Sales / promo. Bright, upbeat and confident, medium-high pitch, brisk pace. Smile in the voice, like a local owner excited about their product. Hit the benefit and the call to action hard.`,
  },
  impacto: {
    label: 'Impacto / Viral',
    hint: 'Alta energía, ritmo de reel',
    text: `Tone: high-energy viral reel. Very high energy, fast, punchy, short bursts, excited emphasis on key words. Hook in the first second. Never flat.`,
  },
  cercano: {
    label: 'Cercano / Amigable',
    hint: 'Como un amigo que te recomienda',
    text: `Tone: friendly and close. Soft, relaxed, intimate, like a voice note to a friend. Lower energy, warm, smiling, no announcer delivery.`,
  },
  profesional: {
    label: 'Profesional',
    hint: 'Claro, seguro, confiable',
    text: `Tone: professional. Steady, precise and measured, neutral energy, little emotional variation, confident and trustworthy. Clear articulation.`,
  },
  premium: {
    label: 'Premium / Elegante',
    hint: 'Suave, sofisticado, pausado',
    text: `Tone: premium and elegant. Low energy, hushed and smooth, slow and unhurried, luxurious understated warmth. Let key phrases breathe.`,
  },
  narrativo: {
    label: 'Narrativo',
    hint: 'Storytelling, expresivo',
    text: `Tone: storytelling. Expressive, varied rhythm, builds curiosity and suspense, natural dramatic pauses before surprises.`,
  },
  documental: {
    label: 'Documental',
    hint: 'Narrador sereno, curioso, con autoridad',
    text: `Tone: nature and history documentary narrator. Calm, authoritative and measured, with quiet wonder and curiosity. Low-mid pitch, smooth, steady unhurried pace, very clear articulation. Gentle emphasis on surprising facts and a brief pause just before each reveal.`,
  },
  cinematico: {
    label: 'Cinemático',
    hint: 'Épico, grave, tipo tráiler de cine',
    text: `Tone: cinematic movie-trailer narration. Deep, resonant, low pitch, slow and weighty. Dramatic pauses between phrases, intensity building gradually, key words landing like hits. Serious, epic, awe-inspiring. No smiling, no chatty energy.`,
  },
  emocional: {
    label: 'Emocional',
    hint: 'Sincero, sensible, cálido',
    text: `Tone: heartfelt and tender. Soft, slightly slower, vulnerable, real emotion in the voice without overacting.`,
  },
  divertido: {
    label: 'Divertido / Casual',
    hint: 'Ligero, juguetón, de creador',
    text: `Tone: fun and casual, like a charismatic content creator. Playful, exaggerated expressions, quick comedic timing, lively but not shouting.`,
  },
};

const PACES = {
  pausado: { label: 'Pausado', text: `Pace: clearly slower than normal conversation, with generous pauses.` },
  normal: { label: 'Normal', text: `` }, // sin línea: el ritmo lo marca el tono (ej. cinemático es lento, impacto es rápido)
  rapido: { label: 'Rápido', text: `Pace: brisk and dynamic, every word still clear.` },
};

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function buildInstructions({ tone, accent, pace, custom }) {
  if (!has(TONES, tone) || !has(ACCENTS, accent) || !has(PACES, pace)) throw new Error('preset_invalid');
  const parts = [BASE, ACCENTS[accent].text, TONES[tone].text, PACES[pace].text].filter(Boolean);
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
