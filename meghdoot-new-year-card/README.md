# Meghdoot New Year greeting card video

4:5, 1080x1350, 19.8 seconds. Final file: `export/meghdoot-new-year-card.mp4`. Post caption: `CAPTION.md`.

- `artwork/`: the eight ChatGPT images as received (prompts in `IMAGE-PROMPT.md`); `public/art/`: cut-out layers and the positions of every fairy light
- `src/time.ts`: when everything happens, in bars of the music; `src/scene.ts`: the yard, machines, lift, fireworks and petals; `src/Card.tsx`: hands, card, text and sound
- `tools_audio.py`: cuts the music and makes the firework and sparkle sounds
- Music: "Hollidays" by Grigoriy Nuzhny, Mixkit free license, no credit needed

Render: `npm ci && npx remotion render NewYearCard out/card.mp4`
