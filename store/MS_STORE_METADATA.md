# JobQuote — Microsoft Store Metadata (EN)

> All user-visible store copy is English. Product name: **JobQuote**. Publisher: **LxStudio**.

## Identity

| Field | Value |
|---|---|
| Product name | JobQuote — Job estimate calculator |
| Publisher | LxStudio |
| Category | Productivity |
| Age rating | Everyone (E) — no adult content, no data collection beyond local processing |
| Primary language | English (United States) |
| Price tier | Free with optional one-time Pro upgrade ($24 one-time) via Paddle (out-of-band) |

## PWABuilder inputs

| Field | Value |
|---|---|
| App URL | https://lm203688.github.io/jobquote-lx/ |
| Web manifest URL | https://lm203688.github.io/jobquote-lx/manifest.webmanifest |
| Package name | com.lxstudio.jobquote |
| Publisher display name | LxStudio |
| Support URL | https://lm203688.github.io/jobquote-lx/ |

## Short description (23 chars, limit 100)

> Job estimate calculator

## Long description

Build job estimates for tradespeople and small contractors. Materials + labor + margin -> total, locally. CSV/JSON export and stats. No servers, no accounts, no telemetry.

**Everything is stored on your device.** No servers, no accounts, no telemetry.

**Free** — no account, no sign-up:
- Manual quotes (up to 10/month)

**Pro (one-time, via Paddle)**: Everything in Free, no monthly limit ($24 once).

**FAQ**

- **Where is my data stored?** On your device in IndexedDB. Nothing is uploaded.
- **How is the total calculated?** Total = (materials + labor hours x rate) x (1 + margin %). You control every input.
- **Is there a free version?** Yes — manual quotes (up to 10/month) are free. Pro removes the limit.
- **Does it use AI?** Not yet — AI-assisted estimating is a planned Phase 2 feature. This release is fully manual and local.

## Keywords (8)

job estimate, quote, contractor, trades, local, offline, privacy, estimate calculator

## Screenshots (1920×1080, English captions — CAPTURE ON A REAL DEVICE BEFORE SUBMITTING)

| File | Caption |
|---|---|
| `screenshots/01-shot1.png` | Quote builder: materials, labor hours, rate, margin |
| `screenshots/02-shot2.png` | Automatic total = (materials + labor) x (1 + margin) |
| `screenshots/03-shot3.png` | Quote list with status tracking (draft / sent / accepted / rejected) |
| `screenshots/04-shot4.png` | CSV / JSON export in clean columns |
| `screenshots/05-shot5.png` | IndexedDB local storage — zero upload |

## Icons

- 44×44 (store), 50×50, 120×120, 192×192, 512×512 (repo `icons/`, all generated at assembly).
- Design: product icon glyph, no text.

## Legal / privacy URLs (live)

- Privacy policy: https://lm203688.github.io/jobquote-lx/pages/privacy.html
- Terms of service: https://lm203688.github.io/jobquote-lx/pages/terms.html
- Refund policy: https://lm203688.github.io/jobquote-lx/pages/refund.html

## Release notes

v1.0.0 initial release.

## Open item — out-of-band Paddle (O3)

The Pro upgrade is purchased through **Paddle** (out-of-band checkout), not Microsoft IAP. This path is validated live on PicPress Pro and TextLoom (both MSIX + out-of-band Paddle). If certification flags in-app payments, submit the free-tier store build and keep the PWA (with Paddle Pro) as the full version.
