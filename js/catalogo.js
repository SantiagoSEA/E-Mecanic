/* =========================================================
   catalogo.js
   Filtrado dinámico del catálogo: categoría, marca, precio
   máximo, disponibilidad y búsqueda por texto. Construye
   las tarjetas iterando con jQuery y muestra chips de
   filtros activos. Incluye estado de carga simulado.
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
    <div class="col-sm-6 col-lg-4 fade-in-up visible">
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
  const $contenedor = $("#contenedor-catalogo");
  const $conteo = $("#conteoResultados");
  const $sinResultados = $("#sin-resultados");
  const $spinner = $("#spinner-catalogo");
  const $chips = $("#contenedor-chips");

  /* Llena el <select> de marcas dinámicamente a partir del catálogo
     (iteración sobre productos, sin repetir marcas) */
  const marcas = [...new Set(CATALOGO_PRODUCTOS.map((p) => p.marca))].sort();
  $.each(marcas, function (i, marca) {
    $("#filtroMarca").append(`<option value="${marca}">${marca}</option>`);
  });

  /* Si llega ?cat=frenos en la URL (desde Home), marca el checkbox correspondiente */
  const params = new URLSearchParams(window.location.search);
  const catInicial = params.get("cat");
  if (catInicial) {
    $(`.filtro-categoria[value="${catInicial}"]`).prop("checked", true);
  }

  function actualizarChips() {
    $chips.empty();
    const categoriasActivas = $(".filtro-categoria:checked")
      .map(function () {
        return this.value;
      })
      .get();

    $.each(categoriasActivas, function (i, cat) {
      $chips.append(
        `<span class="chip-filtro" data-cat="${cat}">${NOMBRES_CATEGORIA[cat] || cat} <button type="button" aria-label="Quitar filtro">×</button></span>`
      );
    });

    const marca = $("#filtroMarca").val();
    if (marca) {
      $chips.append(`<span class="chip-filtro" data-marca="${marca}">${marca} <button type="button" aria-label="Quitar filtro">×</button></span>`);
    }

    if ($("#soloStock").is(":checked")) {
      $chips.append(`<span class="chip-filtro" data-stock="1">Solo en stock <button type="button" aria-label="Quitar filtro">×</button></span>`);
    }
  }

  function aplicarFiltros() {
    const texto = $("#buscador").val().trim().toLowerCase();
    const categoriasActivas = $(".filtro-categoria:checked")
      .map(function () {
        return this.value;
      })
      .get();
    const marca = $("#filtroMarca").val();
    const precioMax = parseFloat($("#filtroPrecio").val());
    const soloStock = $("#soloStock").is(":checked");

    // Iteración con .filter() sobre el catálogo aplicando cada condición
    const resultado = CATALOGO_PRODUCTOS.filter((p) => {
      const coincideTexto =
        texto === "" ||
        p.nombre.toLowerCase().includes(texto) ||
        p.sku.toLowerCase().includes(texto);

      const coincideCategoria =
        categoriasActivas.length === 0 || categoriasActivas.includes(p.categoria);

      const coincideMarca = marca === "" || p.marca === marca;
      const coincidePrecio = p.precio <= precioMax;
      const coincideStock = !soloStock || p.stock === true;

      return (
        coincideTexto &&
        coincideCategoria &&
        coincideMarca &&
        coincidePrecio &&
        coincideStock
      );
    });

    renderizarResultado(resultado);
    actualizarChips();
  }

  function renderizarResultado(lista) {
    $contenedor.empty();

    if (lista.length === 0) {
      $sinResultados.fadeIn(200);
      $conteo.text(0);
      return;
    }

    $sinResultados.hide();
    $conteo.text(lista.length);

    // Iteración con jQuery ($.each) para construir e insertar cada tarjeta
    $.each(lista, function (indice, producto) {
      $contenedor.append(construirTarjetaProducto(producto));
    });
  }

  /* Simula un breve estado de carga al filtrar, para mostrar
     feedback visual (spinner) como en un catálogo real */
  function filtrarConCarga() {
    $spinner.show();
    $contenedor.css("opacity", 0.3);
    setTimeout(() => {
      aplicarFiltros();
      $spinner.hide();
      $contenedor.animate({ opacity: 1 }, 200);
    }, 280);
  }

  // ---------- Eventos de filtros ----------
  $("#buscador").on("keyup", filtrarConCarga);
  $(".filtro-categoria").on("change", filtrarConCarga);
  $("#filtroMarca").on("change", filtrarConCarga);
  $("#soloStock").on("change", filtrarConCarga);

  $("#filtroPrecio").on("input", function () {
    $("#valorPrecio").text("S/ " + $(this).val());
  });
  $("#filtroPrecio").on("change", filtrarConCarga);

  $("#btnLimpiarFiltros").on("click", function () {
    $(".filtro-categoria").prop("checked", false);
    $("#filtroMarca").val("");
    $("#filtroPrecio").val(500);
    $("#valorPrecio").text("S/ 500");
    $("#soloStock").prop("checked", false);
    $("#buscador").val("");
    filtrarConCarga();
  });

  // Quitar un chip individual desactiva su filtro correspondiente
  $(document).on("click", ".chip-filtro button", function () {
    const $chip = $(this).parent();
    if ($chip.data("cat")) {
      $(`.filtro-categoria[value="${$chip.data("cat")}"]`).prop("checked", false);
    }
    if ($chip.data("marca")) {
      $("#filtroMarca").val("");
    }
    if ($chip.data("stock")) {
      $("#soloStock").prop("checked", false);
    }
    filtrarConCarga();
  });

  // Render inicial
  aplicarFiltros();
});
