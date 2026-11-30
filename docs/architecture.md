# How the site is built

## The big picture

```
Editor (phone/PC) ──► /admin (Sveltia CMS) ──► commit to GitHub, branch main
                                                     │
                                                     ▼
                                Netlify build: npm run build (Astro, TZ=UTC)
                                                     │
                                                     ▼
                                   static HTML/CSS/JS in dist/ on the CDN
                                                     │
            visitor submits a sign-up form ──► Netlify Forms ──► e-mail to the parish office
```

There is no database and no server of our own. All content is Markdown or YAML in `src/content/`. Every save in `/admin` is a Git commit on `main`, and every commit on `main` triggers a new build and deploy (about 1 to 2 minutes). History and undo come from Git for free.

Because editors commit straight to `main`, **always pull `main` before you start code changes**, or you will overwrite their edits.

## Folder layout

| Path | What is there |
| --- | --- |
| `astro.config.mjs` | Site URL, sitemap, Tailwind plugin, forces `TZ=UTC` |
| `netlify.toml` | Build command, Node 22, `noindex` header for `/admin` |
| `public/admin/` | `index.html` loads Sveltia CMS 5 from unpkg; `config.yml` defines the editing screens |
| `public/logo/` | Parish logo (SVG variants + 512 px PNG), diocese crest (`biskupija-grb.png`) |
| `public/` (root) | Favicons (`favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `ikona-192/512.png`), `og-slika.png` (link preview image), `site.webmanifest` |
| `public/uploads/` | Images and PDFs uploaded through `/admin` |
| `src/assets/naslovnica/` | Hero photo(s) for the home page (here so Astro can optimise them) |
| `src/content/` | All content, one folder per collection |
| `src/content.config.ts` | Schemas for every collection (Zod). A wrong field fails the build instead of breaking a page |
| `src/pages/` | One file per route |
| `src/components/` | Header, footer, mass schedule, cards, carousel, donation box, church outline |
| `src/layouts/Osnova.astro` | Base layout: `<head>`, meta tags, Open Graph image, header and footer |
| `src/lib/` | Helpers: dates (`datum.ts`), content loading (`sadrzaj.ts`), HUB3 barcode (`hub3.ts`), sign-up forms (`prijavnica.ts`, `prijavnica-docx.ts`) |
| `src/scripts/` | Browser scripts: liturgical day and colour (`liturgija.ts`), "Danas" marker and hiding past events (`danas.ts`) |
| `src/styles/global.css` | Tailwind theme: colours, fonts, shared classes |

## Content collections

Defined in `src/content.config.ts`, edited through the matching section of `public/admin/config.yml`.

| Collection | Folder | Format | Used on |
| --- | --- | --- | --- |
| `postavke` | `src/content/postavke/zupa.yml` | one YAML file | Every page: name, logo, diocese, hero photo, mass times, confession, address + map pin, phone, e-mail, office hours, IBAN, social links |
| `obavijesti` | `obavijesti/` | Markdown | `/obavijesti/`, home, RSS |
| `listici` | `listici/` | Markdown | `/listici/`, print page, home |
| `dogadaji` | `dogadaji/` | Markdown | `/kalendar/`, `/kalendar.ics`, home |
| `sakramenti` | `sakramenti/` | Markdown | `/sakramenti/` (collapsible sections) |
| `prijavnice` | `prijavnice/` | YAML | `/prijava/<id>/` sign-up forms |
| `zajednice` | `zajednice/` | Markdown | `/zajednice/` |
| `crkve` | `crkve/` | Markdown | `/o-zupi/` |
| `svecenici` | `svecenici/` | YAML | `/o-zupi/`, print bulletin |
| `stranice` | `stranice/o-zupi.md` | Markdown | `/o-zupi/` |
| `preporuke` | `preporuke/preporuke.yml` | one YAML file | Carousel at the bottom of the home page |

To add a field: add it to the schema in `content.config.ts`, add the same `name` to the collection in `config.yml`, then use it in the page.

## Features and how they work

### Dates and time zones

Editors type times as Croatian wall-clock time, for example `2026-12-03T18:00`, with no zone. The build forces `process.env.TZ = 'UTC'` (in `astro.config.mjs`) and `src/lib/datum.ts` formats every date with `timeZone: 'UTC'`. So the time shown is exactly the time typed, on any build machine and across summer/winter time changes.

Things that depend on *today* (the "Danas" badge on the mass schedule, hiding past events, the liturgical day) run in the visitor's browser and compute Croatian time with `Intl.DateTimeFormat(..., { timeZone: 'Europe/Zagreb' })`. They stay correct without a rebuild. The `.ics` feed declares `X-WR-TIMEZONE:Europe/Zagreb`.

### Liturgical day and colour

`src/scripts/liturgija.ts` computes the season (Advent, Christmas, Lent, Easter, Ordinary Time), Easter-based feasts, the main fixed feasts and the vestment colour for any date, in the browser. The parish feast day is one line there (`'7-22'` for St Mary Magdalene).

### Sign-up forms (prijavnice) with a Word file

- Each YAML in `src/content/prijavnice/` becomes a form at `/prijava/<id>/`, built from sections and fields (text, long text, e-mail, phone, date, number, select, radio, checkbox, file upload, conditional fields). Editors change questions in `/admin`.
- The form is a normal HTML form with `data-netlify="true"`, named `prijava-<id>`, with a honeypot field. Netlify finds it in the built HTML and starts accepting submissions.
- On submit, a small script loads `src/lib/prijavnica-docx.ts`, which builds a nicely formatted `.docx` from the answers with the `docx` library **in the visitor's browser**, puts it into a hidden file input (`prijavnica-word`), and submits the form. Netlify then e-mails the submission with the Word file and any uploaded documents attached. There is no serverless function and no Gmail account involved.
- E-mail notifications are set in the Netlify UI: **Project → Forms → Form notifications → Email notification**, one per form.
- Thank-you page: `/prijava/<id>/hvala/`.
- Netlify limits uploads to about 8 MB per submission, which is why the file field accepts images and PDFs only.

### Weekly bulletin print page

`/listici/<id>/ispis/` is a separate page styled for paper: A5 pages (`@page { size: 148mm 210mm }`) with a cover, the church outline drawing (`src/components/ObrisCrkve.astro`), mass intentions, notices, the current priest from `svecenici`, and QR codes to the bulletin, "O župi" and the calendar. QR codes are SVGs made at build time with `bwip-js`. The visitor uses the browser's Print or Save as PDF.

### Home page hero photo

`slika_naslovnice` in `zupa.yml` stores a path in `src/assets/naslovnica/` (the CMS field has its own `media_folder` for this). `src/pages/index.astro` picks the file with `import.meta.glob` and renders it with Astro's `<Picture>`, so it is resized to several widths and served as AVIF/WebP. An empty field means no photo.

### "Župne preporuke" carousel

`src/components/ZupnePreporuke.astro` reads `preporuke.yml` and renders a horizontal, scroll-snapping row of cards. It works with touch or a mouse wheel without JavaScript, and the arrow buttons are a small enhancement. It can be hidden with the `prikazi` switch.

### Donations (Dar za župu)

When `iban` in `zupa.yml` is filled, `/kontakt/` shows the IBAN with a Copy button and a **HUB3 PDF417 barcode** (`src/lib/hub3.ts`) that Croatian banking apps can scan. The barcode is generated at build time. With an empty IBAN the whole box is hidden.

### Map

`/kontakt/` shows a Leaflet map with OpenStreetMap tiles, centred on `adresa.lat`/`adresa.lng` from `zupa.yml`.

### Logo, favicon and diocese crest

- Parish logo: `public/logo/zupa-znak.svg` (mark) and `zupa-logo*.svg` (mark + name), with white and dark variants. `logo` in `zupa.yml` points to the one used in the header and footer; with no logo a plain cross is shown.
- Favicons and app icons are made from the same mark. The `?v=d` query in `<head>` and `site.webmanifest` forces browsers to reload them; bump it when you change the icon.
- Diocese crest: `public/logo/biskupija-grb.png` is **the diocese's original image, only cropped** (transparent outside the shield). Never redraw, recolour or vectorise an official coat of arms. The name next to it is HTML text taken from `biskupija` in `zupa.yml`, and the crest links to `poveznica_biskupije`.

### Colours and fonts

`src/styles/global.css` (`@theme`): `akcent` (burgundy `#7a1f2b`), `zlatna` (gold `#a5822f`), paper and ink tones. `site.webmanifest` repeats the theme colour. Fonts are Lora and Source Sans 3 from `@fontsource-variable`.

### SEO and sharing

Each page sets title and description through `Osnova.astro`. `og-slika.png` is the default preview image for links shared on Facebook or WhatsApp. The sitemap excludes `/admin`, and `/admin` also sends `noindex`.

## The CMS

- `public/admin/index.html` loads a **pinned** Sveltia CMS version from unpkg (`@sveltia/cms@5.0.2`). Update the version on purpose, and test `/admin` afterwards.
- `public/admin/config.yml`: `backend` (GitHub, repo, branch, Croatian commit messages), `site_url`, `media_folder: public/uploads`, automatic resize of uploaded images to WebP max 1600 px, and one entry per collection with Croatian labels and hints.
- Login on Netlify uses Netlify's GitHub OAuth provider. On other hosts it needs a small auth worker, see [hosting-and-domain.md](hosting-and-domain.md).
