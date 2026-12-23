// Esta página vive en mi casa — comportamiento
// Sin dependencias, sin cookies, sin peticiones a otros servidores.
"use strict";

const raiz = document.documentElement;
const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
const prefiereOscuro = window.matchMedia("(prefers-color-scheme: dark)");

/* ---------- Tema claro / oscuro ---------- */
function temaActual() {
  return raiz.getAttribute("data-tema") || (prefiereOscuro.matches ? "oscuro" : "claro");
}

function configurarTema() {
  const boton = document.querySelector(".boton-tema");
  if (!boton) return;
  const texto = boton.querySelector(".boton-tema__texto");

  function pintarBoton() {
    const siguiente = temaActual() === "oscuro" ? "claro" : "oscuro";
    texto.textContent = siguiente === "claro" ? "Modo claro" : "Modo oscuro";
    boton.setAttribute("aria-label", `Cambiar a modo ${siguiente}`);
  }

  boton.addEventListener("click", () => {
    const nuevo = temaActual() === "oscuro" ? "claro" : "oscuro";
    raiz.setAttribute("data-tema", nuevo);
    try { localStorage.setItem("tema", nuevo); } catch (e) { /* sin almacenamiento */ }
    pintarBoton();
    document.dispatchEvent(new CustomEvent("cambio-tema"));
  });

  prefiereOscuro.addEventListener("change", () => {
    pintarBoton();
    document.dispatchEvent(new CustomEvent("cambio-tema"));
  });

  pintarBoton();
  boton.hidden = false;
}

/* ---------- Lluvia de caracteres de la portada ---------- */
function configurarLluvia() {
  const lienzo = document.querySelector(".lluvia");
  const boton = document.querySelector(".boton-lluvia");
  if (!lienzo || !lienzo.getContext) return;

  const ctx = lienzo.getContext("2d");
  const caracteres = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ0123456789{}<>/$#casita";
  const tamano = 16;
  const intervalo = 1000 / 18; // ~18 cuadros por segundo: suave y liviano

  let columnas = [];
  let color = "";
  let fondo = "";
  let pausadaPorUsuario = false;
  let visible = true;
  let idCuadro = null;
  let ultimo = 0;

  function leerColores() {
    const estilos = getComputedStyle(raiz);
    color = estilos.getPropertyValue("--lluvia-color").trim();
    fondo = estilos.getPropertyValue("--lluvia-fondo").trim();
  }

  function dimensionar() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = lienzo.getBoundingClientRect();
    lienzo.width = Math.floor(width * dpr);
    lienzo.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.ceil(width / tamano);
    columnas = Array.from({ length: n }, () => Math.floor(Math.random() * -(height / tamano)));
    limpiar();
  }

  function limpiar() {
    ctx.fillStyle = `rgb(${fondo})`;
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  }

  function dibujar() {
    const alto = lienzo.getBoundingClientRect().height;
    ctx.fillStyle = `rgba(${fondo}, 0.12)`; // deja una estela que se desvanece
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.font = `${tamano}px ui-monospace, monospace`;

    for (let i = 0; i < columnas.length; i++) {
      const y = columnas[i] * tamano;
      const letra = caracteres[Math.floor(Math.random() * caracteres.length)];
      ctx.fillStyle = `rgba(${color}, ${Math.random() > 0.96 ? 1 : 0.75})`;
      ctx.fillText(letra, i * tamano, y);
      if (y > alto && Math.random() > 0.975) columnas[i] = 0;
      else columnas[i]++;
    }
  }

  // Un cuadro fijo para quien prefiere menos movimiento
  function dibujarEstatica() {
    limpiar();
    const alto = lienzo.getBoundingClientRect().height;
    for (let paso = 0; paso < alto / tamano + 20; paso++) dibujar();
  }

  function bucle(tiempo) {
    idCuadro = requestAnimationFrame(bucle);
    if (tiempo - ultimo < intervalo) return;
    ultimo = tiempo;
    dibujar();
  }

  function debeAnimar() {
    return !pausadaPorUsuario && visible && !document.hidden && !reducirMovimiento.matches;
  }

  function actualizar() {
    if (debeAnimar()) {
      if (idCuadro === null) idCuadro = requestAnimationFrame(bucle);
    } else if (idCuadro !== null) {
      cancelAnimationFrame(idCuadro);
      idCuadro = null;
    }
    if (boton) boton.hidden = reducirMovimiento.matches;
  }

  function reiniciar() {
    leerColores();
    dimensionar();
    if (reducirMovimiento.matches) dibujarEstatica();
    actualizar();
  }

  if (boton) {
    boton.addEventListener("click", () => {
      pausadaPorUsuario = !pausadaPorUsuario;
      boton.setAttribute("aria-pressed", String(pausadaPorUsuario));
      boton.querySelector(".boton-lluvia__texto").textContent =
        pausadaPorUsuario ? "Reanudar animación" : "Pausar animación";
      boton.querySelector(".boton-lluvia__icono").textContent = pausadaPorUsuario ? "▶" : "❚❚";
      actualizar();
    });
  }

  // No gastar batería cuando la portada no se ve o la pestaña está oculta
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entrada]) => {
      visible = entrada.isIntersecting;
      actualizar();
    }).observe(lienzo);
  }
  document.addEventListener("visibilitychange", actualizar);

  let esperaResize;
  window.addEventListener("resize", () => {
    clearTimeout(esperaResize);
    esperaResize = setTimeout(reiniciar, 200);
  });

  document.addEventListener("cambio-tema", reiniciar);
  reducirMovimiento.addEventListener("change", reiniciar);

  reiniciar();
}

configurarTema();
configurarLluvia();
