# Abu's Kitchen

**Catering & Events · Goa.** Scale recipes to the plate, merge the market/kirana list, and send kitchen prep sheets (PDF) on WhatsApp.
A static, installable web app (PWA). There's no server: all recipes and orders are saved on each device (`localStorage`).

Live: **https://mrhacker628.github.io/abus-kitchen/**

## What it does
- **Recipes** scaled to plates or kg, with every ingredient merged into one market list.
- **Guest count** sets all plate-based dishes at once (dishes changed by hand keep their number).
- **Staff & logistics** from the guest count: head cook, waiters (1 per 32), frymen (1 per 250), helpers (1 per 150), washing staff (1 per 200), tempo trips, chafing dishes, plate & cup sets (+15%), drinking water.
- **Kitchen PDF** and WhatsApp share.
- **Costing (private):** enter each ingredient's price once (₹/kg, ₹/L, ₹/pc) plus staff wages, other costs and your profit %. It shows the cost per plate, what to charge per plate, the quote total and your profit. Prices are saved for next orders and included in backups.
- **Per-vendor WhatsApp:** each vendor gets only their own list, and the staff lead gets the duty roster. Save numbers in Settings; categories with the same number go as one message. "Sent" times are shown so nobody gets it twice.

## The logo
A gold cooking pot marked with an "A" and a chef's hat, steam rising into a Goan coconut palm, with crossed spoons and a ladle.

![Abu's Kitchen](icons/icon-512.png)

```
index.html      page markup
styles.css      styles
app.js          logic + UI (sample recipes at the top)
manifest.json   app name/icons for "Install"
sw.js           offline cache (bump CACHE on every deploy)
icons/          icon-512/192/180 (full logo), icon-maskable-512, monogram-128 (header), favicon-64
test.js         node test.js  -> checks scaling & merging
```

## Run locally
```
python -m http.server 8765
```
Then open http://localhost:8765.

## Publish an update (GitHub Pages)
1. Change the files.
2. In `sw.js`, bump the version: `abus-kitchen-v16` → `abus-kitchen-v17`.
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
