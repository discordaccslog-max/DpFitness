# DpFitness

Storefront for **DpFitness**: the "FITNESS IS KING" collection.

| Listing | Price | Color | Sizes | Page |
|---|---|---|---|---|
| Fitness Is King Tee | $25.99 | Black | S, M | `products/tee.html` |
| Fitness Is King Hoodie | $65.99 | Black | S, M | `products/hoodie.html` |
| Fitness Is King Sports Bra | $45.99 | Black | L | `products/bra.html` |
| Fitness Is King Zip-Up | $58.99 | White | one size | `products/zip.html` |
| Fitness Is King Joggers | $95.99 | Black | S, M, L | `products/joggers.html` |
| Fitness Is King Track Jacket | $63.99 | Black | S, M, L | `products/track-jacket.html` |
| Fitness Is King Crewneck | $78.99 | White | S, M, L | `products/crewneck.html` |
| Fitness Is King Windbreaker | $116.99 | Black | M, L, XL | `products/windbreaker.html` |
| Fitness Is King Duffel Bag | $100.99 | Black | one size | `products/duffel.html` |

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
checkout.html       secure checkout: contact, shipping, placeholder card payment
js/store.js         product catalog, cart and page logic
css/style.css       styles
assets/             product art, favicon
```

## Checkout

The cart's **Secure checkout** button opens `checkout.html`, a three-step checkout: contact, shipping, then payment.

The payment step is a **placeholder**: the card fields are switched off, nothing can be typed into them, and a notice says card checkout is coming soon. No card details are collected or sent anywhere. When a card processor is connected, replace these fields with the processor's own hosted card fields instead of switching them on.

Card brand logos (Visa, Mastercard, American Express, Discover) show in every page footer, under the buttons on each product page, in the cart summary and throughout the checkout. The list is `CARD_BRANDS` in `js/store.js`; each entry uses `assets/cards/<key>.svg`. Keep it to the brands your processor accepts.

Every product's **Buy now** button adds the item to the cart and opens the checkout. There are no outside payment links (Square and Whop have both been removed), so no order can be paid for until card payments are connected.

## Product pictures

The newest five listings use the drawn art in `assets/` as their picture. To use a photo instead, add a `photo` URL to the product in `js/store.js` and swap the `<img>` on its page and card.

## Changing prices or products

Edit the `PRODUCTS` object in `js/store.js`. The prices shown on the HTML pages are written into the pages too, so update those to match.
