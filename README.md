# Raazio

Consent and privacy tools for websites you code yourself, built for India's Digital Personal Data Protection Act 2023 and the DPDP Rules 2025.

Raazio gives React, Next.js and plain HTML sites a consent banner, a privacy notice and a data-rights request form. The core is free and open source. A hosted layer (consent log, request inbox, more languages) is planned as a paid service.

> Raazio is not legal advice and does not make a website compliant on its own. Check your notice and processes with a lawyer. Raazio is not a registered Consent Manager under Rule 4.

## What is here

| Folder | What it is |
| --- | --- |
| `packages/core` | `<raazio-consent>`, a framework-free web component for per-purpose consent (English and Hindi) |
| `site` | The Raazio landing page, a static site that runs the real banner |
| `scripts` | Small helpers, such as copying the core build into the site |

## Try the banner

```html
<script src="raazio.js"></script>
<raazio-consent site="my-shop" policy-url="/privacy"></raazio-consent>

<script>
  document.addEventListener('raazio:consent', (e) => console.log(e.detail));
  if (Raazio.allows('analytics')) loadAnalytics();
</script>
```

Attributes:

| Attribute | Meaning |
| --- | --- |
| `site` | Your site id, saved with each record |
| `policy-url` | Link to your privacy notice |
| `lang` | `en` or `hi` |
| `mode` | `banner` (fixed at the bottom of the page, the default) or `inline` (sits where you put the tag) |
| `endpoint` | Optional URL that receives each consent record as a JSON POST |
| `notice-version` | Version of the notice the person saw |

Each record holds an id, the site, the purposes allowed, the language, the notice version, the kit version and the time. `Raazio.get()` returns the saved record, `Raazio.allows(purpose)` checks one purpose and `Raazio.withdraw()` clears consent and opens the choices again.

## Run the landing page

```bash
npm run site
```

## Key dates

- 13 Nov 2025: DPDP Rules 2025 notified (G.S.R. 846(E))
- 13 Nov 2026: rules for registered consent managers start
- 13 May 2027: notice, consent, security, breach, erasure and rights duties start

## Roadmap

1. Free core v0.1: banner, React and Next.js wrapper, notice generator, request form
2. Hosted beta: consent log, rights inbox with 90-day timers, billing
3. Agency dashboard, white label and all 22 scheduled languages

## License

MIT, see `LICENSE`. Raazio is made by Snap Technologies, Bengaluru, India.
