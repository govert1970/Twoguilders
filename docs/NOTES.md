# Two Guilders: living opening scene

Live page (private): https://claude.ai/artifact/3Ggz9ETtuFAZbQvKX2F939
Goal: a history game built step by step from paintings that stay paintings but feel alive.

## Decisions by the maker
- Daylight only. No glowing windows: they looked like electric light. Low evening sun is fine.
- A separate evening render with candlelight exists. If used: keep its painted light, only a soft flicker.
- Clouds must flow and reshape, not slide as one panel. Current clouds, smoke, tree and water are approved.
- Wind and cloud at the old maximum looked fake: tops are now wind .58, cloud .52 (LIM in scene.js).
- Cart wheels must face the way the man walks: one side-on wheel, partner behind it.
- Feet must stay planted. The first film failed on sliding feet and odd legs.
- Birds are liked, but stay in the sky and pass behind roofs.
- Sliders are for the maker only; players see just the scene.

## Open
- Which setting becomes the opening? Suggested: Morning (wind .35, cloud .35, smoke .5, water .4, dusk 0).
- Platform not confirmed (browser assumed). Not yet confirmed smooth on a real phone.
- Weather could follow the story. Close-ups need their own painting.

## Files (repository layout since 22 Dec 2026)
- work/src.png: the painting, 3840x2560. Coordinates in code are 2000 wide.
- work/shapes.py outlines; work/prep.py + work/wheel.py build work/tex/; work/pack.py packs web/assets.js
  (the scripts still use the old paths src.png, tex/, page/, work/: adjust before rebuilding)
- work/inpaint.cpp fills in the street behind the figures (g++ -O3 -fopenmp or plain -O3); the built program is not kept in the repository
- web/: the site. web/maker.html is the scene with sliders; web/index.html is the game demo.
- work/shot.js, ui2.js, ui3.js: checks. work/rec.js: records frames for a clip.

## Game version (22 Dec 2026)
- web/index.html uses the living painting as the street, without sliders (scene.js runs in player mode when there are no dials on the page).
- The camera zooms in on the two gentlemen at the steps (PINTO_SPOT in web/app.js); Pinto is for now one of them.
- Done from the Open list: game version, full screen, no sliders, title, start button, Vercel-ready.

## Living portrait of Pinto (22 Dec 2026)
- web/portrait.js redraws web/assets/portret_pinto.webp with WebGL: breathing (chest and shoulders), an occasional blink (the upper eyelid is stretched down over the eye), and a slow warm light on the face that grows a little while he speaks.
- Eye positions are in EYES at the top of portrait.js, as fractions of the painting. A new portrait needs new positions.
- Without WebGL the still portrait stays, with the old CSS glow.

## The player's name of 1650 (23 Dec 2026)
- Start screen asks "Ik kom aan als man / vrouw"; Begin stays grey until one is chosen.
- Pinto asks two plain questions (changed by the maker on 23 Dec, the first version asked both at once and felt clumsy): "Jou ken ik niet. Hoe heet je?" and then "En hoe heet je vader?" No father: he asks where the player comes from.
- Since 23 Dec a name of today first gets its counterpart of 1650 (Mike -> Michiel, Lisa -> Lijsbeth, Nick -> Claes): the lists TEGENHANGER_MAN and TEGENHANGER_VROUW at the top of web/naam.js, clear cases only. The maker asked for this after "Mike" stayed "Mike". Old Dutch short names that existed then (Kees, Jaap, Piet) stay. A name without counterpart (Kevin, Noor) stays as it is.
- web/naam.js builds the name with fixed rules, not with AI: man = first name + father + sz (Govert Dircksz), woman = first name + father + s (Sanna Jans), no father = first name + van + place. Old spellings come from the short list OUD at the top; a name that is not in it stays as it is. Each name has two forms: `toon` for the screen (Dircksz) and `spreek` for the voice (Dirkszoon).
- The name shows large with a small "Wijzig" button; an edited name applies at once. It lives only in `state` in the tab and is gone after "Opnieuw".
- For now the player types. Reading the typed answer (leesAntwoord, leesVader, leesHerkomst in naam.js) is a stopgap: from step 3 Claude reads the spoken answer and naam.js keeps building the name.
- Lines marked VOORLOPIG in web/app.js (askFrom, nameLine, all English) still need the scene script.
- Check with node work/test_naam.js.

## Checking motion on a phone (23 Dec 2026)
- The panel also shows how many frames per second the street draws (window.scene.stat() in scene.js) and a version line, to see whether the phone loaded the newest files.
- Add ?diag to the link for a small panel: reduced-motion setting, WebGL, frames per second, whether the street started and whether the portrait draws. It only measures; nothing is sent.
- In the game (web/index.html) the street always moves, also when the phone has "reduce motion" on: the maker's own iPhone had it on and the street stood still. The maker page (maker.html) still follows that setting. The portrait never looked at it.
- The portrait falls back to the still image if the phone takes its WebGL context away.

## Figures on a phone, and pausing the street (23 Dec 2026)
- On a phone held upright only the middle third of the painting shows, and the cart and the maid cross it only now and then. At Begin web/app.js (placeFolk) puts them so that both pass before the camera moves to Pinto: the cart is in view at once and gone after about 10 s, the maid enters after about 5 s and is gone after about 11 s. Wide screens are left alone.
- While Pinto fills the screen the street stops drawing (window.scene.pause(true)); it has to be switched on again when the street comes back at the end of the scene.

## Feedback from the first viewer, Nicolie (23 Dec 2026)
- Switching language made the start screen jump: every button and label now takes the width of the longest language (lockSizes in web/app.js).
- She watched the moving figures and forgot to read. Subtitle words now come in one by one (150 ms apart) and a soft dark shade rises at the bottom while a line shows. On a phone the maid now crosses in the first seconds, so the picture is calm when the narrator's line comes.
- The blink looked creepy: the shadow above the eye moved along with the eyelid. A second attempt in code (a painted eyelid) looked like a flat brown patch. Blinking is OFF now. The way back in is a second version of the same painting with closed eyes: set CLOSED_EYES in web/portrait.js and the portrait blends it in around the eyes, wiping from the top. That path was tested with a coloured stand-in image, not with a real closed-eyes painting.

## Context at the start, and the help button (23 Dec 2026)
- An outside tester did not know who Pinto was. Now the narrator says what you have and what you need, the girl with the bucket names Pinto before you see him, and a name card shows for four seconds when he appears. Texts come from the content thread (opening.md, rules v0.11).
- The girl with the bucket now starts at the far left of her path, so on a phone she walks through the picture while she speaks (about 15 s after Begin). This replaces the earlier timing.
- Tapping the picture during the opening goes to the next line.
- The "?" (web/help.js) is always there during play. It stops the game clock (pauseGame in web/app.js), the street, the sound and Pinto's slow camera move. The answers are fixed texts, so they cost nothing. Everything timed in the scene must use sleep() from app.js, not setTimeout, or it will run on behind the panel. In step 3 the microphone and the silence timer must listen to clock.paused as well.
- The demo now ends with Pinto's fixed closing line (he gives you work), because the opening promises work. When the free conversation comes (step 3), that line moves to the end of it.
- With ?diag the panel shows how often the help was opened and which question was tapped. Nothing is sent.
- Voices: every line in `narrator`, `girl`, `first`, `askFather`, `askFrom` and the closing lines needs a recording once the texts are approved.
- Check with node work/test_opening.js (needs playwright).

## More names, and the Gids button (23 Dec 2026)
- The maker chose to grow the fixed lists rather than ask AI: 576 names of today now have a counterpart of 1650 (308 for men, 268 for women). A name without counterpart still stays as it is.
- Spellings that turn one name into another (Anne -> Anna, Sanne -> Sanna) apply to women only (OUD_VROUW): Anne is also a man's name in Friesland.
- The round "?" button at the top right now carries the word "Gids" ("Guide" in English); the maker found the question mark unclear.

## Blinking is back, with a second painting (23 Dec 2026)
- The maker made a closed-eyes version of Pinto's portrait in ChatGPT. It matched the open-eyes painting almost exactly (measured shift under one pixel); work/ogen_dicht.py lays it on the first painting, matches the colour on the skin around the eyes and writes web/assets/portret_pinto_ogen_dicht.webp.
- web/portrait.js blends that painting in around the eyes only, wiping from the top, for a bit over 0.4 s every 3 to 7 s. Nothing above the eyes moves.
- A new portrait needs a new closed-eyes version and new eye positions (PORTRET.ogen in web/portrait.js); work/ogen_dicht.py now finds the eyes itself and stops when the two paintings do not match.
- All numbers that make a portrait live are in STANDAARD in web/portrait.js; what belongs to one painting is in PORTRET, and a person deviates only through PORTRET.karakter. The recipe is docs/RECEPT_PORTRET.md.

## Street sound (23 Dec 2026)
- The maker supplied four street recordings (25 s each) and one of birds (20 s), made with ElevenLabs sound effects; they are kept in work/geluid/.
- work/geluid.py builds web/assets/straatgeluid.mp3 (89 s): the birds run all the time, the four street recordings follow each other. Each street recording had one bang close to full scale; it is pushed down so it does not jump out. Rumble below 70 Hz is removed. The result is set to -30 LUFS because the maker wants it in the background.
- web/app.js plays it from Begin (browsers allow no sound before a tap), at volume 0.6, down to 0.25 while Pinto is in view. It restarts with a 3 s crossover instead of a hard loop.
- Not judged by ear by the builder: the balance between birds and street is the maker's call. The knobs are at the top of work/geluid.py (STRAAT, VOGELS, KLAP_PLAFOND, DOEL_LUFS) and web/app.js (STRAAT_VOLUME, STRAAT_BIJ_PINTO).

## Pinto's voice, fixed lines (23 Dec 2026)
- The maker recorded Pinto's six fixed Dutch lines in one ElevenLabs take (work/geluid/pinto_vaste_zinnen.mp3). work/stem.py cuts them into web/assets/stem/. The cut points were found by measuring the silences and having an offline speech recogniser (sherpa-onnx with the Whisper base model) read each piece, because the builder cannot listen.
- The lines carry no player name: the name shows large on screen and Pinto says "Zo heet je hier voortaan." The closing lines are "Morgen begin je bij mij in de kelder." (man) and "Morgen begin je bij mijn vrouw, Rachel." (woman). This replaces the earlier plan in which Pinto spoke the name; the display/voice forms of a name (Dircksz / Dirkszoon) stay in web/naam.js for when live speech comes.
- The recogniser was unsure about the fourth line ("hiervoor aan", "voor taarm"); "voortaan" is the builder's reading and has to be confirmed by the maker.
- web/app.js: speak(key) plays a recorded line and returns its length; subtitles then run at the pace of the voice. English has no voice yet and falls back to reading time.

## The narrator's voice (23 Dec 2026)
- The maker recorded five narrator lines in one take (work/geluid/verteller_opening.mp3); work/stem.py cuts them into web/assets/stem/verteller_nl_1..5.mp3. The recording carried a longer text than the demo had, so the narrator lines in web/app.js now follow the recording: two lines became five, and the last one points to the Gids button.
- Cut points come from measuring silences per 10 ms. A first pass per 50 ms missed the short first sound of line 3 and cut its start off; always measure fine before cutting.
- The opening is now about 15 s longer: Pinto's first question comes 46 s after Begin (measured without tapping ahead); before it was about 32 s (calculated from the old reading times, not measured).
- A tap ahead, or the next line, fades out the line that is playing (stopVoice in web/app.js), so two voices never overlap.
- The voice files are fetched when the page opens and decoded after the tap on Begin.

## Silence behind Pinto (23 Dec 2026)
- The maker heard the street sound repeat while Pinto talks. The street now fades out over 3 s when Pinto comes into view and stays silent during the conversation (STRAAT_BIJ_PINTO = 0 in web/app.js). It keeps running silently, so it can fade back in when the street returns at the end of the scene.

## The girl's voice (23 Dec 2026)
- The maker recorded the two lines of the girl with the bucket (work/geluid/meisje_opening.mp3); work/stem.py cuts them into web/assets/stem/meisje_nl_1.mp3 and _2.mp3. With this every Dutch line in the demo has a voice: narrator (5), girl (2), Pinto (6).
- Her recording is the quietest of the three (-21 LUFS against -19.5 for the narrator and -17 for Pinto). The levels were left as recorded; the maker judges by ear.
- An earlier upload for her held a different, grumbling text without Pinto in it; the maker withdrew it and it was not used.

## Opening music (23 Dec 2026)
- The maker supplied a 60 s piece ("Chamber at the Prinsengracht", work/geluid/muziek_prinsengracht.mp3) and suggested using the first 10 s at the start of the game. work/muziek.py cuts the first 12 s into web/assets/openingsmuziek.mp3.
- It starts at the tap on Begin (a browser allows no sound before a tap), plays at full strength for 4 s under the place-and-date card, drops to 30% as the narrator starts at about 5 s, and is gone at 10 s. The street sound waits and rises between 3 and 9 s. All knobs are MUZIEK_* and STRAAT_KOMT_OP in web/app.js.
- The file is loud (-12.6 LUFS), so it plays at 0.4. Nobody has judged the balance by ear yet.
- If the music file fails to load, the street starts at once as before.
- The other 50 s of the piece are unused.

## Birds behind Pinto, and sound on a silenced iPhone (23 Dec 2026)
- The maker wants no cart or street voices while Pinto talks, only birds, far away and very soft. work/geluid.py now also writes web/assets/vogels_ver.mp3 (birds only, 70 s, -36 LUFS, highs above 6 kHz cut so they sound distant). It runs silently from the start and fades in over 4 s when Pinto appears, while the street fades to zero in 2 s (soundForPinto in web/app.js; strength VOGELS_BIJ_PINTO). This replaces the full silence of earlier that day.
- If the sound files arrive after Pinto is already in view (slow connection, fast tapping), the street no longer fades in behind him.
- The maker heard no sound at all on his iPhone. Likely cause, NOT confirmed on the phone: Web Audio is muted by the iPhone's silent switch. The game now sets navigator.audioSession.type = "playback" inside the Begin tap; on phones without that setting it keeps a silent audio element playing, the older workaround. The ?diag panel shows which route was taken and whether the sound clock runs.
- A tap also resumes the sound if the phone suspended it (call, tab switch).

## The direction file (23 Dec 2026)
- After a day of hand-made voice files the maker asked for a smarter process. First building block: regie/opening.json is now the single source of every spoken line (who, Dutch, English, which voice). work/regie.py turns it into web/regie.js (what the game reads) and checks that every voice file belongs to the current text; see docs/REGIE.md.
- web/app.js no longer holds the spoken lines or the list of voice files. Screen labels (buttons, place card, Pinto's card) are still in TEXT in app.js.
- Recording through the ElevenLabs API (--maak) is written but has NOT run yet: no key and no voice ids in this session. The endpoint and response shape are from memory and must be confirmed on the first real call.
- Lesson: when cutting a block out of a file by its start and end markers, check what else sits between them. This refactor dropped STEM_VOLUME that way; the replay test caught it (the Dutch opening hung before the first line).

## Narrator silent on the iPhone (23 Dec 2026)
- After the silent-switch fix the maker heard music and other sounds on his iPhone, but not the narrator. Suspected cause, NOT confirmed on the phone: turning a sound file into playable sound takes time on a phone, and the narrator's first lines started before their voices were ready; a line without a ready voice was shown as subtitle only.
- Reproduced in the emulated phone by slowing that step to 9 s: the first two narrator lines were silent, everything later had its voice. Same pattern as reported.
- Fix: every line now waits until its own voice is ready (voiceWait in web/app.js), at most 6 s; after that it is shown without voice and listed in ?diag as "ZONDER STEM GETOOND". ?diag also shows after how many seconds the first and last voice were ready.
- A first attempt loaded the voices one after another, narrator first. Under the same slow test that was worse (everything queued behind everything), so voices still load together.

## The corner house, and the raised hand (23 Dec 2026)
- Five people tested the demo. Two remarks: the raised hand of the left gentleman looked fake, and the girl says Pinto lives in the corner house while the camera went to the two gentlemen.
- The house with the green door is the corner house: there is an alley to its right. On a phone that corner was out of view. The camera now slides right with the girl during her first line (HOEKHUIS) and goes to the front door during her second (VOORDEUR), both in web/app.js. PINTO_SPOT is gone; the gentlemen are passers-by.
- clampCam in web/scene.js now counts only what the screen shows, so on an upright phone the camera can move sideways without zooming. maker.html is unchanged. On a wide screen the whole house is already in view and only the second move is visible.
- The girl no longer crosses on her own schedule: maidEnters() brings her in during the narrator's last line. If that line is ever dropped, check that she is still in view when she speaks.
- The raised hand is no longer drawn (it had too few fingers, and there was no better hand to paint in). The other hands are part of the figures and stay still.

## No voices on an iPhone set to English (24 Dec 2026)
- The maker still heard music but none of the three voices on his iPhone. Reproduced: the demo chose English on any phone whose language is not Dutch, and English has no recordings. This explains the earlier report of 23 Dec as well; the timing theory above was never confirmed. Not yet confirmed on his phone.
- Fix: the demo always starts in Dutch, and a language without recordings now plays the Dutch voices under its own subtitles.
- ?diag shows the language of the game and of the phone. work/test_opening.js checks that the voices load in both languages.

## The leftover tip of the sleeve (24 Dec 2026)
- With the raised hand gone, a pointed bit of sleeve still stuck up beside the left gentleman. work/mouw.py reshapes his layer (work/tex/man1.webp) so the cloak runs in one line from chest to elbow, and swaps only that layer in web/assets.js.

## Free conversation with Pinto, typed (24 Dec 2026)
- Beta step 1, decided by the maker: talk first, microphone later. Design and test criteria: docs/GESPREK_PINTO.md.
- Only on with the secret link ?gesprek=CODE. Extra: &kort skips the opening, &model=haiku uses the cheap model, &diag shows points, cost and waiting time. Without the code the demo is unchanged.
- web/api/pinto.js runs on Vercel and calls Claude. Vercel needs two settings: ANTHROPIC_API_KEY and PINTO_CODE. The conversation state travels with the player, signed, so it cannot be altered and nothing is stored or logged.
- web/api/_pinto_regels.js holds the rules: the game decides steps, points and ending; the AI only words Pinto's reactions. Files with an underscore are not public.
- The trap: if the player names Rembrandt before anyone did, the game sees it itself and makes Pinto ask how he knows. The Gids hides that name until the wall scene is over.
- Tested with a mock Claude only (work/test_gesprek.js). NOT yet tested with the real one: how Pinto really talks, the waiting time and the cost.

## The girl vanished and came back (24 Dec 2026)
- Seen by the maker. Two things moved her: the scene restarts her walk 9 s after she has left, and maidEnters() places her on the left for her line. With the longer narration the first walk was already in view (21 s) when the second one moved her (24.6 s).
- Fix: scene.who(2200) now keeps her away until the game calls her again, and on a phone she is already away on the start screen. Measured in real time in an emulated phone: she is in view once, from 28 to 37 s, and speaks at 31 s.

## The girl on a phone held sideways, a laptop and a tablet (24 Dec 2026)
- Asked by the maker. On wide screens she still walked her own round, so she spoke while out of view. Now maidEnters() calls her on every screen. On a wide screen she comes from the far left and needs about 15 s, so she leaves two narrator lines earlier than on an upright phone.
- A phone held sideways does not show the bottom of the painting, where she walks. clampCam now also counts the visible height, and the camera sinks during the narrator's last line (opStraat in web/app.js).
- Measured in emulated screens with the walking speed corrected for the slow test machine: phone sideways, laptop, tablet, upright phone. Not on a real phone.

## Pinto speaks live (25 Dec 2026)
- The testers get Pinto with a voice. web/api/stem.js asks ElevenLabs for each line; Vercel needs ELEVENLABS_API_KEY and PINTO_STEM_ID (optional VERTELLER_STEM_ID). Without them, or when ElevenLabs fails, the conversation goes on with subtitles.
- Only lines signed by the game are spoken, so the page cannot be used to make other speech. Fixed lines may be cached by Vercel and cost once; lines made up on the spot are sent by POST and never cached, stored or logged.
- Default model is eleven_multilingual_v2 (same as the recorded lines); &stem=snel uses eleven_flash_v2_5 for comparison.
- The player types, or speaks with the microphone key on the phone's own keyboard. That may silence the game's sound for a moment; geluidAan() in web/gesprek.js turns it back on. NOT tested on a real iPhone.
- Tested with a mock Claude and a mock ElevenLabs only. &diag shows how long the voice took.
