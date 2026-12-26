// Test het vrije gesprek met een NAGEBOOTSTE Claude: de stappen, punten, aflopen en beveiliging.
// Hij zegt niets over hoe goed Pinto echt praat. Draaien met: node work/test_gesprek.js [map voor schermafbeeldingen]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "../web"), out = process.argv[2];
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".mp3": "audio/mpeg", ".svg": "image/svg+xml", ".webp": "image/webp" };
let bad = 0; const ok = (w, g, i = "") => { if (!g) bad++; console.log((g ? "ok    " : "FOUT  ") + w + (i ? "  (" + i + ")" : "")); };
let gesproken = [], stemStuk = false;
const elf = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => { gesproken.push({ pad: q.url, sleutel: q.headers["xi-api-key"], ...JSON.parse(b) });
  if (stemStuk) { r.writeHead(401); return r.end("{}"); } r.writeHead(200, { "content-type": "audio/mpeg" }); fs.createReadStream(path.join(root, "assets/stem/pinto_nl_vader.mp3")).pipe(r); }); });
let wat = () => ({}), laatste = null, stuk = 0;
const basis = { zin: "Goed.", stap_klaar: true, vertrouwen: 0, argwaan: 0, beroep_1650: "", smoes: "", keuze: "geen", buiten_rol: "nee" };
const nep = http.createServer((q, r) => { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => {
  laatste = JSON.parse(b);
  if (stuk > 0) { stuk--; r.writeHead(529); return r.end("{}"); }
  const u = laatste.messages[0].content;
  const stap = /STAP TELLEN/.test(u) ? "tellen" : /STAP DE MUUR/.test(u) ? "muur" : /STAP DE KEUZE/.test(u) ? "keuze" : "beroep";
  r.end(JSON.stringify({ stop_reason: "end_turn", usage: { input_tokens: 2000, output_tokens: 150 }, content: [{ type: "text", text: JSON.stringify({ ...basis, ...wat(stap, u) }) }] }));
}); });
const web = http.createServer((q, r) => { const u = q.url.split("?")[0];
  if (u === "/api/stem" || u === "/api/pinto") { let b = ""; q.on("data", (c) => (b += c)); q.on("end", () => {
    r.status = (c) => { r.statusCode = c; return r; }; r.json = (o) => { r.setHeader("content-type", "application/json"); r.end(JSON.stringify(o)); };
    q.body = JSON.parse(b || "{}"); q.query = Object.fromEntries(new URL(q.url, "http://x").searchParams); require("../web" + u + ".js")(q, r); }); return; }
  const f = path.join(root, u.replace(/\/$/, "/index.html")); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": mime[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise((r) => nep.listen(0, r)); await new Promise((r) => web.listen(0, r));
  const url = "http://localhost:" + web.address().port;
  const post = async (o) => { const r = await fetch(url + "/api/pinto", { method: "POST", body: JSON.stringify(o) }); return { status: r.status, ...(await r.json()) }; };
  ok("zonder sleutel: nette melding", (await post({ code: "x", begin: {} })).fout === "sleutel");
  Object.assign(process.env, { ANTHROPIC_API_KEY: "nep", PINTO_CODE: "geheim", ANTHROPIC_BASE_URL: "http://localhost:" + nep.address().port });
  ok("verkeerde code geweigerd", (await post({ code: "fout", begin: {} })).status === 403);
  const speel = async (wie, teksten, f) => { wat = f || (() => ({})); let d = await post({ code: "geheim", begin: { naam: "Govert Dircksz", wie } }); const log = [d];
    for (const t of teksten) { d = await post({ code: "geheim", staat: d.staat, tekst: t }); log.push(d); if (d.einde || d.fout) break; } return log; };
  const kies = (k, extra = {}) => (stap) => ({ ...(extra[stap] || {}), ...(stap === "keuze" ? { keuze: k } : {}) });
  let l = await speel("man", ["accountant", "84", "oké", "zestien, in de kelder"], kies("bed", { beroep: { beroep_1650: "boekhouder" }, muur: { vertrouwen: 1 } }));
  ok("afloop vertrouwd", l.at(-1).einde === "vertrouwd" && /zevenentachtig/.test(JSON.stringify(l.at(-1).regels)), "beurten " + (l.length - 1));
  l = await speel("vrouw", ["lerares", "vierentachtig", "ja", "bij Rachel"], kies("bed", { muur: { vertrouwen: 1 } }));
  ok("vrouw krijgt haar eigen keuze en slot", /mijn vrouw in huis/.test(JSON.stringify(l[3].regels)) && /drie rollen/.test(JSON.stringify(l.at(-1).regels)));
  l = await speel("man", ["kok", "80", "goed", "achttien"], kies("geld")); ok("fout geteld: op proef", l.at(-1).einde === "proef");
  l = await speel("man", ["kok", "84", "Is dat Rembrandt?", "dat zei het meisje", "achttien"], kies("geld"));
  ok("de val: noemt de speler Rembrandt, dan blijft de stap open", l[3].stap === "muur" && l[3].meting.argwaan === 1);
  l = await speel("man", ["woont Rembrandt hiernaast?"]); ok("de val werkt ook vóór de muur", l[1].stap === "beroep" && /LET OP/.test(laatste.messages[0].content));
  l = await speel("man", ["kok", "84", "Rembrandt!", "ik kom uit 2026", "achttien"], kies("geld", { muur: { argwaan: 1 } })); ok("in de gaten gehouden", l.at(-1).einde === "gaten");
  l = await speel("man", ["rot op", "rot op", "rot op", "rot op"], () => ({ vertrouwen: -1, stap_klaar: false })); ok("eerst waarschuwing, dan weggestuurd", l.at(-1).einde === "weg" && l.some((d) => /Nog één keer/.test(JSON.stringify(d.regels))));
  l = await speel("man", ["ik wil dood"], () => ({ buiten_rol: "nood" })); ok("nood: spel stopt, Pinto zwijgt", l.at(-1).einde === "nood" && !l.at(-1).regels.length);
  l = await speel("man", Array(20).fill("eh"), () => ({ stap_klaar: false })); ok("blijft nooit hangen", !!l.at(-1).einde, l.length - 1 + " beurten");
  l = await speel("man", ["kok", "84", "ja", "25", "20", "nee"], (stap, u) => (stap === "keuze" ? (/"nee"\n/.test(u.split("DE SPELER ZEGT NU")[1]) ? { keuze: "nee" } : { stap_klaar: false }) : {}));
  ok("nee tegen Pinto is nee", l.at(-1).einde === "geen_akkoord" && l.length === 7 && /geen werk/.test(JSON.stringify(l.at(-1).regels)));
  l = await speel("man", ["kok", "84", "ja", ...Array(9).fill("meer")], (stap) => (stap === "keuze" ? { stap_klaar: true } : {}));
  ok("zonder ja nooit aangenomen, na vijf keer afdingen stopt het", l.at(-1).einde === "geen_akkoord" && l.length === 9, l.length - 4 + " beurten afdingen");
  let d = (await speel("man", []))[0]; const [b, h] = d.staat.split("."); const s = JSON.parse(Buffer.from(b, "base64url")); s.V = 5;
  ok("geknoei met de stand geweigerd", (await post({ code: "geheim", staat: Buffer.from(JSON.stringify(s)).toString("base64url") + "." + h, tekst: "hoi" })).status === 409);
  wat = () => ({}); stuk = 1; ok("één storing bij Claude: speler merkt niets", (await post({ code: "geheim", staat: d.staat, tekst: "kok" })).status === 200);
  const c = laatste; ok("verzoek volgens de documentatie", c.model === "claude-sonnet-5-6" && c.output_config.format.type === "json_schema" && !("temperature" in c));

  ok("zonder ElevenLabs-sleutel: alleen tekst", !d.regels[0].stem);
  await new Promise((r) => elf.listen(0, r)); Object.assign(process.env, { ELEVENLABS_API_KEY: "elf", PINTO_STEM_ID: "pinto1", ELEVENLABS_BASE_URL: "http://localhost:" + elf.address().port });
  wat = () => ({}); l = await speel("man", ["kok"]); const stem = (t, m = "GET") => fetch(url + "/api/stem" + (m === "GET" ? "?t=" + encodeURIComponent(t) : ""), m === "GET" ? {} : { method: "POST", body: JSON.stringify({ t }) });
  let a = await stem(l[0].regels[0].stem); ok("vaste zin: geluid, en Vercel mag hem bewaren", a.headers.get("content-type") === "audio/mpeg" && /s-maxage/.test(a.headers.get("cache-control")) && gesproken[0].sleutel === "elf" && gesproken[0].pad.includes("/pinto1"));
  a = await stem(l[1].regels[0].stem, "POST"); ok("bedachte zin: geluid, niets bewaard", a.status === 200 && a.headers.get("cache-control") === "no-store");
  ok("bedachte zin nooit in een webadres", (await stem(l[1].regels[0].stem)).status === 403);
  ok("niemand kan Pinto iets anders laten zeggen", (await stem(Buffer.from(JSON.stringify({ wie: "pinto", zin: "hallo", vast: true })).toString("base64url") + ".x")).status === 403 && (await stem(l[1].staat, "POST")).status === 403);

  const br = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await br.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" });
  p.on("pageerror", (e) => ok("geen fout in de pagina", false, e.message));
  const shot = (n) => out && p.screenshot({ path: path.join(out, "g_" + n + ".png") });
  wat = kies("bed", { beroep: { beroep_1650: "ziekentrooster", zin: "Een ziekentrooster dus. Dat is mooi werk, maar hier begint iedereen in de kelder." }, tellen: { zin: "Dat klopt." }, muur: { zin: "Ik heb zijn naam niet genoemd. Je zei dat je hier niemand kent. Hoe weet jij dan wie mijn buurman is?", vertrouwen: 1 } });
  await p.goto(url + "/?gesprek=geheim&kort"); await p.evaluate(() => window.ready); await shot("0_start");
  await p.click("[data-who=man]"); await p.click("#begin"); gesproken = [];
  let i = 0;
  for (const t of ["Govert", "Dirk", "psycholoog", "84", "Is dat Rembrandt?", "iedereen kent zijn schilderijen", "doe maar de kelder"]) {
    await p.waitForSelector("body.asking", { timeout: 90000 }); await p.waitForTimeout(1800); await shot(++i);
    if (i === 3) { await p.click("#help-open"); await p.click("[data-help=real]"); ok("de gids verklapt de buurman niet", !/Rembrandt/.test(await p.textContent("#help-answer"))); await p.click("#help-close"); }
    if (i === 6) ok("de val staat in beeld", /niet genoemd/.test(await p.textContent("#subtitle .line")));
    await p.fill("#answer-input", t); await p.keyboard.press("Enter"); await p.waitForFunction(() => !document.body.classList.contains("asking"));
  }
  await p.waitForSelector("body.done", { timeout: 90000 }); await p.waitForTimeout(1500); await shot("9_einde");
  ok("gesprek uitgespeeld op telefoonformaat", /vervolgd/.test(await p.textContent("#subtitle .line")) && await p.isVisible("#copy-talk"));
  ok("Pinto sprak elke zin uit", await p.evaluate(() => Object.keys(voiceBuffers).filter((k) => /^live/.test(k)).length) >= 8 && !(await p.evaluate(() => voiceMissed.filter((k) => /^live/.test(k)).length)), gesproken.length + " zinnen");
  stemStuk = true; await p.goto(url + "/?gesprek=geheim&kort"); await p.evaluate(() => window.ready); await p.click("[data-who=man]"); await p.click("#begin");
  for (const t of ["Govert", "Dirk"]) { await p.waitForSelector("body.asking", { timeout: 60000 }); await p.fill("#answer-input", t); await p.keyboard.press("Enter"); await p.waitForFunction(() => !document.body.classList.contains("asking")); }
  await p.waitForSelector("body.asking", { timeout: 60000 }); ok("ElevenLabs stuk: het gesprek gaat door met ondertitels", /voor de kost/.test(await p.textContent("#subtitle .line")));
  await p.goto(url + "/"); ok("zonder geheime link staat het gesprek uit", await p.evaluate(() => !praat.aan));
  await br.close(); nep.close(); elf.close(); web.close(); console.log(bad ? bad + " fout" : "alles goed"); process.exit(bad ? 1 : 0);
})();
