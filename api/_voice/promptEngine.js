// Arma UNA sola instrucción de interpretación (sin LLM, sin llamadas extra) a partir de tono + acento + ritmo + nota libre.
// El guion NUNCA se modifica: va aparte como `input`. Aquí solo se describe CÓMO leerlo.
const BASE = `You are a professional Spanish-language voice-over artist recording audio for social media reels and ads.
Read the script EXACTLY as written: do not add, remove, translate, summarize or reorder any word, and never read these directions aloud.
Deliver it like a finished, ready-to-publish voice-over: clean, expressive, consistent from start to end.
PAUSES: follow the punctuation. Short pause at commas, slightly longer at periods, a deliberate beat at ellipses and line breaks.
PRONUNCIATION: say numbers, prices, currencies (córdobas, dólares), abbreviations and brand names naturally in Spanish while keeping brand names recognizable.`;

const ACCENTS = {
  nicaragua: {
    label: 'Nicaragua',
    text: `ACCENT - Nicaraguan Spanish (Managua): speak with a natural Nicaraguan / Central American accent. Relaxed, warm and melodic cadence; seseo (no Castilian "th" sound); soft, slightly aspirated "s" at the end of syllables; final "n" slightly velar; clear open vowels; soft "j". If the script uses "vos" forms (vos tenés, sos, mirá, vení), pronounce them naturally with the Nicaraguan stress. Avoid a Spain accent and avoid Mexican, Argentine or generic "dubbing" intonation.`,
  },
  neutro: {
    label: 'Neutro latino',
    text: `ACCENT - Neutral Latin American Spanish: clear, standard pronunciation, seseo, no strong regional markers, no Spain accent.`,
  },
};

const TONES = {
  venta: {
    label: 'Venta / Promo',
    hint: 'Persuasivo, con llamado a la acción',
    text: `TONE - Sales / promo: energetic, persuasive and confident. Upbeat, smiling voice. Emphasize benefits, offers and the call to action with punch. Sound like a trusted local brand, not a robotic announcer.`,
  },
  impacto: {
    label: 'Impacto / Viral',
    hint: 'Alta energía, ritmo de reel',
    text: `TONE - High-impact viral reel: very high energy, excited, punchy delivery with strong emphasis on key words. Hook the listener in the first second and keep momentum to the end.`,
  },
  cercano: {
    label: 'Cercano / Amigable',
    hint: 'Como un amigo que te recomienda',
    text: `TONE - Friendly and close: warm, conversational and natural, like a friend recommending something they love. Smiling voice, relaxed energy, never stiff.`,
  },
  profesional: {
    label: 'Profesional',
    hint: 'Claro, seguro, confiable',
    text: `TONE - Professional: clear, confident and composed. Trustworthy and authoritative without being cold. Steady, well-articulated delivery.`,
  },
  premium: {
    label: 'Premium / Elegante',
    hint: 'Suave, sofisticado, pausado',
    text: `TONE - Premium and elegant: refined, calm and smooth, slightly lower and softer, understated luxury. Let key phrases breathe.`,
  },
  narrativo: {
    label: 'Narrativo',
    hint: 'Storytelling, expresivo',
    text: `TONE - Narrative storytelling: expressive and engaging, with varied rhythm and natural dramatic pauses. Draw the listener into the story.`,
  },
  emocional: {
    label: 'Emocional',
    hint: 'Sincero, sensible, cálido',
    text: `TONE - Emotional: heartfelt, sincere and tender. Gentle, human warmth; let the emotion come through naturally without overacting.`,
  },
  divertido: {
    label: 'Divertido / Casual',
    hint: 'Ligero, juguetón, de creador',
    text: `TONE - Fun and casual: playful, light and expressive, like a charismatic content creator. Natural humor in the delivery, lively but not shouting.`,
  },
};

const PACES = {
  pausado: { label: 'Pausado', text: `PACE: slow and deliberate, about 15% slower than normal conversation.` },
  normal: { label: 'Normal', text: `PACE: natural conversational pace.` },
  rapido: { label: 'Rápido', text: `PACE: brisk and dynamic, about 15% faster than normal conversation, but every word stays clear.` },
};

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

function buildInstructions({ tone, accent, pace, custom }) {
  if (!has(TONES, tone) || !has(ACCENTS, accent) || !has(PACES, pace)) throw new Error('preset_invalid');
  const parts = [BASE, ACCENTS[accent].text, TONES[tone].text, PACES[pace].text];
  if (custom) parts.push(`EXTRA DIRECTION (follow it, but still read the script exactly as written; never read this aloud): ${custom}`);
  return parts.join('\n\n');
}

// Lo que ve el frontend (sin texto de prompts).
const publicCatalog = () => ({
  tones: Object.entries(TONES).map(([id, t]) => ({ id, label: t.label, hint: t.hint })),
  accents: Object.entries(ACCENTS).map(([id, a]) => ({ id, label: a.label })),
  paces: Object.entries(PACES).map(([id, p]) => ({ id, label: p.label })),
});

module.exports = { TONES, ACCENTS, PACES, buildInstructions, publicCatalog };
