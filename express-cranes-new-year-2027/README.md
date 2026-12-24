# Express Cranes New Year 2027

4:5, 1080x1350, 22.4 seconds. Final file: `export/express-cranes-new-year-2027.mp4`.

- `build.py` draws the film, `audio.py` mixes the sound. `python build.py` renders it, `python build.py 100 260` makes test stills. Needs numpy, opencv-python-headless, pillow and ffmpeg.
- Crane photos come from the client and expresscranes.com. `assets/cranes/` holds the cutouts.
- To use a generated background, save it as `assets/empty-yard.png` and render again.
- `IMAGE-PROMPT.md` and `chatgpt-references/` are for making that background in ChatGPT.
- Music: "It's Love" by Michael Ramir C. (Mixkit free licence, no credit needed).
