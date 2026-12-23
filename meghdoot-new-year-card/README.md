# Meghdoot New Year greeting card video

4:5, 1080x1350, 21 seconds. Final file: `export/meghdoot-new-year-card.mp4`. Post caption: `CAPTION.md`.

- `artwork/`: the eight ChatGPT images as received (prompts in `IMAGE-PROMPT.md`); `public/art/`: cut-out layers used in the film and the positions of the fairy lights
- `src/time.ts`: when everything happens, in bars of the music; `src/scene.ts`: the yard, crane, truck, lift, fireworks and greeting; `src/Card.tsx`: hands, opening and closing card, sound
- `tools_audio.py`: cuts the music and makes the firework sounds
- Music: "Ramp It Up" by Ahjay Stelino, Mixkit free license, no credit needed

Render: `npm ci && npx remotion render NewYearCard out/card.mp4`

Headline font: Michroma, chosen to match the letters of the Meghdoot wordmark.
