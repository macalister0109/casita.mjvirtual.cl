// Se carga en <head> sin defer: decide el tema antes de que se pinte la página.
(function () {
  var guardado = null;
  try { guardado = localStorage.getItem("tema"); } catch (e) { /* almacenamiento bloqueado */ }
  if (guardado === "claro" || guardado === "oscuro") {
    document.documentElement.setAttribute("data-tema", guardado);
  }
})();
