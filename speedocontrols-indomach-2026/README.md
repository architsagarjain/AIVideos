# Speed-O-Controls at IndoMach Nagpur 2026

A 52-second 4:5 (1080×1350, 30 fps) highlight video, built with [Remotion](https://www.remotion.dev/).
Same system as `../speedocontrols-smme-2026`: Speed-O-Controls logo top left, IndoMach logo top right, brand contact footer on every frame.

## Structure

| Time | Scene |
|---|---|
| 0–4s | Logo reveal: "IndoMach Nagpur 2026 · Highlights" |
| 4–8s | Title: Highlights from **IndoMach 2026** |
| 8–12s | Event recap: held on 11–14 December 2026 · RTMN University Ground · Stall No. B-43 |
| 12–20s | Our stall, four shots (the full band enters here) |
| 20–24s | Triptych: Precision. Control. Reliability. |
| 24–28s | On the floor, quick product cuts |
| 28–36s | Visitors at the stall |
| 36–44s | Token of appreciation: the Speed O Controls trophy at the stall |
| 44–48s | THANK YOU (lands on the music's next phrase) with a photo tile burst |
| 48–52s | End card: logo, hashtags, event dates, IndoMach logo |

## Commands

```bash
npm install
npm run studio   # preview & tweak
npm run render   # writes out/speedocontrols-indomach-2026.mp4
```

Point Remotion at a local headless Chromium if it cannot download its own:
`REMOTION_BROWSER=/path/to/chrome-headless-shell npm run render`.

## Assets

- `export/speedocontrols-indomach-2026.mp4`: the final video (CRF 20, ready to post).
- `public/photos/`: photos 6–23 of the 23 supplied, numbered as in the upload. Photos 1–5 were left out: they show the SMME 2026 stall in Kolkata, not IndoMach. Photos 20 and 21 were removed because they show the SP Cranes trophy.
- `public/logo.png`, `public/indomach_logo.png`: logos cut out of the event posters.
- `public/footer.png`: the contact footer from the brand template.
- `public/audio/motivating_mornings.mp3`: "Motivating Mornings" by Ahjay Stelino (Mixkit Stock Music Free License, no credit required).
