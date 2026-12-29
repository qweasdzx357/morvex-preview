const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navDropdown = document.querySelector(".nav-dropdown");
const navDropdownToggle = document.querySelector(".nav-dropdown-toggle");
const navLinks = document.querySelectorAll(".site-nav a");

const setNavDropdownOpen = (open) => {
  if (!navDropdown || !navDropdownToggle) return;
  navDropdown.classList.toggle("is-open", open);
  navDropdownToggle.setAttribute("aria-expanded", String(open));
};

const closeMenu = () => {
  if (!menuToggle || !siteNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  siteNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  setNavDropdownOpen(false);
};

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
    siteNav.classList.toggle("is-open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });

  navLinks.forEach((link) =>
    link.addEventListener("click", () => {
      closeMenu();
      navDropdownToggle?.blur();
    })
  );

  window.matchMedia("(min-width: 921px)").addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
    closeMenu();
    menuToggle.focus();
  });
}

if (navDropdown && navDropdownToggle) {
  navDropdownToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    setNavDropdownOpen(navDropdownToggle.getAttribute("aria-expanded") !== "true");
  });

  navDropdown.addEventListener("mouseenter", () => {
    if (window.matchMedia("(min-width: 921px)").matches) setNavDropdownOpen(true);
  });

  navDropdown.addEventListener("mouseleave", () => {
    if (window.matchMedia("(min-width: 921px)").matches) setNavDropdownOpen(false);
  });

  navDropdown.addEventListener("focusin", () => {
    if (window.matchMedia("(min-width: 921px)").matches) setNavDropdownOpen(true);
  });

  navDropdown.addEventListener("focusout", (event) => {
    if (!navDropdown.contains(event.relatedTarget)) setNavDropdownOpen(false);
  });

  document.addEventListener("click", (event) => {
    if (!navDropdown.contains(event.target)) setNavDropdownOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || navDropdownToggle.getAttribute("aria-expanded") !== "true") return;
    setNavDropdownOpen(false);
    navDropdownToggle.focus();
  });
}

const form = document.querySelector("#inquiry-form");
const formWrap = document.querySelector(".contact-form-wrap");
const result = document.querySelector("#inquiry-result");
const summaryOutput = document.querySelector("#inquiry-summary");
const editButton = document.querySelector("#edit-inquiry");
const copyButton = document.querySelector("#copy-inquiry");
const copyStatus = document.querySelector("#copy-status");
const interestSelect = document.querySelector('select[name="interest"]');
const messageField = document.querySelector('textarea[name="message"]');
const nameField = document.querySelector('input[name="name"]');
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const formNote = document.querySelector("#form-note");
const resultLabel = document.querySelector("#result-label");
const resultTitle = document.querySelector("#result-title");
const submitButton = form?.querySelector('button[type="submit"]');

const config = window.MORVEX_CONFIG || {};
let inquiryEndpoint = "";

try {
  const endpoint = new URL(String(config.inquiryEndpoint || "").trim());
  const isLocalHttp =
    endpoint.protocol === "http:" && ["localhost", "127.0.0.1"].includes(endpoint.hostname);
  if (endpoint.protocol === "https:" || isLocalHttp) inquiryEndpoint = endpoint.href;
} catch {
  inquiryEndpoint = "";
}

const configuredEmail = String(config.contactEmail || "").trim();
const contactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredEmail) ? configuredEmail : "";
const deliveryMode = inquiryEndpoint ? "endpoint" : contactEmail ? "email" : "demo";
document.documentElement.dataset.inquiryMode = deliveryMode;

if (deliveryMode === "endpoint" && formNote) {
  formNote.textContent = "Submitting sends this inquiry to the MORVEX inquiry service.";
} else if (deliveryMode === "email" && formNote) {
  formNote.textContent = "Submitting opens a prepared email in your default mail app.";
}

let inquirySummary = "";

document.addEventListener("click", (event) => {
  const button = event.target.closest(".js-product");
  if (!button) return;

  const product = button.dataset.product || "";
  const interest = button.dataset.interest || "";

  if (interestSelect && interest) {
    const matchingOption = [...interestSelect.options].find((option) => option.value === interest || option.text === interest);
    if (matchingOption) interestSelect.value = matchingOption.value;
  }
  if (messageField && (!messageField.value.trim() || messageField.dataset.autoFilled === "true")) {
    messageField.value = `Please send specifications for the ${product}.`;
    messageField.dataset.autoFilled = "true";
  }

  document.querySelector("#contact")?.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
  window.setTimeout(() => nameField?.focus({ preventScroll: true }), reduceMotion ? 0 : 500);
});

if (messageField) {
  messageField.addEventListener("input", () => {
    messageField.dataset.autoFilled = "false";
  });
}

const buildSummary = (data) => {
  const lines = [
    "MORVEX project inquiry",
    "",
    `Name: ${data.name}`,
    `Work email: ${data.email}`,
    `Company: ${data.company}`,
  ];

  if (data.country) lines.push(`Country / region: ${data.country}`);
  lines.push(`Interest: ${data.interest}`, "", "Message:", data.message);
  return lines.join("\n");
};

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = Object.fromEntries(
    [...new FormData(form).entries()].map(([key, value]) => [key, String(value).trim()])
  );

  inquirySummary = buildSummary(data);
  summaryOutput.textContent = inquirySummary;
  copyStatus.textContent = "";
  copyStatus.classList.remove("is-error");

  if (deliveryMode === "endpoint") {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    const defaultButtonText = submitButton?.textContent || "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending inquiry...";
    }

    try {
      const response = await fetch(inquiryEndpoint, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          source: "morvex-website",
          submittedAt: new Date().toISOString(),
        }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error(`Inquiry endpoint returned ${response.status}`);
      resultLabel.textContent = "INQUIRY SENT";
      resultTitle.textContent = "Thank you for your inquiry";
      copyStatus.textContent = "Your inquiry was sent successfully.";
    } catch {
      resultLabel.textContent = "READY TO SHARE";
      resultTitle.textContent = "Automatic delivery failed";
      copyStatus.textContent =
        "Your inquiry was not sent. Copy the summary below and send it through the MORVEX contact channel.";
      copyStatus.classList.add("is-error");
    } finally {
      window.clearTimeout(timeout);
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = defaultButtonText;
      }
    }
  } else if (deliveryMode === "email") {
    const subject = encodeURIComponent(`MORVEX inquiry - ${data.company}`);
    const body = encodeURIComponent(inquirySummary);
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    resultLabel.textContent = "EMAIL DRAFT OPENED";
    resultTitle.textContent = "Complete the message in your email app";
    copyStatus.textContent =
      "The message is not sent until you send it from your email application.";
  } else {
    resultLabel.textContent = "READY TO SHARE";
    resultTitle.textContent = "Your inquiry summary";
  }

  form.hidden = true;
  result.hidden = false;
  formWrap?.scrollIntoView({ block: "nearest", behavior: reduceMotion ? "auto" : "smooth" });
  editButton?.focus({ preventScroll: true });
});

editButton?.addEventListener("click", () => {
  result.hidden = true;
  form.hidden = false;
  form?.querySelector("input, select, textarea")?.focus({ preventScroll: true });
});

const fallbackCopy = (text) => {
  const temporary = document.createElement("textarea");
  temporary.value = text;
  temporary.setAttribute("readonly", "");
  temporary.style.position = "fixed";
  temporary.style.opacity = "0";
  document.body.appendChild(temporary);
  temporary.select();
  const copied = document.execCommand("copy");
  temporary.remove();
  return copied;
};

copyButton?.addEventListener("click", async () => {
  if (!inquirySummary) return;

  let copied = false;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(inquirySummary);
      copied = true;
    } else {
      copied = fallbackCopy(inquirySummary);
    }
  } catch {
    copied = fallbackCopy(inquirySummary);
  }

  copyStatus.classList.toggle("is-error", !copied);
  copyStatus.textContent = copied
    ? "Inquiry summary copied."
    : "Copy was blocked by the browser. Select the summary above and copy it manually.";
});


// Product catalog
const catalogData = window.MORVEX_PRODUCTS || { products: [], categories: [] };
const catalogGrid = document.querySelector("#catalog-grid");
const catalogSubfilters = document.querySelector("#catalog-subfilters");
const catalogSummary = document.querySelector("#catalog-summary");
const catalogCount = document.querySelector("#catalog-count");
const catalogLoadMore = document.querySelector("#catalog-load-more");
const catalogSearch = document.querySelector("#catalog-search");
const catalogPrimaryButtons = document.querySelectorAll("[data-primary]");
const catalogCards = document.querySelectorAll("[data-catalog-primary]");
const downloadProductsButton = document.querySelector("#download-products");
const downloadInquiryButton = document.querySelector("#download-inquiry");
const productModal = document.querySelector("#product-modal");
const productModalClose = document.querySelector("#product-modal-close");
const productModalMedia = document.querySelector("#product-modal-media");
const productModalCategory = document.querySelector("#product-modal-category");
const productModalTitle = document.querySelector("#product-modal-title");
const productModalModel = document.querySelector("#product-modal-model");
const productModalDescription = document.querySelector("#product-modal-description");
const productModalSpecs = document.querySelector("#product-modal-specs");
const productModalInquiry = document.querySelector("#product-modal-inquiry");
const productModalDownload = document.querySelector("#product-modal-download");

const categoryOrder = catalogData.categories || [];
const categoryCounts = catalogData.stats?.categories || {};
const primaryCounts = catalogData.stats?.primary || {};
const catalogBatchSize = 12;
const catalogState = {
  primary: "all",
  category: "all",
  query: "",
  visible: catalogBatchSize,
};

const countPrimary = (primary) => {
  if (primary === "all") return catalogData.stats?.total || 0;
  return primaryCounts[primary] || 0;
};

document.querySelectorAll("[data-count-primary]").forEach((element) => {
  element.textContent = String(countPrimary(element.dataset.countPrimary));
});

document.querySelectorAll("[data-count-category]").forEach((element) => {
  element.textContent = String(categoryCounts[element.dataset.countCategory] || 0);
});

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const productById = new Map(
  (catalogData.products || []).map((product) => [String(product.id), product])
);
let activeModalProduct = null;

const productImageMarkup = (product, className = "") => {
  if (!product.image) {
    return `<div class="product-modal-placeholder ${className}">
      <strong>${escapeHtml(product.model)}</strong>
      <span>Product photo available on request</span>
    </div>`;
  }
  return `<img class="${className}" src="${escapeHtml(product.image)}" alt="${escapeHtml(product.imageIsRepresentative ? `Representative image for ${product.displayTitle || product.model}` : product.displayTitle || product.model)}" width="720" height="720" />`;
};

const productSpecsMarkup = (product, className = "") => {
  const specs = product.specs || [];
  if (!specs.length) return "";
  return `<dl class="${className}">${specs.map(
    (spec) => `<div><dt>${escapeHtml(spec.label)}</dt><dd>${escapeHtml(spec.value)}</dd></div>`
  ).join("")}</dl>`;
};

const closeProductModal = () => {
  if (!productModal) return;
  if (productModal.open) productModal.close();
  document.body.classList.remove("modal-open");
  activeModalProduct = null;
};

const openProductModal = (productId) => {
  const product = productById.get(String(productId));
  if (!product || !productModal) return;
  activeModalProduct = product;
  if (productModalMedia) productModalMedia.innerHTML = productImageMarkup(product, "product-modal-image");
  if (productModalCategory) productModalCategory.textContent = `${product.category} · ${product.primaryCategory}`;
  if (productModalTitle) productModalTitle.textContent = product.displayTitle || product.name || product.model;
  if (productModalModel) productModalModel.textContent = product.model;
  if (productModalDescription) productModalDescription.textContent = product.description;
  if (productModalSpecs) productModalSpecs.innerHTML = productSpecsMarkup(product, "product-modal-spec-list");
  if (productModalInquiry) {
    productModalInquiry.dataset.product = product.model;
    productModalInquiry.dataset.interest = product.primaryCategory;
  }
  document.body.classList.add("modal-open");
  productModal.showModal();
  productModalClose?.focus({ preventScroll: true });
};

const normalizePrimary = (value) => {
  if (value === "Photography & Studio Lighting") return "Photography & Studio Lighting";
  if (value === "Solar Light") return "Solar Light";
  return "all";
};

const syncCategoryNavigation = () => {
  document.querySelectorAll("[data-nav-primary]").forEach((link) => {
    const primary = normalizePrimary(link.dataset.navPrimary);
    const category = link.dataset.navCategory || "all";
    const isCurrent = primary === catalogState.primary && category === catalogState.category;
    if (isCurrent) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

const filteredProducts = () => {
  const query = catalogState.query.trim().toLowerCase();
  return catalogData.products.filter((product) => {
    if (catalogState.primary !== "all" && product.primaryCategory !== catalogState.primary) return false;
    if (catalogState.category !== "all" && product.category !== catalogState.category) return false;
    if (query && !product.searchText.includes(query)) return false;
    return true;
  });
};

const renderSubfilters = () => {
  if (!catalogSubfilters) return;
  const available = categoryOrder.filter((category) => {
    if (catalogState.primary === "all") return true;
    return catalogData.products.some(
      (product) => product.primaryCategory === catalogState.primary && product.category === category
    );
  });

  catalogSubfilters.innerHTML = [
    `<button class="catalog-subfilter${catalogState.category === "all" ? " is-active" : ""}" type="button" data-category="all" aria-controls="catalog-grid" aria-pressed="${catalogState.category === "all"}">All categories</button>`,
    ...available.map(
      (category) =>
        `<button class="catalog-subfilter${catalogState.category === category ? " is-active" : ""}" type="button" data-category="${escapeHtml(category)}" aria-controls="catalog-grid" aria-pressed="${catalogState.category === category}">${escapeHtml(category)} <span>${categoryCounts[category] || 0}</span></button>`
    ),
  ].join("");
};

const productCardHtml = (product) => {
  const title = product.displayTitle || product.name || product.model;
  const imageAlt = product.imageIsRepresentative
    ? `Representative image for ${title}`
    : title;
  const imageNote = product.imageIsRepresentative
    ? '<span class="product-media-note">Series image</span>'
    : "";
  const image = product.image
    ? `<img src="${escapeHtml(product.image)}" alt="${escapeHtml(imageAlt)}" width="720" height="720" loading="lazy" decoding="async" />${imageNote}`
    : `<div class="product-placeholder">
        <svg class="product-placeholder-icon" viewBox="0 0 64 64" aria-hidden="true">
          <rect x="9" y="13" width="46" height="36" rx="5"></rect>
          <circle cx="22" cy="25" r="4"></circle>
          <path d="M13 44l14-14 9 9 7-7 9 12"></path>
        </svg>
        <strong>${escapeHtml(product.model)}</strong>
        <span>Product photo available on request</span>
      </div>`;
  const specs = (product.specs || []).slice(0, 3).map(
    (spec) => `<div><dt>${escapeHtml(spec.label)}</dt><dd>${escapeHtml(spec.value)}</dd></div>`
  ).join("");

  return `
    <article class="product-card catalog-card" data-primary="${escapeHtml(product.primaryCategory)}">
      <div class="product-media${product.image ? "" : " product-media--placeholder"}">
        ${image}
        <span class="product-media-category">${escapeHtml(product.category)}</span>
      </div>
      <div class="product-body">
        <p class="product-category">${escapeHtml(product.primaryCategory)}</p>
        <h3>${escapeHtml(title)}</h3>
        ${title !== product.model ? `<p class="product-model">${escapeHtml(product.model)}</p>` : ""}
        <p class="product-description">${escapeHtml(product.description)}</p>
        ${specs ? `<dl class="product-specs">${specs}</dl>` : ""}
        <div class="product-actions">
          <button class="text-button" type="button" data-product-view="${escapeHtml(product.id)}">
            View details
          </button>
          <button class="text-button js-product" type="button" data-interest="${escapeHtml(product.primaryCategory)}" data-product="${escapeHtml(product.model)}">
            Ask about this model
          </button>
        </div>
      </div>
    </article>`;
};

const renderCatalog = () => {
  if (!catalogGrid) return;
  const products = filteredProducts();
  const shown = products.slice(0, catalogState.visible);
  catalogGrid.innerHTML = products.length
    ? shown.map(productCardHtml).join("")
    : `
      <div class="catalog-empty">
        <strong>No products match this filter.</strong>
        <p>Try another model, division or category.</p>
        <button class="button button--secondary" type="button" data-clear-filters>Clear filters</button>
      </div>`;
  if (catalogSummary) {
    const productLabel = products.length === 1 ? "product" : "products";
    catalogSummary.textContent = products.length
      ? `Showing ${shown.length} of ${products.length} ${productLabel}`
      : "No products match this filter.";
  }
  if (catalogCount) {
    catalogCount.textContent = `${products.length} ${products.length === 1 ? "product" : "products"}`;
  }
  if (catalogLoadMore) {
    catalogLoadMore.hidden = shown.length >= products.length;
    const remaining = products.length - shown.length;
    catalogLoadMore.textContent = `Show ${Math.min(catalogBatchSize, remaining)} more (${remaining} remaining)`;
  }
  renderSubfilters();
};

const syncCatalogPrimaryButtons = () => {
  catalogPrimaryButtons.forEach((button) => {
    if (!button.classList.contains("catalog-filter")) return;
    const isActive = normalizePrimary(button.dataset.primary) === catalogState.primary;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
};

const setCatalogSelection = (primary, category = "all") => {
  catalogState.primary = normalizePrimary(primary);
  catalogState.category = category || "all";
  catalogState.visible = catalogBatchSize;
  syncCatalogPrimaryButtons();
  renderCatalog();
  syncCategoryNavigation();
};

const setCatalogPrimary = (primary) => setCatalogSelection(primary, "all");

catalogPrimaryButtons.forEach((button) => {
  if (!button.classList.contains("catalog-filter")) return;
  button.addEventListener("click", () => setCatalogPrimary(button.dataset.primary));
});

document.querySelectorAll("[data-nav-primary]").forEach((link) => {
  link.addEventListener("click", (event) => {
    catalogState.query = "";
    if (catalogSearch) catalogSearch.value = "";
    setCatalogSelection(link.dataset.navPrimary || "all", link.dataset.navCategory || "all");
    event.preventDefault();
    document.querySelector("#catalog")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  });
});

catalogCards.forEach((card) => {
  card.addEventListener("click", (event) => {
    if (event.target.closest("a")) return;
    setCatalogPrimary(card.dataset.catalogPrimary);
    document.querySelector("#catalog")?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  });
});

catalogSubfilters?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  catalogState.category = button.dataset.category;
  catalogState.visible = catalogBatchSize;
  renderCatalog();
  syncCategoryNavigation();
});

catalogSearch?.addEventListener("input", () => {
  catalogState.query = catalogSearch.value;
  catalogState.visible = catalogBatchSize;
  renderCatalog();
});

catalogLoadMore?.addEventListener("click", () => {
  catalogState.visible += catalogBatchSize;
  renderCatalog();
});

catalogGrid?.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-product-view]");
  if (viewButton) {
    openProductModal(viewButton.dataset.productView);
    return;
  }
  if (!event.target.closest("[data-clear-filters]")) return;
  catalogState.query = "";
  if (catalogSearch) catalogSearch.value = "";
  setCatalogPrimary("all");
});

productModalClose?.addEventListener("click", closeProductModal);
productModal?.addEventListener("click", (event) => {
  if (event.target === productModal) closeProductModal();
});
productModal?.addEventListener("close", () => {
  document.body.classList.remove("modal-open");
  activeModalProduct = null;
});
productModalInquiry?.addEventListener("click", () => {
  closeProductModal();
});

const downloadTextFile = (filename, text, type = "text/plain;charset=utf-8") => {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const csvCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;

downloadProductsButton?.addEventListener("click", () => {
  const header = ["Division", "Category", "Model", "Description", "Specifications"];
  const rows = (catalogData.products || []).map((product) => [
    product.primaryCategory,
    product.category,
    product.model,
    product.description,
    (product.specs || []).map((spec) => `${spec.label}: ${spec.value}`).join(" | "),
  ]);
  const csv = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  downloadTextFile("morvex-product-list.csv", `\ufeff${csv}\r\n`, "text/csv;charset=utf-8");
});

downloadInquiryButton?.addEventListener("click", () => {
  if (!inquirySummary) return;
  downloadTextFile("morvex-inquiry.txt", `${inquirySummary}\n`);
});

productModalDownload?.addEventListener("click", () => {
  if (!activeModalProduct) return;
  const product = activeModalProduct;
  const lines = [
    "MORVEX product specification",
    "",
    `Model: ${product.model}`,
    `Division: ${product.primaryCategory}`,
    `Category: ${product.category}`,
    `Description: ${product.description}`,
    "",
    "Specifications:",
    ...(product.specs || []).map((spec) => `- ${spec.label}: ${spec.value}`),
    "",
    "Representative specifications are shown for catalog review. Final configuration, branding and packaging are confirmed per project.",
  ];
  downloadTextFile(`morvex-${String(product.model).replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-specs.txt`, lines.join("\n"));
});

if (catalogData.products.length) {
  renderCatalog();
  syncCategoryNavigation();
}
