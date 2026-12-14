const PRODUCTS = [
  {
    id: "lap-pro-14",
    name: 'Laptop Pro 14"',
    icon: "💻",
    totalPrice: 2000,
    warrantyMonths: 12,
    returnDays: 30,
    deliveryToday: true,
    specs: "16GB RAM • 512GB SSD • Pantalla FHD+",
    recommended: true
  },
  {
    id: "lap-air-13",
    name: 'Laptop Air 13"',
    icon: "🖥️",
    totalPrice: 1890,
    warrantyMonths: 12,
    returnDays: 30,
    deliveryToday: false,
    specs: "8GB RAM • 256GB SSD • Ultraligera 1.2 kg",
    recommended: false
  },
  {
    id: "lap-work-15",
    name: 'Laptop Work 15"',
    icon: "⌨️",
    totalPrice: 2350,
    warrantyMonths: 24,
    returnDays: 30,
    deliveryToday: true,
    specs: "16GB RAM • 1TB SSD • Teclado numérico",
    recommended: false
  }
];

const state = {
  activeScreen: "s1",
  searchQuery: "",
  filters: {
    "precio-total": true,
    hoy: false,
    garantia: false
  },
  aiEnabled: true,
  compareIds: [],
  largeText: false,
  seniorAddress: "Av. Olivos 240",
  seniorPaid: false,
  pendingOrders: 2,
  stockCount: 3
};

// Elementos DOM globales
const appShellEl = document.getElementById("app-shell");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalTitle = document.getElementById("modal-title");
const modalBody = document.getElementById("modal-body");
const modalClose = document.getElementById("modal-close");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function showToast(message, variant = "default") {
  toastEl.textContent = message;
  toastEl.className = "toast";
  if (variant === "warning") toastEl.classList.add("toast-warning");
  if (variant === "success") toastEl.classList.add("toast-success");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.add("hidden");
  }, 2600);
}

function openModal(title, htmlContent) {
  modalTitle.textContent = title;
  modalBody.innerHTML = htmlContent;
  modalBackdrop.classList.remove("hidden");
}

function closeModal() {
  modalBackdrop.classList.add("hidden");
}

// =========================================================================
// PANTALLA 1: PROFESIONAL (Filtros, IA, Comparar Max 2 y Comprar)
// =========================================================================
const productListEl = document.getElementById("product-list");
const searchInputEl = document.getElementById("search-input");
const filterChips = document.querySelectorAll(".filter-bar .chip[data-filter]");
const s1StatusBarEl = document.getElementById("s1-status-bar");
const aiCardEl = document.getElementById("ai-card");
const btnDisableAi = document.getElementById("btn-disable-ai");
const btnRestoreAi = document.getElementById("restore-ai-btn");
const btnWhyAi = document.getElementById("btn-why-ai");

const compareBannerEl = document.getElementById("compare-banner");
const compareCountTextEl = document.getElementById("compare-count-text");
const btnOpenCompare = document.getElementById("btn-open-compare");
const btnClearCompare = document.getElementById("btn-clear-compare");

function updateS1Status(count) {
  const activeLabels = [];
  if (state.filters["precio-total"]) activeLabels.push("Precio total");
  if (state.filters.hoy) activeLabels.push("Entrega hoy");
  if (state.filters.garantia) activeLabels.push("Garantía ≥ 12m");

  if (count === 0) {
    s1StatusBarEl.className = "inline-alert warning";
    s1StatusBarEl.innerHTML = "⚠️ Sin coincidencias. Ajusta el buscador o los filtros activos.";
    return;
  }

  s1StatusBarEl.className = "inline-alert info";
  const filterSummary =
    activeLabels.length > 0 ? ` • Filtros: <strong>${activeLabels.join(", ")}</strong>` : "";
  s1StatusBarEl.innerHTML = `Mostrando <strong>${count} producto${count === 1 ? "" : "s"}</strong>${filterSummary}`;
}

function renderProducts() {
  let filtered = PRODUCTS.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(state.searchQuery) ||
      item.specs.toLowerCase().includes(state.searchQuery);
    const matchesToday = !state.filters.hoy || item.deliveryToday;
    const matchesWarranty = !state.filters.garantia || item.warrantyMonths >= 12;
    return matchesSearch && matchesToday && matchesWarranty;
  });

  if (state.filters["precio-total"]) {
    filtered = [...filtered].sort((a, b) => a.totalPrice - b.totalPrice);
  }

  updateS1Status(filtered.length);

  if (filtered.length === 0) {
    productListEl.innerHTML = `
      <div class="product-card">
        <p class="ai-subtitle">No encontramos laptops con esa combinación de búsqueda y filtros.</p>
        <button type="button" id="btn-reset-filters" class="btn-outline-blue btn-sm">
          Restablecer filtros
        </button>
      </div>
    `;
    document.getElementById("btn-reset-filters").addEventListener("click", () => {
      state.searchQuery = "";
      searchInputEl.value = "";
      state.filters = { "precio-total": true, hoy: false, garantia: false };
      filterChips.forEach((c) => {
        const isDefault = c.dataset.filter === "precio-total";
        c.classList.toggle("active", isDefault);
        c.setAttribute("aria-pressed", String(isDefault));
      });
      renderProducts();
      showToast("Filtros restablecidos");
    });
    return;
  }

  productListEl.innerHTML = filtered
    .map((product) => {
      const isCompared = state.compareIds.includes(product.id);
      return `
        <article class="product-card">
          <div class="product-top">
            <div class="product-thumb" aria-hidden="true">${product.icon}</div>
            <div class="product-info">
              <h3 class="product-name">${product.name}</h3>
              <p class="product-price">
                Total: S/ ${product.totalPrice.toLocaleString("es-PE")} <span>(envío incluido)</span>
              </p>
              <p class="product-meta">
                ✓ Garantía ${product.warrantyMonths}m • Dev ${product.returnDays}d ${
        product.deliveryToday ? "• Llega hoy" : ""
      }
              </p>
            </div>
          </div>
          <div class="product-actions">
            <button
              type="button"
              class="btn-compare ${isCompared ? "selected" : ""}"
              data-action="compare"
              data-id="${product.id}"
            >
              ${isCompared ? "✓ Comparando" : "Comparar (Max 2)"}
            </button>
            <button
              type="button"
              class="btn-orange"
              data-action="buy"
              data-id="${product.id}"
            >
              COMPRAR
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function updateCompareBanner() {
  const count = state.compareIds.length;
  if (count === 0) {
    compareBannerEl.classList.add("hidden");
    return;
  }
  compareBannerEl.classList.remove("hidden");
  compareCountTextEl.textContent = `${count}/2 seleccionados para comparar`;
  btnOpenCompare.disabled = count < 2;
}

function toggleCompare(productId) {
  const idx = state.compareIds.indexOf(productId);
  if (idx !== -1) {
    state.compareIds.splice(idx, 1);
    showToast("Producto retirado de la comparativa");
  } else {
    if (state.compareIds.length >= 2) {
      showToast("⚠️ Máximo 2 productos para comparar", "warning");
      return;
    }
    state.compareIds.push(productId);
    showToast(`Seleccionado (${state.compareIds.length}/2) para comparar`);
  }
  updateCompareBanner();
  renderProducts();
}

searchInputEl.addEventListener("input", (e) => {
  state.searchQuery = e.target.value.trim().toLowerCase();
  renderProducts();
});

filterChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const key = chip.dataset.filter;
    state.filters[key] = !state.filters[key];
    chip.classList.toggle("active", state.filters[key]);
    chip.setAttribute("aria-pressed", String(state.filters[key]));
    renderProducts();
    showToast(
      `Filtro "${chip.textContent.trim()}" ${state.filters[key] ? "activado" : "desactivado"}`
    );
  });
});

btnWhyAi.addEventListener("click", () => {
  openModal(
    '¿Por qué IA recomienda Laptop Pro 14"?',
    `
      <p><strong>Criterios transparentes de Conecta IA:</strong></p>
      <ul style="margin: 8px 0 0 18px; display: grid; gap: 6px;">
        <li><strong>Costo total cerrado:</strong> S/ 2,000 con envío incluido (sin cargos ocultos).</li>
        <li><strong>Entrega inmediata:</strong> Disponible para despacho hoy mismo.</li>
        <li><strong>Respaldo verificado:</strong> Garantía oficial de 12 meses y devolución gratis de 30 días.</li>
      </ul>
    `
  );
});

btnDisableAi.addEventListener("click", () => {
  state.aiEnabled = false;
  aiCardEl.classList.add("hidden");
  btnRestoreAi.classList.remove("hidden");
  showToast("Recomendaciones IA desactivadas", "warning");
});

btnRestoreAi.addEventListener("click", () => {
  state.aiEnabled = true;
  aiCardEl.classList.remove("hidden");
  btnRestoreAi.classList.add("hidden");
  showToast("Recomendaciones IA activadas nuevamente", "success");
});

productListEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;

  const { action, id } = btn.dataset;
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;

  if (action === "compare") {
    toggleCompare(id);
  } else if (action === "buy") {
    openModal(
      "Resumen de compra directa",
      `
        <p>Producto: <strong>${product.name}</strong></p>
        <p style="margin-top: 8px;">Total a pagar (envío incluido): <strong>S/ ${product.totalPrice.toLocaleString("es-PE")}</strong></p>
        <p style="margin-top: 6px; color: #166534; font-weight: 600;">✓ Garantía ${product.warrantyMonths} meses • Devolución ${product.returnDays} días</p>
      `
    );
  }
});

btnOpenCompare.addEventListener("click", () => {
  if (state.compareIds.length < 2) return;
  const [p1, p2] = state.compareIds.map((id) => PRODUCTS.find((p) => p.id === id));
  openModal(
    "Comparativa (Máx. 2)",
    `
      <table class="compare-table">
        <thead>
          <tr>
            <th>Característica</th>
            <th>${p1.name}</th>
            <th>${p2.name}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Costo total</strong></td>
            <td>S/ ${p1.totalPrice.toLocaleString("es-PE")}</td>
            <td>S/ ${p2.totalPrice.toLocaleString("es-PE")}</td>
          </tr>
          <tr>
            <td><strong>Envío</strong></td>
            <td>${p1.deliveryToday ? "Hoy (Incluido)" : "24-48h (Incluido)"}</td>
            <td>${p2.deliveryToday ? "Hoy (Incluido)" : "24-48h (Incluido)"}</td>
          </tr>
          <tr>
            <td><strong>Garantía</strong></td>
            <td>${p1.warrantyMonths} meses</td>
            <td>${p2.warrantyMonths} meses</td>
          </tr>
          <tr>
            <td><strong>Especificaciones</strong></td>
            <td>${p1.specs}</td>
            <td>${p2.specs}</td>
          </tr>
        </tbody>
      </table>
    `
  );
});

btnClearCompare.addEventListener("click", () => {
  state.compareIds = [];
  updateCompareBanner();
  renderProducts();
  showToast("Selección de comparativa limpia");
});

// =========================================================================
// PANTALLA 2: ADULTO MAYOR ([A+], [?], Voz IA y Bloqueo de doble pago)
// =========================================================================
const btnFontToggle = document.getElementById("btn-font-toggle");
const btnSeniorHelp = document.getElementById("btn-senior-help");
const seniorAddressDisplay = document.getElementById("senior-address-display");
const addressEditBox = document.getElementById("address-edit-box");
const seniorAddressInput = document.getElementById("senior-address-input");
const btnVoiceSpeak = document.getElementById("btn-voice-speak");
const btnVoiceEdit = document.getElementById("btn-voice-edit");
const btnSaveAddress = document.getElementById("btn-save-address");
const voiceStatusMsg = document.getElementById("voice-status-msg");
const btnSeniorConfirm = document.getElementById("btn-senior-confirm");
const seniorPaidAlert = document.getElementById("senior-paid-alert");
const seniorPaymentFieldset = document.getElementById("senior-payment-fieldset");

btnFontToggle.addEventListener("click", () => {
  state.largeText = !state.largeText;
  appShellEl.classList.toggle("large-text", state.largeText);
  btnFontToggle.setAttribute("aria-pressed", String(state.largeText));
  btnFontToggle.textContent = state.largeText ? "A-" : "A+";
  showToast(state.largeText ? "Letra agrandada activada" : "Tamaño de letra normal");
});

btnSeniorHelp.addEventListener("click", () => {
  openModal(
    "Ayuda rápida — Paso 2 de 3",
    `
      <ul style="margin-left: 18px; display: grid; gap: 8px;">
        <li><strong>Sin cargos extra:</strong> El monto de <strong>S/ 165</strong> es final y ya incluye el envío.</li>
        <li><strong>Asistente de Voz IA:</strong> Toca <em>Hablar</em> para dictar tu dirección o <em>Corregir</em> para escribirla.</li>
        <li><strong>Protección anti-duplicado:</strong> Al pulsar <em>CONFIRMAR PAGO</em>, el botón se bloquea automáticamente para proteger tu dinero.</li>
      </ul>
    `
  );
});

btnVoiceSpeak.addEventListener("click", () => {
  voiceStatusMsg.className = "inline-alert warning";
  voiceStatusMsg.textContent = "🎙️ Escuchando tu dirección por voz...";
  setTimeout(() => {
    voiceStatusMsg.className = "inline-alert success";
    voiceStatusMsg.textContent = `✓ Dirección reconocida: "${state.seniorAddress}"`;
  }, 1000);
});

btnVoiceEdit.addEventListener("click", () => {
  addressEditBox.classList.remove("hidden");
  seniorAddressInput.value = state.seniorAddress;
  seniorAddressInput.focus();
});

btnSaveAddress.addEventListener("click", () => {
  const cleaned = seniorAddressInput.value.trim();
  if (cleaned) {
    state.seniorAddress = cleaned;
    seniorAddressDisplay.textContent = `"${state.seniorAddress}"`;
    voiceStatusMsg.className = "inline-alert success";
    voiceStatusMsg.textContent = `✓ Dirección actualizada a "${state.seniorAddress}"`;
    showToast("Dirección guardada", "success");
  }
  addressEditBox.classList.add("hidden");
});

btnSeniorConfirm.addEventListener("click", () => {
  if (state.seniorPaid) return;

  // Bloqueo inmediato de doble pago
  state.seniorPaid = true;
  btnSeniorConfirm.disabled = true;
  btnSeniorConfirm.classList.add("confirmed");
  btnSeniorConfirm.textContent = "¡Pago recibido!";

  // Bloquear cambio de método de pago y mostrar alerta visual permanente
  seniorPaymentFieldset.disabled = true;
  seniorPaidAlert.classList.remove("hidden");
  showToast("✅ ¡Pago recibido! Botón bloqueado sin cargos extra", "success");
});

// =========================================================================
// PANTALLA 3: EMPRENDEDOR (Guía, Pedidos, Stock sin negativos y Copiloto IA)
// =========================================================================
const btnSellerGuide = document.getElementById("btn-seller-guide");
const sellerPendingAlert = document.getElementById("seller-pending-alert");
const btnSendOrder = document.getElementById("btn-send-order");
const orderStatusText = document.getElementById("order-status-text");

const btnStockMinus = document.getElementById("btn-stock-minus");
const btnStockPlus = document.getElementById("btn-stock-plus");
const stockValueEl = document.getElementById("stock-value");
const stockAlertMsgEl = document.getElementById("stock-alert-msg");

const copyTextareaEl = document.getElementById("seller-ai-copy");
const btnEditCopy = document.getElementById("btn-edit-copy");
const btnPublishCopy = document.getElementById("btn-publish-copy");
const sellerCopyAlertEl = document.getElementById("seller-copy-alert");

btnSellerGuide.addEventListener("click", () => {
  openModal(
    "📘 Guía rápida de MI TIENDA",
    `
      <ul style="margin-left: 18px; display: grid; gap: 8px;">
        <li><strong>Pedidos pendientes:</strong> Pulsa <em>Enviar</em> cuando el paquete esté listo para despacho.</li>
        <li><strong>Control de stock:</strong> Usa <em>-</em> y <em>+</em>; el sistema impide cantidades negativas.</li>
        <li><strong>Copiloto IA:</strong> Edita y publica descripciones listas para vender más rápido.</li>
      </ul>
    `
  );
});

btnSendOrder.addEventListener("click", () => {
  if (btnSendOrder.disabled) return;

  orderStatusText.innerHTML = 'Estado: <strong style="color:#166534;">Enviado ✓</strong>';
  btnSendOrder.textContent = "Enviado ✓";
  btnSendOrder.disabled = true;
  btnSendOrder.classList.add("confirmed");

  if (state.pendingOrders > 0) {
    state.pendingOrders -= 1;
    sellerPendingAlert.innerHTML = `⚠️ <strong>${state.pendingOrders} Pedido${
      state.pendingOrders === 1 ? "" : "s"
    } pendiente${state.pendingOrders === 1 ? "" : "s"}</strong> por despachar`;
  }
  showToast("✅ Pedido #104 enviado correctamente", "success");
});

function updateStockUI(notify = false) {
  stockValueEl.textContent = `${state.stockCount} unid.`;
  btnStockMinus.disabled = state.stockCount <= 0;

  if (state.stockCount === 0) {
    stockAlertMsgEl.className = "inline-alert warning";
    stockAlertMsgEl.innerHTML =
      "⚠️ <strong>Stock agotado (0 unid.):</strong> No se permiten valores negativos.";
    if (notify) showToast("⚠️ Stock en 0 unidades (límite mínimo)", "warning");
  } else if (state.stockCount <= 2) {
    stockAlertMsgEl.className = "inline-alert warning";
    stockAlertMsgEl.innerHTML = `⚠️ <strong>Stock bajo:</strong> Quedan ${state.stockCount} unid. disponibles.`;
    if (notify) showToast(`Stock actualizado: ${state.stockCount} unid.`);
  } else {
    stockAlertMsgEl.className = "inline-alert info";
    stockAlertMsgEl.innerHTML = `Inventario disponible: <strong>${state.stockCount} unidades</strong> listas para venta.`;
    if (notify) showToast(`Stock actualizado: ${state.stockCount} unid.`);
  }
}

btnStockMinus.addEventListener("click", () => {
  if (state.stockCount <= 0) {
    showToast("⚠️ El stock no puede ser negativo", "warning");
    return;
  }
  state.stockCount -= 1;
  updateStockUI(true);
});

btnStockPlus.addEventListener("click", () => {
  state.stockCount += 1;
  updateStockUI(true);
});

btnEditCopy.addEventListener("click", () => {
  copyTextareaEl.readOnly = false;
  copyTextareaEl.focus();
  copyTextareaEl.setSelectionRange(copyTextareaEl.value.length, copyTextareaEl.value.length);
  sellerCopyAlertEl.className = "inline-alert warning";
  sellerCopyAlertEl.textContent = "✏️ Editando texto del Copiloto IA. Pulsa Publicar al terminar.";
  sellerCopyAlertEl.classList.remove("hidden");
});

btnPublishCopy.addEventListener("click", () => {
  const content = copyTextareaEl.value.trim();
  if (!content) {
    showToast("⚠️ Escribe una descripción antes de publicar", "warning");
    return;
  }
  copyTextareaEl.readOnly = true;
  sellerCopyAlertEl.className = "inline-alert success";
  sellerCopyAlertEl.innerHTML = "✅ <strong>¡Publicado!</strong> Tu producto ya está visible en Conecta.";
  sellerCopyAlertEl.classList.remove("hidden");
  showToast("✅ Publicación actualizada en Marketplace Conecta", "success");
});

// =========================================================================
// NAVEGACIÓN ENTRE LAS 3 PANTALLAS (BARRA INFERIOR Y HEADER DINÁMICO)
// =========================================================================
const navItems = document.querySelectorAll(".bottom-nav .nav-item");
const screens = document.querySelectorAll(".screen");
const headerTitleEl = document.getElementById("header-title");
const headerControlsS1 = document.getElementById("header-controls-s1");
const headerControlsS2 = document.getElementById("header-controls-s2");
const headerControlsS3 = document.getElementById("header-controls-s3");

function switchScreen(targetKey) {
  state.activeScreen = targetKey;

  screens.forEach((sec) => sec.classList.toggle("active", sec.id === `screen-${targetKey}`));
  navItems.forEach((btn) => btn.classList.toggle("active", btn.dataset.screen === targetKey));

  headerControlsS1.classList.toggle("hidden", targetKey !== "s1");
  headerControlsS2.classList.toggle("hidden", targetKey !== "s2");
  headerControlsS3.classList.toggle("hidden", targetKey !== "s3");

  headerTitleEl.textContent = targetKey === "s3" ? "MI TIENDA" : "CONECTA";
}

navItems.forEach((btn) => {
  btn.addEventListener("click", () => switchScreen(btn.dataset.screen));
});

document.querySelectorAll("[data-nav-target]").forEach((btn) => {
  btn.addEventListener("click", () => switchScreen(btn.dataset.navTarget));
});

// Cierre de modal
modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});

// Inicialización
renderProducts();
updateStockUI(false);