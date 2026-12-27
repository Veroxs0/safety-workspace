# Factory System — React front-end

A Create React App front-end for a factory safety-training experience: a home view with an intro video and Arabic text-to-speech (`SpeechSynthesis`, `ar-EG`), plus a courses view (`src/Courses.js`) with a localStorage-based course player — login state and per-video completion/progress locking are kept client-side only.

## Run
```bash
npm install
npm start        # dev server on http://localhost:3000
npm run build    # production build to build/
```

## Notes on this upload
- `node_modules/` and `build/` are excluded (standard CRA `.gitignore`); run `npm install` first.
- The five course videos (~75 MB, originally in `public/Videos/Video1.mp4` … `Video5.mp4`) are **not** included in this repository — drop them into `public/Videos/` locally if you need the full experience. The small intro video (`src/assets/your-video.mp4`) is included. Video URLs in `Courses.js` were fixed to the correct case (`/Videos/...`) during upload cleanup (the original lowercase `/videos/...` breaks on case-sensitive hosting).
- The default CRA boilerplate test (`App.test.js`, expecting a "learn react" link) and `setupTests.js` were removed — they never matched this app. There are currently no automated tests.
- A related loose fragment (`background/` — `app.jsx`, `HeroSection.jsx`, `background.html/css`) existed next to this project but was not integrated into `src/`; it is not included here.
- Front-end only: progress/auth are not backed by any server (localStorage), and several images in `src/assets/` are unoptimised multi-MB PNGs.
