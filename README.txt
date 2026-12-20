BUSINESS OS — MVP 0.1
======================

WHAT THIS BUILD DOES
- Shop setup
- English / Telugu interface labels
- Product catalogue (selling price, cost price, stock, low-stock threshold)
- Record a sale and automatically deduct stock
- Record expenses
- Dashboard totals for today
- Local device storage (works offline after the first successful load)
- JSON export and restore
- PWA service worker for app-shell caching

IMPORTANT LIMITATIONS
- No cloud account or automatic cloud sync yet.
- Records are stored in this browser on this device. Clearing browser/site data can erase them.
- Export backups regularly and keep a copy somewhere safe.
- This is an early prototype, not GST-compliant accounting or tax software.
- No payment processing is included. Payment method is only a record label.
- Do not enter sensitive customer or financial information into an untested prototype.

PHONE-FRIENDLY SETUP (FREE)
Recommended easiest route: GitHub Pages.

1. On your Android phone, open github.com in Chrome and sign in.
2. Create a new public repository named business-os-mvp (or another name).
3. Upload these files to the repository root:
   index.html
   styles.css
   app.js
   manifest.json
   sw.js
4. Open repository Settings > Pages.
5. Under Build and deployment, choose Deploy from a branch.
6. Select branch main and folder /(root), then Save.
7. Wait for GitHub Pages to publish. Open the URL it gives you.
8. Open the site once while online. In Chrome menu (three dots), choose Add to Home screen or Install app.
9. Test it: add sample products, record a sample sale, then turn on Airplane mode and reopen the installed app.

NOTE: Service workers/PWA installation require HTTPS or localhost. GitHub Pages provides HTTPS.
If you use a different hosting provider, publish all five files in the same folder.

DATA BACKUP
Use Export backup regularly. This downloads a JSON file. Keep it in a safe location.
To restore, open the app and choose Restore backup.

TEST CHECKLIST
[ ] Create a shop name
[ ] Switch English and Telugu
[ ] Add a product with stock 10
[ ] Record a sale of quantity 2
[ ] Confirm stock becomes 8
[ ] Try recording quantity 9 (should be rejected)
[ ] Add an expense
[ ] Export a backup
[ ] Test offline after the first online load
[ ] Restore the backup

NEXT DEVELOPMENT STEP
Add secure Supabase authentication, per-shop database access policies, and a reliable offline change queue with conflict handling before enabling cloud sync or multi-device use.
