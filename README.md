# ScratchGift

Make scratch-off tickets for the people you love. Add each person, pick a theme, fill their tickets
(gifts, coupons, "on its way", one grand prize, optional photos), then text each person their private link.
They scratch the tickets off on their phone and can send back a thank-you note.

- `public/` static pages: `index.html` (builder + dashboard), `scratch.html` (the page a relative opens at `/s/<link>`)
- `public/js/sg.js` and `public/css/themes.css` hold the themes, scratch foil, confetti, snow and sound
- `netlify/functions/` the API (Netlify Functions), data kept in Netlify Blobs

Themes: Santa's Nice List, Reindeer & Elves, Pink Cheetah, Silver Screen, Classic Christmas.
To add a theme: add it to `SG.THEMES` / `THEME_IDS` and the hero/foil/confetti tables in `sg.js`,
its styles in `themes.css`, and its id to `THEMES` in `netlify/lib/common.mts`.
