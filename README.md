# DpFitness

Storefront for **DpFitness**: the "FITNESS IS KING" collection.

| Listing | Price | Color | Sizes | Page | Checkout |
|---|---|---|---|---|---|
| Fitness Is King Tee | $25.99 | Black | S, M | `products/tee.html` | coming soon |
| Fitness Is King Hoodie | $65.99 | Black | S, M | `products/hoodie.html` | Square (M) |
| Fitness Is King Sports Bra | $45.99 | Black | L | `products/bra.html` | Square |
| Fitness Is King Zip-Up | $58.99 | White | one size | `products/zip.html` | Square |
| Fitness Is King Joggers | $95.99 | Black | S, M, L | `products/joggers.html` | coming soon |
| Fitness Is King Track Jacket | $63.99 | Black | S, M, L | `products/track-jacket.html` | coming soon |
| Fitness Is King Crewneck | $78.99 | White | S, M, L | `products/crewneck.html` | coming soon |
| Fitness Is King Windbreaker | $116.99 | Black | M, L, XL | `products/windbreaker.html` | coming soon |
| Fitness Is King Duffel Bag | $100.99 | Black | one size | `products/duffel.html` | coming soon |

It's a plain static site (HTML, CSS and vanilla JS) with no build step, so it runs on GitHub Pages as-is.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Structure

```
index.html          home page + product grid
products/*.html     one page per listing
cart.html           cart (saved in the browser with localStorage)
js/store.js         product catalog, cart and page logic
css/style.css       styles
assets/             product art, favicon
```

## Payments (Square)

Checkout goes through Square payment links, set per product and size in the `checkout` field of each entry in `js/store.js`:

```js
checkout: { M: "https://square.link/u/tnmqwRN6" },        // one link per size
checkout: { default: "https://square.link/u/7ACmCT1z" },  // one link for every size
checkout: {},                                              // no link yet
```

A product with no link shows a disabled "Checkout coming soon" button; it can still be added to the cart. A size with no link (when other sizes have one) shows "checkout coming soon" for that size. The tee and the five newest listings have no link yet: create a Square payment link for each and paste it in.

Each product page has a **Buy now** button that opens the Square link for the selected size. The cart checks out one item at a time, since each Square link covers a single item.

The newest five listings use the drawn art in `assets/` as their picture. To use a photo instead, add a `photo` URL to the product in `js/store.js` and swap the `<img>` on its page and card.

## Changing prices or products

Edit the `PRODUCTS` object in `js/store.js`. The prices shown on the HTML pages are written into the pages too, so update those to match.
