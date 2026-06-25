/* =========================================================
   carrito.js
   Lógica del carrito de compras simulado.
   Usa localStorage para persistir entre páginas y jQuery
   para todas las manipulaciones del DOM, animaciones e
   interacción (requisito de rúbrica: framework jQuery).
   ========================================================= */

const CARRITO_KEY = "emecanics_carrito";

function leerCarrito() {
  const data = localStorage.getItem(CARRITO_KEY);
  return data ? JSON.parse(data) : [];
}

function guardarCarrito(carrito) {
  localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito));
  actualizarContadorCarrito();
}

function agregarAlCarrito(idProducto, cantidad = 1) {
  const producto = CATALOGO_PRODUCTOS.find((p) => p.id === idProducto);
  if (!producto || !producto.stock) return;

  let carrito = leerCarrito();
  const existente = carrito.find((item) => item.id === idProducto);

  if (existente) {
    existente.cantidad += cantidad;
  } else {
    carrito.push({ id: idProducto, cantidad: cantidad });
  }
  guardarCarrito(carrito);
}

function quitarDelCarrito(idProducto) {
  let carrito = leerCarrito().filter((item) => item.id !== idProducto);
  guardarCarrito(carrito);
}

function actualizarCantidad(idProducto, nuevaCantidad) {
  let carrito = leerCarrito();
  const item = carrito.find((i) => i.id === idProducto);
  if (item) {
    item.cantidad = Math.max(1, nuevaCantidad);
    guardarCarrito(carrito);
  }
}

function totalItemsCarrito() {
  return leerCarrito().reduce((acc, item) => acc + item.cantidad, 0);
}

function subtotalCarrito() {
  const carrito = leerCarrito();
  return carrito.reduce((acc, item) => {
    const producto = CATALOGO_PRODUCTOS.find((p) => p.id === item.id);
    return producto ? acc + producto.precio * item.cantidad : acc;
  }, 0);
}

/* Actualiza el contador en la barra de navegación (todas las páginas) */
function actualizarContadorCarrito() {
  const total = totalItemsCarrito();
  const $contador = $("#contador-carrito");
  if (total > 0) {
    $contador.text(total).show();
  } else {
    $contador.hide();
  }
}

/* Muestra una notificación tipo toast cuando se agrega un producto */
function mostrarToast(mensaje) {
  const $toast = $("#toast-emecanics");
  $toast.find("span").text(mensaje);
  $toast.stop(true, true).fadeIn(200).delay(1800).fadeOut(400);
}

$(function () {
  actualizarContadorCarrito();

  /* Delegación de eventos: funciona en cualquier página que tenga
     botones .btn-agregar con data-id, generados estática o
     dinámicamente (catálogo). */
  $(document).on("click", ".btn-agregar", function (e) {
    e.preventDefault();
    const id = parseInt($(this).data("id"), 10);
    agregarAlCarrito(id, 1);

    // Animación de interacción jQuery: "ping" en el botón presionado
    $(this).addClass("ping-agregado");
    setTimeout(() => $(this).removeClass("ping-agregado"), 450);

    // Animación del ícono del carrito en la navbar
    $("#icono-carrito-nav")
      .stop(true, true)
      .animate({ marginTop: "-6px" }, 120)
      .animate({ marginTop: "0px" }, 160);

    const producto = CATALOGO_PRODUCTOS.find((p) => p.id === id);
    mostrarToast(`${producto.nombre} agregado al carrito`);
  });
});
