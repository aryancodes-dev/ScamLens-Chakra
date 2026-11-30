# ScamLens 🛡️

<p align="center">
  <strong>Think twice. Check first.</strong><br>
  Paste a suspicious message, link, job offer or payment request and check it against real scam patterns, on this device.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-working-brightgreen" alt="Status: working">
  <img src="https://img.shields.io/badge/privacy-on--device-blue" alt="Privacy: on-device">
  <img src="https://img.shields.io/badge/signup-none%20needed-success" alt="No signup needed">
  <img src="https://img.shields.io/badge/cost-free-brightgreen" alt="Free">
  <img src="https://img.shields.io/badge/OCR-Tesseract.js%205-orange" alt="OCR: Tesseract.js 5">
  <img src="https://img.shields.io/badge/backend-optional%20own%20backend-purple" alt="Backend: optional own backend">
</p>

<p align="center">
  <strong>Free · No signup · On this device</strong>
</p>

---

## What it is

**ScamLens** is a free, no-signup web app by **Aryan Kumar Shah**. Before you trust a message, tap a link, pay someone or reply to a job offer, paste it into ScamLens. It checks the text against real scam patterns — urgency, OTP traps, fake jobs, UPI tricks, lookalike links and more — and shows you a clear risk label with what to do next.

> **Honest promise:** ScamLens is **rule-based checking only — not a live threat lookup**. It can flag risk, but it can **never prove something is 100% safe**. If a result says Low risk, that means no known pattern matched — not that the message is genuine. When in doubt, verify through the official app or the number on your card.

Lost money to fraud? **Call 1930** — the national helpline for financial fraud — immediately. Speed decides whether the bank can stop it. Also report at [cybercrime.gov.in](https://cybercrime.gov.in).

---

## Features

### The five checkers

| Checker | What you paste | What it watches for |
|---|---|---|
| 💬 **Check a message** | Full SMS, WhatsApp or email text, exactly as received — including any link inside it | Urgency, OTP traps, fake KYC / account-blocked threats, sender you don't know |
| 🔗 **Check a link** | The real link, plus the text the link showed (optional) and any message that came with it | Shorteners, lookalike domains, `http` links, shown-vs-real address mismatch — **ScamLens never opens or visits the link** |
| 💼 **Check a job offer** | The job message or offer | Registration / kit / training fees before starting, "earn per day" promises, no interview — real employers never ask you to pay for a job |
| 💸 **Check a payment request** | The request message, plus the UPI ID they gave (optional) | QR-code-to-*receive*-money traps, collect requests, stranger payment pressure — scanning a QR or entering your PIN **always sends money, never receives it** |
| 📷 **Scan a screenshot** | A JPG / PNG screenshot of the message | On-device OCR reads the text from the image, shows it to you to correct, then runs the same checks. The image is **not uploaded to any server** |

Every checker has a **made-up example** ("Example — try it") so you can see how it works, and a **Clear** button. Examples are clearly labelled as made-up samples, never real reports. Each checker also asks **"Do you know this sender?"** — Yes, saved contact / No, unknown / Not sure — because an unexpected message from a stranger is itself a warning sign.

### Results you can act on

| Feature | How it helps |
|---|---|
| **Risk labels** | Every check ends in a clear **High / Medium / Low** risk label with the patterns that matched |
| **"What to do now"** | After a check, concrete next steps and the official reporting links (1930, cybercrime.gov.in) |
| **"How this works — honestly"** | Plain-language explainer on the page: rule-based only, no live lookup, no 100%-safe claim |
| **Quick safety tip** | One habit that stops most scams: before you pay, share a code, or tap a link — stop for 30 seconds and ask: *did I expect this message, from this sender?* |

### History, reports & guides

| Feature | Details |
|---|---|
| 🕘 **History** | Your recent checks on this device, grouped by day, with risk label, snippet and full detail on tap. Open it from the home page, the nav, or Settings. Saved in this browser only — **Clear all history** any time |
| 🚩 **Report a pattern** | Save a scam message's key phrase (e.g. "pay registration fee to start work"). Next time a check on this device matches it, ScamLens labels it **"Known reported"**. Stored on this device only — **not a public database** |
| 📖 **Safety guides** | What the result labels mean, and the five rules that stop most scams |
| ⚠️ **Threat alerts** | Common scam patterns this checker watches for — **not a live feed**: OTP + payment together, fake KYC / account-blocked texts, "scan QR to receive money", pay-first job offers |
| 📊 **On this device** | Counts from this browser only — checks done, high-risk results, patterns reported. Nothing is sent anywhere |

### Settings — a complete page

| Section | What is in it |
|---|---|
| **Profile & Account** | Sign up / sign in with email + password on your own backend, email OTP (test-only, code in the server log), display name, Sync my history now, Sign out |
| **Appearance** | Light / Dark / System — System follows your phone |
| **Language** | English / Hindi / Bengali / Hinglish preference, saved on this device (the interface is in English today — the choice is remembered for when more languages are added) |
| **Notifications** | A real on-device notification centre (high-risk check results and saved reports appear here), in-app + high-risk toggles, device notifications (enable + test). No push server — alerts are made on this device only |
| **Privacy & Data** | Export my data (one JSON file), Clear history, Clear saved data, Delete all my data — the three deletes are all two-tap confirms |
| **About** | What ScamLens is, version, maker |
| **Help** | Shortcuts and the 1930 helpline |
| **Developer Only** (very last, collapsed) | Own Backend API Base URL, Save & connect (real `/api/health` check), Remove saved connection |

### Everyday touches

| Feature | Details |
|---|---|
| 🌗 **Light / dark theme** | Saved preference, switch from Settings or the top bar (`Alt + T`) |
| ⌨️ **Keyboard shortcuts** | `Ctrl + Enter` run the check · `Alt + 1–5` switch checker · `Alt + E` load the example · `Alt + T` switch theme · `Esc` close help |
| 📱 **Mobile-first, responsive** | Single-column layout on phones, multi-column on desktop; History cards are 1 column on mobile, 2 columns from 640px up; buttons and tap targets are at least 44px; no horizontal overflow |
| 🔔 **PWA-ready** | `manifest.webmanifest` + `sw.js` included — installable over HTTPS; the app shell works offline after the first visit, and screenshot OCR data is cached on first use |

---

## How to use

1. **Open `index.html`** — in a browser, or on your live GitHub Pages site.
2. **Pick a checker** — Message, Link, Job offer, Payment, or Screenshot — from the tabs at the top.
3. **Paste the suspicious text** (or upload a screenshot) and answer **"Do you know this sender?"**.
4. Press **Check** (or `Ctrl + Enter`). Read the **risk label** and the patterns it matched.
5. Follow **"What to do now"**. If it looks like fraud, **call 1930** and report at [cybercrime.gov.in](https://cybercrime.gov.in).
6. **Try an example** any time with the Example button — it's a made-up sample, clearly labelled.
7. Your check is saved to **History** on this device. Open History to review it, or clear it whenever you like.
8. Got a new scam phrase? Save it under **Report a pattern** so future checks on this device flag it as "Known reported".

---

## Tech stack

| Layer | Technology |
|---|---|
| Markup / style / logic | Plain **HTML, CSS, JavaScript** — no build step, no framework |
| OCR (screenshot checker) | **Tesseract.js 5.0.5** — bundled locally as `assets/tesseract.min.js` (decoded byte-for-byte from the original export); falls back to the jsDelivr CDN build if the local copy ever fails to load |
| Fonts | **Inter** + **JetBrains Mono** via Google Fonts |
| Storage | **localStorage** in your browser only — history, reports, theme, settings |
| Backend (optional, developer only) | **Your own backend** (Node.js + Express + SQLite) — see [Backend setup](#backend-setup-optional--developer-only) |
| Hosting | **GitHub Pages** (static files, nothing to install server-side) |

---

## File structure

```
scamlens-files/
├── index.html                  # Page markup. Loads style.css, app.js and assets/tesseract.min.js
├── style.css                   # All app styles (verbatim from the original single-file export)
├── app.js                      # All app logic: theme + rule engine + OCR + History + Reports
│                               #   (3 original inline <script> blocks, concatenated in order)
├── favicon.png                 # App icon, 512×512 PNG (also the browser favicon — linked in index.html)
├── icon-192.png                # App icon, 192×192 PNG (PWA manifest)
├── icon-512.png                # App icon, 512×512 PNG, maskable (PWA manifest)
├── manifest.webmanifest        # PWA manifest (name, icon, colours, standalone)
├── sw.js                       # Service worker — caches the app shell for offline use
├── assets/
│   ├── tesseract.min.js        # Tesseract.js 5.0.5, decoded from the original data: URI
│   │                           #   (md5 5c604ecb603f5292756e8fe7772357cb)
│   └── ocr/                    # Genuine Tesseract.js 5.0.5 support files (see below)
│       ├── worker.min.js       # Worker from tesseract.js@5.0.5 (jsDelivr)
│       ├── core/               # 12 core files from tesseract.js-core@5.0.0 (jsDelivr)
│       └── lang/               # eng + hin trained data, tessdata 4.0.0 (tessdata.projectnaptha.com)
└── README.md                   # This file
```

> **About `app.js`:** the original export had three plain inline `<script>` blocks (no `type="module"`, no `defer`/`async` on any of them), so they were merged into one classic `app.js` in their original order — ① OCR CDN fallback (371 chars), ② theme / saved preference (~9 KB), ③ rule engine + full app logic (~39 KB). `index.html` contains a **single** `<script src="app.js">` tag in the position of the last original script block, so the merged code runs exactly once on load (the earlier duplicate tags were removed during the split review).

---

## Backend setup (optional — Developer Only)

**Normal users never need anything in here.** ScamLens works fully on-device with the backend empty — checks, History, reports and guides all work offline / locally, with no backend at all.

The **Developer Only** section (inside Settings, very last, collapsed) connects ScamLens to **your own backend** — the Node.js + Express + SQLite server in `~/workspace/your_files/own-backend/` that serves all 7 of your apps. It uses **email + password login, not a key** — there is no key to paste anywhere in this app.

### Connect it

1. Deploy the own-backend folder free on Render (see its README: push the folder to GitHub as repo `own-backend`, create a free Web Service on Render from it, set the `JWT_SECRET` environment variable). Copy the web address — it looks like `https://aryan-own-backend.onrender.com`.
2. In the app, open **Settings → Developer Only** (very bottom, collapsed) and paste that address as the **Own Backend API Base URL** — no path at the end, no `/api`, no trailing slash. For a local test, `http://localhost:3000` is allowed.
3. Tap **Save & connect**. The app does a real `GET {URL}/api/health` check and shows an honest status: **Connected** only when the server actually answers. The first check can take 30–60 seconds — the free Render server sleeps when idle and needs a moment to wake up. The app waits and retries on its own; a slow first answer is normal, not a failure.
4. Tap **Remove saved connection** any time to disconnect (this also signs you out).
5. Once connected, go to **Settings → Profile & Account** and sign up once with email + password (at least 8 characters). The same login works in all 7 apps. Your history can then sync to your own backend with **Sync my history now**; signing in on another device pulls your synced history back. Email OTP login is also there, but honestly: the OTP code is printed in the backend server log — no SMS is ever sent — so email + password is the real login and OTP is for testing only.

### Endpoints the app uses

| Method | Endpoint | Used for |
|--------|----------|----------|
| GET | `/api/health` | The Save & connect test in Developer Only |
| POST | `/api/auth/signup` | Create your account (email, password, name) |
| POST | `/api/auth/login` | Sign in with email + password |
| POST | `/api/auth/otp/request` | Ask for an OTP code (code goes to the server log) |
| POST | `/api/auth/otp/verify` | Sign in with the OTP code |
| GET | `/api/scamlens/history` | Pull your synced history after sign-in |
| POST | `/api/scamlens/history` | Push new checks when you tap Sync |
| DELETE | `/api/scamlens/history` | Also clears your synced history when you clear history on-device |
| POST | `/api/scamlens/data` | Save your display name |

All `/api/scamlens/...` calls send your login token (`Authorization: Bearer <token>`). Passwords are hashed with bcrypt on the server and never stored in plain text. Never share a token or password in chat.

## Deploy on GitHub Pages

2. Go to the repo's **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Select branch **`main`** and folder **`/ (root)`**, then **Save**.
5. Wait a minute, then open `https://<your-username>.github.io/scamlens-chakra/` — the app loads directly, no login, no build step.
6. To update, replace the files in the repo and wait for Pages to redeploy. Check on your phone that tapping, checking and History all still work after the upload.

---

## Privacy

- **Checks run on this device.** What you paste is **not uploaded** by ScamLens.
- **Links you check are never opened or visited** — only their text is analysed.
- **Screenshot images are not uploaded** — OCR runs on the device.
- **History and reports stay in this browser** until you delete them. Use **Clear all history** any time.
- The optional own-backend connection (Developer Only + Profile & Account) is the only thing that ever sends data anywhere, and only to your own server, only when you connect it and sign in.
- No account, no signup, no tracking in the app itself.

---

## Previously missing files — now included

The single-file export referenced three things that were not inside it. On 2026-11-27 they were added from their genuine sources — nothing invented or faked:

| File | Source | What it does now |
|---|---|---|
| `sw.js` | Written for this app (cache-first app shell) | App-shell offline support works after the first visit over HTTPS; OCR language data is cached on first screenshot use, not on install |
| `assets/ocr/worker.min.js` | `tesseract.js@5.0.5` dist, jsDelivr | Screenshot OCR worker loads |
| `assets/ocr/core/` (12 files) | `tesseract.js-core@5.0.0`, jsDelivr | OCR engine (plain / LSTM / SIMD variants) |
| `assets/ocr/lang/eng.traineddata.gz` + `hin.traineddata.gz` | tessdata 4.0.0, tessdata.projectnaptha.com | Screenshot OCR reads English + Hindi text |

The OCR folder is ~41 MB, so the zip is larger than before — that is the real trained data, not padding. If you upload to GitHub Pages, upload the files as-is; no single file is over GitHub's per-file limit.


## Contributing

Found a scam pattern ScamLens misses, or a bug in a checker?

1. Open an issue describing the message pattern (never paste anyone's private messages — use a made-up example).
2. Keep new rules honest: rule-based flags only, never claim a check proves something safe.
3. Keep it on-device first — no new network calls without a clear reason.
4. Test on a phone-sized screen as well as desktop before sending a change.

---

<p align="center">
  <strong>ScamLens</strong> — Think twice. Check first.<br>
  Made with ❤️ by <strong>Aryan Kumar Shah</strong><br>
  <em>Free · No signup · On this device</em>
</p>

---

## Student Chakra edition (v1.3) — a dependable decision system

Built for the Student Chakra hackathon, "Agents that act. Systems that answer." (29 Nov – 1 Dec 2026, solo).

- **Typed decisions:** every check produces typed records — `text`, `link`, `brand`, then one `final` decision derived from them. Each record carries its id, decision (ALLOW / WARN / BLOCK / ESCALATE), confidence 0–100, the rules that matched and why, and a timestamp.
- **Rules first:** the existing 11 text rules + 6 URL checks + fake-brand detection run first, synchronously, on-device. That is the fast structured judgment.
- **LLM only where it earns it:** only low-confidence cases offer an AI explanation, and only if you tap "Explain" and have saved your own Groq/Gemini key (on this device, optional, never required). The LLM only explains — it never decides. Without a key, a built-in plain-language explanation is used.
- **Decision Log:** every decision is listed with its provenance. Nothing is ever deleted.
- **Confidence gates + human escalation:** confidence ≥ 80 decides automatically; 50–79 warns with reasons; below 50 the case waits in a "Needs your decision" queue for a human to Allow or Block. The human pick is recorded as a decision with provenance.
- **Reversibility:** any decision can be undone. The undo is itself recorded as a new decision entry; the original stays in the log.
- **Evaluation:** a built-in set of 30 hand-written examples (12 scam, 12 safe, 6 tricky-safe). "Run evaluation" runs the real rules over all of them and reports honestly computed accuracy, precision and recall — misses included. Latest run: 25/30 correct, accuracy 83.3%, precision 80.0%, recall 100%, 2 escalated to a human.
- **Permissions:** ScamLens never sends your data anywhere, never collects Aadhaar, OTP, bank details or passwords, and never opens the links you check.

One rule-engine correction in this edition: a leading `www.` is stripped before brand checks, so a real address like `www.amazon.in` is recognised as `amazon.in` and is no longer wrongly flagged as a lookalike. Before this fix the Amazon order-tracking example in the evaluation set was wrongly flagged.
