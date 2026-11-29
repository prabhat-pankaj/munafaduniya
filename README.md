# Munafa Duniya — games arcade

A static, no-build games website for [munafaduniya.com](https://www.munafaduniya.com). The home page lists every playable browser game with its thumbnail, and the contact page sends messages by email. There are no accounts, wallets, affiliate links or backend services.

## Pages

- `index.html` — animated home page and game grid.
- `contact.html` — contact form, delivered through [FormSubmit](https://formsubmit.co) to `munafaduniya@gmail.com`.
- `styles.css` — the shared visual system and responsive layout.
- `script.js` — filters, card tilt, reveal animations, mobile navigation and the contact form.

## Games

Each game lives in its own folder under `games/` with an `index.html` and a `thumbnail` image. The current line-up:

- Laddoo Roll
- Orb Rush
- Blob Dash
- DoodlePop Studio
- Sky Stack Rush
- Stardust Tail

To add a game, copy its folder into `games/` and add a matching `<article class="game-card">` block to the grid in `index.html`.

## Local preview

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Hosting

The site is served directly from the repository root by GitHub Pages. `CNAME` points it at `www.munafaduniya.com`; there is no build step or deployment configuration beyond that.
