# Going to production: hosting, domain and editor login

Checked against Netlify's pricing pages on 30 November 2026. Prices and limits change, so look again before deciding.

## Short answers

- **Can we stay on Netlify?** Yes, technically everything works there. On the **Free** plan, though, every save in `/admin` is a production deploy, and the free credits cover only about 20 deploys a month. A parish that posts announcements and a weekly bulletin will run out, and Netlify then **pauses the site** until the next month. For a real parish either pay for Netlify Pro or move to Cloudflare (free).
- **Can we move to another host?** Yes, easily. The site is plain static files (`dist/`). Only three things are Netlify-specific: the sign-up forms, the `/admin` login, and one header in `netlify.toml`.
- **Is GitHub the only way to log in to `/admin`?** With the current CMS, a Git account is needed (GitHub, GitLab or Gitea/Forgejo). Editors only use it to log in. Login with just an e-mail and password needs a different CMS; see the last section.

## Netlify costs and limits

Netlify moved to credit-based plans. New accounts have been on them since September 2025. Older accounts may still be on the legacy plan (build minutes instead of credits); **Team → Billing** shows which one this account has.

| | Free | Pro |
| --- | --- | --- |
| Price | €0 | from $20 / month |
| Credits per month | 300, hard limit | 3,000 (more can be bought) |
| Production deploy | 15 credits, so about **20 per month** | about 200 per month |
| Bandwidth | 20 credits per GB | same |
| Web requests | 2 credits per 10,000 | same |
| Form submissions | free and unlimited | free and unlimited |
| When credits run out | **site paused** ("Site not available") until next cycle | auto top-up possible |

What counts as a deploy here: every **Save** in `/admin` is a commit on `main`, and every push to `main` builds and deploys. Between 27 and 29 November 2026 `main` received 34 commits while the site was being built, so **check Netlify → Usage now** to see how many credits are left this month.

A typical small parish uses little bandwidth (a few GB a month), so deploys are the cost that matters.

Ways to stay on Netlify Free (each with a downside):

- Ask editors to save less often. Fragile.
- Turn off automatic deploys and rebuild once or twice a day on a schedule (Netlify build hook called by a scheduled GitHub Action). Changes then appear hours later, not in 2 minutes.

**Recommendation:** for Sunja and for every parish copied from this template, use **Cloudflare** (below). If the parish prefers to stay where everything already works, Netlify Pro at about $20 a month is the simple option.

Sources: [Netlify pricing update, April 2026](https://www.netlify.com/changelog/2026-04-14-pricing-updates-april-2026/), [How credits work](https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/how-credits-work/), [Pro vs Free](https://www.netlify.com/pricing/pro-vs-free/).

## Moving to another host

### What is portable and what is not

| Part | Netlify-specific? | On another host |
| --- | --- | --- |
| Pages, images, calendar feed, RSS, print bulletin, barcodes | No, plain files in `dist/` | Works as is |
| Times and dates | No, build sets `TZ=UTC` itself | Works as is |
| `/admin` editing | Content no; login yes (Netlify's GitHub OAuth) | Deploy the free [Sveltia CMS Authenticator](https://github.com/sveltia/sveltia-cms-auth) worker and set `base_url` in `public/admin/config.yml` |
| Sign-up forms with Word file | Yes, Netlify Forms receives and e-mails them | Replace the receiver (see below). The Word file is already made in the browser, so this part stays |
| `noindex` header on `/admin` | `netlify.toml` | A `public/_headers` file on Cloudflare; `/admin/index.html` already has a `noindex` meta tag anyway |
| Site URL | `astro.config.mjs` reads `SITE_URL`, `URL` (Netlify) or `CF_PAGES_URL` (Cloudflare) | Set `SITE_URL` |

### Option A: Cloudflare Pages (recommended)

Free plan: unlimited bandwidth and requests, 500 builds a month, free HTTPS and custom domain, very fast in Croatia. Builds on every push to `main` like now.

Steps:

1. Cloudflare → **Workers & Pages → Create → Pages → Connect to Git** → repository. Preset **Astro**, build `npm run build`, output `dist`, environment variables `NODE_VERSION=22` and `SITE_URL=https://<domain>`.
2. `/admin` login: deploy the Sveltia CMS Authenticator (one click, Cloudflare Workers, free), create a GitHub OAuth App with callback `https://<worker>.workers.dev/callback`, and put the worker address in `base_url` in `config.yml`.
3. Forms: add a small Cloudflare Pages Function (`functions/prijava/[id].ts`) that receives the form, checks the honeypot, and sends the e-mail with the Word file and uploads attached through an e-mail API with a free tier (for example Resend or Brevo). Change the form `action` and remove `data-netlify`. About half a day of work, done once in the template.
4. Point the domain at Cloudflare, test, then delete the Netlify project.

Downside: the form inbox in the Netlify dashboard goes away; the e-mail is then the only copy (it can also be saved to a Cloudflare KV store or a Google Sheet if the parish wants a list).

### Option B: Netlify Pro

No code changes. About $20 a month. Good if the parish values "it already works" over cost.

### Option C: Croatian web hosting (cPanel, FTP)

Also possible: a GitHub Action builds the site and uploads `dist/` by FTP/SFTP on every push, and a tiny PHP script on the host receives the forms and e-mails them. The `/admin` login still needs the Cloudflare auth worker from Option A. More moving parts than A, so only if the parish already pays for such hosting.

### GitHub Pages

Free and simple, but it has no form handling and needs a paid GitHub plan for a private repository. Not recommended here.

## Own domain

1. **Choose a name.** For example `zupa-sunja.hr`. A `.hr` domain is registered through an authorised registrar (list on [domene.hr](https://www.domene.hr)); the parish registers it as a legal entity with its OIB. Ask the registrar about price; registrations for legal entities have been offered free of charge in the past, so check current rules. A diocese may also offer a subdomain (e.g. `sunja.<diocese-domain>.hr`); ask the diocese, and ask whether it has guidelines for parish websites.
2. **Add it to the host.** Netlify: **Domain management → Add a domain**. Cloudflare Pages: **Custom domains → Set up a domain**. Follow the DNS steps (either move the nameservers or add the records at the registrar). HTTPS certificates are automatic and free on both.
3. **Update the site:**
   - `site_url` and `display_url` in `public/admin/config.yml`
   - environment variable `SITE_URL` on the host
   - the fallback URL in `astro.config.mjs`
   - the **Homepage URL** in the GitHub OAuth App
4. **Keep the old address working.** Netlify redirects `*.netlify.app` to the primary domain automatically. Printed bulletins with QR codes should be printed after the switch.
5. Make a parish e-mail address on the domain if wanted (e.g. `ured@zupa-sunja.hr`; Cloudflare Email Routing forwards it free to an existing Gmail).

## Who can log in to `/admin`

### Now: GitHub account per editor

- Each editor creates a free GitHub account once (only an e-mail address is needed) and is added as a collaborator with **Write** access: repository → **Settings → Collaborators → Add people**.
- After that they only open `/admin`, click **Sign in with GitHub**, and never see GitHub itself. Every change is recorded with their name and can be undone.
- Remove access the same way when someone stops editing.
- On a phone they can sign in by scanning a QR code from a signed-in computer (**Sign In with Mobile** in the user menu).

### Other options

| Option | Login | Cost | Notes |
| --- | --- | --- | --- |
| Sveltia CMS with GitLab or Gitea/Forgejo backend | GitLab / Gitea account | free | Still an account on a Git service, so no real gain. Sveltia does not support Git Gateway or Netlify Identity. |
| Decap CMS + Netlify Identity + Git Gateway | e-mail and password | free on Netlify | Editors need no GitHub account, but it ties the site to Netlify, and Netlify Identity is a legacy feature with an uncertain future. Swapping Sveltia for Decap is mostly the `<script>` line in `admin/index.html`; the `config.yml` is compatible. |
| TinaCMS (Tina Cloud) | e-mail and password | free tier for small teams | Visual editing, but it means rewriting the editing setup. |
| Hosted Git CMS (e.g. CloudCannon) | e-mail and password | paid | Polished, but a monthly fee per site. |

**Recommendation:** keep GitHub login. It is free, it works on every host, and once the account exists editors never deal with GitHub. For a parish where creating a GitHub account is a real obstacle, the person who sets up the site can create the account together with the editor in five minutes.
