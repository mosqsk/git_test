# Setting up the site for a new parish

This is the checklist for turning this repository into the website of another parish. Plan about one day of work once you have the parish's details and photos.

Search tip: after you finish, run this from the repository root. Anything it still finds is a leftover from Sunja:

```bash
grep -rniE "sunj|magdalen|sisa[cč]k|kuzmi|44210|833 087|zupa-sv-marije-magdalene|mosqsk/git_test" \
  --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=dist .
```

## 0. Collect from the parish first

- [ ] Full and short name of the parish, place, diocese and deanery
- [ ] Address, postcode, phone, mobile, e-mail, office hours, emergency note
- [ ] Map position (latitude/longitude: right-click the church in OpenStreetMap or Google Maps)
- [ ] Mass schedule for every church and chapel, confession times, seasonal changes (Advent, Lent, summer)
- [ ] List of churches and chapels, short history, patron saint and feast day
- [ ] Current and previous priests (with years)
- [ ] Sacrament requirements (documents, dates, courses) and whether they want online sign-up forms
- [ ] Communities and activities (choirs, altar servers, Caritas, catechesis, prayer groups)
- [ ] IBAN, account holder name, bank, OIB (for the donation box and payment barcode)
- [ ] Logo, or permission to make one; the diocese's **original** crest image file
- [ ] One good landscape photo of the church (at least 1600 px wide) for the home page
- [ ] Who will edit the site (names and e-mail addresses), and the e-mail address that should receive sign-ups
- [ ] Desired domain name (see [hosting-and-domain.md](hosting-and-domain.md))

## 1. Copy the repository

1. On GitHub, create a new **private** repository for the parish (or use **Use this template** if this repo is marked as a template in Settings).
2. Copy the code, **without** Sunja's content history:
   ```bash
   git clone https://github.com/mosqsk/git_test.git nova-zupa
   cd nova-zupa && rm -rf .git && git init -b main
   git remote add origin https://github.com/<owner>/<new-repo>.git
   ```
3. Do not commit or push yet. Do steps 2 to 5 first.

## 2. Parish settings and code values

| File | What to change |
| --- | --- |
| `src/content/postavke/zupa.yml` | **Everything**: `naziv`, `kratki_naziv`, `podnaslov`, `biskupija`, `logo`, `logo_biskupije`, `poveznica_biskupije`, `opis`, `slika_naslovnice` + `slika_naslovnice_opis`, `raspored_misa`, `ispovijed`, `adresa` (incl. `lat`/`lng`), `telefon`, `mobitel`, `email`, `radno_vrijeme_ureda`, `napomena_ureda`, `iban`, `primatelj`, `banka`, `oib`, `facebook`, `youtube` |
| `public/admin/config.yml` | `backend.repo` (new `owner/repo`), `backend.branch`, `site_url`, `display_url`; also hint texts that mention Sunja (e.g. "Glavni oltar župne crkve u Sunji") |
| `astro.config.mjs` | Fallback site URL on the `const site = ...` line |
| `public/site.webmanifest` | `name`, `short_name`; `theme_color` if colours change |
| `src/scripts/liturgija.ts` | Parish feast day line (`'7-22': ['Sveta Marija Magdalena – proslava župe', 'bijela']`): replace with the new patron's date, name and colour |
| `src/components/ObrisCrkve.astro` | Outline drawing of the Sunja church used on the printed bulletin cover: replace with the new church's outline, or remove it from `src/pages/listici/[id]/ispis.astro` |
| `src/pages/o-zupi.astro` | Intro sentence above the church list ("Uz župnu crkvu u Sunji, ...") is written in the page itself |
| `src/lib/hub3.ts` | Only the comment example (`"44210 Sunja"`), no logic change |
| `package.json` | `name` (optional) |
| `README.md` | First paragraphs: parish name, live address |

## 3. Images and files

| File | What it is |
| --- | --- |
| `public/logo/zupa-znak.svg`, `zupa-znak-bijeli.svg`, `zupa-znak-tamni.svg` | Parish mark (normal, white, dark) |
| `public/logo/zupa-logo.svg`, `zupa-logo-tamna-pozadina.svg` | Mark with the parish name |
| `public/logo/zupa-znak-512.png` | Large PNG of the mark |
| `public/favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `ikona-192.png`, `ikona-512.png` | Browser and phone icons, made from the mark. Then change `?v=d` to a new letter in `src/layouts/Osnova.astro`, `public/admin/index.html` and `public/site.webmanifest` |
| `public/og-slika.png` | 1200×630 preview image for shared links |
| `public/logo/biskupija-grb.png` | The **new diocese's original crest**, only cropped or with the background made transparent. Never redraw or alter it |
| `src/assets/naslovnica/` | Delete the Sunja photo, add the new church photo, set its name in `slika_naslovnice` |
| `public/uploads/` | Delete Sunja's uploads (keep `.gitkeep`) |

## 4. Content

Delete or rewrite every file in these folders. Keep one example of each until the new content exists, because the file format is the easiest guide:

- [ ] `src/content/obavijesti/`: delete all, write one welcome announcement
- [ ] `src/content/listici/`: delete all, or keep one as a template
- [ ] `src/content/dogadaji/`: delete all past and Sunja events
- [ ] `src/content/sakramenti/`: rewrite for the parish (requirements differ between parishes and dioceses)
- [ ] `src/content/prijavnice/`: adjust questions, or set `aktivna: false`, or delete to have no online forms
- [ ] `src/content/zajednice/`: the parish's own groups
- [ ] `src/content/crkve/`: the parish's churches and chapels
- [ ] `src/content/svecenici/`: current and previous priests (years as text, e.g. `'2022'`)
- [ ] `src/content/stranice/o-zupi.md`: history and patron
- [ ] `src/content/preporuke/preporuke.yml`: links that fit this parish and diocese

Tone: warm and personal, as a parish priest would write. Bible quotations from the Jeruzalemska Biblija.

## 5. Colours (optional)

`src/styles/global.css` → `@theme`: change `--color-akcent*` and `--color-zlatna*` if the parish wants different colours. Keep enough contrast for older readers.

## 6. Check locally

```bash
npm install
npm run check
npm run build
npm run preview    # open http://localhost:4321 and click through every page, incl. /listici/<id>/ispis/
```

Run the `grep` at the top of this page once more. Then commit and push to `main`.

## 7. Hosting (Netlify)

1. Log in to [netlify.com](https://www.netlify.com) with the GitHub account that owns the repository.
2. **Add new project → Import an existing project → GitHub** → pick the repository. Build settings come from `netlify.toml`. Deploy.
3. **Project configuration → General → Project details → Change project name** to something like `zupa-<mjesto>`. Put the resulting address into `site_url`/`display_url` in `config.yml` and into `astro.config.mjs`.
4. **Login for /admin**:
   - GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**. Homepage URL: the site address. Authorization callback URL: `https://api.netlify.com/auth/done`. Copy the Client ID and create a Client secret.
   - Netlify → **Project configuration → Access & security → OAuth → Install provider → GitHub**, paste both.
5. **Forms**: Netlify → **Forms** → enable form detection, then redeploy once. The forms `prijava-prva-pricest` and `prijava-krizma` appear. For each: **Form notifications → Add notification → Email notification** → the parish office address. Send a test sign-up and check that the Word file is attached.
6. **Own domain**: see [hosting-and-domain.md](hosting-and-domain.md). After adding it, update `site_url`/`display_url` and set the environment variable `SITE_URL` in Netlify.

Using Cloudflare Pages or another host instead: see [hosting-and-domain.md](hosting-and-domain.md#moving-to-another-host). The sign-up forms are the only part that needs extra work.

## 8. Editors

1. Each editor makes a free GitHub account (an e-mail address is enough).
2. Repository → **Settings → Collaborators → Add people** → their GitHub username, role **Write**. They accept the invitation e-mail.
3. Send them `https://<site>/admin/` and [docs/uredivanje.md](uredivanje.md). Ten minutes together on the first announcement is worth it.

## 9. After launch

- [ ] Test `/admin` login with an editor account on a phone
- [ ] Publish one announcement and one weekly bulletin, check the print page
- [ ] Submit both sign-up forms once and delete the test submissions in Netlify
- [ ] Check the IBAN barcode with a banking app (scan only, do not pay)
- [ ] Share a link on WhatsApp to check the preview image
- [ ] Submit the sitemap (`/sitemap-index.xml`) in Google Search Console (optional)
