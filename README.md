# Maged Sadeq, portfolio

A single-page personal site for Maged Sadeq, clinical pharmacist in Damietta, Egypt.

Live at https://magedsadeq.github.io/maged-sadeq-portfolio/ (Arabic: add `?lang=ar`).

English, with a button that switches the whole page to Arabic and mirrors it right to left. Adding `?lang=ar` to the address opens it directly in Arabic.

## Files

- `src/main.tsx` mounts the app
- `src/App.tsx` the page: sections, motion, language switch
- `src/content.ts` every word on the page, in English and in Arabic
- `src/style.css` the ivory and bronze styling, layout and animation
- `src/photos/portrait.png` the portrait photo, cut out with no frame

## Run it locally

```bash
npm install
npm run dev
```

## Deploy

Pushing to `main` builds the site and publishes it to GitHub Pages. The first time, open Settings, then Pages, and set Source to GitHub Actions. After that every push updates the live site.
