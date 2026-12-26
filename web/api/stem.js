// Laat ElevenLabs een zin van het gesprek inspreken. Spreekt alleen zinnen uit die het spel zelf heeft
// ondertekend, dus niemand kan hier op kosten van de maker iets anders laten zeggen.
// In Vercel: ELEVENLABS_API_KEY en PINTO_STEM_ID; naar keuze VERTELLER_STEM_ID.
// Vaste zinnen komen via GET en mogen door Vercel bewaard worden: die kosten maar één keer iets.
// Zinnen die ter plekke bedacht zijn komen via POST, zodat ze niet in een webadres of een logboek staan.
const H = require("./_handtekening.js");
const MODEL = { mooi: "eleven_multilingual_v2", snel: "eleven_flash_v2_5" };

module.exports = async (req, res) => {
  if (!process.env.ELEVENLABS_API_KEY || !process.env.ANTHROPIC_API_KEY || !process.env.PINTO_CODE) return res.status(503).json({ fout: "sleutel" });
  let t;
  try { t = req.method === "GET" ? (req.query || {}).t : req.method === "POST" ? (req.body || {}).t : null; } catch (e) { t = null; }
  const z = H.uitpakken("stem", t);
  if (!z || (req.method === "GET" && !z.vast)) return res.status(403).json({ fout: "handtekening" });
  const stem = z.wie === "verteller" ? process.env.VERTELLER_STEM_ID : process.env.PINTO_STEM_ID;
  if (!stem) return res.status(503).json({ fout: "stem" });
  const model = MODEL[z.model] || MODEL.mooi;
  try {
    const r = await fetch((process.env.ELEVENLABS_BASE_URL || "https://api.elevenlabs.io") + "/v1/text-to-speech/" + encodeURIComponent(stem) + "?output_format=mp3_44100_128", {
      method: "POST",
      headers: { "content-type": "application/json", "xi-api-key": process.env.ELEVENLABS_API_KEY },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ text: z.zin, model_id: model, ...(z.model === "snel" ? { language_code: "nl" } : {}) }), // alleen het snelle model kent de taalkeuze
    });
    if (!r.ok) throw new Error("elevenlabs " + r.status);
    const geluid = Buffer.from(await r.arrayBuffer());
    res.setHeader("content-type", "audio/mpeg");
    res.setHeader("cache-control", z.vast ? "public, max-age=86400, s-maxage=31536000" : "no-store");
    res.statusCode = 200;
    return res.end(geluid);
  } catch (e) {
    console.error("stem: " + e.message); // nooit de zin zelf
    return res.status(502).json({ fout: "stem", meer: e.message.slice(0, 60) });
  }
};
