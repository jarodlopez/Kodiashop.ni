// Configuración central de Kodia Voice. Todo lo ajustable vive aquí.
// Reutiliza las mismas variables de entorno de Vercel que ya existían (OPENAI_API_KEY, FIREBASE_SERVICE_ACCOUNT, STUDIO_ADMIN_EMAIL).
module.exports = {
  // Proveedor de voz activo. Para cambiarlo basta con registrar otro en providers/index.js y poner VOICE_PROVIDER.
  provider: process.env.VOICE_PROVIDER || 'openai',
  firebase: {
    // Clave web pública (la misma de admin/index.html); sirve para verificar el token del admin.
    webApiKey: 'AIzaSyDZxtwqBOpiJjMrRlF5tgfVl7uEPpACfoE',
    logCollection: 'voiceGenerations',
  },
  limits: {
    maxChars: Number(process.env.VOICE_MAX_CHARS) || 1500, // ~1 min 40 s de audio; también cuida el límite de 2000 tokens de entrada
    maxCustomChars: 300,
    charsPerSecond: 15, // solo para ESTIMAR la duración (el audio real puede variar)
  },
  // Precio opcional (USD por minuto de audio). Sin él NO se calcula costo: no se inventa nada.
  pricing: {
    usdPerMinute: process.env.VOICE_USD_PER_MIN ? Number(process.env.VOICE_USD_PER_MIN) : null,
  },
};
