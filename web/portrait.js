// Het levende portret van Pinto.
// Het schilderij zelf blijft onaangetast; dit tekent het elke beeldje opnieuw met kleine bewegingen:
//   1. ademen: borst en schouders rijzen en dalen heel licht
//   2. lichtspel: het licht op zijn gezicht schuift en flakkert zacht, als zon door wolken
//   3. knipperen: alleen als er een tweede schilderij met gesloten ogen is (zie CLOSED_EYES hieronder)
// Werkt het niet op een toestel (geen WebGL), dan blijft het gewone stille portret staan.

(function () {
  const img = document.querySelector("#pinto img");
  if (!img) return;

  // Knipperen staat UIT zolang hier geen bestand staat.
  // Twee pogingen om het ooglid met code te tekenen zagen er niet goed uit (de schaduw boven het oog
  // schoof mee, of het ooglid werd een egaal bruin vlak). De goede oplossing is een tweede versie van
  // hetzelfde schilderij met gesloten ogen: zelfde maat, zelfde uitsnede, alleen de ogen dicht.
  // Zet dat bestand in web/assets en vul hier de naam in, bijvoorbeeld "assets/portret_pinto_ogen_dicht.webp".
  // Het portret mengt dan rond de ogen even het gesloten schilderij in, van boven naar beneden.
  const CLOSED_EYES = "";

  // Plek van de ogen in het schilderij, als deel van breedte en hoogte (0 tot 1).
  // cx, cy = midden van de oogopening; rx, ry = halve breedte en halve hoogte ervan.
  const EYES = [
    { cx: 0.4010, cy: 0.2503, rx: 0.0275, ry: 0.0068 }, // zijn rechteroog (links in beeld)
    { cx: 0.5000, cy: 0.2365, rx: 0.0300, ry: 0.0076 }, // zijn linkeroog
  ];

  const VERT = `
    attribute vec2 p;
    varying vec2 uv;
    void main() {
      uv = vec2((p.x + 1.0) * 0.5, (1.0 - p.y) * 0.5);
      gl_Position = vec4(p, 0.0, 1.0);
    }`;

  const FRAG = `
    precision highp float;
    varying vec2 uv;
    uniform sampler2D tex;
    uniform sampler2D tex2;  // hetzelfde schilderij met gesloten ogen, als dat er is
    uniform float closed;    // 1 = er is een schilderij met gesloten ogen
    uniform float t;        // tijd in seconden
    uniform float blink;    // 0 = open, 1 = dicht
    uniform float speak;    // 0 tot 1: hij spreekt
    uniform vec4 eye0;      // cx, cy, rx, ry
    uniform vec4 eye1;

    // Knipperen met een tweede schilderij (gesloten ogen): rond elk oog schuift het gesloten beeld
    // van boven naar beneden over het open beeld. Geeft terug hoeveel van het gesloten beeld te zien is.
    float lid(vec2 q, vec4 e) {
      vec2 d = (q - e.xy) / (e.zw * vec2(1.5, 3.4));      // ruim om het oog heen
      float inside = 1.0 - smoothstep(0.75, 1.0, length(d));
      if (inside <= 0.0 || blink <= 0.0) return 0.0;
      float edge = -1.0 + blink * 2.3;                     // de rand van het ooglid, van boven (-1) naar onder (+1)
      return inside * (1.0 - smoothstep(edge - 0.18, edge + 0.18, d.y));
    }

    void main() {
      vec2 q = uv;

      // 1. Ademen: borst en schouders rijzen en dalen. Het hoofd beweegt nauwelijks mee.
      float breath = sin(t * 1.35) * 0.5 + 0.5;            // ongeveer 4,6 seconden per ademhaling
      breath = breath * breath * (3.0 - 2.0 * breath);
      // Het meest bij borst en schouders; de hand op de tabak blijft vrijwel stil liggen.
      float body = smoothstep(0.28, 0.50, q.y) * (1.0 - 0.85 * smoothstep(0.62, 0.86, q.y));
      q.y += (0.0018 + 0.0105 * body) * (breath - 0.5);
      q.x = 0.52 + (q.x - 0.52) * (1.0 - 0.0090 * body * (breath - 0.5));
      // Als hij spreekt: een heel kleine beweging van het hoofd.
      // Zijn hoofd is nooit helemaal stil: een heel trage, kleine beweging, ook als hij zwijgt.
      q.x += 0.0011 * sin(t * 0.43) * (1.0 - body);
      q.y += 0.0007 * sin(t * 0.31 + 2.0) * (1.0 - body);
      q.x += speak * 0.0012 * sin(t * 2.3) * (1.0 - body);
      q.y += speak * 0.0010 * sin(t * 3.1 + 1.0) * (1.0 - body);

      // Knipperen (alleen met een tweede schilderij)
      vec3 c = texture2D(tex, q).rgb;
      if (closed > 0.5) {
        float m = max(lid(q, eye0), lid(q, eye1));
        if (m > 0.0) c = mix(c, texture2D(tex2, q).rgb, m);
      }

      // 2. Lichtspel: een warme lichtvlek die langzaam schuift en zacht flakkert.
      vec2 lp = vec2(0.40 + 0.08 * sin(t * 0.37), 0.22 + 0.04 * sin(t * 0.29 + 2.0));
      vec2 d = (uv - lp) * vec2(1.0, 1.33);
      float spot = exp(-dot(d, d) / 0.060);
      float flick = 0.55 + 0.25 * sin(t * 0.7) + 0.12 * sin(t * 1.9 + 1.3) + 0.08 * sin(t * 4.3);
      float light = spot * (0.17 * flick + 0.10 * speak);
      c *= 1.0 + light * vec3(1.15, 1.0, 0.78);
      // Het hele doek ademt ook een fractie mee in helderheid.
      c *= 0.985 + 0.02 * sin(t * 0.37) + 0.015 * (breath - 0.5);

      gl_FragColor = vec4(c, 1.0);
    }`;

  function start() {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1200;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    if (!gl) return;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      return s;
    };
    let prog;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) {
      console.warn("Levend portret niet beschikbaar", e);
      return;
    }
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);

    const U = (n) => gl.getUniformLocation(prog, n);
    gl.uniform1i(U("tex"), 0);
    gl.uniform1i(U("tex2"), 1);
    gl.uniform1f(U("closed"), 0);
    if (CLOSED_EYES) {
      const shut = new Image();
      shut.onload = () => {
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, shut);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1f(U("closed"), 1);
      };
      shut.src = CLOSED_EYES;
    }
    const uT = U("t"), uBlink = U("blink"), uSpeak = U("speak");
    gl.uniform4f(U("eye0"), EYES[0].cx, EYES[0].cy, EYES[0].rx, EYES[0].ry);
    gl.uniform4f(U("eye1"), EYES[1].cx, EYES[1].cy, EYES[1].rx, EYES[1].ry);

    // Het canvas neemt de plaats van het stille plaatje in.
    img.after(canvas);
    img.style.display = "none";
    document.body.classList.add("live-portrait");

    // Knipperen: om de 3 tot 7 seconden, een enkele keer twee keer na elkaar.
    // Een knipper duurt ruim 0,4 seconde: rustig dicht, heel even dicht, iets trager weer open.
    const CLOSE = 0.14, HOLD = 0.05, OPEN = 0.24;
    const ease = (x) => x * x * (3 - 2 * x);
    let blinkStart = -1;
    let nextBlink = 2.5;
    let forced = null; // alleen voor testen: vaste stand van het ooglid
    const blinkAt = (now) => {
      if (forced !== null) return forced;
      if (blinkStart < 0 && now >= nextBlink) blinkStart = now;
      if (blinkStart < 0) return 0;
      const d = now - blinkStart;
      if (d >= CLOSE + HOLD + OPEN) {
        blinkStart = -1;
        nextBlink = now + (Math.random() < 0.1 ? 0.45 : 3 + Math.random() * 4);
        return 0;
      }
      if (d < CLOSE) return ease(d / CLOSE);
      if (d < CLOSE + HOLD) return 1;
      return 1 - ease((d - CLOSE - HOLD) / OPEN);
    };

    // Als de telefoon de tekenlaag afpakt (te weinig geheugen), komt het stille portret terug.
    let lost = false;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      lost = true;
      canvas.style.display = "none";
      img.style.display = "";
      document.body.classList.remove("live-portrait");
    });

    let speak = 0;
    let frames = 0;
    function draw(now) {
      if (lost) return;
      frames++;
      const target = document.body.classList.contains("speaking") ? 1 : 0;
      speak += (target - speak) * 0.04;
      gl.uniform1f(uT, now);
      gl.uniform1f(uBlink, blinkAt(now));
      gl.uniform1f(uSpeak, speak);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    const t0 = performance.now();
    let manual = false; // alleen voor testen: beeldjes een voor een tekenen
    function frame() {
      requestAnimationFrame(frame);
      // Alleen tekenen als Pinto in beeld is; dat spaart de batterij.
      if (manual || (!document.body.classList.contains("pinto") && forced === null)) return;
      draw((performance.now() - t0) / 1000);
    }
    frame();

    window.pintoPortrait = {
      setBlink: (v) => { forced = v; },
      renderAt: (seconds) => { manual = true; draw(seconds); },
      status: () => ({ frames, lost }),
    };
  }

  if (img.complete && img.naturalWidth) start();
  else img.addEventListener("load", start, { once: true });
})();
