// ── Sign-in and bag last one visit (7 Dec 2026, Yumna) ───────────────────────────────────────
// Sign-in: once per visit, on the website or the shop; ends when the browser is closed or after 30 minutes
// without using the site. The bag of a signed-in customer is kept on their account (cart-drawer.js), so it
// leaves this browser when the sign-in ends and comes back when they sign in again.
// Guest: the bag is gone when they come back on a later visit (browser closed, or 2 hours away).
// Runs first on every page.
(function () {
  var TOKEN = 'revai_customer_token_v1', CACHE = 'revai_customer_cache_v1', SEEN = 'revai_customer_seen_v1';
  var BAG = 'revai_cart_v1', OWNER = 'revai_bag_owner_v1', READY = 'revai_shop_cart_ready_v1';
  var IDLE_MS = 30 * 60 * 1000, GUEST_MS = 2 * 60 * 60 * 1000;
  function mark() { try { document.cookie = 'revai_visit=1; Path=/; Secure; SameSite=Lax'; localStorage.setItem(SEEN, String(Date.now())); } catch (e) {} }
  function dropBag() { try { if (localStorage.getItem('revai_saved_owner_v1')) { localStorage.removeItem('revai_saved_v1'); localStorage.removeItem('revai_saved_owner_v1'); } localStorage.removeItem(BAG); localStorage.removeItem(OWNER); localStorage.removeItem(READY); } catch (e) {} } // wishlist: kept on the account
  // End the sign-in. The bag is already saved on the account, so it is only taken out of this browser.
  function drop() { try { if (localStorage.getItem(OWNER)) dropBag(); localStorage.removeItem(TOKEN); localStorage.removeItem(CACHE); } catch (e) {} }
  window.REVAI_VISIT = { mark: mark, drop: drop };
  try {
    // 1. A sign-in handed back by the shop (account created at checkout; "revai_signin", plugin 1.7.13.63)
    var m = document.cookie.match(/(?:^|;\s*)revai_signin=([^;]+)/);
    if (m) {
      document.cookie = 'revai_signin=; Max-Age=0; Path=/; Domain=.revaiactive.com; Secure; SameSite=Lax';
      if (!localStorage.getItem(TOKEN)) {
        var t = JSON.parse(decodeURIComponent(m[1]));
        if (t && t.accessToken) { localStorage.setItem(TOKEN, JSON.stringify({ accessToken: t.accessToken, expiresAt: t.expiresAt })); localStorage.removeItem(CACHE); mark(); }
      }
    }
    // 2. Has the last visit ended?
    var live = /(?:^|;\s*)revai_visit=1/.test(document.cookie);
    var away = Date.now() - Number(localStorage.getItem(SEEN) || 0);
    if (localStorage.getItem(TOKEN)) {
      if (!live || away > IDLE_MS) drop();
    } else if (localStorage.getItem(OWNER)) {
      dropBag();                                   // sign-in ended elsewhere (signed out, expired): its bag goes too
    } else if (localStorage.getItem(BAG) && (!live || away > GUEST_MS)) {
      dropBag();                                   // guest coming back on a new visit
    }
    mark();
    var last = Date.now();
    ['click', 'keydown', 'scroll', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, function () { if (Date.now() - last > 60000) { last = Date.now(); mark(); } }, { passive: true });
    });
    // signed out by the clock while the page sits open
    setInterval(function () { if (localStorage.getItem(TOKEN) && Date.now() - Number(localStorage.getItem(SEEN) || 0) > IDLE_MS) { drop(); location.reload(); } }, 60000);
  } catch (e) {}
})();

// REVAÍ — WooCommerce shop configuration (shop.revaiactive.com)
// Generated 2026-10-01 from the live WooCommerce catalogue. Variation IDs map each
// site product + size to the WooCommerce variation that holds its SKU, price and stock.
// Switch REVAI_CHECKOUT to 'shopify' to fall back to the old Shopify checkout.
window.REVAI_CHECKOUT = 'woo';
window.REVAI_WOO = {
  base: 'https://shop.revaiactive.com',
  // Accounts stay on revaiactive.com (login.html, orders.html, ...) via js/woo-customer.js -> /wp-json/revai/v1/customer
  api: 'https://shop.revaiactive.com/wp-json/revai/v1/customer',
  variations: {
    "gift-card": { product: 433, sizes: { "500":444, "2500":440, "5000":441, "10000":442, "15000":443, "2,500":440, "5,000":441, "10,000":442, "15,000":443 } },
    "gym-bag": { product: 129, sizes: { "One Size":130 } },
    "lifestyle-cap": { product: 126, sizes: { "One Size":127 } },
    "ankle-socks": { product: 120, sizes: { "S/M":121, "L/XL":122 } },
    "training-pants-m": { product: 113, sizes: { "S":114, "M":115, "L":116, "XL":117, "XXL":118 } },
    "shorts-m": { product: 104, sizes: { "S":105, "M":106, "L":107, "XL":108, "XXL":109 } },
    "quarter-zip-m": { product: 95, sizes: { "S":96, "M":97, "L":98, "XL":99, "XXL":100 } },
    "tshirt-m": { product: 85, sizes: { "S":187, "M":188, "L":189, "XL":190, "XXL":191 } },
    "jacket-w": { product: 76, sizes: { "S":182, "M":183, "L":184, "XL":185, "XXL":186 } },
    "tshirt-w": { product: 66, sizes: { "S":177, "M":178, "L":179, "XL":180, "XXL":181 } },
    "low-impact-bra": { product: 55, sizes: { "S":56, "M":57, "L":58, "XL":59, "XXL":60 } },
    "high-impact-bra": { product: 45, sizes: { "S":194, "M":195, "L":196, "XL":197, "XXL":198 } },
    "flared-leggings-w": { product: 28, sizes: { "S":29, "M":30, "L":31, "XL":32, "XXL":33, "S (Tall)":34, "M (Tall)":35, "L (Tall)":36, "XL (Tall)":37, "XXL (Tall)":38 } },
    "running-leggings-w": { product: 20, sizes: { "S":21, "M":22, "L":23, "XL":24, "XXL":25 } }
  }
};

// Wishlist is an account feature (Yumna, final rule 2 Oct 2026). The heart next to the bag in
// the header is hidden in the page markup (data-wish-nav, display:none) and only shown here
// once the customer is signed in. Guests never see it. The only heart a guest sees is the
// Save button on a product page, which opens the sign-in / create-account prompt there
// (#save-auth in product.html). There is no "Wishlist" line in the phone menu.
// The account icon sits next to the bag on phone and desktop. For a guest it opens login.html
// directly: profile.html would only bounce them there after a second page load.
(function () {
  function signedIn() {
    try {
      var t = JSON.parse(localStorage.getItem("revai_customer_token_v1") || "null");
      return !!(t && t.accessToken && (!t.expiresAt || new Date(t.expiresAt) > new Date()));
    } catch (e) { return false; }
  }
  function apply() {
    var i, els;
    if (!signedIn()) {
      els = document.querySelectorAll('a[href="profile.html"]');
      for (i = 0; i < els.length; i++) { els[i].setAttribute("href", "login.html"); }
      return;
    }
    els = document.querySelectorAll("a[data-wish-nav]");
    for (i = 0; i < els.length; i++) { els[i].style.display = ""; }
  }
  if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", apply); } else { apply(); }
})();
