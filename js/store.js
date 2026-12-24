/* DpFitness store — products, cart and page logic (no build step needed). */

// ---- Product catalog: each item is its own listing ----
const PRODUCTS = {
  tee: {
    id: "tee",
    name: "Fitness Is King Tee",
    type: "T-Shirt",
    price: 25.99,
    color: "Black",
    sizes: ["S", "M"],
    image: "assets/tee.svg",
    photo: "https://d8j0ntlcm91z4.cloudfront.net/user_3LZNktahxzQzqFCqNdvYuXeLq3m/hf_20261203_025852_da5fc1e3-ba60-416f-86a5-ca6c96a1018a.png",
    page: "products/tee.html",
    // Checkout link per size; `default` covers every size. A size with no
    // link and no default shows "checkout coming soon".
    checkout: {},
  },
  hoodie: {
    id: "hoodie",
    name: "Fitness Is King Hoodie",
    type: "Hoodie",
    price: 65.99,
    color: "Black",
    sizes: ["S", "M"],
    image: "assets/hoodie.svg",
    photo: "https://d8j0ntlcm91z4.cloudfront.net/user_3LZNktahxzQzqFCqNdvYuXeLq3m/hf_20261203_025851_c77fda83-3c2f-4f22-bf61-9e7f96b7d4aa.png",
    page: "products/hoodie.html",
    checkout: { M: "https://square.link/u/tnmqwRN6" },
  },
  bra: {
    id: "bra",
    name: "Fitness Is King Sports Bra",
    type: "Sports Bra",
    price: 45.99,
    color: "Black",
    sizes: ["L"],
    image: "assets/bra.svg",
    photo: "https://d8j0ntlcm91z4.cloudfront.net/user_3LZNktahxzQzqFCqNdvYuXeLq3m/hf_20261204_144452_5dcc11c4-0ac9-4f4d-bc2e-744ae8698c76.png",
    page: "products/bra.html",
    checkout: { L: "https://square.link/u/7fLl4EUB" },
  },
  zip: {
    id: "zip",
    name: "Fitness Is King Zip-Up",
    type: "Zip-Up",
    price: 58.99,
    color: "White",
    sizes: [],
    image: "assets/zip.svg",
    photo: "https://d8j0ntlcm91z4.cloudfront.net/user_3LZNktahxzQzqFCqNdvYuXeLq3m/hf_20261204_144815_a9afa29c-7e07-47f2-9a66-acee6148aadb.png",
    page: "products/zip.html",
    checkout: { default: "https://square.link/u/7ACmCT1z" },
  },
  joggers: {
    id: "joggers",
    name: "Fitness Is King Joggers",
    type: "Joggers",
    price: 95.99,
    color: "Black",
    sizes: ["S", "M", "L"],
    image: "assets/joggers.svg",
    page: "products/joggers.html",
    checkout: {},
  },
  trackjacket: {
    id: "trackjacket",
    name: "Fitness Is King Track Jacket",
    type: "Track Jacket",
    price: 63.99,
    color: "Black",
    sizes: ["S", "M", "L"],
    image: "assets/track-jacket.svg",
    page: "products/track-jacket.html",
    checkout: {},
  },
  crewneck: {
    id: "crewneck",
    name: "Fitness Is King Crewneck",
    type: "Crewneck",
    price: 78.99,
    color: "White",
    sizes: ["S", "M", "L"],
    image: "assets/crewneck.svg",
    page: "products/crewneck.html",
    checkout: {},
  },
  windbreaker: {
    id: "windbreaker",
    name: "Fitness Is King Windbreaker",
    type: "Windbreaker",
    price: 116.99,
    color: "Black",
    sizes: ["M", "L", "XL"],
    image: "assets/windbreaker.svg",
    page: "products/windbreaker.html",
    checkout: {},
  },
  duffel: {
    id: "duffel",
    name: "Fitness Is King Duffel Bag",
    type: "Duffel Bag",
    price: 100.99,
    color: "Black",
    sizes: [],
    image: "assets/duffel.svg",
    page: "products/duffel.html",
    checkout: {},
  },
};


// Card brands shown as "We accept" marks. Each key needs
// assets/cards/<key>.svg. Once card payments are connected, keep this
// list to the brands the provider accepts.
const CARD_BRANDS = [
  { key: "visa", name: "Visa" },
  { key: "mastercard", name: "Mastercard" },
  { key: "amex", name: "American Express" },
  { key: "discover", name: "Discover" },
];
const FREE_SHIPPING_OVER = 75;

const CART_KEY = "dpf_cart_v1";
const BASE = document.body.dataset.base || "";
const SIZE_NAMES = { S: "Small", M: "Medium", L: "Large", XL: "X-Large" };
const money = (n) => "$" + n.toFixed(2);
// Products without a photo show their drawn art instead.
const imgFor = (p) => p.photo || BASE + p.image;
const hasAnyLink = (id) => Object.values(PRODUCTS[id].checkout || {}).some(Boolean);
const linkFor = (id, size) => {
  const links = PRODUCTS[id].checkout || {};
  return links[size] || links.default || "";
};

// ---- cart storage (wrapped: storage can be unavailable) ----
let memoryCart = [];
function readCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items.filter((i) => PRODUCTS[i.id]) : [];
  } catch (e) {
    return memoryCart;
  }
}
function writeCart(items) {
  memoryCart = items;
  try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) { /* in-memory only */ }
  updateCount();
}
function addToCart(id, size, qty) {
  const items = readCart();
  const hit = items.find((i) => i.id === id && i.size === size);
  if (hit) hit.qty = Math.min(hit.qty + qty, 10);
  else items.push({ id, size, qty });
  writeCart(items);
}
function cartQty() { return readCart().reduce((s, i) => s + i.qty, 0); }
function updateCount() {
  document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = cartQty()));
}

// ---- card brand marks ----
function cardBrandsHTML(extra) {
  const names = CARD_BRANDS.map((b) => b.name).join(", ");
  return `<ul class="card-brands${extra ? " " + extra : ""}" aria-label="Cards we accept: ${names}">` +
    CARD_BRANDS.map((b) =>
      `<li><img src="${BASE}assets/cards/${b.key}.svg" alt="${b.name}" title="${b.name}" width="38" height="24"></li>`
    ).join("") + "</ul>";
}
function fillCardBrands() {
  document.querySelectorAll("[data-card-brands]").forEach((el) => {
    el.innerHTML = cardBrandsHTML(el.dataset.cardBrands);
  });
}

// ---- toast ----
function toast(html) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    document.body.appendChild(el);
  }
  el.innerHTML = html;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 3200);
}

// ---- product page ----
function initProductPage() {
  const root = document.querySelector("[data-product]");
  if (!root) return;
  const p = PRODUCTS[root.dataset.product];
  const needsSize = (p.sizes || []).length > 0;
  let size = null;

  const sizeLabel = root.querySelector("[data-size-label]");
  const hint = root.querySelector("[data-hint]");
  root.querySelectorAll(".size-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      size = btn.dataset.size;
      root.querySelectorAll(".size-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      sizeLabel.textContent = SIZE_NAMES[size] || size;
      hint.textContent = "";
      updateBuy();
    });
  });

  const qtyInput = root.querySelector("[data-qty]");
  const clamp = (v) => Math.max(1, Math.min(10, parseInt(v, 10) || 1));
  const buyNow = root.querySelector("[data-buy]");
  // Products with a Square link pay there directly; the rest go through
  // the site checkout, whose card step is a placeholder for now.
  const onSquare = hasAnyLink(p.id);
  const secure = root.querySelector("[data-secure]");
  if (secure) secure.textContent = onSquare ? "Secure checkout by Square" : "Card checkout coming soon";
  function updateBuy() {
    if (!onSquare || (needsSize && !size)) { buyNow.textContent = "Buy now — " + money(p.price); buyNow.disabled = false; return; }
    const url = linkFor(p.id, size);
    buyNow.disabled = !url;
    buyNow.textContent = url ? "Buy now — " + money(p.price) : "Size " + size + " checkout coming soon";
  }
  updateBuy();
  buyNow.addEventListener("click", () => {
    if (needsSize && !size) { hint.textContent = "Pick a size first."; return; }
    if (!onSquare) {
      addToCart(p.id, size, clamp(qtyInput.value));
      window.location.href = BASE + "checkout.html";
      return;
    }
    const url = linkFor(p.id, size);
    if (url) window.location.href = url;
  });

  root.querySelector("[data-minus]").addEventListener("click", () => (qtyInput.value = clamp(+qtyInput.value - 1)));
  root.querySelector("[data-plus]").addEventListener("click", () => (qtyInput.value = clamp(+qtyInput.value + 1)));
  qtyInput.addEventListener("change", () => (qtyInput.value = clamp(qtyInput.value)));

  root.querySelector("[data-add]").addEventListener("click", () => {
    if (needsSize && !size) { hint.textContent = "Pick a size first."; return; }
    const qty = clamp(qtyInput.value);
    addToCart(p.id, size, qty);
    toast(`Added ${qty} × ${p.name}${size ? " (" + size + ")" : ""} <a href="${BASE}cart.html">View cart</a>`);
  });

}

// ---- cart page ----
function initCartPage() {
  const list = document.querySelector("[data-cart-lines]");
  if (!list) return;
  const summary = document.querySelector("[data-summary]");
  const empty = document.querySelector("[data-empty]");

  function render() {
    const items = readCart();
    empty.hidden = items.length > 0;
    list.parentElement.hidden = items.length === 0;
    summary.hidden = items.length === 0;

    list.innerHTML = items.map((i, idx) => {
      const p = PRODUCTS[i.id];
      return `
        <div class="line">
          <a href="${BASE}${p.page}"><img src="${imgFor(p)}" onerror="this.onerror=null;this.src='${BASE}${p.image}'" alt="${p.name}" width="110" height="110"></a>
          <div>
            <a class="line-title" href="${BASE}${p.page}">${p.name}</a>
            <div class="line-meta">${p.color}${i.size ? " · Size " + i.size : ""} · ${money(p.price)}</div>
            <div class="line-actions">
              <div class="qty">
                <button type="button" aria-label="Decrease" data-dec="${idx}">−</button>
                <input type="number" min="1" max="10" value="${i.qty}" aria-label="Quantity" data-set="${idx}">
                <button type="button" aria-label="Increase" data-inc="${idx}">+</button>
              </div>
              <button class="remove" type="button" data-remove="${idx}">Remove</button>
            </div>
          </div>
          <div class="line-price">${money(p.price * i.qty)}</div>
        </div>`;
    }).join("");

    const subtotal = items.reduce((s, i) => s + PRODUCTS[i.id].price * i.qty, 0);
    document.querySelector("[data-subtotal]").textContent = money(subtotal);
    document.querySelector("[data-total]").textContent = money(subtotal);
    document.querySelector("[data-items]").textContent = cartQty();
  }

  list.addEventListener("click", (e) => {
    const items = readCart();
    const t = e.target;
    if (t.dataset.inc) items[+t.dataset.inc].qty = Math.min(10, items[+t.dataset.inc].qty + 1);
    else if (t.dataset.dec) items[+t.dataset.dec].qty = Math.max(1, items[+t.dataset.dec].qty - 1);
    else if (t.dataset.remove) items.splice(+t.dataset.remove, 1);
    else return;
    writeCart(items);
    render();
  });
  list.addEventListener("change", (e) => {
    if (!e.target.dataset.set) return;
    const items = readCart();
    items[+e.target.dataset.set].qty = Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1));
    writeCart(items);
    render();
  });

  document.querySelector("[data-checkout]").addEventListener("click", () => {
    window.location.href = BASE + "checkout.html";
  });

  render();
}


// ---- checkout page (card step is a placeholder) ----
function initCheckoutPage() {
  const root = document.querySelector("[data-checkout-page]");
  if (!root) return;
  const $ = (sel) => root.querySelector(sel);
  const items = readCart();

  if (items.length === 0) {
    root.querySelectorAll(":scope > div:first-child, :scope > .summary").forEach((el) => (el.hidden = true));
    $("[data-co-empty]").hidden = false;
    return;
  }

  // summary
  const subtotal = items.reduce((s, i) => s + PRODUCTS[i.id].price * i.qty, 0);
  const freeShip = subtotal >= FREE_SHIPPING_OVER;
  $("[data-co-lines]").innerHTML = items.map((i) => {
    const p = PRODUCTS[i.id];
    return `<div class="co-line">
      <img src="${imgFor(p)}" onerror="this.onerror=null;this.src='${BASE}${p.image}'" alt="${p.name}" width="56" height="56">
      <div><div class="co-name">${p.name}</div><div class="co-meta">${i.size ? "Size " + i.size + " · " : ""}Qty ${i.qty}</div></div>
      <div class="co-price">${money(p.price * i.qty)}</div>
    </div>`;
  }).join("");
  $("[data-co-subtotal]").textContent = money(subtotal);
  $("[data-co-shipping]").textContent = freeShip ? "Free" : "Calculated at payment";
  $("[data-co-total]").textContent = money(subtotal);
  $("[data-pay-total]").textContent = money(subtotal);
  $("[data-https]").hidden = window.location.protocol !== "https:";

  // express: items that already have a working Square link
  const express = items.filter((i) => linkFor(i.id, i.size));
  if (express.length) {
    $("[data-express]").hidden = false;
    $("[data-express-list]").innerHTML = express.map((i) => {
      const p = PRODUCTS[i.id];
      return `<a class="btn btn-block" href="${linkFor(i.id, i.size)}">Pay for ${p.type}${i.size ? " · Size " + i.size : ""} × ${i.qty} on Square</a>`;
    }).join("");
  }

  // steps
  const STEPS = [["contact", "Contact"], ["shipping", "Shipping"], ["payment", "Payment"]];
  let current = "contact";
  const nav = $("[data-steps]");
  function show(key) {
    current = key;
    root.querySelectorAll("[data-step]").forEach((el) => (el.hidden = el.dataset.step !== key));
    const at = STEPS.findIndex((s) => s[0] === key);
    nav.innerHTML = STEPS.map((s, n) =>
      `<span class="step${n === at ? " active" : n < at ? " done" : ""}"><b>${n + 1}</b>${s[1]}</span>`
    ).join("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setError(input, msg) {
    const field = input.closest(".field");
    const old = field.querySelector(".err");
    if (old) old.remove();
    if (msg) {
      input.setAttribute("aria-invalid", "true");
      const e = document.createElement("span");
      e.className = "err";
      e.textContent = msg;
      field.appendChild(e);
    } else input.removeAttribute("aria-invalid");
    return !msg;
  }
  function validate(step) {
    const panel = root.querySelector(`[data-step="${step}"]`);
    let ok = true;
    panel.querySelectorAll("input[required], select[required]").forEach((el) => {
      const v = el.value.trim();
      let msg = v ? "" : "This field is required.";
      if (!msg && el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Enter a valid email address.";
      if (!msg && el.type === "tel" && v.replace(/\D/g, "").length < 7) msg = "Enter a valid phone number.";
      ok = setError(el, msg) && ok;
    });
    return ok;
  }

  root.addEventListener("click", (e) => {
    const next = e.target.dataset && e.target.dataset.next;
    const back = e.target.dataset && e.target.dataset.back;
    if (next && validate(current)) show(next);
    if (back) show(back);
  });
  show("contact");
}

document.addEventListener("DOMContentLoaded", () => {
  updateCount();
  fillCardBrands();
  initCheckoutPage();
  initProductPage();
  initCartPage();
  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
});
