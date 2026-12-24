// Speelt de demo op telefoonformaat door. Draaien met: node work/test_opening.js [map voor schermafbeeldingen]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "../web"), out = process.argv[2];
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png" };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split("?")[0].replace(/\/$/, "/index.html")); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "Content-Type": mime[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
let bad = 0;
const ok = (what, good, info = "") => { if (!good) bad++; console.log((good ? "ok    " : "FOUT  ") + what + (info ? "  (" + info + ")" : "")); };
(async () => {
  await new Promise((r) => srv.listen(0, r));
  const url = "http://localhost:" + srv.address().port + "/";
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const [lang, who, skip] of [["nl", "man", false], ["en", "vrouw", true]]) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, locale: "en-GB" /* een Engelse telefoon moet ook in het Nederlands beginnen */ });
    p.on("pageerror", (e) => ok("geen fout in de pagina", false, e.message));
    const shot = (n) => out && p.screenshot({ path: path.join(out, lang + "_" + n + ".png") });
    const line = () => p.evaluate(() => document.querySelector("#subtitle.show .line")?.textContent.trim() || "");
    await p.goto(url); await p.evaluate(() => window.ready);
    ok(lang + ": begint in het Nederlands", (await p.evaluate(() => state.lang)) === "nl"); if (lang === "en") await p.click("[data-lang=en]"); await p.click(`[data-who=${who}]`); await p.click("#begin");
    const t0 = Date.now();
    await p.waitForFunction(() => Object.keys(voiceBuffers).length === 13, null, { timeout: 15000 }).catch(() => {});
    ok(lang + ": stemmen geladen", (await p.evaluate(() => Object.keys(voiceBuffers).length)) === 13);
    if (skip) {
      const iv = setInterval(() => p.mouse.click(195, 300).catch(() => {}), 400);
      await p.waitForSelector("body.asking", { timeout: 60000 }); clearInterval(iv);
      ok(lang + ": doortikken", Date.now() - t0 < 22000, Math.round((Date.now() - t0) / 1000) + " s");
    } else {
      await p.waitForSelector("#subtitle.show.narrator", { timeout: 60000 }); await p.waitForTimeout(1500); await shot("1_verteller");
      await p.click("#help-open"); await p.click("[data-help=who]");
      ok(lang + ": uitleg voor Pinto", /nog niemand/.test(await p.textContent("#help-answer")));
      const left = () => p.evaluate(() => [...clock.waits].map((w) => Math.round(w.left)).join());
      const before = await left(); const st = await p.evaluate(() => scene.stat().frames);
      await p.waitForTimeout(7000);
      ok(lang + ": tijd staat stil", before && before === await left());
      ok(lang + ": straat staat stil", (await p.evaluate(() => scene.stat().frames)) - st <= 2);
      await p.click("#help-close");
      await p.waitForFunction(() => document.querySelector("#subtitle.show .name")?.textContent, null, { timeout: 60000 }); await p.waitForTimeout(2200); await shot("2_meisje");
      await p.waitForSelector("#namecard.show", { timeout: 60000 }); await p.waitForTimeout(1800); await shot("3_naamkaartje");
      await p.waitForSelector("body.asking", { timeout: 60000 });
      ok(lang + ": van Begin tot antwoorden", true, Math.round((Date.now() - t0 - 7300) / 1000) + " s zonder pauze, traag testscherm");
    }
    await p.fill("#answer-input", "Sam"); await p.click("#help-open"); await p.click("[data-help=real]"); await p.waitForTimeout(300); await shot("4_uitleg");
    ok(lang + ": uitleg over Pinto", /1645/.test(await p.textContent("#help-answer")));
    await p.keyboard.press("Escape");
    ok(lang + ": getypt antwoord blijft staan", (await p.inputValue("#answer-input")) === "Sam");
    await p.keyboard.press("Enter");
    await p.waitForFunction(() => !document.body.classList.contains("asking")); await p.waitForSelector("body.asking");
    await p.fill("#answer-input", "Jan"); await p.keyboard.press("Enter");
    await p.waitForSelector("body.done", { timeout: 60000 }); await p.waitForTimeout(1300); await shot("5_einde");
    ok(lang + ": Pinto geeft werk", /kelder|Rachel/.test(await line()), await line());
    await p.close();
  }
  await b.close(); srv.close(); console.log(bad ? bad + " fout" : "alles goed"); process.exit(bad ? 1 : 0);
})();
