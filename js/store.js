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

  const buyNow = root.querySelector("[data-buy]");
  function updateBuy() {
    if (!hasAnyLink(p.id)) { buyNow.disabled = true; buyNow.textContent = "Checkout coming soon"; return; }
    if (needsSize && !size) { buyNow.textContent = "Buy now — " + money(p.price); buyNow.disabled = false; return; }
    const url = linkFor(p.id, size);
    buyNow.disabled = !url;
    buyNow.textContent = url ? "Buy now — " + money(p.price) : "Size " + size + " checkout coming soon";
  }
  updateBuy();
  buyNow.addEventListener("click", () => {
    if (needsSize && !size) { hint.textContent = "Pick a size first."; return; }
    const url = linkFor(p.id, size);
    if (url) window.location.href = url;
  });

  const qtyInput = root.querySelector("[data-qty]");
  const clamp = (v) => Math.max(1, Math.min(10, parseInt(v, 10) || 1));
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
    const items = readCart();
    if (items.length === 1 && items[0].qty === 1 && linkFor(items[0].id, items[0].size)) {
      window.location.href = linkFor(items[0].id, items[0].size);
      return;
    }
    document.querySelector("[data-pay-list]").innerHTML = items.map((i) => {
      const p = PRODUCTS[i.id];
      const url = linkFor(i.id, i.size);
      const label = `${p.type}${i.size ? " · Size " + i.size : ""} × ${i.qty}`;
      return url
        ? `<a class="btn btn-block" href="${url}">Pay for ${label}</a>`
        : `<button class="btn btn-block btn-outline" disabled>${label}: checkout coming soon</button>`;
    }).join("");
    document.querySelector("[data-modal]").classList.add("open");
  });
  document.querySelectorAll("[data-close]").forEach((b) =>
    b.addEventListener("click", () => document.querySelector("[data-modal]").classList.remove("open"))
  );

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  updateCount();
  initProductPage();
  initCartPage();
  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
});
