# Abu's Kitchen

**Catering & Events · Goa.** Scale recipes to the plate, merge the market/kirana list, and send kitchen prep sheets (PDF) on WhatsApp.
A static, installable web app (PWA). There's no server: all recipes and orders are saved on each device (`localStorage`). Optional login (Settings → Login & Sync, Firebase email + password) copies them to the owner's private cloud record so phone and laptop match.

Live: **https://mrhacker628.github.io/abus-kitchen/**

## What it does
- **Recipes** scaled to plates or kg, with every ingredient merged into one market list. Optional item codes; search by dish, ingredient or code.
- **Dish library (`menu.js`):** about 180 ready recipes per 100 plates (biryanis, chicken & mutton gravies, kebabs & tandoor, breads, salads & raita, veg starters & gravies, drinks, desserts, chaat & live counters, paan), each with ingredients in vendor buckets and its utensils and disposables. Existing devices get them once; a dish you delete is not brought back. Raise `version` in `menu.js` when adding dishes.
- **Ready packages:** Standard 1-2, Premium 1-2, Special 1-3 fill the whole menu for the guest count in one tap (veg mains 10% of guests, starters half when there are many).
- **Client & payments:** client name and phone, agreed rate per plate, the payment plan (booking amount, a share a month before, the rest after the event), a client bill PDF, payments received (cash, GPay, PhonePe, bank) and a WhatsApp payment reminder. The balance shows on each saved order.
- **Owner report PDF (private):** in Costing. Every ingredient with qty, rate and amount; staff by role with pay per person; the team's names and numbers; tempo trips and transport cost; utensils sent, back, missing and loss; payments; total cost, bill and profit. Disposables (plates, glasses, water) are priced like ingredients; each vendor is listed with phone and what you owe them; plates served after the event bill any extra plates. Pay per role and per tempo trip are saved once in "Staff pay & tempo rates".
- **Vendor buckets:** Bhaji / Kachha Masala, Sukha Masala, Ration, Dairy, Meat & Seafood, Disposables & Utensils, Extras (Tea / Paan / Counters). Older recipes are mapped automatically.
- **Equipment & disposables** per dish (utensils, disposables, PPE), scaled with backup units, with its own PDF and a return check after the event (missing pieces and their cost).
- **Guest count** sets all plate-based dishes at once (dishes changed by hand keep their number).
- **Staff & logistics** from the guest count: head cook, waiters (1 per 32), frymen (1 per 250), helpers (1 per 150), washing staff (1 per 200), tempo trips, chafing dishes, plate & cup sets (+15%), drinking water.
- **Kitchen PDF** and WhatsApp share.
- **Costing (private):** enter each ingredient's price once (₹/kg, ₹/L, ₹/pc) plus staff wages, other costs and your profit %. It shows the cost per plate, what to charge per plate, the quote total and your profit. Prices are saved for next orders and included in backups.
- **Per-vendor WhatsApp:** each vendor gets only their own list (Send or Copy), and the staff lead gets the duty roster. Several vendors per category with On/Off and Backup; categories with the same number go as one message. "Sent" times are shown so nobody gets it twice.
- **Vendor quotes, no server:** "Quote" sends the vendor a link; they enter rates and mark items matched / replaced / unavailable, then send a reply link back. Opening or pasting the reply updates the costing and flags replacements.
- **Reply inbox (Firebase):** when a vendor or head waiter taps Send, the reply is also stored in Firestore under a random 24-letter code from the request link. The caterer's app checks every 20 s while open, adds it by itself and deletes it. Recipes, prices and orders stay on the device. Rules: `firestore.rules` (paste into Firebase console → Firestore → Rules).
- **Team link:** "Ask team" on the Staff lead row sends the head waiter a link; he fills in the name and number of everyone coming and sends it back. The team shows on the event (e.g. "Waiters 18 of 20"), new people join the Staff Directory, and the duty roster lists them.
- **Staff directory** with duty assignments per phase (prep, cooking, serving, cleanup, segregation, washing): type a name (new names join the directory), pick the phase and a suggested task. Crew changes are logged with a reason.
- **Order sections:** buttons at the top of the Order page (Event & Menu, Market List, Staff, Equipment, Money, Send, Show all) show one part at a time on the phone.
- **Calendar:** the Saved tab shows a month calendar of saved orders. Cancel an order to keep it but strike it through; two live events on one day show in red.
- **Languages:** English, Hindi, Marathi, Konkani, Kannada (`i18n.js`). Vendor and staff WhatsApp messages stay in English.
- **Help tab** with a sample wedding demo. To show a walkthrough video, set `HELP_VIDEO` in `app.js` to a YouTube embed link.

## The logo
A gold cooking pot marked with an "A" and a chef's hat, steam rising into a Goan coconut palm, with crossed spoons and a ladle.

![Abu's Kitchen](icons/icon-512.png)

```
index.html      page markup
styles.css      styles
app.js          logic + UI (sample recipes at the top; storageAdapter is the hook for cloud sync later)
i18n.js         UI translations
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
2. In `sw.js`, bump the version: `abus-kitchen-v47` → `abus-kitchen-v48`.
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
