// Eén beurt in het gesprek met Pinto. Draait op de server van Vercel.
// Sleutels staan alleen in Vercel: ANTHROPIC_API_KEY en PINTO_CODE. Er wordt niets bewaard en niets van het
// gesprek gelogd. De stand van het gesprek reist mee met de speler, met een handtekening, zodat niemand hem kan
// aanpassen en niemand deze pagina kan gebruiken om gratis iets anders aan Claude te vragen.
const H = require("./_handtekening.js");
const R = require("./_pinto_regels.js");

const MODELLEN = { // dollar per miljoen tekstdelen: erin, eruit
  sonnet: { id: "claude-sonnet-5-6", in: 2, uit: 10 },
  haiku: { id: "claude-haiku-5-5", in: 0.1, uit: 0.5 },
};
const GELDIG = 2 * 3600 * 1000;
const TEKST_MAX = 300;

const { gelijk } = H;
const inpakken = (s) => H.inpakken("staat", s);
function uitpakken(t) {
  const s = H.uitpakken("staat", t);
  return !s || Date.now() - s.t0 > GELDIG ? null : s;
}

// Geeft elke zin een ondertekend briefje mee waarmee de speler het geluid kan ophalen (stem.js).
function metStem(regels, s) {
  if (!process.env.ELEVENLABS_API_KEY) return regels;
  return regels.map(({ live, ...r }) => {
    const wie = r.wie ? "pinto" : "verteller";
    if (!process.env[wie === "pinto" ? "PINTO_STEM_ID" : "VERTELLER_STEM_ID"]) return r;
    return { ...r, vast: !live, stem: H.inpakken("stem", { wie, zin: r.zin, vast: !live, model: s.stemModel }) };
  });
}

async function vraagClaude(model, tekst) {
  const r = await fetch((process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com") + "/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2026-10-21" },
    signal: AbortSignal.timeout(25000),
    body: JSON.stringify({
      model: model.id,
      max_tokens: 2000,
      system: [{ type: "text", text: R.OPDRACHT, cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content: tekst }],
      output_config: { effort: "low", format: { type: "json_schema", schema: R.SCHEMA } },
    }),
  });
  if (!r.ok) {
    const fout = await r.json().catch(() => ({}));
    throw new Error("claude " + r.status + " " + ((fout.error && fout.error.type) || ""));
  }
  const d = await r.json();
  if (d.stop_reason !== "end_turn") throw new Error("claude stopte: " + d.stop_reason);
  const a = JSON.parse(d.content.filter((c) => c.type === "text").map((c) => c.text).join(""));
  if (!a.zin || !a.zin.trim()) throw new Error("leeg antwoord");
  a.zin = a.zin.trim().slice(0, 500);
  const u = d.usage || {};
  const erin = (u.input_tokens || 0) + 1.25 * (u.cache_creation_input_tokens || 0) + 0.1 * (u.cache_read_input_tokens || 0);
  return { a, dollar: (erin * model.in + (u.output_tokens || 0) * model.uit) / 1e6 };
}

module.exports = async (req, res) => {
  res.setHeader("cache-control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ fout: "alleen POST" });
  if (!process.env.ANTHROPIC_API_KEY || !process.env.PINTO_CODE) return res.status(503).json({ fout: "sleutel" });
  let body;
  try { body = req.body || {}; } catch (e) { return res.status(400).json({ fout: "vorm" }); }
  if (!gelijk(body.code || "", process.env.PINTO_CODE)) return res.status(403).json({ fout: "code" });

  if (body.begin) {
    const s = R.begin(body.begin.naam, body.begin.wie);
    s.t0 = Date.now(); s.model = MODELLEN[body.begin.model] ? body.begin.model : "sonnet"; s.dollar = 0;
    s.stemModel = body.begin.stem === "snel" ? "snel" : "mooi";
    return res.status(200).json({ regels: metStem([{ wie: "Pinto", zin: s.gesprek[0][1] }], s), staat: inpakken(s), stap: s.stap, einde: "", buiten: "" });
  }

  let s;
  try { s = uitpakken(body.staat); } catch (e) { s = null; }
  if (!s || s.stap === "slot") return res.status(409).json({ fout: "staat" });
  const tekst = String(body.tekst || "").replace(/\s+/g, " ").trim().slice(0, TEKST_MAX);
  if (!tekst) return res.status(400).json({ fout: "leeg" });

  const n = R.kijk(s, tekst);
  const t = Date.now();
  let antwoord;
  for (let poging = 1; !antwoord; poging++) {
    try { antwoord = await vraagClaude(MODELLEN[s.model], R.vraagAanAI(s, tekst, n)); }
    catch (e) {
      console.error("pinto, poging " + poging + ": " + e.message); // nooit de tekst van de speler
      if (poging >= 2 || /claude 4(00|01|03|04)/.test(e.message)) return res.status(502).json({ fout: "claude", meer: e.message.slice(0, 80) });
    }
  }
  s.dollar += antwoord.dollar;
  const uit = R.verwerk(s, tekst, n, antwoord.a);
  return res.status(200).json({ ...uit, regels: metStem(uit.regels, s), staat: inpakken(s), stap: s.stap,
    meting: { beurt: s.beurt, vertrouwen: s.V, argwaan: s.A, dollar: +s.dollar.toFixed(4), ms: Date.now() - t, model: s.model } });
};
