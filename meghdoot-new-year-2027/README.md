# Meghdoot: 2026 year in review and New Year 2027 film

4:5 launch-style film (1080x1350, 30 fps, 57.5 s) built with Remotion and three.js.

- `src/MeghdootNewYear.tsx`: timeline, on-screen words, sound cues
- `src/stages.ts`: the 3D scenes (numerals, machines, crane hook, camera moves)
- `src/india.ts`: 3D India map, state pops, Jamnagar pin (outline: Natural Earth, public domain, India point of view)
- `src/Dawn.tsx`: fireworks over the sunrise in the New Year scene
- `src/Three.tsx`: light studio, shadows, motion blur
- `src/DeepPhoto.tsx`: photos with depth (parallax from a depth map)
- `public/bg`: background pictures (sky, wall, hall, yard), AI-generated with ChatGPT from `IMAGE-PROMPT.md`; machines and people are always real photos
- `src/Plate.tsx`: full-frame backgrounds
- `public/cut`: machines and team cut out of the client's photos, with ground shadows
- `public/deep`: full photos and their depth maps

Render: `npm ci && REMOTION_BROWSER=<chrome-headless-shell> npm run render` (software 3D, roughly 10-20 minutes on 4 cores)

Music: "The Journey" by Ahjay Stelino (Mixkit Stock Music Free License, no credit needed), 90 BPM,
edited on bar lines so the quiet bar falls under the last lift and the return lands on 2027 (48.0 s).
Sound effects are synthesised for this film. Font: Archivo (SIL Open Font License).

`IMAGE-PROMPT.md`: ready-to-paste prompt for Claude in Chrome to generate background images for this film.
