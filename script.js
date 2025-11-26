document.addEventListener("DOMContentLoaded", () => {
  /* ====== Carrito ====== */
  const cartButton = document.getElementById("cart-button");
  const cartPopover = document.getElementById("cart-popover");
  const closeBtn = cartPopover ? cartPopover.querySelector(".close-btn") : null;
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");

  const purchaseOverlay = document.getElementById("purchase-overlay");
  const closePurchaseOverlay = document.getElementById("close-purchase-overlay");
  const finalizarBtn = cartPopover
    ? cartPopover.querySelector(".btn.btn-dark.w-100, .cart-content .btn.btn-dark")
    : null;

  let carrito = [];

  // Abrir/cerrar popover del carrito
  if (cartButton && cartPopover) {
    cartButton.addEventListener("click", () => {
      cartPopover.classList.toggle("d-none");
    });
  }
  if (closeBtn && cartPopover) {
    closeBtn.addEventListener("click", () => {
      cartPopover.classList.add("d-none");
    });
  }

  // Agregar al carrito
  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      const img = btn.dataset.img;
      if (!name || isNaN(price)) return;

      const existente = carrito.find((item) => item.name === name);
      if (existente) {
        existente.cantidad = (existente.cantidad || 1) + 1;
      } else {
        carrito.push({ name, price, img, cantidad: 1 });
      }
      renderCarrito();
      if (cartPopover && cartPopover.classList.contains("d-none")) {
        cartPopover.classList.remove("d-none");
      }
    });
  });

  // Renderizar carrito
  function renderCarrito() {
    if (!cartItems || !cartTotal) return;
    cartItems.innerHTML = "";
    let total = 0;

    carrito.forEach((item, index) => {
      const cantidad = item.cantidad || 1;
      total += item.price * cantidad;

      const li = document.createElement("li");
      li.className = "list-group-item d-flex align-items-center justify-content-between";
      li.innerHTML = `
        <div class="d-flex align-items-center">
          <img src="${item.img || ""}" alt="${item.name || "Producto"}" 
               style="width:40px;height:40px;object-fit:contain;margin-right:10px;">
          <div>
            <strong>${item.name || "Producto"}</strong><br>
            <span>${item.price} Bs x ${cantidad}</span>
          </div>
        </div>
        <button class="btn btn-sm btn-outline-danger remove-item" data-index="${index}" aria-label="Eliminar ${item.name || "producto"}">
          <i class="fas fa-trash"></i>
        </button>
      `;
      cartItems.appendChild(li);
    });

    cartTotal.textContent = `Total: ${total} Bs`;

    cartItems.querySelectorAll(".remove-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = parseInt(btn.dataset.index, 10);
        if (!isNaN(i)) {
          carrito.splice(i, 1);
          renderCarrito();
        }
      });
    });
  }

  // Popover central de compra
  function mostrarCompraCentrada() {
    if (!purchaseOverlay) return;
    purchaseOverlay.style.display = "flex";
    purchaseOverlay.setAttribute("aria-hidden", "false");
  }
  function ocultarCompraCentrada() {
    if (!purchaseOverlay) return;
    purchaseOverlay.style.display = "none";
    purchaseOverlay.setAttribute("aria-hidden", "true");
  }

  if (finalizarBtn) {
    finalizarBtn.addEventListener("click", () => {
      mostrarCompraCentrada();
      carrito = [];
      renderCarrito();
      if (cartPopover) cartPopover.classList.add("d-none");
    });
  }
  if (closePurchaseOverlay) {
    closePurchaseOverlay.addEventListener("click", ocultarCompraCentrada);
  }
  if (purchaseOverlay) {
    purchaseOverlay.addEventListener("click", (e) => {
      if (e.target === purchaseOverlay) ocultarCompraCentrada();
    });
  }

  /* ====== Personalizador ====== */
  const modeloSelect = document.getElementById("modelo-select");
  const uploadInput = document.getElementById("upload-estampado");
  const scaleRange = document.getElementById("scale-range");
  const opacityRange = document.getElementById("opacity-range");
  const guardarBtn = document.getElementById("guardar-diseno");

  const mochilaImg = document.getElementById("mochila-img");
  const estampadoPersonal = document.querySelector(".estampado-personal");

  // Cambiar modelo y actualizar máscara
  if (modeloSelect && mochilaImg && estampadoPersonal) {
    modeloSelect.addEventListener("change", () => {
      const modelo = modeloSelect.value;
      mochilaImg.src = `recursos/${modelo}`;
      estampadoPersonal.style.webkitMaskImage = `url('recursos/${modelo}')`;
      estampadoPersonal.style.maskImage = `url('recursos/${modelo}')`;
    });
  }

  // Subir estampado
  if (uploadInput && estampadoPersonal) {
    uploadInput.addEventListener("change", () => {
      const file = uploadInput.files[0];
      if (!file) return;
      if (file.type !== "image/png") {
        alert("Por favor sube un archivo PNG válido.");
        uploadInput.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        estampadoPersonal.style.backgroundImage = `url('${e.target.result}')`;
        estampadoPersonal.style.opacity = "1";
        estampadoPersonal.style.backgroundSize = "contain";
        estampadoPersonal.style.backgroundRepeat = "no-repeat";
        estampadoPersonal.style.backgroundPosition = "center";
      };
      reader.readAsDataURL(file);
    });
  }

  // Controles de escala y opacidad
  function aplicarControles() {
    if (!estampadoPersonal) return;
    const escala = scaleRange ? parseInt(scaleRange.value, 10) : 100;
    const opacidad = opacityRange ? parseInt(opacityRange.value, 10) : 100;
    estampadoPersonal.style.backgroundSize = `${isNaN(escala) ? 100 : escala}%`;
    estampadoPersonal.style.opacity = (isNaN(opacidad) ? 100 : opacidad) / 100;
  }
  if (scaleRange) scaleRange.addEventListener("input", aplicarControles);
  if (opacityRange) opacityRange.addEventListener("input", aplicarControles);
  aplicarControles();

  // Guardar diseño y agregar al carrito
  if (guardarBtn) {
    guardarBtn.addEventListener("click", () => {
      const diseno = {
        name: "Mochila personalizada",
        price: 300,
        img: mochilaImg ? mochilaImg.src : "",
        modelo: modeloSelect ? modeloSelect.value : null,
        personalizado: uploadInput && uploadInput.files[0] ? uploadInput.files[0].name : null,
        escala: scaleRange ? scaleRange.value : null,
        opacidad: opacityRange ? opacityRange.value : null,
        cantidad: 1,
      };
      carrito.push(diseno);
      renderCarrito();
      if (cartPopover && cartPopover.classList.contains("d-none")) {
        cartPopover.classList.remove("d-none");
      }
    });
  }

  /* ====== Catálogo: animación de 3 vistas ====== */
  document.querySelectorAll(".producto-card").forEach((card) => {
    const vistas = card.querySelectorAll(".vista");
    if (!vistas.length) return;

    let index = 0;
    let intervalId = null;

    function mostrarVista(i) {
      vistas.forEach((img, idx) => {
        img.classList.toggle("active", idx === i);
      });
    }

    // Desktop: loop rápido mientras el mouse está encima
    card.addEventListener("mouseenter", () => {
      index = 0;
      mostrarVista(index);
      intervalId = setInterval(() => {
        index = (index + 1) % vistas.length;
        mostrarVista(index);
      }, 300);
    });

    card.addEventListener("mouseleave", () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
      mostrarVista(0);
    });

    // Móvil: alterna vistas al tocar
    card.addEventListener("click", () => {
      index = (index + 1) % vistas.length;
      mostrarVista(index);
    });
  });

  /* ====== Index: pasos con animación al clic ====== */
  const pasoCards = document.querySelectorAll("[data-paso-card]");
  const pasoTexts = document.querySelectorAll("[data-paso-text]");

  function togglePaso(pasoId, cardEl) {
    // Cerrar los demás textos
    pasoTexts.forEach((el) => {
      if (el.getAttribute("data-paso-text") !== pasoId) {
        el.classList.remove("show");
        el.hidden = true;
        el.setAttribute("aria-hidden", "true");
      }
    });
    // Quitar zoom de otras tarjetas
    document.querySelectorAll(".paso-card").forEach((c) => {
      if (c !== cardEl) {
        c.classList.remove("zoomed");
        c.setAttribute("aria-expanded", "false");
      }
    });

    // Alternar el seleccionado
    const targetText = document.querySelector(`[data-paso-text="${pasoId}"]`);
    if (!targetText) return;

    const visible = targetText.classList.contains("show");
    if (visible) {
      targetText.classList.remove("show");
      targetText.hidden = true;
      targetText.setAttribute("aria-hidden", "true");
      cardEl.classList.remove("zoomed");
      cardEl.setAttribute("aria-expanded", "false");
    } else {
      targetText.hidden = false;
      // Forzar reflow para aplicar transición
      void targetText.offsetHeight;
      targetText.classList.add("show");
      targetText.setAttribute("aria-hidden", "false");
      cardEl.classList.add("zoomed");
      cardEl.setAttribute("aria-expanded", "true");
    }
  }

  pasoCards.forEach((card) => {
    const pasoId = card.getAttribute("data-paso-card");
    card.addEventListener("click", () => togglePaso(pasoId, card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        togglePaso(pasoId, card);
      }
    });
  });
});
