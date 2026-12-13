
"use strict";

// Paperlane - Interactive Pricing Cards

const monthlyButton = document.getElementById("monthly");
const yearlyButton = document.getElementById("yearly");
const toggle = document.getElementById("toggle");

const prices = document.querySelectorAll(".price");
const units = document.querySelectorAll(".unit");
const notes = document.querySelectorAll("[data-note]");
const ctaButtons = document.querySelectorAll("[data-cta]");

const toast = document.getElementById("toast");

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

let currentPeriod = "monthly";
let toastTimer = null;
let animationId = 0;

// Format currency in Indian numbering style
function formatINR(value) {
  return "₹" + Math.round(value).toLocaleString("en-IN");
}

// Animate price changes
function animatePrice(element, target) {
  const currentAnimation = ++animationId;
  const startValue =
    Number(element.textContent.replace(/,/g, "")) || 0;

  if (reduceMotion.matches || startValue === target) {
    element.textContent = target.toLocaleString("en-IN");
    return;
  }

  const duration = 450;
  let startTime = null;

  function update(timestamp) {
    if (currentAnimation !== animationId) return;

    if (startTime === null) {
      startTime = timestamp;
    }

    const progress = Math.min(
      (timestamp - startTime) / duration,
      1
    );

    const eased = 1 - Math.pow(1 - progress, 3);

    const value = Math.round(
      startValue + (target - startValue) * eased
    );

    element.textContent = value.toLocaleString("en-IN");

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// Update billing period
function setPeriod(period) {
  if (!["monthly", "yearly"].includes(period)) return;

  currentPeriod = period;

  toggle.dataset.period = period;

  // Update all prices from HTML data attributes
  prices.forEach((price) => {
    const target = Number(price.dataset[period]);

    if (!Number.isFinite(target)) return;

    animatePrice(price, target);
  });

  // Update billing labels
  units.forEach((unit) => {
    unit.textContent =
      period === "monthly" ? "per month" : "per year";
  });

  // Calculate savings using the same HTML price data
  notes.forEach((note, index) => {
    const monthly = Number(prices[index].dataset.monthly);
    const yearly = Number(prices[index].dataset.yearly);

    if (period === "monthly") {
      note.textContent = "Billed monthly. Cancel any time.";
    } else {
      const monthlyEquivalent = yearly / 12;
      const annualSavings = monthly * 12 - yearly;

      note.textContent =
        "Just " +
        formatINR(monthlyEquivalent) +
        " a month. Save " +
        formatINR(annualSavings) +
        " annually.";
    }
  });

  // Update toggle button accessibility states
  monthlyButton.setAttribute(
    "aria-pressed",
    String(period === "monthly")
  );

  yearlyButton.setAttribute(
    "aria-pressed",
    String(period === "yearly")
  );

  monthlyButton.classList.toggle(
    "active",
    period === "monthly"
  );

  yearlyButton.classList.toggle(
    "active",
    period === "yearly"
  );
}

// Monthly billing
monthlyButton.addEventListener("click", () => {
  setPeriod("monthly");
});

// Yearly billing
yearlyButton.addEventListener("click", () => {
  setPeriod("yearly");
});

// Show CTA confirmation
function showMessage(message) {
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

// Handle plan selection
ctaButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".card");
    const plan = card.dataset.plan;

    const billing =
      currentPeriod === "monthly" ? "Monthly" : "Yearly";

    showMessage(
      plan + " plan selected with " + billing + " billing!"
    );
  });
});

// Initialize the application
setPeriod("monthly");
