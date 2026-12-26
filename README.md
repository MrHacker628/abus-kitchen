# Abu's Kitchen

**Catering & Events · Goa.** Scale recipes to the plate, merge the market/kirana list, and send kitchen prep sheets (PDF) on WhatsApp.
A static, installable web app (PWA). There's no server: all recipes and orders are saved on each device (`localStorage`).

Live: **https://mrhacker628.github.io/abus-kitchen/**

## The logo
A steaming cooking pot marked with an "A", under a Goan coconut palm, framed by curry leaves, pepper, cardamom, cinnamon and star anise.

![Abu's Kitchen](icons/icon-512.png)

```
index.html      page markup
styles.css      styles
app.js          logic + UI (sample recipes at the top)
manifest.json   app name/icons for "Install"
sw.js           offline cache (bump CACHE on every deploy)
icons/          icon-512/192/180 (full logo), icon-maskable-512, monogram-128 + favicon-64 (pot close-up)
test.js         node test.js  -> checks scaling & merging
```

## Run locally
```
python -m http.server 8765
```
Then open http://localhost:8765.

## Publish an update (GitHub Pages)
1. Change the files.
2. In `sw.js`, bump the version: `abus-kitchen-v13` → `abus-kitchen-v14`.
3. Commit and push:
   ```
   git add -A
   git commit -m "Describe the change"
   git push
   ```
4. About a minute later the site updates. Open apps reload themselves onto the new version.

## Install on a phone
- **Android (Chrome):** open the link → tap **Install** in the header (or ⋮ → *Add to Home screen* / *Install app*).
- **iPhone (Safari only):** open the link → *Share* → *Add to Home Screen*.

Open it once while online. After that it also works offline, including making PDFs.

## Moving recipes between phone and laptop
*Backup* tab → **Export Backup (JSON)** on one device. Send the file to yourself → **Import Backup** on the other device. Import merges: same-ID items are overwritten and new ones are added.
Clearing the browser's data deletes everything, so export a backup now and then.
