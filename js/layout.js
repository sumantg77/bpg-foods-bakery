
(function () {
  /* dark theme + motion on every page */
  {
    document.documentElement.classList.add("dark");
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "css/theme-dark.css";
    document.head.append(css);
    const fx = document.createElement("script");
    fx.src = "js/fx.js"; fx.defer = true;
    document.body.append(fx);
  }
  {
    const ps = document.createElement("script");
    ps.type = "module"; ps.src = "js/products-sync.js";
    document.body.append(ps);
  }

  const pages = [
    ["index.html", "Home"],
    ["products.html", "Products"],
    ["about.html", "About Us"],
    ["gallery.html", "Gallery"],
    ["contact.html", "Contact"]
  ];

  const current = location.pathname.split("/").pop() || "index.html";

  const links = pages.map(([href, label]) =>
    `<a href="${href}" ${href === current ? 'aria-current="page"' : ""}>${label}</a>`
  ).join("");

  const header = document.getElementById("site-header");

  if (header) {
    header.innerHTML = `
      <header class="site-header">
        <div class="container bar">

          <a class="logo" href="index.html" aria-label="BPG Foods Home">
            <img class="logo-mark" data-brand="logoUrl" src="images/logo.png" alt="" width="50" height="50">
            <span class="logo-text">
              <strong data-brand="businessName">${CONFIG.brand}</strong>
              <small data-brand="tagline" style="text-transform:uppercase">BAKED WITH PASSION</small>
            </span>
          </a>

          <nav id="nav" aria-label="Main navigation">
            ${links}
          </nav>

          <div class="bar-actions">
            <a class="nav-login" id="auth-link" href="login.html">
              Login
            </a>

            <a class="nav-order" href="order.html">
              <span>Order Now</span>
              <span class="count" id="cart-count">0</span>
            </a>

            <button
              class="menu-btn"
              id="menu-btn"
              aria-label="Open navigation menu"
              aria-expanded="false"
              aria-controls="nav"
              type="button">
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>

        </div>
      </header>
    `;

    const menuButton = document.getElementById("menu-btn");
    const nav = document.getElementById("nav");

    menuButton.addEventListener("click", () => {
      const open = nav.classList.toggle("open");

      menuButton.classList.toggle("active", open);
      menuButton.setAttribute("aria-expanded", open);
      menuButton.setAttribute(
        "aria-label",
        open ? "Close navigation menu" : "Open navigation menu"
      );
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuButton.classList.remove("active");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  const footer = document.getElementById("site-footer");

  if (footer) {
    footer.innerHTML = `
      <div class="container foot">
        <div><strong data-brand="businessName">${CONFIG.brand}</strong><br><span data-brand="tagline">${CONFIG.tagline}</span></div>
        <div>${CONFIG.address}<br>${CONFIG.phone}</div>
        <div data-hours>${CONFIG.hours.map(h => `${h.days}: ${h.time}`).join("<br>")}</div>
      </div>
      <p class="copy">&copy; ${new Date().getFullYear()} <span data-brand="businessName">${CONFIG.brand}</span>. Website by Black Plasma.</p>
    `;
  }

  function updateCount() {
    const el = document.getElementById("cart-count");
    if (el && typeof Cart !== "undefined") {
      el.textContent = Cart.count();
    }
  }

  document.addEventListener("cart:change", updateCount);
  document.addEventListener("products:ready", updateCount);
  updateCount();
})();
