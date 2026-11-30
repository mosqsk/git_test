# Parish website template

A fast, simple website for a Catholic parish that the parish priest or the office secretary can update every day **without programming**, through an editing screen at `/admin`.

This repository is the live site of **Župa sv. Marije Magdalene, Sunja** (Sisačka biskupija), at <https://zupa-sv-marije-magdalene.netlify.app>. It is also built so that it can be copied for another parish: everything parish-specific lives in content files, a few images and one CMS setting, and [docs/new-parish.md](docs/new-parish.md) lists every one of them.

The site itself is in Croatian. These docs are in English, except the editor guide, which is written for parish staff in Croatian.

## Documentation

| Document | For whom | What it covers |
| --- | --- | --- |
| [docs/uredivanje.md](docs/uredivanje.md) | Parish priest, secretary (HR) | Day-to-day editing in `/admin`: announcements, weekly bulletin, events, mass times, photos, sign-up forms |
| [docs/architecture.md](docs/architecture.md) | Technical person | Stack, folder layout, content collections, how each feature works (time zones, forms + Word file, print bulletin, carousel, hero photo, payment barcode, liturgical calendar, logo and diocese crest) |
| [docs/new-parish.md](docs/new-parish.md) | Whoever sets up a new parish | Step-by-step checklist of every value and file to change, plus the hosting and CMS setup |
| [docs/hosting-and-domain.md](docs/hosting-and-domain.md) | Parish + technical person | Going to production: Netlify costs and limits, moving to Cloudflare or another host, own domain, who can log in to `/admin` |

## What is used

| Part | Tool | Why |
| --- | --- | --- |
| Site generator | [Astro 7](https://astro.build) (static output) | Plain HTML pages, very fast, cheap to host, no server or database to look after |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) via `@tailwindcss/vite` | Colours and fonts in one file (`src/styles/global.css`) |
| Fonts | Lora (headings) and Source Sans 3 (text), self-hosted via `@fontsource-variable` | No Google Fonts requests, full Croatian character set |
| Content editing | [Sveltia CMS 5](https://github.com/sveltia/sveltia-cms) at `/admin`, GitHub backend, branch `main` | Free, Git-based (content is plain Markdown/YAML in this repo), works on a phone, resizes photos to WebP on upload |
| Hosting | [Netlify](https://www.netlify.com), builds on every push to `main` | Free tier, automatic HTTPS, form handling built in, GitHub login for `/admin` |
| Forms | Netlify Forms + a Word (.docx) file made in the visitor's browser with [`docx`](https://www.npmjs.com/package/docx) | First Communion and Confirmation sign-ups arrive by e-mail with a ready Word document attached, no extra server code |
| Map | [Leaflet](https://leafletjs.com) + OpenStreetMap | Free, no API key |
| Barcodes | [`bwip-js`](https://www.npmjs.com/package/bwip-js) | HUB3 payment barcode (Croatian mobile banking) and QR codes on the printed bulletin, made at build time |
| Feeds | `@astrojs/rss`, `@astrojs/sitemap`, a hand-written `.ics` calendar feed | Announcements in RSS, calendar subscription on phones, sitemap for search engines |

## Pages

| Page | Address |
| --- | --- |
| Naslovnica (home) | `/` |
| Župne obavijesti (announcements) | `/obavijesti/` |
| Tjedni listići (weekly bulletin), print version | `/listici/`, `/listici/<datum>/ispis/` |
| Kalendar (+ subscription feed) | `/kalendar/`, `/kalendar.ics` |
| Sakramenti | `/sakramenti/` |
| Prijavnice (sign-up forms) | `/prijava/prva-pricest/`, `/prijava/krizma/` |
| Zajednice i aktivnosti | `/zajednice/` |
| O župi | `/o-zupi/` |
| Kontakt i ured | `/kontakt/` |
| RSS | `/rss.xml` |
| Editing screen | `/admin/` |

## Running it locally

Needs Node.js 22 (see `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run check    # type and content-schema check
```

To edit content locally without logging in, open `http://localhost:4321/admin/` in Chrome or Edge and choose **Work with Local Repository**.

## Credits

Structure inspired by sagud.xyz, sveti-ivan.hr and zupa-svete-obitelji.hr. Design, texts and images are original. The diocese crest is the diocese's own image and is used unchanged.
