/* =========================================================
   pagina-contacto.js
   Validación del formulario de contacto con jQuery y
   feedback animado al enviar (simulado, sin backend real).
   ========================================================= */

$(function () {
  $("#form-contacto").on("submit", function (e) {
    e.preventDefault();
    let esValido = true;

    // Oculta todos los mensajes de error antes de revalidar
    $(".invalid-feedback-custom").hide();
    $(".form-control, .form-select").css("border-color", "");

    function marcarError($campo) {
      $campo.css("border-color", "#d9534f");
      $campo.siblings(".invalid-feedback-custom").show();
      esValido = false;
    }

    const $nombre = $("#nombre");
    if ($nombre.val().trim() === "") marcarError($nombre);

    const $correo = $("#correo");
    const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regexCorreo.test($correo.val().trim())) marcarError($correo);

    const $mensaje = $("#mensaje");
    if ($mensaje.val().trim().length < 5) marcarError($mensaje);

    if (!esValido) {
      // Animación de "sacudida" para llamar la atención (CSS propio, sin jQuery UI)
      $("#form-contacto").addClass("sacudir-form");
      setTimeout(() => $("#form-contacto").removeClass("sacudir-form"), 400);
      return;
    }

    $("#estado-envio").stop(true, true).fadeIn(300);
    $("button[type=submit]").prop("disabled", true).text("Enviando...");

    const formulario = this;

    setTimeout(() => {
      $("button[type=submit]").prop("disabled", false).text("Enviar mensaje");
      formulario.reset();
      setTimeout(() => $("#estado-envio").fadeOut(400), 3500);
    }, 700);
  });
});
