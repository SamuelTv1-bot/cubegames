let cart = [];
let selectedPackage = null;
let checkoutItems = null;
const WHATSAPP_NUMBER = "2349151827546";
const paymentDetails = {
  opay: { bank: "OPay", acct: "9050916159" },
  palmpay: { bank: "PalmPay", acct: "9151827546" }
};
const legalContent = {
  terms: {
    title: "Order Terms",
    body: "1. Check your Player ID carefully before submitting an order.\n2. Orders are reviewed manually through WhatsApp.\n3. A top-up is not confirmed until our team verifies payment and confirms the order.\n4. An incorrect Player ID may delay or prevent delivery. Contact support before paying if you are unsure about a package.\n5. Never share your game password, bank PIN or one-time password."
  },
  privacy: {
    title: "Privacy Information",
    body: "The order details you enter are included in the WhatsApp message you choose to send to Cube Games. A short order history is also stored in this browser on this device only. It is not a central customer account or live order tracker. Do not enter passwords, PINs or one-time passwords."
  }
};

window.addEventListener("DOMContentLoaded", () => {
  displayHistory();
  applySavedTheme();
  updatePaymentInfo();
  const year = document.getElementById("currentYear");
  if (year) year.textContent = String(new Date().getFullYear());
});

function updatePaymentInfo() {
  const selector = document.getElementById("paymentMethod");
  if (!selector) return;
  const details = paymentDetails[selector.value];
  if (!details) return;
  document.getElementById("bankName").textContent = details.bank;
  document.getElementById("bankAcct").textContent = details.acct;
}

async function copyCurrentBank() {
  const account = document.getElementById("bankAcct")?.textContent?.trim();
  if (!account) return;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(account);
    showToast("Account number copied.");
  } catch (error) {
    showToast("Copy is unavailable here. Please copy the account number manually.");
  }
}

function readOrderHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem("cubeHistory") || "[]");
    return Array.isArray(saved) ? saved.filter(item => item && typeof item === "object") : [];
  } catch (error) {
    return [];
  }
}

function writeOrderHistory(history) {
  try {
    localStorage.setItem("cubeHistory", JSON.stringify(history.slice(0, 15)));
  } catch (error) {
    showToast("This browser could not save your local order history.");
  }
}

function updateCartCount() {
  document.getElementById("cart-count").textContent = String(cart.length);
}

function toggleTheme() {
  const isLight = document.body.classList.toggle("light-mode");
  try { localStorage.setItem("cubeTheme", isLight ? "light" : "dark"); } catch (error) {}
}

function applySavedTheme() {
  try {
    if (localStorage.getItem("cubeTheme") === "light") document.body.classList.add("light-mode");
  } catch (error) {}
}

function clearPlayerIDError() {
  document.getElementById("playerIDError").hidden = true;
  document.getElementById("playerID").removeAttribute("aria-invalid");
}

function openModal(name, prices, card) {
  const modal = document.getElementById("priceModal");
  const playerID = document.getElementById("playerID");
  const gameCard = card || [...document.querySelectorAll(".game-card")].find(item => item.dataset.game === name);
  document.getElementById("modalTitle").textContent = name;
  const modalLogo = document.getElementById("modalLogoFallback");
  modalLogo.replaceChildren();
  const cardImage = gameCard?.querySelector(".game-art img");
  if (cardImage) {
    const modalImage = document.createElement("img");
    modalImage.src = cardImage.src;
    modalImage.alt = "";
    modalLogo.appendChild(modalImage);
  } else {
    modalLogo.textContent = gameCard?.dataset.icon || name.slice(0, 2).toUpperCase();
  }
  playerID.value = "";
  document.getElementById("orderNote").value = "";
  document.getElementById("extraFields").hidden = !name.includes("Airdrop");
  clearPlayerIDError();

  selectedPackage = null;
  document.getElementById("packageActions").hidden = true;
  const list = document.getElementById("priceOptions");
  list.replaceChildren();
  prices.forEach(price => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "price-option";
    option.textContent = price;
    option.setAttribute("aria-pressed", "false");
    option.addEventListener("click", () => {
      selectedPackage = price;
      list.querySelectorAll(".price-option").forEach(button => {
        const selected = button === option;
        button.classList.toggle("selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      document.getElementById("packageActions").hidden = false;
    });
    list.appendChild(option);
  });

  if (!modal.open) modal.showModal();
  window.setTimeout(() => playerID.focus(), 0);
}

function addSelectedToCart() {
  const item = getSelectedOrderItem();
  if (!item) return;
  cart.push(item);
  updateCartCount();
  closeModal();
  showToast("Added to your cart. You can keep shopping.");
}

function proceedWithSelectedPackage() {
  const item = getSelectedOrderItem();
  if (!item) return;
  checkoutItems = [item];
  closeModal();
  openCart();
}

function getSelectedOrderItem() {
  const playerID = document.getElementById("playerID");
  const id = playerID.value.trim();
  if (!id) {
    document.getElementById("playerIDError").hidden = false;
    playerID.setAttribute("aria-invalid", "true");
    playerID.focus();
    return null;
  }
  if (!selectedPackage) {
    showToast("Please choose a package first.");
    return null;
  }
  const note = document.getElementById("extraFields").hidden ? "" : document.getElementById("orderNote").value.trim();
  return { game: document.getElementById("modalTitle").textContent, price: selectedPackage, id, note };
}

function closeModal() {
  const modal = document.getElementById("priceModal");
  if (modal?.open) modal.close();
}

function openCart() {
  renderCart();
  const overlay = document.getElementById("cartOverlay");
  overlay.setAttribute("aria-hidden", "false");
  overlay.style.display = "flex";
  document.body.classList.add("overlay-open");
  document.getElementById("paymentMethod").value = "opay";
  updatePaymentInfo();
}

function renderCart() {
  const list = document.getElementById("cartItemsList");
  list.replaceChildren();
  const items = checkoutItems || cart;
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "cart-empty";
    empty.textContent = "Your cart is empty. Choose a game package to get started.";
    list.appendChild(empty);
    return;
  }

  items.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "cart-item";
    const copy = document.createElement("div");
    copy.className = "cart-item-copy";
    const title = document.createElement("b");
    title.textContent = item.game;
    const details = document.createElement("small");
    details.textContent = item.price + " · Player ID: " + item.id;
    copy.append(title, details);
    if (item.note) {
      const note = document.createElement("small");
      note.textContent = "Note: " + item.note;
      copy.appendChild(note);
    }
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "remove-item";
    remove.setAttribute("aria-label", "Remove " + item.game + " from cart");
    remove.textContent = "×";
    remove.addEventListener("click", () => removeFromCart(index));
    row.append(copy, remove);
    list.appendChild(row);
  });
}

function removeFromCart(index) {
  const items = checkoutItems || cart;
  if (index < 0 || index >= items.length) return;
  items.splice(index, 1);
  if (!checkoutItems) updateCartCount();
  renderCart();
}

function closeCart() {
  const overlay = document.getElementById("cartOverlay");
  overlay.setAttribute("aria-hidden", "true");
  overlay.style.display = "none";
  document.body.classList.remove("overlay-open");
  checkoutItems = null;
}

function processPayment() {
  const orderItems = checkoutItems || cart;
  if (!orderItems.length) {
    showToast("Your cart is empty. Choose a package first.");
    return;
  }
  const confirmation = document.getElementById("termsAgree");
  if (!confirmation.checked) {
    showToast("Please confirm your Player ID and payment first.");
    confirmation.focus();
    return;
  }

  const method = paymentDetails[document.getElementById("paymentMethod").value];
  if (!method) {
    showToast("Please choose a valid payment method.");
    return;
  }

  const orderLines = orderItems.map((item, index) => {
    const note = item.note ? "\n   Note: " + item.note : "";
    return (index + 1) + ". " + item.game + " — " + item.price + "\n   Player ID: " + item.id + note;
  });
  const message = [
    "CUBE GAMES — NEW ORDER REQUEST",
    "",
    "Payment method: " + method.bank,
    "Account selected: " + method.acct,
    "",
    ...orderLines,
    "",
    "I have made the transfer. Please verify and confirm my order."
  ].join("\n");

  const whatsappUrl = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
  const whatsappWindow = window.open(whatsappUrl, "_blank");
  if (whatsappWindow) whatsappWindow.opener = null;

  const history = readOrderHistory();
  orderItems.forEach(item => history.unshift({
    game: item.game,
    price: item.price,
    date: new Date().toISOString(),
    status: "Awaiting confirmation"
  }));
  writeOrderHistory(history);

  if (!checkoutItems) {
    cart = [];
    updateCartCount();
  }
  confirmation.checked = false;
  closeCart();
  displayHistory();

  if (!whatsappWindow) showToast("WhatsApp did not open. Allow pop-ups and try again.");
  else showToast("WhatsApp opened. Send the prepared message to submit your order.");
}

function displayHistory() {
  const container = document.getElementById("historyList");
  if (!container) return;
  container.replaceChildren();
  const history = readOrderHistory();
  if (!history.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = "No recent order requests on this device.";
    container.appendChild(empty);
    return;
  }

  history.slice(0, 5).forEach(item => {
    const row = document.createElement("div");
    row.className = "history-item";
    const copy = document.createElement("div");
    const title = document.createElement("b");
    title.textContent = String(item.game || "Game top-up") + " · " + String(item.price || "Package");
    const meta = document.createElement("small");
    const date = item.date ? new Date(item.date) : null;
    meta.textContent = date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : "Saved in this browser";
    copy.append(title, meta);
    const status = document.createElement("span");
    status.className = "history-status";
    status.textContent = "Awaiting confirmation";
    row.append(copy, status);
    container.appendChild(row);
  });
}

function filterGames() {
  const query = document.getElementById("gameSearch").value.trim().toLowerCase();
  const cards = [...document.querySelectorAll(".game-card")];
  let visible = 0;
  cards.forEach(card => {
    const match = card.textContent.toLowerCase().includes(query);
    card.hidden = !match;
    if (match) visible += 1;
  });
  document.getElementById("noGamesMessage").hidden = visible > 0;
}

function showToast(message) {
  const toast = document.getElementById("notification-toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 3800);
}

function openLegal(type) {
  const content = legalContent[type];
  if (!content) return;
  document.getElementById("legalTitle").textContent = content.title;
  document.getElementById("legalBody").textContent = content.body;
  const modal = document.getElementById("legalModal");
  modal.setAttribute("aria-hidden", "false");
  modal.style.display = "flex";
  document.body.classList.add("overlay-open");
}

function closeLegal() {
  const modal = document.getElementById("legalModal");
  modal.setAttribute("aria-hidden", "true");
  modal.style.display = "none";
  document.body.classList.remove("overlay-open");
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeLegal();
  }
});
