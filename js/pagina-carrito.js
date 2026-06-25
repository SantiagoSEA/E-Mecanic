/* =========================================================
   pagina-carrito.js
   Renderiza los ítems del carrito, permite cambiar cantidad,
   eliminar productos (con animación de salida) y calcula
   el resumen del pedido en tiempo real.
   ========================================================= */

const COSTO_ENVIO = 15.0;

function construirFilaCarrito(item, producto) {
  return `
    <div class="fila-carrito" data-id="${producto.id}">
      <div class="mini-icon">${iconoRepuesto(producto.icono)}</div>
      <div class="flex-grow-1">
        <div class="sku-pieza">${producto.sku}</div>
        <strong style="color:var(--hueso); font-size:.95rem;">${producto.nombre}</strong>
        <div style="color:var(--texto-mudo); font-size:.8rem;">${producto.marca} · S/ ${producto.precio.toFixed(2)} c/u</div>
      </div>
      <div class="control-cantidad">
        <button type="button" class="btn-restar" aria-label="Disminuir cantidad">−</button>
        <input type="number" class="input-cantidad" value="${item.cantidad}" min="1" aria-label="Cantidad">
        <button type="button" class="btn-sumar" aria-label="Aumentar cantidad">+</button>
      </div>
      <div style="width:90px; text-align:right; font-family:var(--font-display); color:var(--hueso);">
        S/ ${(producto.precio * item.cantidad).toFixed(2)}
      </div>
      <button class="btn-eliminar-item" aria-label="Eliminar producto">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0l-1 14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L4 6"/></svg>
      </button>
    </div>`;
}

function renderizarCarrito() {
  const carrito = leerCarrito();
  const $contenedor = $("#contenedor-items-carrito");
  const $vacio = $("#carrito-vacio");

  $contenedor.empty();

  if (carrito.length === 0) {
    $vacio.fadeIn(250);
    actualizarResumen();
    return;
  }

  $vacio.hide();

  // Iteración jQuery sobre los ítems del carrito para construir cada fila
  $.each(carrito, function (indice, item) {
    const producto = CATALOGO_PRODUCTOS.find((p) => p.id === item.id);
    if (producto) {
      $contenedor.append(construirFilaCarrito(item, producto));
    }
  });

  actualizarResumen();
}

function actualizarResumen() {
  const subtotal = subtotalCarrito();
  const envio = subtotal > 0 ? COSTO_ENVIO : 0;
  const total = subtotal + envio;

  $("#resumen-subtotal").text("S/ " + subtotal.toFixed(2));
  $("#resumen-envio").text("S/ " + envio.toFixed(2));
  $("#resumen-total").text("S/ " + total.toFixed(2));
}

$(function () {
  renderizarCarrito();

  // Aumentar cantidad
  $(document).on("click", ".btn-sumar", function () {
    const id = parseInt($(this).closest(".fila-carrito").data("id"), 10);
    const $input = $(this).siblings(".input-cantidad");
    const nuevaCantidad = parseInt($input.val(), 10) + 1;
    actualizarCantidad(id, nuevaCantidad);
    renderizarCarrito();
  });

  // Disminuir cantidad (mínimo 1)
  $(document).on("click", ".btn-restar", function () {
    const id = parseInt($(this).closest(".fila-carrito").data("id"), 10);
    const $input = $(this).siblings(".input-cantidad");
    const nuevaCantidad = Math.max(1, parseInt($input.val(), 10) - 1);
    actualizarCantidad(id, nuevaCantidad);
    renderizarCarrito();
  });

  // Edición manual de cantidad
  $(document).on("change", ".input-cantidad", function () {
    const id = parseInt($(this).closest(".fila-carrito").data("id"), 10);
    const valor = Math.max(1, parseInt($(this).val(), 10) || 1);
    actualizarCantidad(id, valor);
    renderizarCarrito();
  });

  // Eliminar producto con animación de salida (fade + colapso)
  $(document).on("click", ".btn-eliminar-item", function () {
    const $fila = $(this).closest(".fila-carrito");
    const id = parseInt($fila.data("id"), 10);

    $fila.animate({ opacity: 0, marginLeft: "30px" }, 250, function () {
      quitarDelCarrito(id);
      renderizarCarrito();
    });
  });

  // Confirmar pedido: limpia el carrito y muestra confirmación animada
  $("#btn-comprar").on("click", function () {
    if (leerCarrito().length === 0) return;

    guardarCarrito([]);
    renderizarCarrito();
    mostrarToast("¡Pedido confirmado! Te contactaremos para coordinar la entrega.");
  });
});
