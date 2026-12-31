# The Odds and Ends Society of Sask

**Sask Swap 'n' Sell** is a totally fake, slightly unhinged Saskatchewan odds-and-ends marketplace, presented as the official board of **The Odds and Ends Society of Sask**.

This is a parody. Nothing is for sale. All listings, seller handles, members, sponsors, and businesses are made up. Town names are real Saskatchewan places. No real people's names and no real businesses.

Motto: *If it fits in the trunk, it's inventory.*  
Founded: 1987, in a Quonset outside Eyebrow.

## What's on the site

- Classifieds-style homepage with 50+ joke listings from towns all over Saskatchewan, including a Truck Parts category
- Filter by category and region (North / Central / South / East / West), plus search
- Real freely licensed photographs on the ads, stored in `img/`, with credits on `credits.html`
- Fake **Message seller** buttons that pop a joke reply
- Over-the-top sponsored boxes (Darlene's Bait, Tan & Tax; Gord's Discount Duct Tape Emporium; and friends)
- **Are You Two Related?** checker with a dramatic fake scan. Same inputs give the same result. Nothing is saved or sent.
- **Cousin Discount** verification window with silly coupon codes and cousin-price tags on listings
- Open Graph / Twitter preview tags and `og-preview.jpg` for link shares

## Run it

Pure static HTML, CSS, and vanilla JS. No build step, no backend, no trackers.

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## GitHub Pages

This repo is meant to be served from the **main** branch, **root** folder (`index.html` at the repo root). After Pages is enabled, the usual project URL is:

`https://j3ffstarr.github.io/sask-swap-n-sell/`

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Homepage |
| `credits.html` | Photo credits, sources, and licenses |
| `styles.css` | Retro classified-site look, mobile friendly |
| `listings.js` | Fake ads and seller replies |
| `app.js` | Filters, modals, related checker, cousin discount |
| `img/` | Compressed listing photographs and `credits.json` |
| `og-preview.jpg` | Share preview image |
| `favicon.svg` | Tab icon |
| `404.html` | Lost-on-a-grid-road page |
| `.nojekyll` | Tells GitHub Pages to serve files as-is |
