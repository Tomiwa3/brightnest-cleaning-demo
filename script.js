/*
 * BrightNest Cleaning — Vanilla JavaScript interactions
 * Handles three simple features:
 * 1. Mobile hamburger navigation menu
 * 2. FAQ accordion
 * 3. Quote enquiry form validation and demo confirmation banner
 */

const DESKTOP_BREAKPOINT = 900;

/* Opens or closes the mobile navigation drawer and syncs ARIA state. */
function toggleMobileMenu(menuToggle, navMenu, forceClose = false) {
  const shouldOpen = forceClose
    ? false
    : menuToggle.getAttribute("aria-expanded") !== "true";

  menuToggle.setAttribute("aria-expanded", String(shouldOpen));
  navMenu.classList.toggle("is-open", shouldOpen);
}

/* Closes the mobile menu when the Escape key is pressed. */
function handleMenuKeydown(event, menuToggle, navMenu) {
  if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
    toggleMobileMenu(menuToggle, navMenu, true);
    menuToggle.focus();
  }
}

/* Resets the mobile menu when the browser window widens to desktop size. */
function handleResize(menuToggle, navMenu) {
  if (window.innerWidth >= DESKTOP_BREAKPOINT && navMenu.classList.contains("is-open")) {
    toggleMobileMenu(menuToggle, navMenu, true);
  }
}

/* Closes every FAQ item except the one currently being opened. */
function closeAllFaqItems(faqTriggers, exceptTrigger = null) {
  faqTriggers.forEach((trigger) => {
    if (trigger === exceptTrigger) return;
    const panel = document.getElementById(trigger.getAttribute("aria-controls"));
    trigger.setAttribute("aria-expanded", "false");
    trigger.closest(".faq-item").classList.remove("is-open");
    if (panel) panel.hidden = true;
  });
}

/* Opens or closes the clicked FAQ answer panel. */
function toggleFaqItem(trigger, faqTriggers) {
  const isOpening = trigger.getAttribute("aria-expanded") !== "true";
  const panel = document.getElementById(trigger.getAttribute("aria-controls"));

  closeAllFaqItems(faqTriggers, isOpening ? trigger : null);
  trigger.setAttribute("aria-expanded", String(isOpening));
  trigger.closest(".faq-item").classList.toggle("is-open", isOpening);
  if (panel) panel.hidden = !isOpening;
}

/* Checks that an email address follows a standard name@domain.tld format. */
function isValidEmail(emailValue) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailPattern.test(emailValue);
}

/* Displays or clears an inline error message below a form field. */
function setFieldError(field, message) {
  const errorEl = document.getElementById(`error-${field.id}`);
  const hasError = Boolean(message);

  field.classList.toggle("is-invalid", hasError);
  field.setAttribute("aria-invalid", String(hasError));
  if (errorEl) {
    errorEl.textContent = message;
  }
}

/* Validates all required fields and email format, returning the first invalid input. */
function validateQuoteForm(form) {
  const nameInput = form.querySelector("#full-name");
  const emailInput = form.querySelector("#email");
  const postcodeInput = form.querySelector("#postcode");
  const serviceSelect = form.querySelector("#service");

  const checks = [
    {
      field: nameInput,
      message: nameInput.value.trim() ? "" : "Please enter your full name."
    },
    {
      field: emailInput,
      message: !emailInput.value.trim()
        ? "Please enter your email address."
        : isValidEmail(emailInput.value.trim())
          ? ""
          : "Please enter a valid email address (for example, name@example.co.uk)."
    },
    {
      field: postcodeInput,
      message: postcodeInput.value.trim() ? "" : "Please enter your postcode."
    },
    {
      field: serviceSelect,
      message: serviceSelect.value ? "" : "Please choose a cleaning service."
    }
  ];

  let firstInvalidField = null;
  checks.forEach(({ field, message }) => {
    setFieldError(field, message);
    if (message && !firstInvalidField) {
      firstInvalidField = field;
    }
  });

  return firstInvalidField;
}

/* Reveals the demo confirmation banner using safe plain text. */
function showConfirmationBanner(banner, detailsEl, name, service, postcode) {
  detailsEl.textContent =
    `Thank you, ${name}. Your demo enquiry for ${service} (${postcode.toUpperCase()}) passed validation. No real email has been sent yet because this is a concept demo form.`;
  banner.hidden = false;
  banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* Handles form submission: validates inputs, then shows the demo banner on success. */
function handleQuoteSubmit(event, form, banner, detailsEl) {
  event.preventDefault();
  banner.hidden = true;

  const firstInvalidField = validateQuoteForm(form);
  if (firstInvalidField) {
    firstInvalidField.focus();
    return;
  }

  const name = form.querySelector("#full-name").value.trim();
  const postcode = form.querySelector("#postcode").value.trim();
  const service = form.querySelector("#service").value;

  showConfirmationBanner(banner, detailsEl, name, service, postcode);
  form.reset();
}

/* Wires up all event listeners once the HTML document has finished loading. */
function initSite() {
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.getElementById("primary-nav");

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => toggleMobileMenu(menuToggle, navMenu));
    document.addEventListener("keydown", (event) => handleMenuKeydown(event, menuToggle, navMenu));
    window.addEventListener("resize", () => handleResize(menuToggle, navMenu));

    // Close the mobile drawer after choosing any link inside it.
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => toggleMobileMenu(menuToggle, navMenu, true));
    });
  }

  const faqTriggers = Array.from(document.querySelectorAll(".faq-trigger"));
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => toggleFaqItem(trigger, faqTriggers));
  });

  const quoteForm = document.getElementById("quote-form");
  const banner = document.getElementById("form-confirmation");
  const detailsEl = document.getElementById("confirmation-details");

  if (quoteForm && banner && detailsEl) {
    quoteForm.addEventListener("submit", (event) =>
      handleQuoteSubmit(event, quoteForm, banner, detailsEl)
    );

    // Clear a field's error state as soon as the user starts fixing it.
    quoteForm.querySelectorAll("input[required], select[required]").forEach((field) => {
      field.addEventListener("input", () => setFieldError(field, ""));
      field.addEventListener("change", () => setFieldError(field, ""));
    });
  }
}

document.addEventListener("DOMContentLoaded", initSite);
