# DpFitness

Storefront for **DpFitness**: the "FITNESS IS KING" collection.

| Listing | Price | Color | Sizes | Page |
|---|---|---|---|---|
| Fitness Is King Tee | $25.99 | Black | S, M | `products/tee.html` |
| Fitness Is King Hoodie | $65.99 | Black | S, M | `products/hoodie.html` |

It's a plain static site (HTML, CSS and vanilla JS) with no build step, so it runs on GitHub Pages as-is.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

```
index.html          home page + product grid
products/tee.html   T-shirt listing
products/hoodie.html hoodie listing
cart.html           cart (saved in the browser with localStorage)
js/store.js         product catalog, cart and page logic
css/style.css       styles
assets/             product art, favicon
```

## Payments (Square)

Checkout goes through Square payment links. They're set for each size in `js/store.js`:

```js
checkout: { S: "https://square.link/u/oyAVxdvb" },   // tee
checkout: { M: "https://square.link/u/tnmqwRN6" },   // hoodie
```

To add another size, put its Square link next to the size letter, like `{ S: "...", M: "..." }`. A size with no link shows "checkout coming soon".

Each product page has a **Buy now** button that opens the Square link for the selected size. The cart checks out one item at a time, since each Square link covers a single item.

## Changing prices or products

Edit the `PRODUCTS` object in `js/store.js`. The prices shown on the HTML pages are written into the pages too, so update those to match.
