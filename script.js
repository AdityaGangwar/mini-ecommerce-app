(function () {
  "use strict";

  // Product catalogue data (prices stored strictly as numbers)
  const products = [
    {
      id: 101,
      name: "Dotted Grid Notebook",
      price: 180,
      category: "Stationery",
      imageText: "160-page lay-flat notebook",
      tint: "#e0e7ff",
      icon: "notebook"
    },
    {
      id: 102,
      name: "Gel Ink Pen Trio",
      price: 95,
      category: "Stationery",
      imageText: "0.5mm smooth black ink",
      tint: "#dcfce7",
      icon: "pen"
    },
    {
      id: 103,
      name: "Minimalist Desk Lamp",
      price: 680,
      category: "Lighting",
      imageText: "Warm LED touch dimmer",
      tint: "#fef3c7",
      icon: "lamp"
    },
    {
      id: 104,
      name: "Aluminum Laptop Riser",
      price: 890,
      category: "Desk Gear",
      imageText: "Ergonomic ventilated stand",
      tint: "#e0f2fe",
      icon: "stand"
    },
    {
      id: 105,
      name: "Wool Felt Desk Mat",
      price: 420,
      category: "Desk Gear",
      imageText: "Anti-slip soft workspace pad",
      tint: "#f1f5f9",
      icon: "mat"
    },
    {
      id: 106,
      name: "Magnetic Cable Clips",
      price: 160,
      category: "Accessories",
      imageText: "Set of 4 desk organizers",
      tint: "#fae8ff",
      icon: "clip"
    },
    {
      id: 107,
      name: "Ceramic Espresso Mug",
      price: 260,
      category: "Accessories",
      imageText: "Matte stoneware 220ml",
      tint: "#ffedd5",
      icon: "mug"
    },
    {
      id: 108,
      name: "Acrylic Sticky Note Tray",
      price: 210,
      category: "Stationery",
      imageText: "Clear stackable memo holder",
      tint: "#ccfbf1",
      icon: "tray"
    }
  ];

  var STORAGE_KEY = "deskcraft_cart";
  var FREE_DELIVERY_THRESHOLD = 500;
  var DELIVERY_FEE = 40;

  var activeCategory = "All";
  var cart = loadCart();

  var categoryFiltersEl = document.getElementById("category-filters");
  var productGridEl = document.getElementById("product-grid");
  var headerCartCountEl = document.getElementById("header-cart-count");
  var cartItemSummaryEl = document.getElementById("cart-item-summary");
  var cartStatusEl = document.getElementById("cart-status");
  var emptyCartEl = document.getElementById("empty-cart");
  var cartTableWrapEl = document.getElementById("cart-table-wrap");
  var cartBodyEl = document.getElementById("cart-body");
  var deliveryHintEl = document.getElementById("delivery-hint");
  var subtotalValueEl = document.getElementById("subtotal-value");
  var deliveryValueEl = document.getElementById("delivery-value");
  var totalValueEl = document.getElementById("total-value");
  var checkoutBtn = document.getElementById("checkout-btn");
  var clearCartBtn = document.getElementById("clear-cart-btn");

  // Modal elements
  var checkoutModal = document.getElementById("checkout-modal");
  var closeModalX = document.getElementById("close-modal-x");
  var closeModalBtn = document.getElementById("close-modal-btn");
  var confirmDemoBtn = document.getElementById("confirm-demo-btn");
  var modalItemsList = document.getElementById("modal-items-list");
  var modalItemCount = document.getElementById("modal-item-count");
  var modalSubtotal = document.getElementById("modal-subtotal");
  var modalDelivery = document.getElementById("modal-delivery");
  var modalTotal = document.getElementById("modal-total");
  var demoOrderResult = document.getElementById("demo-order-result");

  function formatINR(amount) {
    return amount.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR"
    });
  }

  function findProductById(id) {
    var numericId = Number(id);
    return products.find(function (item) {
      return item.id === numericId;
    });
  }

  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = JSON.parse(raw || "{}");
      if (!parsed || typeof parsed !== "object") {
        return {};
      }
      // Keep only valid product IDs with positive integer quantities
      var sanitized = {};
      Object.keys(parsed).forEach(function (key) {
        var product = findProductById(key);
        var qty = Number(parsed[key]);
        if (product && Number.isInteger(qty) && qty > 0) {
          sanitized[product.id] = qty;
        }
      });
      return sanitized;
    } catch (_err) {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (_err) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function addToCart(id) {
    var product = findProductById(id);
    if (!product) {
      return;
    }
    cart[product.id] = (cart[product.id] || 0) + 1;
    saveCart();
    renderCart();
    cartStatusEl.textContent = "Added " + product.name + " to cart.";
  }

  function changeQuantity(id, delta) {
    var product = findProductById(id);
    if (!product || !cart[product.id]) {
      return;
    }
    var nextQty = cart[product.id] + delta;
    if (nextQty <= 0) {
      delete cart[product.id];
      cartStatusEl.textContent = "Removed " + product.name + " from cart.";
    } else {
      cart[product.id] = nextQty;
      cartStatusEl.textContent = "Updated " + product.name + " quantity to " + nextQty + ".";
    }
    saveCart();
    renderCart();
  }

  function removeItem(id) {
    var product = findProductById(id);
    if (!product || !cart[product.id]) {
      return;
    }
    delete cart[product.id];
    saveCart();
    renderCart();
    cartStatusEl.textContent = "Removed " + product.name + " from cart.";
  }

  function clearCart() {
    cart = {};
    saveCart();
    renderCart();
    cartStatusEl.textContent = "Cleared all items from cart.";
  }

  function totals() {
    var keys = Object.keys(cart);
    var itemCount = keys.reduce(function (count, id) {
      return count + cart[id];
    }, 0);

    var subtotal = keys.reduce(function (sum, id) {
      var product = findProductById(id);
      return product ? sum + product.price * cart[id] : sum;
    }, 0);

    var delivery = subtotal > 0 && subtotal < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
    return {
      itemCount: itemCount,
      subtotal: subtotal,
      delivery: delivery,
      total: subtotal + delivery
    };
  }

  function createProductSvg(iconName) {
    var svgNS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "product-visual-icon");

    function add(tag, attrs) {
      var el = document.createElementNS(svgNS, tag);
      Object.keys(attrs).forEach(function (k) {
        el.setAttribute(k, attrs[k]);
      });
      svg.appendChild(el);
    }

    if (iconName === "notebook") {
      add("rect", { x: "11", y: "7", width: "26", height: "34", rx: "3", fill: "#4338ca" });
      add("rect", { x: "15", y: "12", width: "16", height: "4", rx: "1", fill: "#ffffff" });
      add("line", { x1: "15", y1: "22", x2: "32", y2: "22", stroke: "#c7d2fe", "stroke-width": "2.5" });
      add("line", { x1: "15", y1: "28", x2: "28", y2: "28", stroke: "#c7d2fe", "stroke-width": "2.5" });
    } else if (iconName === "pen") {
      add("path", { d: "M34 10 38 14 18 34 11 37 14 30Z", fill: "#15803d" });
      add("line", { x1: "29", y1: "15", x2: "33", y2: "19", stroke: "#bbf7d0", "stroke-width": "2.5" });
    } else if (iconName === "lamp") {
      add("path", { d: "M15 24h18l-4-12H19l-4 12Z", fill: "#d97706" });
      add("line", { x1: "24", y1: "24", x2: "24", y2: "37", stroke: "#475569", "stroke-width": "3.5" });
      add("rect", { x: "15", y: "36", width: "18", height: "4", rx: "2", fill: "#334155" });
    } else if (iconName === "stand") {
      add("path", { d: "M10 18 34 12 38 15 14 21Z", fill: "#0369a1" });
      add("line", { x1: "18", y1: "20", x2: "14", y2: "35", stroke: "#475569", "stroke-width": "3.5", "stroke-linecap": "round" });
      add("line", { x1: "32", y1: "16", x2: "35", y2: "35", stroke: "#475569", "stroke-width": "3.5", "stroke-linecap": "round" });
    } else if (iconName === "mat") {
      add("rect", { x: "7", y: "14", width: "34", height: "20", rx: "4", fill: "#475569" });
      add("rect", { x: "11", y: "18", width: "26", height: "12", rx: "2", stroke: "#cbd5e1", "stroke-width": "2" });
    } else if (iconName === "clip") {
      add("circle", { cx: "17", cy: "24", r: "7", fill: "#7e22ce" });
      add("circle", { cx: "31", cy: "24", r: "7", fill: "#a21caf" });
      add("circle", { cx: "17", cy: "24", r: "2.5", fill: "#ffffff" });
      add("circle", { cx: "31", cy: "24", r: "2.5", fill: "#ffffff" });
    } else if (iconName === "mug") {
      add("rect", { x: "12", y: "15", width: "20", height: "21", rx: "4", fill: "#c2410c" });
      add("path", { d: "M32 19h4a4 4 0 0 1 0 8h-4", stroke: "#c2410c", "stroke-width": "3" });
    } else {
      add("rect", { x: "10", y: "14", width: "28", height: "22", rx: "3", fill: "#0f766e" });
      add("rect", { x: "15", y: "18", width: "18", height: "14", rx: "1.5", fill: "#ccfbf1" });
    }

    return svg;
  }

  function renderCategoryFilters() {
    var categories = ["All"].concat(
      products
        .map(function (p) { return p.category; })
        .filter(function (cat, idx, arr) { return arr.indexOf(cat) === idx; })
    );

    categoryFiltersEl.replaceChildren();

    categories.forEach(function (category) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (category === activeCategory ? " active" : "");
      btn.textContent = category;
      btn.setAttribute("aria-pressed", String(category === activeCategory));
      btn.addEventListener("click", function () {
        activeCategory = category;
        renderCategoryFilters();
        renderCatalogue();
      });
      categoryFiltersEl.appendChild(btn);
    });
  }

  function renderCatalogue() {
    var visibleProducts =
      activeCategory === "All"
        ? products
        : products.filter(function (item) {
            return item.category === activeCategory;
          });

    productGridEl.replaceChildren();

    visibleProducts.forEach(function (product) {
      var card = document.createElement("article");
      card.className = "product-card";

      var visual = document.createElement("div");
      visual.className = "product-visual";
      visual.style.backgroundColor = product.tint;
      visual.appendChild(createProductSvg(product.icon));

      var imgText = document.createElement("p");
      imgText.className = "product-image-text";
      imgText.textContent = product.imageText;
      visual.appendChild(imgText);

      var meta = document.createElement("div");
      meta.className = "product-meta";

      var catBadge = document.createElement("span");
      catBadge.className = "product-category";
      catBadge.textContent = product.category;

      var title = document.createElement("h2");
      title.className = "product-title";
      title.textContent = product.name;

      meta.appendChild(catBadge);
      meta.appendChild(title);

      var footer = document.createElement("div");
      footer.className = "product-footer";

      var priceEl = document.createElement("p");
      priceEl.className = "product-price";
      priceEl.textContent = formatINR(product.price);

      var addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "add-btn";
      addBtn.dataset.productId = String(product.id);
      addBtn.textContent = "Add to Cart";

      footer.appendChild(priceEl);
      footer.appendChild(addBtn);

      card.appendChild(visual);
      card.appendChild(meta);
      card.appendChild(footer);

      productGridEl.appendChild(card);
    });
  }

  function renderCart() {
    var summary = totals();
    var itemIds = Object.keys(cart);

    headerCartCountEl.textContent = String(summary.itemCount);
    cartItemSummaryEl.textContent =
      summary.itemCount + (summary.itemCount === 1 ? " item" : " items");

    subtotalValueEl.textContent = formatINR(summary.subtotal);
    deliveryValueEl.textContent =
      summary.subtotal > 0 && summary.delivery === 0
        ? "Free"
        : formatINR(summary.delivery);
    totalValueEl.textContent = formatINR(summary.total);

    if (summary.subtotal === 0) {
      deliveryHintEl.textContent =
        "Add items worth " + formatINR(FREE_DELIVERY_THRESHOLD) + " for free delivery.";
      deliveryHintEl.classList.remove("is-free");
    } else if (summary.subtotal < FREE_DELIVERY_THRESHOLD) {
      var remaining = FREE_DELIVERY_THRESHOLD - summary.subtotal;
      deliveryHintEl.textContent =
        "Add " + formatINR(remaining) + " more to unlock free delivery.";
      deliveryHintEl.classList.remove("is-free");
    } else {
      deliveryHintEl.textContent = "Free delivery unlocked on this order!";
      deliveryHintEl.classList.add("is-free");
    }

    var isEmpty = itemIds.length === 0;
    emptyCartEl.hidden = !isEmpty;
    cartTableWrapEl.hidden = isEmpty;
    checkoutBtn.disabled = isEmpty;
    clearCartBtn.disabled = isEmpty;

    cartBodyEl.replaceChildren();

    itemIds.forEach(function (id) {
      var product = findProductById(id);
      if (!product) {
        return;
      }
      var qty = cart[id];

      var tr = document.createElement("tr");

      // Item column
      var itemTd = document.createElement("td");
      var nameSpan = document.createElement("span");
      nameSpan.className = "cart-item-name";
      nameSpan.textContent = product.name;
      var unitSpan = document.createElement("span");
      unitSpan.className = "cart-item-unit";
      unitSpan.textContent = formatINR(product.price) + " each";
      itemTd.appendChild(nameSpan);
      itemTd.appendChild(unitSpan);

      // Quantity column
      var qtyTd = document.createElement("td");
      var qtyControls = document.createElement("div");
      qtyControls.className = "qty-controls";

      var decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.className = "qty-btn";
      decBtn.dataset.action = "decrease";
      decBtn.dataset.productId = String(product.id);
      decBtn.setAttribute("aria-label", "Decrease quantity of " + product.name);
      decBtn.textContent = "−";

      var qtyVal = document.createElement("span");
      qtyVal.className = "qty-value";
      qtyVal.textContent = String(qty);

      var incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.className = "qty-btn";
      incBtn.dataset.action = "increase";
      incBtn.dataset.productId = String(product.id);
      incBtn.setAttribute("aria-label", "Increase quantity of " + product.name);
      incBtn.textContent = "+";

      qtyControls.appendChild(decBtn);
      qtyControls.appendChild(qtyVal);
      qtyControls.appendChild(incBtn);
      qtyTd.appendChild(qtyControls);

      // Line total column
      var lineTd = document.createElement("td");
      lineTd.className = "line-total";
      lineTd.textContent = formatINR(product.price * qty);

      // Remove column
      var actionTd = document.createElement("td");
      var remBtn = document.createElement("button");
      remBtn.type = "button";
      remBtn.className = "remove-btn";
      remBtn.dataset.action = "remove";
      remBtn.dataset.productId = String(product.id);
      remBtn.setAttribute("aria-label", "Remove " + product.name + " from cart");
      remBtn.textContent = "Remove";
      actionTd.appendChild(remBtn);

      tr.appendChild(itemTd);
      tr.appendChild(qtyTd);
      tr.appendChild(lineTd);
      tr.appendChild(actionTd);

      cartBodyEl.appendChild(tr);
    });
  }

  function openCheckoutPreview() {
    var summary = totals();
    if (summary.itemCount === 0) {
      return;
    }

    modalItemsList.replaceChildren();

    Object.keys(cart).forEach(function (id) {
      var product = findProductById(id);
      if (!product) {
        return;
      }
      var qty = cart[id];

      var li = document.createElement("li");
      li.className = "modal-item-row";

      var left = document.createElement("span");
      left.textContent = product.name + " × " + qty;

      var right = document.createElement("strong");
      right.textContent = formatINR(product.price * qty);

      li.appendChild(left);
      li.appendChild(right);
      modalItemsList.appendChild(li);
    });

    modalItemCount.textContent = String(summary.itemCount);
    modalSubtotal.textContent = formatINR(summary.subtotal);
    modalDelivery.textContent =
      summary.delivery === 0 ? "Free" : formatINR(summary.delivery);
    modalTotal.textContent = formatINR(summary.total);

    demoOrderResult.hidden = true;
    demoOrderResult.textContent = "";
    confirmDemoBtn.disabled = false;

    if (typeof checkoutModal.showModal === "function") {
      checkoutModal.showModal();
    } else {
      checkoutModal.setAttribute("open", "");
    }
  }

  function closeCheckoutPreview() {
    if (typeof checkoutModal.close === "function" && checkoutModal.open) {
      checkoutModal.close();
    } else {
      checkoutModal.removeAttribute("open");
    }
  }

  // Event delegation for catalogue Add to Cart buttons
  productGridEl.addEventListener("click", function (event) {
    var btn = event.target.closest(".add-btn");
    if (!btn) {
      return;
    }
    addToCart(btn.dataset.productId);
  });

  // Event delegation for cart quantity and remove buttons
  cartBodyEl.addEventListener("click", function (event) {
    var btn = event.target.closest("button[data-action]");
    if (!btn) {
      return;
    }
    var id = btn.dataset.productId;
    var action = btn.dataset.action;

    if (action === "increase") {
      changeQuantity(id, 1);
    } else if (action === "decrease") {
      changeQuantity(id, -1);
    } else if (action === "remove") {
      removeItem(id);
    }
  });

  clearCartBtn.addEventListener("click", clearCart);
  checkoutBtn.addEventListener("click", openCheckoutPreview);
  closeModalX.addEventListener("click", closeCheckoutPreview);
  closeModalBtn.addEventListener("click", closeCheckoutPreview);

  confirmDemoBtn.addEventListener("click", function () {
    demoOrderResult.textContent =
      "Demo order preview confirmed! No payment was charged and no order was placed.";
    demoOrderResult.hidden = false;
    confirmDemoBtn.disabled = true;
  });

  // Close when clicking outside dialog card backdrop
  checkoutModal.addEventListener("click", function (event) {
    if (event.target === checkoutModal) {
      closeCheckoutPreview();
    }
  });

  renderCategoryFilters();
  renderCatalogue();
  renderCart();
})();
