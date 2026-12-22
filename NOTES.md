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
- Then: game version, full screen, no sliders, title "Two Guilders", start button, for Vercel.
- Platform not confirmed (browser assumed). Not yet confirmed smooth on a real phone.
- Weather could follow the story. Close-ups need their own painting.

## Files
- src.png: the painting, 3840x2560. Coordinates in code are 2000 wide.
- work/shapes.py outlines; work/prep.py + work/wheel.py build tex/; work/pack.py packs page/assets.js
- work/inpaint.cpp fills in the street behind the figures (g++ -O3 -fopenmp or plain -O3)
- page/: the finished site. work/shot.js, ui2.js, ui3.js: checks. work/rec.js: records frames for a clip.
