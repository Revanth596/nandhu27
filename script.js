const productCards = Array.from(document.querySelectorAll(".product-card"));
const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
const searchInput = document.getElementById("product-search");
const categorySelect = document.getElementById("category-select");
const emptyState = document.getElementById("empty-state");
const filterGroup = document.querySelector(".filter-group");
const quickViewButtons = Array.from(document.querySelectorAll(".quick-view-btn"));
const revealItems = Array.from(document.querySelectorAll(".reveal"));
const modalTriggers = Array.from(document.querySelectorAll("[data-open-modal]"));
const modals = Array.from(document.querySelectorAll(".modal"));
const closeModalTriggers = Array.from(document.querySelectorAll("[data-close-modal]"));
const addCartButtons = Array.from(document.querySelectorAll(".add-cart-btn"));
const copyUpiButton = document.getElementById("copy-upi-btn");
const copyStatus = document.getElementById("copy-status");
const upiIdElement = document.getElementById("upi-id");
const cartItemsContainer = document.getElementById("cart-items");
const cartTotalElement = document.getElementById("cart-total");
const navCartCount = document.getElementById("nav-cart-count");
const sendOrderButton = document.getElementById("send-order-btn");
const proceedStep1Button = document.getElementById("proceed-step-1");
const proceedStep2Button = document.getElementById("proceed-step-2");
const proceedStep3Button = document.getElementById("proceed-step-3");
const finishOrderButton = document.getElementById("finish-order-btn");
const thankYouCard = document.getElementById("thank-you-card");
const step2Card = document.getElementById("step-2");
const step3Card = document.getElementById("step-3");
const step4Card = document.getElementById("step-4");
const billingForm = document.getElementById("billing-form");
const billingStatus = document.getElementById("billing-status");

const productModal = document.getElementById("product-modal");
const modalTitle = document.getElementById("modal-title");
const modalDescription = document.getElementById("modal-description");
const modalPrice = document.getElementById("modal-price");
const modalImage = document.getElementById("modal-image");
const modalOrderLink = document.getElementById("modal-order-link");

let activeFilter = "all";
let cart = [];

addCartButtons.forEach((button) => {
  button.innerHTML = '<span class="cart-button-label">Add to Cart</span><span class="cart-count-badge" aria-hidden="true"></span>';
});

function normalize(value) {
  return value.toLowerCase().trim();
}

function updateProductVisibility() {
  const query = normalize(searchInput.value);
  let visibleCount = 0;

  productCards.forEach((card) => {
    const categories = normalize(card.dataset.category || "");
    const name = normalize(card.dataset.name || "");
    const matchesFilter = activeFilter === "all" || categories.includes(activeFilter);
    const matchesSearch = !query || name.includes(query);
    const isVisible = matchesFilter && matchesSearch;

    card.classList.toggle("is-hidden", !isVisible);
    if (isVisible) {
      visibleCount += 1;
    }
  });

  emptyState.hidden = visibleCount !== 0;
}

function setActiveFilter(nextFilter) {
  activeFilter = nextFilter;
  if (categorySelect) {
    categorySelect.value = nextFilter;
  }
  filterChips.forEach((chip) => {
    const isActive = chip.dataset.filter === nextFilter;
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });
  updateProductVisibility();
}

window.filterProducts = setActiveFilter;

function formatCurrency(amount) {
  return `Rs.${amount}`;
}

function getBillingDetails() {
  if (!billingForm) {
    return null;
  }

  const formData = new FormData(billingForm);
  return {
    firstName: String(formData.get("firstName") || "").trim(),
    lastName: String(formData.get("lastName") || "").trim(),
    country: String(formData.get("country") || "").trim(),
    streetAddress: String(formData.get("streetAddress") || "").trim(),
    apartment: String(formData.get("apartment") || "").trim(),
    city: String(formData.get("city") || "").trim(),
    state: String(formData.get("state") || "").trim(),
    pinCode: String(formData.get("pinCode") || "").trim(),
    phone: String(formData.get("phone") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    orderNotes: String(formData.get("orderNotes") || "").trim()
  };
}

function getMissingRequiredBillingFields(details) {
  const requiredFields = [
    { key: "firstName", label: "First name" },
    { key: "lastName", label: "Last name" },
    { key: "country", label: "Country / Region" },
    { key: "streetAddress", label: "Street address" },
    { key: "city", label: "Town / City" },
    { key: "state", label: "State" },
    { key: "pinCode", label: "PIN Code" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email address" }
  ];

  return requiredFields
    .filter((field) => !details[field.key])
    .map((field) => field.label);
}

function buildWhatsAppMessage() {
  const billingDetails = getBillingDetails();

  if (!cart.length) {
    return "Hi, I have completed payment for my Andhra Pickles order. Sharing screenshot here.";
  }

  const orderLines = cart.map((item) => `- ${item.name} | ${item.size} x ${item.quantity} = ${formatCurrency(item.total)}`);
  const total = cart.reduce((sum, item) => sum + item.total, 0);
  const billingLines = billingDetails ? [
    `Name: ${billingDetails.firstName} ${billingDetails.lastName}`.trim(),
    `Country / Region: ${billingDetails.country}`,
    `Street address: ${billingDetails.streetAddress}`,
    `Apartment / Suite: ${billingDetails.apartment || "Not provided"}`,
    `Town / City: ${billingDetails.city}`,
    `State: ${billingDetails.state}`,
    `PIN Code: ${billingDetails.pinCode}`,
    `Phone: ${billingDetails.phone}`,
    `Email address: ${billingDetails.email}`,
    `Order notes: ${billingDetails.orderNotes || "None"}`
  ] : [];

  return [
    "Hi, I have completed payment for my Andhra Pickles order. Sharing screenshot here.",
    "",
    "Ordered items:",
    ...orderLines,
    "",
    `Total: ${formatCurrency(total)}`,
    "",
    "Billing details:",
    ...billingLines
  ].join("\n");
}

function updateWhatsAppLink() {
  if (!sendOrderButton) {
    return;
  }

  sendOrderButton.href = `https://wa.me/919573736035?text=${encodeURIComponent(buildWhatsAppMessage())}`;
}

function scrollToStep(stepId) {
  const element = document.getElementById(stepId);
  if (!element) {
    return;
  }

  element.scrollIntoView({ behavior: "smooth", block: "start" });
}

function revealStep(stepElement) {
  if (!stepElement) {
    return;
  }

  stepElement.hidden = false;
}

function renderCart() {
  if (!cartItemsContainer || !cartTotalElement) {
    return;
  }

  const productCounts = new Map();
  cart.forEach((item) => {
    productCounts.set(item.name, (productCounts.get(item.name) || 0) + item.quantity);
  });

  if (navCartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    navCartCount.textContent = String(totalItems);
    navCartCount.classList.toggle("has-items", totalItems > 0);
  }

  addCartButtons.forEach((button) => {
    const card = button.closest(".product-card");
    const productName = card?.dataset.name || "";
    const count = productCounts.get(productName) || 0;
    const badge = button.querySelector(".cart-count-badge");
    if (badge) {
      badge.textContent = count > 0 ? String(count) : "";
      badge.classList.toggle("has-items", count > 0);
    }
  });

  if (!cart.length) {
    cartItemsContainer.innerHTML = '<p class="cart-empty">Your cart is empty. Add products from the menu above.</p>';
    cartTotalElement.textContent = formatCurrency(0);
    updateWhatsAppLink();
    return;
  }

  cartItemsContainer.innerHTML = cart.map((item, index) => `
    <div class="cart-item">
      <span class="cart-item-number">${index + 1}</span>
      <div>
        <strong>${item.name}</strong>
        <p class="cart-item-meta">${item.size} x ${item.quantity} at ${formatCurrency(item.unitPrice)} each</p>
      </div>
      <strong>${formatCurrency(item.total)}</strong>
      <button class="remove-cart-btn" type="button" data-cart-index="${index}">Remove</button>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => sum + item.total, 0);
  cartTotalElement.textContent = formatCurrency(total);
  updateWhatsAppLink();
}

function addToCart(card) {
  const name = card.dataset.name || "";
  const selectedSize = card.querySelector('.size-option input:checked');
  const qtyInput = card.querySelector(".qty-input");
  if (!selectedSize || !qtyInput) {
    return;
  }

  const size = selectedSize.value;
  const unitPrice = Number(selectedSize.dataset.price || 0);
  const quantity = Math.max(1, Number(qtyInput.value || 1));
  const existingItem = cart.find((item) => item.name === name && item.size === size);

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.total = existingItem.quantity * existingItem.unitPrice;
  } else {
    cart.push({
      name,
      size,
      quantity,
      unitPrice,
      total: quantity * unitPrice
    });
  }

  qtyInput.value = "1";
  renderCart();
}

if (filterGroup) {
  filterGroup.addEventListener("click", (event) => {
    const chip = event.target.closest(".filter-chip");
    if (!chip) {
      return;
    }

    setActiveFilter(chip.dataset.filter);
  });
}

if (searchInput) {
  searchInput.addEventListener("input", updateProductVisibility);
}

if (categorySelect) {
  categorySelect.addEventListener("change", () => {
    setActiveFilter(categorySelect.value);
  });
}

if (billingForm) {
  billingForm.addEventListener("input", () => {
    if (billingStatus) {
      billingStatus.textContent = "";
    }
    updateWhatsAppLink();
  });
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) {
    return;
  }

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal(modal) {
  modal.hidden = true;
  const hasVisibleModal = modals.some((item) => !item.hidden);
  document.body.style.overflow = hasVisibleModal ? "hidden" : "";
}

modalTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openModal(trigger.dataset.openModal);
  });
});

closeModalTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const modal = trigger.closest(".modal");
    if (modal) {
      closeModal(modal);
    }
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    modals.forEach((modal) => {
      if (!modal.hidden) {
        closeModal(modal);
      }
    });
  }
});

quickViewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (!card) {
      return;
    }

    const name = card.dataset.name || "";
    const description = card.dataset.description || "";
    const price = card.dataset.price || "";
    const image = card.dataset.image || "";
    const whatsappText = encodeURIComponent(`Hi, I want ${name}. Please share available sizes and delivery details.`);

    modalTitle.textContent = name;
    modalDescription.textContent = description;
    modalPrice.textContent = price;
    modalImage.src = image;
    modalImage.alt = name;
    modalOrderLink.href = `https://wa.me/919573736035?text=${whatsappText}`;

    openModal("product-modal");
  });
});

addCartButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".product-card");
    if (!card) {
      return;
    }

    addToCart(card);
  });
});

if (cartItemsContainer) {
  cartItemsContainer.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".remove-cart-btn");
    if (!removeButton) {
      return;
    }

    const index = Number(removeButton.dataset.cartIndex);
    cart = cart.filter((_, itemIndex) => itemIndex !== index);
    renderCart();
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

if (copyUpiButton && upiIdElement) {
  copyUpiButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(upiIdElement.textContent.trim());
      copyStatus.textContent = "UPI ID copied. You can paste it in your payment app.";
    } catch (error) {
      copyStatus.textContent = "Copy failed. Please copy the UPI ID manually.";
    }
  });
}

if (sendOrderButton) {
  sendOrderButton.addEventListener("click", (event) => {
    const billingDetails = getBillingDetails();
    const missingFields = billingDetails ? getMissingRequiredBillingFields(billingDetails) : [];

    if (!cart.length) {
      event.preventDefault();
      if (billingStatus) {
        billingStatus.textContent = "Add at least one product to the cart before sending on WhatsApp.";
      }
      return;
    }

    if (missingFields.length) {
      event.preventDefault();
      if (billingStatus) {
        billingStatus.textContent = `Please fill: ${missingFields.join(", ")}.`;
      }
      return;
    }

    if (billingStatus) {
      billingStatus.textContent = "";
    }
    updateWhatsAppLink();
  });
}

if (proceedStep1Button) {
  proceedStep1Button.addEventListener("click", () => {
    if (!cart.length) {
      if (billingStatus) {
        billingStatus.textContent = "Add at least one product to the cart before continuing.";
      }
      scrollToStep("payment");
      return;
    }

    if (billingStatus) {
      billingStatus.textContent = "";
    }
    revealStep(step2Card);
    scrollToStep("step-2");
  });
}

if (proceedStep2Button) {
  proceedStep2Button.addEventListener("click", () => {
    if (billingForm && !billingForm.reportValidity()) {
      if (billingStatus) {
        billingStatus.textContent = "Please complete all required billing details correctly.";
      }
      scrollToStep("step-2");
      return;
    }

    const billingDetails = getBillingDetails();
    const missingFields = billingDetails ? getMissingRequiredBillingFields(billingDetails) : [];

    if (missingFields.length) {
      if (billingStatus) {
        billingStatus.textContent = `Please fill: ${missingFields.join(", ")}.`;
      }
      scrollToStep("step-2");
      return;
    }

    if (billingStatus) {
      billingStatus.textContent = "";
    }
    revealStep(step3Card);
    scrollToStep("step-3");
  });
}

if (proceedStep3Button) {
  proceedStep3Button.addEventListener("click", () => {
    revealStep(step4Card);
    scrollToStep("step-4");
  });
}

if (finishOrderButton) {
  finishOrderButton.addEventListener("click", () => {
    if (billingForm && !billingForm.reportValidity()) {
      if (billingStatus) {
        billingStatus.textContent = "Please complete all required billing details correctly.";
      }
      scrollToStep("step-2");
      return;
    }

    const billingDetails = getBillingDetails();
    const missingFields = billingDetails ? getMissingRequiredBillingFields(billingDetails) : [];

    if (!cart.length) {
      if (billingStatus) {
        billingStatus.textContent = "Add at least one product to the cart before finishing your order.";
      }
      scrollToStep("payment");
      return;
    }

    if (missingFields.length) {
      if (billingStatus) {
        billingStatus.textContent = `Please fill: ${missingFields.join(", ")}.`;
      }
      scrollToStep("step-2");
      return;
    }

    if (billingStatus) {
      billingStatus.textContent = "";
    }

    if (thankYouCard) {
      thankYouCard.hidden = false;
      thankYouCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

setActiveFilter("all");
renderCart();
