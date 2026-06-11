// This class enables effects that should only apply when JavaScript is running.
document.documentElement.classList.add("js");

// Mobile navigation keeps the full menu accessible on small screens.
const menuButton = document.querySelector(".menu-button");
const primaryNav = document.querySelector(".primary-nav");

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  primaryNav.classList.toggle("open", !isOpen);
  menuButton.querySelector(".sr-only").textContent = isOpen
    ? "Open navigation menu"
    : "Close navigation menu";
});

primaryNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    primaryNav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// The saved preference is honored while still respecting the system default.
const themeToggle = document.querySelector(".theme-toggle");
const savedTheme = localStorage.getItem("portfolio-theme");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function setTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  localStorage.setItem("portfolio-theme", theme);
}

setTheme(savedTheme || (prefersDark ? "dark" : "light"));

themeToggle.addEventListener("click", () => {
  setTheme(document.body.classList.contains("dark-theme") ? "light" : "dark");
});

// Project filters help visitors quickly focus on the work most relevant to them.
const filterButtons = document.querySelectorAll(".filter-button");
const projectCards = document.querySelectorAll(".project-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    const filter = button.dataset.filter;

    projectCards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category.includes(filter);
      card.classList.toggle("filtered-out", !matches);
    });
  });
});

// Reveal effects are progressive enhancement; content remains visible without JS.
const revealItems = document.querySelectorAll(".reveal");
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealItems.forEach((item) => observer.observe(item));

// Active navigation communicates the reader's current position in the page.
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll('.primary-nav a[href^="#"]');

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  },
  { rootMargin: "-35% 0px -55% 0px" }
);

sections.forEach((section) => sectionObserver.observe(section));

// GitHub Pages has no server, so valid submissions open a prepared email.
const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector(".form-status");

function validateField(field) {
  const error = document.querySelector(`#${field.id}-error`);
  let message = "";

  if (!field.value.trim()) {
    message = "This field is required.";
  } else if (field.type === "email" && !field.validity.valid) {
    message = "Enter a valid email address.";
  } else if (field.id === "message" && field.value.trim().length < 10) {
    message = "Please share at least 10 characters.";
  }

  field.setAttribute("aria-invalid", String(Boolean(message)));
  error.textContent = message;
  return !message;
}

contactForm.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
});

contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = [...contactForm.querySelectorAll("input, textarea")];
  const results = fields.map(validateField);
  const isValid = results.every(Boolean);

  if (!isValid) {
    formStatus.textContent = "Please correct the highlighted fields.";
    contactForm.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const data = new FormData(contactForm);
  const subject = encodeURIComponent(`Portfolio message from ${data.get("name")}`);
  const body = encodeURIComponent(
    `${data.get("message")}\n\nFrom: ${data.get("name")}\nEmail: ${data.get("email")}`
  );

  formStatus.textContent = "Your email app is opening with the message prepared.";
  window.location.href = `mailto:staj00647@gmail.com?subject=${subject}&body=${body}`;
  contactForm.reset();
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
