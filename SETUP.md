# Dashboard setup (about 15 minutes)

1. Copy `admin.html`, `firestore.rules` and the two files in `js/` into your project folder (`bpg-foods-bakery-git`).
2. `js/firebase-init.js`: paste your apiKey and appId (Firebase console > Project settings), plus your Cloudinary cloud name and an **unsigned** upload preset (Cloudinary > Settings > Upload > Add upload preset > Signing mode: Unsigned).
3. Firebase console > Authentication: create the owner's email/password user and copy its **UID**. Paste it into `firestore.rules`, then publish the rules (Firestore > Rules). Keep your existing `users/{uid}` rule.
4. On public pages add `<script type="module" src="js/site-settings.js"></script>` and tag the content:
   - business name: `<span data-brand="businessName">`
   - logo: `<img data-brand="logoUrl">`
   - tagline / about / UPI ID: `data-brand="tagline"`, `"about"`, `"upiId"`
   - WhatsApp button: `<a data-brand="whatsapp">`
   - gallery page: `<div id="gallery-grid"></div>`
   - colours: use `var(--brand)` in your CSS
5. Test: `npx serve .` then open `localhost:3000/admin.html`. When it works: `git add . && git commit -m "dashboard" && git push`.

For each new client, give them their own Firebase project and Cloudinary account, and copy the repo.
Note: deleting a gallery photo removes it from the site; the file stays in Cloudinary (unsigned uploads can't delete).
