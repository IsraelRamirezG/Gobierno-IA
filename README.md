# Gobierno IA

Prototipo web de gobierno corporativo para automatizaciones con IA de D-TI Soluciones. Muestra quién usa cada agente, con qué datos, bajo qué reglas, qué produce y quién puede verlo.

**Abrir el prototipo:** https://israelramirezg.github.io/Gobierno-IA/

Todas las personas, cifras y documentos son ficticios.

## Usuarios de demostración

| Usuario | Clave | Qué ve |
|---|---|---|
| `admin` | `D-TI` | Las 6 áreas. Puede cerrar y activar accesos, agentes y artefactos |
| `capitalhumano` | `D-TI` | Solo Capital Humano, en modo consulta |

## Secciones

- **Empresa:** mapa de nodos, procesos, herramientas, reglas y fuentes.
- **Personas:** 42 fichas con trabajo, accesos, actividad y contexto de IA.
- **Agentes:** 24 agentes con diagrama, subagentes, fuentes, reglas, versiones, consumo y bitácora.
- **Artefactos:** 24 entregables con muestra, diagrama, versiones y uso.
- **Copiloto e Historial:** preguntas sobre los registros y bitácora de cambios.

## Alcance

El inicio de sesión y los permisos solo ocultan información en pantalla. Los archivos de `data/` y la clave son públicos en este repositorio, así que no se deben cargar datos reales. Para usarlos hace falta un servidor con autenticación y permisos validados fuera del navegador.

En la página pública, los cambios de acceso se guardan solo en el navegador de cada visitante y el copiloto responde con reglas locales, sin un modelo de IA.

## Medición de uso

`js/config.js` activa la medición con PostHog y `js/medicion.js` envía los eventos `prototipo_inicio`, `prototipo_accion` y `prototipo_avance`: secciones abiertas, cambios, tiempo, dispositivo y ubicación aproximada. No se envía lo que la persona escribe. Para desactivarla, deja `apiKey` vacío.

- `?p=nombre` al final del enlace distingue a quién se lo enviaste.
- `?p=prueba` deja la visita fuera del dashboard.

## Publicación

GitHub Pages publica la rama `main` desde la raíz. Cada cambio en `main` actualiza la página en unos minutos.

## Probarlo en tu equipo

```
python3 -m http.server 8000
```

Abre `http://localhost:8000`. No requiere instalación ni compilación.

El prompt con el que se construyó está en [`PROMPT.md`](PROMPT.md).
