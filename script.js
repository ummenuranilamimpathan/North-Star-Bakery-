const STORAGE_KEYS = {
  favorites: "northStarFavorites",
  customerPref: "northStarCustomerPref"
};

const bakeryItems = [
  {
    id: "sourdough-loaf",
    name: "Signature Country Sourdough",
    category: "Breads",
    priceRange: "$6 – $11",
    description: "Naturally leavened loaf baked on a stone hearth."
  },
  {
    id: "hearth-breads",
    name: "Artisan Hearth Breads",
    category: "Breads",
    priceRange: "$6 – $11",
    description: "Slow-fermented crusty loaves with rich flavor and open crumb."
  },
  {
    id: "butter-croissant",
    name: "Classic Butter Croissant",
    category: "Pastries",
    priceRange: "$4 – $5",
    description: "Flaky laminated pastry made with cultured butter."
  },
  {
    id: "berry-danish",
    name: "Seasonal Berry & Cream Danish",
    category: "Pastries",
    priceRange: "$5 – $7",
    description: "Crisp morning pastry topped with berries and sweet cream."
  },
  {
    id: "spiced-buns",
    name: "Spiced Morning Buns & Scones",
    category: "Pastries",
    priceRange: "$4 – $6",
    description: "Warm spiced rolls and tender bakery scones."
  },
  {
    id: "event-cakes",
    name: "Cakes & Event Platters",
    category: "Cakes",
    priceRange: "$28 – $75",
    description: "Custom layer cakes, sheet cakes, and pastry boxes for gatherings."
  }
];

const defaultCustomerPref = {
  name: "",
  email: "",
  requestType: ""
};

function getSavedFavorites() {
  const raw = localStorage.getItem(STORAGE_KEYS.favorites);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveFavorites(favoriteIds) {
  localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteIds));
}

function toggleFavoriteItem(itemId) {
  const current = getSavedFavorites();
  const exists = current.includes(itemId);
  const updated = exists
    ? current.filter((id) => id !== itemId)
    : [...current, itemId];
  saveFavorites(updated);
  return updated;
}

function renderFavoritesSummary(favoriteIds, container) {
  if (!container) return;

  if (favoriteIds.length === 0) {
    container.innerHTML =
      "<p><strong>Saved Favorites (0):</strong> No items saved yet. Click a favorite button below to save items for later.</p>";
    return;
  }

  const savedObjects = bakeryItems.filter((item) => favoriteIds.includes(item.id));
  const listItems = savedObjects
    .map((item) => `<li>${item.name} (${item.priceRange})</li>`)
    .join("");

  container.innerHTML = `
    <p><strong>Saved Favorites (${savedObjects.length}):</strong></p>
    <ul>${listItems}</ul>
  `;
}

function renderCatalog(activeCategory, favoriteIds, catalogEl, summaryEl) {
  if (!catalogEl) return;

  const filtered =
    activeCategory === "All"
      ? bakeryItems
      : bakeryItems.filter((item) => item.category === activeCategory);

  catalogEl.innerHTML = filtered
    .map((item) => {
      const isFav = favoriteIds.includes(item.id);
      return `
        <article>
          <h3>${item.name}</h3>
          <p><strong>Category:</strong> ${item.category} | <strong>Price:</strong> ${item.priceRange}</p>
          <p>${item.description}</p>
          <button type="button" data-fav-id="${item.id}" aria-pressed="${isFav}">
            ${isFav ? "Saved in Favorites" : "Save to Favorites"}
          </button>
        </article>
      `;
    })
    .join("");

  renderFavoritesSummary(favoriteIds, summaryEl);
}

function initProductsFeature() {
  const catalogEl = document.getElementById("interactive-catalog");
  const summaryEl = document.getElementById("favorites-summary");
  const filterButtons = document.querySelectorAll("[data-category-filter]");

  if (!catalogEl || !summaryEl) return;

  let activeCategory = "All";
  let favoriteIds = getSavedFavorites();

  renderCatalog(activeCategory, favoriteIds, catalogEl, summaryEl);

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.getAttribute("data-category-filter") || "All";
      renderCatalog(activeCategory, favoriteIds, catalogEl, summaryEl);
    });
  });

  catalogEl.addEventListener("click", (event) => {
    const button = event.target.closest("[data-fav-id]");
    if (!button) return;
    const itemId = button.getAttribute("data-fav-id");
    favoriteIds = toggleFavoriteItem(itemId);
    renderCatalog(activeCategory, favoriteIds, catalogEl, summaryEl);
  });
}

function setFieldError(inputEl, message) {
  if (!inputEl) return;
  const errorId = `${inputEl.id}-error`;
  let errorEl = document.getElementById(errorId);

  if (!errorEl) {
    errorEl = document.createElement("span");
    errorEl.id = errorId;
    errorEl.setAttribute("role", "alert");
    inputEl.insertAdjacentElement("afterend", errorEl);
  }

  errorEl.textContent = message;
  inputEl.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateContactForm(formEl) {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const typeInput = document.getElementById("request-type");
  const detailsInput = document.getElementById("item-details");

  let isValid = true;

  const nameVal = nameInput ? nameInput.value.trim() : "";
  if (nameVal.length < 2) {
    setFieldError(nameInput, "Please enter at least 2 characters for your full name.");
    isValid = false;
  } else {
    setFieldError(nameInput, "");
  }

  const emailVal = emailInput ? emailInput.value.trim() : "";
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailVal || !emailPattern.test(emailVal)) {
    setFieldError(emailInput, "Please enter a valid email address (such as name@example.com).");
    isValid = false;
  } else {
    setFieldError(emailInput, "");
  }

  const typeVal = typeInput ? typeInput.value : "";
  if (!typeVal) {
    setFieldError(typeInput, "Please select a request type before submitting.");
    isValid = false;
  } else {
    setFieldError(typeInput, "");
  }

  const detailsVal = detailsInput ? detailsInput.value.trim() : "";
  if (detailsVal.length < 10) {
    setFieldError(detailsInput, "Please enter at least 10 characters describing your order or question.");
    isValid = false;
  } else {
    setFieldError(detailsInput, "");
  }

  let statusEl = document.getElementById("form-status-message");
  if (!statusEl && formEl) {
    statusEl = document.createElement("p");
    statusEl.id = "form-status-message";
    formEl.appendChild(statusEl);
  }

  if (!isValid) {
    if (statusEl) {
      statusEl.textContent = "Please fix the highlighted fields above before submitting.";
    }
    return false;
  }

  const prefToSave = {
    ...defaultCustomerPref,
    name: nameVal,
    email: emailVal,
    requestType: typeVal
  };
  localStorage.setItem(STORAGE_KEYS.customerPref, JSON.stringify(prefToSave));

  if (statusEl) {
    statusEl.textContent =
      "Request validated and your contact preferences were saved for future visits.";
  }
  return true;
}

function r3t24NpUrJMNunMMASmhAM953bFGeLXzN7() {
  const nameInput = document.getElementById("customer-name");
  const emailInput = document.getElementById("customer-email");
  const typeInput = document.getElementById("request-type");

  if (!nameInput && !emailInput && !typeInput) return;

  const raw = localStorage.getItem(STORAGE_KEYS.customerPref);
  if (!raw) return;

  try {
    const saved = JSON.parse(raw);
    if (nameInput && saved.name && !nameInput.value) {
      nameInput.value = saved.name;
    }
    if (emailInput && saved.email && !emailInput.value) {
      emailInput.value = saved.email;
    }
    if (typeInput && saved.requestType && !typeInput.value) {
      typeInput.value = saved.requestType;
    }
  } catch {
    // Ignore malformed storage data
  }
}

function initContactValidation() {
  const formEl = document.querySelector("form");
  if (!formEl) return;

  r3t24NpUrJMNunMMASmhAM953bFGeLXzN7();
  formEl.setAttribute("novalidate", "");

  formEl.addEventListener("submit", (event) => {
    event.preventDefault();
    validateContactForm(formEl);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initProductsFeature();
  initContactValidation();
});