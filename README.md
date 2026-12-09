# Vermaya Games

Learning games for kindergarten through 3rd grade, made for phones and tablets.
Live site: **https://quehill.github.io/vermaya-games/**

- **Profiles:** each child taps their avatar to play. Progress is saved per child on the device.
- **11 games in 5 subjects:**
  - Reading: Letter Match, Word Builder
  - Math: Quick Count, Number Line Jump, Add & Subtract
  - Spelling: Sight Word Snap, Missing Letter
  - Logic: Pattern Train, Odd One Out
  - Science: Who Lives Where?, Life Cycles
- **Daily Mix:** a short round that mixes skills the child is learning.
- **Grown-ups area:** behind a multiplication question. Shows progress by game and lets you change levels. Also sets a daily time limit, turns the optional phonics sound button on or off, and handles backup export/import.
- **Never included:** timers, ads, leaderboards, tracking, or accounts. Nothing leaves the device.
- **Installable and offline:** open the site, then use *Add to Home Screen*.

## How the learning research is applied

| Strategy | Where it shows up |
|---|---|
| Retrieval practice (Roediger & Karpicke 2006; Dunlosky et al. 2013) | Every screen asks the child to recall or work out an answer |
| Spaced practice | Missed items return after 10 min, then 1, 3, 7 and 16 days (Leitner boxes) |
| Interleaving (Rohrer & Taylor 2007) | Daily Mix alternates games/skills |
| Desirable difficulty (~85% rule, Wilson et al. 2019) | Level up after 5 of 6 right, down after 2+ of 4 wrong |
| Immediate, elaborated feedback (Hattie & Timperley 2007) | Mistakes show a worked example (ten-frames, arrays, letter tiles), then a retry |
| Systematic phonics & orthographic mapping (NRP 2000; Ehri 2014) | CVC → blends → digraphs → long vowels; tiles are sound-spellings (`sh`, `ee`) |
| Linear number line (Siegler & Ramani 2008) | Number Line Jump |
| Process praise (Mueller & Dweck 1998) | Praise for effort and strategy, never "you're smart" |
| Good educational apps are active, engaged, meaningful and social (Hirsh-Pasek et al. 2015) | One task per screen, minimal distraction, "Show a grown-up" prompt |

## Development

Requires Node 20+.

```sh
npm install
npm run dev        # local dev server
npm test           # unit tests (engine + every game level)
npm run build      # type-check + production build into dist/
npm run make-icons # regenerate PNG app icons
```

Code map:

- `src/engine/`: adaptive levels, spaced review, round planning, storage
- `src/games/`: each game is a `Game` with levels and a `generate(level, rng)` function
- `src/content/`: word lists, sight words, science and logic data
- `src/app/`: screens
- `src/ui/`: visuals

### Adding a game

Create a `Game` in `src/games/`, then add it to `GAMES` in `src/games/index.ts`.
Questions are plain data, either `choice` or `sequence`. The engine handles levels, review and Daily Mix automatically. The tests check every level of every game.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages.
One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
