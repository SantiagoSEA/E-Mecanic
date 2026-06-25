/* =========================================================
   interacciones.js
   Interacciones y animaciones globales con jQuery,
   presentes en todas las páginas del sitio:
   - Barra de progreso de scroll
   - Botón "volver arriba" con fade
   - Revelado de secciones al hacer scroll (fade-in-up)
   - Newsletter (validación simulada con feedback animado)
   ========================================================= */

$(function () {
  /* ---------- Barra de progreso de scroll ---------- */
  $(window).on("scroll", function () {
    const alturaDoc = $(document).height() - $(window).height();
    const scrollActual = $(window).scrollTop();
    const porcentaje = alturaDoc > 0 ? (scrollActual / alturaDoc) * 100 : 0;
    $("#barra-progreso-scroll").css("width", porcentaje + "%");

    // Mostrar/ocultar botón volver arriba con animación
    if (scrollActual > 420) {
      $("#btn-volver-arriba").fadeIn(200);
    } else {
      $("#btn-volver-arriba").fadeOut(200);
    }
  });

  $("#btn-volver-arriba").on("click", function () {
    $("html, body").animate({ scrollTop: 0 }, 500);
  });

  /* ---------- Revelado de elementos al hacer scroll ---------- */
  function revelarEnViewport() {
    $(".fade-in-up").each(function () {
      const topElemento = $(this).offset().top;
      const alturaVentana = $(window).height();
      const scrollActual = $(window).scrollTop();

      if (scrollActual + alturaVentana - 80 > topElemento) {
        $(this).addClass("visible");
      }
    });
  }

  revelarEnViewport();
  $(window).on("scroll", revelarEnViewport);

  /* ---------- Newsletter: validación + feedback animado ---------- */
  $("#form-newsletter").on("submit", function (e) {
    e.preventDefault();
    const $input = $(this).find("input[type=email]");
    const $msg = $("#msg-newsletter");

    if ($input.val().trim() === "") {
      return;
    }

    $msg
      .text("¡Listo! Te avisaremos sobre nuevo stock y descuentos.")
      .css("opacity", 0)
      .animate({ opacity: 1 }, 400);

    $input.val("");
    setTimeout(() => $msg.animate({ opacity: 0 }, 600), 3500);
  });

  /* ---------- Navbar: sombra al hacer scroll ---------- */
  $(window).on("scroll", function () {
    if ($(window).scrollTop() > 10) {
      $(".navbar-emecanics").css("box-shadow", "0 8px 20px rgba(0,0,0,0.35)");
    } else {
      $(".navbar-emecanics").css("box-shadow", "none");
    }
  });
});
