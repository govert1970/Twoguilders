// Ondertekent wat met de speler meereist, zodat niemand het kan aanpassen of zelf kan verzinnen.
const crypto = require("crypto");
const geheim = () => crypto.createHash("sha256").update(process.env.ANTHROPIC_API_KEY + "|" + process.env.PINTO_CODE).digest();
const teken = (b) => crypto.createHmac("sha256", geheim()).update(b).digest("base64url");
const gelijk = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const inpakken = (soort, s) => { const b = Buffer.from(JSON.stringify(s)).toString("base64url"); return b + "." + teken(soort + b); };
function uitpakken(soort, t) {
  const [b, h] = String(t || "").split(".");
  if (!b || !h || !gelijk(h, teken(soort + b))) return null;
  try { return JSON.parse(Buffer.from(b, "base64url").toString()); } catch (e) { return null; }
}
module.exports = { inpakken, uitpakken, gelijk };
