# Speed-O-Controls at SMME 2026

A 50-second 4:5 (1080×1350, 30 fps) social video, built with [Remotion](https://www.remotion.dev/).
Same light-page system as the Meghdoot videos, recoloured to the Speed-O-Controls brand: maroon #8B1014 and steel grey #4A5462 on #F5F4F3.

## Structure

| Time | Scene |
|---|---|
| 0–4s | Logo reveal |
| 4–8s | Title: Speed-O-Controls at **SMME 2026**, with the full exhibition name |
| 8–12s | Event details: 8–10 December 2026 · Biswa Bangla Exhibition Center · Hall B, Stall No. 113 |
| 12–20s | Our stall, four shots in one card |
| 20–24s | Triptych: Precision. Control. Reliability. |
| 24–28s | On the floor, quick product cuts |
| 28–41s | Conversations with visitors and partners |
| 41–46s | THANK YOU (lands on the music's drop) with a photo tile burst |
| 46–50s | End card: logo, hashtags, stall and venue, MK Power & Control logo |

## Commands

```bash
npm install
npm run studio   # preview & tweak
npm run render   # writes out/speedocontrols-smme-2026.mp4
```

Point Remotion at a local headless Chromium if it cannot download its own:
`REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render`.

## Assets

- `export/speedocontrols-smme-2026.mp4`: the final video (CRF 20, ready to post).
- `public/photos/`: 18 of the 19 supplied photos, upscaled 1.4× and lightly sharpened.
- `public/logo.png`, `public/mk_logo.png`: logos cut out of the event poster. Swap in original files for sharper edges.
- `public/audio/impact_allegretto.mp3`: "Impact Allegretto" by Kevin MacLeod (incompetech.com), CC BY 4.0. **Credit required**, see `CAPTION.md`.
- `public/audio/whoosh*.wav`, `boom.wav`: synthesised transition effects.
