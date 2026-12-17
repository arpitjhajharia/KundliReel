# KundliReel

A personal reel app built from your Vedic birth chart (kundli). You enter your birth details and design an avatar. KundliReel casts your chart and picks the **1–5 life ideas** most worth holding in mind. Each idea plays as a short animated vertical reel in which your avatar lives out that part of your chart. A daily **Today** screen gives you one question and one micro-action, plus a check-in streak.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # astronomy + insight engine tests
npm run build    # static site in dist/
```

Everything runs in the browser. There is no backend, and the profile stays in `localStorage`.

## How it works

| Layer | Files | What it does |
|---|---|---|
| Astronomy | `src/astro/` | Gets planet positions from [astronomy-engine](https://github.com/cosinekitty/astronomy), applies Lahiri ayanamsa, and computes the ascendant, whole-sign houses, nakshatra/pada, dignity, mean Rahu/Ketu and Vimshottari dasha (maha + antar). Tests check Makar Sankranti 2024 timing and that the ascendant sits on the eastern horizon. |
| Insights | `src/insights/` | Rule-based engine. It builds candidate themes (current dasha chapter, lagna, Moon, exalted/own-sign gifts, debilitated growth edges, stelliums, Rahu–Ketu axis, 10th lord, Saturn, 7th lord), scores them, ranks them with planet variety, and keeps the top *N*. Each theme carries an insight, a daily question, a micro-action, its chart basis, and a 6-beat story script. |
| Reels | `src/reels/` | Canvas renderer (9:16, 540×960 logical). Every reel has six scenes: **origin → journey → obstacle → turn → practice → mantra**. The palette comes from the theme's planet, and the backdrop from its house (city for the 10th, temple for the 9th, ocean for the 12th, and so on). Includes a procedural avatar, a WebAudio ambient pad keyed to the planet, and export to MP4/WebM via `MediaRecorder`. |
| App | `src/components/`, `src/App.tsx` | Onboarding (city search or manual coordinates/UTC offset), avatar editor, swipeable reel feed, Today screen with check-ins and streak, North Indian chart, placements table and dasha timeline. |

## Ideas for next steps

- **LLM-written scripts**: send the structured chart + selected themes to an LLM so the captions and insights sound more personal. Keep the rule engine as the source of truth for *what* the chart says.
- **Daily push notifications** (service worker + Web Push) to deliver the morning question.
- **Transits**: blend today's Moon/Saturn/Jupiter transits into the daily focus.
- **Richer animation**: Lottie/Rive scenes, or generative video per beat, using the same beat script.
- A geocoding API for any birth place, and true-node and other ayanamsa options.

KundliReel is for reflection, not prediction.
