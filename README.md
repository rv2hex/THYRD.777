# THRYD. — Third Eye

Demo storefront for **THRYD. / Third Eye** — unisex streetwear, baggy fits,
neutral tones. One rack, five pieces, WhatsApp booking. No framework, no build
step.

**Live:** https://rv2hex.github.io/THYRD.777/

## Run locally

```bash
python3 -m http.server 8099 --bind 127.0.0.1
# http://127.0.0.1:8099/
```

## Demo notice

`DEMO.notice` in `app.js` shows a native alert once per browser session. Set it
to `""` (or `oncePerSession: false`) when the store goes live.

## Structure

- `index.html` — page, SEO meta, Open Graph, JSON-LD
- `styles.css` — layout, type, responsive rules
- `app.js` — products, rack, product view, bag, WhatsApp checkout
- `assets/` — brand marks and transparent product images
- `progress/` — build screenshots
- `process.py` — image pipeline (raw `Products/` sources are kept locally and
  are not committed)
- `robots.txt`, `sitemap.xml`, `.nojekyll` — GitHub Pages / SEO

## SEO

Canonical, OG/Twitter and JSON-LD all use
`https://rv2hex.github.io/THYRD.777/`. If the site moves to a custom domain,
update those URLs in `index.html`, plus `robots.txt` and `sitemap.xml`.

## License

Code is MIT — see [LICENSE](LICENSE).

The THRYD. name, logo, product photography and copy are **demo / client assets**
and are not covered by the MIT license. They remain the property of their
respective owners; do not reuse them commercially.
