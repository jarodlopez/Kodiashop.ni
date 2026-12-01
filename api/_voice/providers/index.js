const { provider: activeId } = require('../config');
const { VoiceError } = require('../validation');

// Registro de proveedores de voz. Para sumar otro: crea providers/<nombre>.js con el mismo contrato que openai.js
// y agrégalo aquí. El frontend y el handler no cambian.
const REGISTRY = {
  openai: () => require('./openai'),
  'openai-audio': () => require('./openaiAudio'),
};

function getProvider() {
  const load = REGISTRY[activeId];
  if (!load) throw new VoiceError('provider_unknown', 500, `Proveedor de voz no configurado: ${activeId}.`);
  return load();
}

module.exports = { getProvider };
