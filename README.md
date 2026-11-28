# Hearthside

**Put the phones down. Pass one around.**

Hearthside is a pass-the-phone conversation game for winter gatherings, built for the [CSC Winter Sparkathon](https://csc-winter-sparkathon.devpost.com/) (theme: technology that helps people connect, support one another, and share meaningful experiences).

Live: https://mogzz2008.github.io/hearthside/

## Why
The U.S. Surgeon General's 2023 advisory *Our Epidemic of Loneliness and Isolation* reported that about half of U.S. adults experience loneliness. Holiday gatherings put several generations in one room, but they often end up on separate screens. Hearthside turns one phone into the thing that brings the table together.

## What it does
- **Then & Now cards.** A teen and a grandparent answer the *same* question ("How did your family stay warm on the coldest night you remember?"). Hearthside picks the partner whose generation is furthest from the person drawing.
- **Pass-the-phone turns.** A full-screen hand-off tells the table whose turn is next, so nobody has to guess.
- **Kid-safe deck.** Add a kid and the grown-up "Deep" cards drop out automatically.
- **Two swaps per player** for questions someone would rather skip.
- **Memory jar.** Save a one-line memory after a story; an ember drops into the jar.
- **Ask someone far away.** One tap copies a link that carries only the question (`#q=b08&from=Rafi`). The relative who could not come opens it and calls back with their answer. No server, no account.
- **Keepsake card.** At the end, the browser paints a 1080×1350 PNG with every name and memory, ready to print or text.
- **Care:** large-text mode, sound off by default (Web Audio cues), `prefers-reduced-motion` respected, keyboard-friendly, works offline once loaded, and **Forget everything** wipes local storage.

## Privacy
Everything runs in the browser. Names and memories are stored only in this browser's `localStorage` and never sent anywhere. There is no backend, analytics, or tracking.

## Run locally
```bash
npm install
npm run serve      # http://127.0.0.1:8080
npm run check      # lint (0 warnings) + 23 unit tests + 115 headless Chrome checks (desktop + mobile)
```

## Built with
HTML, CSS, vanilla ES modules, Canvas 2D, Web Audio. Fonts: Fraunces and Atkinson Hyperlegible (SIL OFL). Tests: `node:test`, Puppeteer-core.

## AI disclosure
I used an AI coding assistant to help write code, tests, and the demo video narration. All 36 prompt cards were written for this project. The app itself does not call any AI model.

## License
MIT
