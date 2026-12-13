# Vermaya Games

Learning games for kindergarten through 3rd grade, made for phones and tablets.
Live site: **https://quehill.github.io/vermaya-games/**

- **Profiles:** each child taps their avatar to play. Progress is saved per child on the device.
- **Stars and My House:** children earn stars for learning (1 per right answer, +2 per finished round, +10 for a new level, +5 for trying a new game, +3 for the first round of the day, no streaks). They spend them on clothes for a drawn avatar, furniture, rooms, a bigger house and a pet. The avatar lives in the house on its own (cooks, sleeps, reads, paints, plays…) and the child watches, pans and zooms. Prices are always shown; no mystery boxes, timers or items taken away.
- **22 games in 6 subjects:**
  - Reading: Letter Match, Word Builder, Read & Match, Word Parts
  - Listening: Rhyme Time, Sound Detective, Listen & Find (they need the device's speech, so they're hidden on devices without it)
  - Math: Quick Count, Compare It, Number Line Jump, Add & Subtract, Tens & Ones, Shapes, Tell Time, Coins
  - Spelling: Sight Word Snap, Missing Letter
  - Logic: Pattern Train, Odd One Out
  - Science: Who Lives Where?, Life Cycles, Our World
- **Many kinds of questions:** each level mixes 2–9 question types for the same skill, such as picking an answer, putting things in order, sorting or matching, and building a number with blocks, coins or counters. Children can also tap objects to count them.
- **Read aloud:** instructions can be read aloud for children who are not reading yet. This is on by default for K and 1st grade. Listening questions always play their sounds, and pictures have a 🔈 button that says their name.
- **Daily Mix:** a short round that mixes skills the child is learning.
- **Grown-ups area:** behind a multiplication question. Shows progress by game and lets you change levels. Also sets a daily time limit, turns read-aloud and the phonics hint on or off, picks the voice, and handles backups.
- **Voice:** read-aloud uses the device's built-in voices and picks a natural-sounding female English voice automatically. Grown-ups can choose another voice and speed for each device. Better voices can be downloaded on the device itself:
  - iPhone/iPad: *Settings › Accessibility › Spoken Content › Voices*, then an "Enhanced" or "Premium" voice.
  - Android: *Text-to-speech* settings.
  - Windows/Edge: "Natural" online voices. Offline, the app falls back to an on-device voice.
  - iPhone/iPad notes: iOS only allows speech after the first tap, so the app unlocks speech on the child's first tap. It also waits a moment after stopping speech before speaking again, because Safari drops speech that starts right after a stop. If a chosen voice stays silent, the app switches to the system voice. *Grown-ups › Voice › Test voice* reports whether speech actually started.
- **Pictures:** emoji are drawn with [Microsoft Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) (MIT), so pictures look the same and stay clear on every device. `scripts/sync-emoji.mjs` copies only the pictures the app uses into `public/emoji/`. It runs automatically before `dev` and `build`.
- **Coins:** the coin photos in `public/coins/` are public-domain US Mint images from Wikimedia Commons:
  - [US One Cent Obv](https://commons.wikimedia.org/wiki/File:US_One_Cent_Obv.png)
  - [Jefferson-Nickel-Unc-Obv](https://commons.wikimedia.org/wiki/File:Jefferson-Nickel-Unc-Obv.jpg)
  - [Dime Obverse 13](https://commons.wikimedia.org/wiki/File:Dime_Obverse_13.png)
  - [2021-P US Quarter Obverse](https://commons.wikimedia.org/wiki/File:2021-P_US_Quarter_Obverse.jpg)
- **Never included:** timers, ads, leaderboards, tracking, or accounts. Nothing leaves the device.
- **Installable and offline:** open the site, then use *Add to Home Screen*.

## Keeping progress safe

- **Two copies on the device:** each save goes to `localStorage` and to IndexedDB. If one is cleared, the app restores from the other on the next start.
- **Restore points:** the last 14 days each have a restore point, under *Grown-ups › Saving & backups*.
- **Storage protection:** the app asks the browser to protect its storage from clean-up (`navigator.storage.persist()`).
- **Install it.** On iPhone/iPad, Safari can delete website data after 7 days without a visit. Apps added to the Home Screen are not subject to that limit. The Home Screen app has its own storage, separate from Safari, so install it first and play from the icon.
- **Backup files:** *Back up everyone* or *Back up (child)* opens the share sheet on phones, where you can choose Save to Files, Google Drive, AirDrop or email. Elsewhere it downloads a `.json` file.
- **Importing merges:** players are matched, the most recently played copy of each wins, and nobody is deleted. You can use this to move a child to another device or to restore one.

## How the learning research is applied

| Strategy | Where it shows up |
|---|---|
| Retrieval practice (Roediger & Karpicke 2006; Dunlosky et al. 2013) | Every screen asks the child to recall or work out an answer |
| Spaced practice | Missed items return after 10 min, then 1, 3, 7 and 16 days (Leitner boxes) |
| Interleaving (Rohrer & Taylor 2007) | Daily Mix alternates games/skills |
| Varied practice and concreteness fading (Fyfe et al. 2014) | Each skill is asked several ways and moves from pictures to symbols, e.g. objects → ten-frames → numerals. Rounds avoid repeating a question type and favour questions not seen recently |
| Phonemic awareness and decoding (WWC Foundational Reading guide, Foorman et al. 2016) | Listening games cover rhyme, syllables, first/last/middle sounds and counting sounds. Read & Match adds reading sentences and short stories. Activities are modeled on Lexia Core5's Pre-K–3 activity types |
| Desirable difficulty (~85% rule, Wilson et al. 2019) | Level up after 5 of 6 right, down after 2+ of 4 wrong |
| Immediate, elaborated feedback (Hattie & Timperley 2007) | Mistakes show a worked example (ten-frames, arrays, letter tiles), then a retry |
| Systematic phonics & orthographic mapping (NRP 2000; Ehri 2014) | CVC → blends → digraphs → long vowels; tiles are sound-spellings (`sh`, `ee`) |
| Linear number line (Siegler & Ramani 2008) | Number Line Jump |
| Process praise (Mueller & Dweck 1998) | Praise for effort and strategy, never "you're smart" |
| Rewards that inform, not control (Deci, Koestner & Ryan 1999; self-determination theory) | Stars come from right answers, mastery and trying new games, not from time spent. The child chooses what to buy, sets their own goal, and starts with a free avatar and bedroom. Rewards are cosmetic only, with no mystery boxes, streaks or penalties. Stopping early keeps the stars already earned |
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
- `src/rewards/`: stars economy, item catalog, avatar, house, shop and the avatar's simulated life

### Adding a game

Create a `Game` in `src/games/`, then add it to `GAMES` in `src/games/index.ts`.
Questions are plain data: `choice`, `sequence` (put in order), `sort` (put items in bins, or match pairs), `build` (make a total with unit buttons) or `swap` (change letters of a word using a letter bank, for word chains).
Question keys follow `prefix:format:details`. The `format` part names the question type, and rounds rotate between formats.
Give each level several formats with `pickFormat`. Put audio the question depends on in `prompt.listen`, and give picture choices a `say` word.
Choices are laid out in two columns; set `layout: 'list'` for one wide column (chosen automatically for long sentence answers) or `layout: 'row'` to show them as one tappable row (e.g. "find the mistake" in a pattern). Picture choices get a screen-reader label from `say`, `small` or a description of the picture.
`explain.say` replaces the spoken explanation, e.g. to let a child hear sounds in example words instead of letter names.
Visuals include shapes cut into equal or not-equal parts (`shaded.cut`, `shaded.unequal`), realistic coins (`show: 'plain'`), dice dots to 10, number lines with minor ticks, blanks, several arrows and labelled jumps, and `scene` pictures for position words.
For things with no emoji, write a token like `:tadpole:` anywhere a picture goes; the drawings live in `src/ui/art/`.
The engine handles levels, review and Daily Mix automatically. The tests check every level of every game, including that it has at least 2 formats and enough distinct questions to fill a round.

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes to GitHub Pages.
One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
