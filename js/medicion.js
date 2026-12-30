// Registra cada ejecución del prototipo en PostHog: apertura, acciones y tiempo por sección.
// No se envía lo que la persona escribe (usuario, clave, búsquedas ni preguntas). La ubicación aproximada la calcula PostHog a partir de la IP.
window.medir = (() => {
  const { apiKey, host, sitio } = window.MEDICION || {};
  if (!apiKey || location.hostname !== sitio) return () => {};

  const INACTIVO = 300000; // sin tocar la página durante 5 minutos, deja de contar tiempo
  const SECCIONES = ["entrada", "empresa", "personas", "agentes", "artefactos", "copiloto", "historial"];
  const id = () => ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
  let visitante;
  try {
    visitante = localStorage.getItem("visitante") || id();
    localStorage.setItem("visitante", visitante);
  } catch {
    visitante = id();
  }

  const ua = navigator.userAgent;
  const iPad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const dispositivo = iPad || /Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? "Tableta" : /Mobi|iPhone|Android/.test(ua) ? "Celular" : "Computadora";
  const sistema = iPad ? "iPadOS" : /iPhone/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "Otro";
  const navegador = /Edg/.test(ua) ? "Edge" : /OPR|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Otro";
  let origen = "Directo o app de mensajes";
  try {
    if (document.referrer) origen = new URL(document.referrer).hostname;
  } catch {}
  // Enlace personal opcional: …/Gobierno-IA/?p=nombre
  const enlace = (new URLSearchParams(location.search).get("p") || "General").slice(0, 60);

  const ejecucion = id();
  const tiempos = SECCIONES.map(() => 0); // segundos en pantalla de cada sección
  let seccion = "entrada", perfil = "", vistos = 0, ultimo = 0, orden = 0, actividad = Date.now();

  const enviar = (event, extra) => {
    ultimo = vistos;
    fetch(host + "/i/v0/e/", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey, event, distinct_id: visitante, timestamp: new Date().toISOString(),
        properties: {
          $process_person_profile: false, documento: "gobierno-ia", ejecucion, perfil, seccion,
          segundos_vistos: vistos, tiempo_secciones: tiempos.join(","),
          dispositivo, sistema, navegador, origen, enlace,
          idioma: navigator.language, zona_horaria: Intl.DateTimeFormat().resolvedOptions().timeZone,
          ...extra,
        },
      }),
    }).catch(() => {});
  };

  for (const e of ["pointerdown", "pointermove", "keydown", "touchmove", "wheel"]) addEventListener(e, () => (actividad = Date.now()), { passive: true });
  const cierre = () => vistos !== ultimo && enviar("prototipo_avance");
  document.addEventListener("visibilitychange", () => (document.hidden ? cierre() : (actividad = Date.now())));
  addEventListener("pagehide", cierre);
  setInterval(() => {
    if (document.hidden || Date.now() - actividad > INACTIVO) return;
    vistos++;
    tiempos[SECCIONES.indexOf(seccion)]++;
    if (vistos - ultimo >= 30) enviar("prototipo_avance");
  }, 1000);
  enviar("prototipo_inicio");

  // accion: entrada, acceso_rechazado, salida, vista, cambio, pregunta. donde: sección. elemento: nombre ficticio de lo que se abrió o cambió.
  return (accion, donde, elemento, quien) => {
    if (quien !== undefined) perfil = quien;
    if (SECCIONES.includes(donde)) seccion = donde;
    enviar("prototipo_accion", { accion, elemento: elemento || "", orden: ++orden });
    if (accion === "salida") perfil = "";
  };
})();
