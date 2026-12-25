const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");

const closeMenu = () => {
  if (!menuToggle || !siteNav) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation");
  siteNav.classList.remove("is-open");
  document.body.classList.remove("menu-open");
};

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const willOpen = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(willOpen));
    menuToggle.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
    siteNav.classList.toggle("is-open", willOpen);
    document.body.classList.toggle("menu-open", willOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));

  window.matchMedia("(min-width: 921px)").addEventListener("change", (event) => {
    if (event.matches) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
    closeMenu();
    menuToggle.focus();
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
const productButtons = document.querySelectorAll(".js-product");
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

productButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const product = button.dataset.product || "";
    const interest = button.dataset.interest || "";

    if (interestSelect && interest) interestSelect.value = interest;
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
