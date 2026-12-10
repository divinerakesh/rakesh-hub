# Rakesh — 3D portfolio

A floating-objects 3D portfolio built with Three.js. Your photo floats at the centre; five objects
(About, What I do, Projects, Achievements, Contact) orbit around it. Click one (or use the menu / arrow keys) and the
camera flies to it and a panel opens. Esc or the logo returns to the hub.

## Open it
Double-click `index.html`. The 3D code is pre-built in `js/bundle.js` (your photo is embedded in it), so no
server is needed. Fonts load from Google Fonts when online.

## Change the words
Everything you read on the site is in `src/data.js`. After editing it:

    npm install
    npm run build

That rewrites `js/bundle.js`. To swap the photo, replace `src/photo.jpg` (square, ~640px) and rebuild.
Colours live at the top of `style.css` (jet black #0A0A0A, cerulean #007BA7, neon rose #FF2D95); the 3D colours are `ROSE` and `BLUE` at the top of `src/main.js`.

## Add a project or an achievement
Open `src/data.js`. Under `work` (Projects) or `achievements`, copy one block inside `items`, change the words,
then run `npm run build` and upload the changed files. The panels scroll, so add as many as you like.

## Colour themes
Four colour themes sit in the swatch picker at the top right (your neon rose + cerulean blue is the default;
the visitor's choice is remembered). Edit or add themes in `src/data.js` (`themes`, `defaultTheme`) and rebuild.

## Publish (Cloudflare Pages, same as before)
Upload the whole folder to your GitHub repo root. Framework preset: None, build command: blank,
output directory: `/`. `js/bundle.js` is already built, so nothing needs to run on Cloudflare.
`functions/api/chat.js` and `chatbot-widget.js` are your original chatbot, unchanged
(only the button colour is set to cerulean in `index.html`).

## Files
- `index.html`, `style.css` — page shell and styling
- `src/main.js` — the 3D scene · `src/ui.js` — panel layout · `src/data.js` — your content
- `js/bundle.js` — built output (generated, don't edit)
- `profile.jpg`, `favicon.svg`, `chatbot-widget.js`, `functions/` — carried over from your site
