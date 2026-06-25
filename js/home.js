/* =========================================================
   home.js
   Renderiza dinámicamente las tarjetas de productos
   destacados en la página de inicio, iterando el arreglo
   CATALOGO_PRODUCTOS con jQuery (.each), construyendo el
   HTML de cada tarjeta y aplicando animación de entrada.
   ========================================================= */

function construirTarjetaProducto(producto) {
  const estadoStock = producto.stock
    ? `<span class="badge-stock">En stock</span>`
    : `<span class="badge-stock agotado">Agotado</span>`;

  const botonAgregar = producto.stock
    ? `<button class="btn-agregar" data-id="${producto.id}" aria-label="Agregar ${producto.nombre} al carrito">
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
       </button>`
    : `<button class="btn-agregar" disabled style="opacity:.35; cursor:not-allowed;" aria-label="Sin stock">
         <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>
       </button>`;

  return `
    <div class="col-sm-6 col-lg-3 fade-in-up">
      <div class="card-producto">
        <div class="card-producto-img">
          ${estadoStock}
          ${iconoRepuesto(producto.icono)}
        </div>
        <div class="card-producto-body">
          <div class="sku-pieza">${producto.sku}</div>
          <h3>${producto.nombre}</h3>
          <p class="compat-vehiculo">${producto.compat}</p>
          <div class="precio-row">
            <div class="precio">S/ ${producto.precio.toFixed(2)}<br/><small>${producto.marca}</small></div>
            ${botonAgregar}
          </div>
        </div>
      </div>
    </div>`;
}

$(function () {
  const $contenedor = $("#contenedor-destacados");
  const destacados = CATALOGO_PRODUCTOS.filter((p) => p.destacado);

  // Iteración con jQuery sobre el arreglo de productos destacados
  $.each(destacados, function (indice, producto) {
    $contenedor.append(construirTarjetaProducto(producto));
  });

  // Vuelve a evaluar qué tarjetas son visibles tras insertarlas
  $(window).trigger("scroll");
});
