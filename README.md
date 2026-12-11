# Universal Business Website Template

A premium, fully responsive, **static** website template for small and medium businesses.
Plain HTML, CSS and JavaScript - **no build step, no dependencies to install**. Upload it to GitHub and publish with GitHub Pages.

Works for retail, clothing, printing, restaurants and cafes, salons, photography, repair, construction, education, professional services and other SMEs. All business information lives in **one file**.

## Folder structure

```
business-site/
├── index.html              Page shell (rarely edited)
├── README.md               This guide
├── robots.txt              Search engine rules (add your sitemap URL)
├── .nojekyll               Tells GitHub Pages to serve files as they are
├── .gitignore
└── assets/
    ├── css/
    │   └── styles.css      Design system, layout, glass, motion, responsive rules
    ├── js/
    │   ├── config.js       ★ YOUR BUSINESS DATA - the file you edit
    │   ├── presets.js      Default wording + colours per business category
    │   ├── utils.js        Helpers, links (tel / wa.me / maps), icons
    │   ├── render.js       Builds each section from the config
    │   ├── seo.js          Title, meta, Open Graph, favicon, Schema.org data
    │   ├── effects.js      Scroll reveal, parallax, counters, gravity-dot cursor
    │   └── main.js         Menu, active link, gallery filter + lightbox, form
    └── img/                Your logo, hero photo, service and gallery images
```

## Set up for a new business (about 10 minutes)

1. Open `assets/js/config.js` and replace the placeholder values:
   business name, category, tagline, description, contact details, hours, services, gallery, reviews, map.
2. Put your own images in `assets/img/` and point the config at them
   (`logo`, `hero.image`, each service `image`, each gallery `src`).
3. Set `business.category` to one of: `retail`, `clothing`, `printing`, `restaurant`, `salon`, `photography`, `repair`, `construction`, `education`, `professional`, `other`.
   This changes the default headline, section labels, button wording and colours. Override colours with `brand.accent` / `brand.accent2`; switch `theme` between `"dark"` and `"light"`.
4. Delete `sample: true` from items once they are real, and set `hero.imageIsSample` to `false`.
5. Set `business.siteUrl` to your final address (used for the canonical link, Open Graph and structured data).

### Sections hide themselves when data is missing

| Leave empty | What disappears |
|---|---|
| `services: []` | Services section, nav link, footer list |
| `gallery.items: []` | Gallery section and nav link |
| `reviews.items: []` and no `profileUrl` | Reviews section. With only a `profileUrl` a neutral "leave a review" invitation shows |
| all `about` fields | About section |
| a `stats` value (`null`) | That counter. The *services* counter is calculated automatically |
| `phone`, `whatsapp`, `email` | The matching button and link |
| `mapsEmbedUrl` | Falls back to a keyless embed built from the address or coordinates |
| contact details, hours, social links, map (all of them) | Contact section |

### Google Maps (free, no API key)

1. Open your business in Google Maps, press **Share → Embed a map**, copy the `src="..."` URL.
2. Paste it into `contact.mapsEmbedUrl`.
3. Paste the normal **Share** link into `contact.mapsUrl`.

Without these, the template builds an address-based map automatically. Check it shows the right place before publishing.

### Contact form (optional)

The form never pretends a message was sent.

- **No endpoint set:** it validates, then opens the visitor's email app with the message filled in.
- **With a form service:** create a free form at [Formspree](https://formspree.io) (or similar), then set `form.endpoint` to its URL. Submissions are then sent directly and the visitor sees a real success or failure message.
- Hide the form with `form.enabled: false`.

### Honesty rules built in

- Statistics show only when you provide a number. Enter **verified** figures only.
- Reviews appear only if you paste real ones. The template never creates any.
- Structured data (`aggregateRating`, hours, address) is output only from values you supply.
- Placeholder images carry a "Sample" badge so they are not mistaken for real work.

## Publish on GitHub Pages

1. Create a new repository on GitHub (for example `my-business-site`).
2. Upload **the contents of the `business-site` folder** so `index.html` is at the repository root
   (web upload: *Add file → Upload files*, drag everything in, commit).
   Or with git:
   ```bash
   cd business-site
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/YOUR-USER/YOUR-REPO.git
   git push -u origin main
   ```
3. In the repository go to **Settings → Pages**, set *Source* to **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the site is live at `https://YOUR-USER.github.io/YOUR-REPO/`.
   For a custom domain, add it under *Settings → Pages → Custom domain*.

All paths in the project are relative, so it works both at a repository sub-path and on a custom domain.

## Preview locally

Just double-click `index.html`, or run a tiny server from the project folder:

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Accessibility and performance notes

- Semantic landmarks, skip link, keyboard-operable menu, filters and lightbox (Esc, arrow keys, focus trap).
- `prefers-reduced-motion` disables animations, parallax and the cursor effect; content is shown immediately.
- The gravity-dot cursor is only created for devices with a mouse (`hover: hover` and fine pointer) and stops its animation loop when idle.
- Images are lazy-loaded (the hero image is prioritised). Use compressed JPG/WebP photos, around 1600px wide for the hero and 1000px for gallery images.
- Scroll animations run in both directions and only apply when JavaScript is active; without it everything is visible.
- Fonts load from Google Fonts. To avoid that, delete the two `<link>` font lines in `index.html`; the site falls back to system fonts.

## SEO note

Title, description, Open Graph tags and `LocalBusiness` structured data are generated from `config.js` when the page loads. Google runs JavaScript and reads them. Some social-media link previews (Facebook, WhatsApp) do **not** run JavaScript and use only the fallback tags in `index.html`. For correct previews, also edit the `<title>`, `description`, `og:title`, `og:description` and add an `og:image` tag by hand in `index.html`.

## Before you go live checklist

- [ ] All placeholder text, phone numbers, emails and addresses replaced
- [ ] Real photos added; `sample: true` flags removed
- [ ] Only verified statistics and genuine reviews entered
- [ ] Map shows the correct location
- [ ] Phone, WhatsApp, email and directions buttons tested on your phone
- [ ] `siteUrl` set; `robots.txt` sitemap line updated if you add a sitemap
- [ ] Checked at phone, tablet and desktop widths
