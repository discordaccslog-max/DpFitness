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

## Turning on real payments

Checkout doesn't take payments yet. To start selling:

1. Create a payment link for each product in Stripe (or any checkout provider), adding a size option.
2. Paste each link into `checkoutUrl` for that product in `js/store.js`, or set `CART_CHECKOUT_URL` to use one checkout for the whole cart.

"Buy it now" and Checkout will send shoppers to those links.

## Changing prices or products

Edit the `PRODUCTS` object in `js/store.js`. The prices shown on the HTML pages are written into the pages too, so update those to match.
