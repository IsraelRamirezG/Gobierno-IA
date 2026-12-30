# Prompt: prototipo de gobierno de IA

Versión final, 30 de diciembre de 2026. Con este prompt se construyó la primera versión del prototipo.

## 1. Rol

Actúa como arquitecto de soluciones empresariales, especialista en gobierno corporativo, automatización inteligente e IA agéntica, y diseñador de productos digitales.

## 2. Objetivo

Construye un prototipo web navegable que muestre cómo una empresa gobierna sus automatizaciones con IA: quién usa cada agente, con qué datos, bajo qué reglas, qué produce y quién puede verlo. Debe replicar la experiencia del video “Segundo Cerebro Empresarial” con los datos de las carpetas del proyecto.

## 3. Fuentes

| Fuente | Qué aporta | Sección |
| --- | --- | --- |
| Video Segundo Cerebro Empresarial | Pantallas, navegación y funcionalidades | Todas |
| Estructura | Matriz maestra con 6 áreas, 42 colaboradores, 36 procesos, 24 herramientas, 23 fuentes, 40 datos, 31 reglas y 235 asignaciones, más las fichas por persona | Empresa y Personas |
| Agentes | 24 agentes con propósito, diagrama, subagentes, conexiones, salidas, reglas, versiones y bitácora de ejecuciones | Agentes |
| Artefactos | 24 artefactos con muestra visual, diagrama, versiones y bitácoras de generación y consulta | Artefactos |

Los datos de la matriz, las fichas, los agentes y los artefactos están marcados como ficticios. Consérvalos tal cual y muestra esa etiqueta en pantalla.

## 4. Usuarios y permisos

| Usuario | Clave | Qué ve |
| --- | --- | --- |
| admin | D-TI | Las 6 áreas, con todas sus personas, agentes y artefactos |
| capitalhumano | D-TI | Solo Capital Humano: 7 personas, 6 procesos, 4 agentes y sus 4 artefactos |

- Las demás áreas aparecen atenuadas y con candado para Capital Humano. Sus nombres, cifras y documentos no se muestran, tampoco en el buscador, el mapa ni el copiloto.
- Si una persona de otra área usó un agente de Capital Humano, su nombre se enmascara (regla RG04 de la matriz).
- Las excepciones entre áreas que registra la matriz se muestran con su justificación.
- Capital Humano consulta quién tiene acceso en su área. Solo Admin puede cerrar o activar accesos, agentes y artefactos.

## 5. Secciones

### Empresa

- Mapa de nodos “Cerebro de la organización” como pantalla inicial.
- Ficha de proceso: personas asignadas, herramientas y agentes que lo atienden.
- Herramientas conectadas, reglas de gobierno y fuentes oficiales con su nivel de reuso.
- Actividad reciente de toda la empresa: qué cambió, quién lo hizo y cuándo.

### Personas

- Directorio por área con avatar, puesto y jefe directo.
- Ficha con las cinco pestañas del video: Resumen, Trabajo, Acceso a IA, Actividad y Contexto de IA.
- En Acceso a IA: minimapa de lo que la persona puede ver, lista de áreas con “Visible” o “Sin acceso” e interruptor para cerrar o activar el acceso.
- Al cerrar un acceso, el avatar queda en gris y la etiqueta cambia a “Acceso IA: cerrado”, pero todo lo que la persona construyó permanece en la empresa.
- Cada persona tiene un avatar ilustrado distinto, sin rostros reales.

### Agentes

- Catálogo con filtros por área y estado.
- Ficha con diagrama, subagentes, fuentes y conexión, salidas, reglas, versiones, consumo de tokens y bitácora de ejecuciones.
- Interruptor para pausar y activar cada agente.

### Artefactos

- Galería con la muestra visual de cada artefacto.
- Ficha con diagrama, agente de origen, componentes, reglas, versiones, uso y bitácoras.
- Interruptor para retirar y volver a publicar cada artefacto.

### Copiloto

Botón disponible en las cuatro secciones, como en el video. Responde con los datos del prototipo, indica qué agentes consultó y respeta los permisos del usuario que pregunta.

## 6. Diseño

- Replica la interfaz del video: fondo blanco, barra lateral gris azulado muy claro, tarjetas blancas con borde fino y esquinas redondeadas, tipografía sin remates y títulos en negrita.
- Un color por área: Dirección gris oscuro, Ventas azul, Marketing morado, Operaciones verde, Finanzas café y Capital Humano rosa.
- Mapa circular: la empresa al centro, las 6 áreas alrededor, un anillo amarillo de procesos, luego datos, herramientas y agentes, y las personas en el borde.
- Al pasar el cursor se muestra el nombre del nodo. Al elegir un área, el mapa se acerca y atenúa el resto. Al elegir una persona, se resaltan sus conexiones y aparece una tarjeta con el botón “Ver ficha”.
- Usa la marca D-TI en lugar de la empresa del video. No copies su logotipo, sus personas ni sus textos.
- Debe funcionar en computadora y en celular.

## 7. Reglas de contenido

- No inventes datos. El video muestra correo, extensión, antigüedad, proyectos con porcentaje y pasos de cada procedimiento, y la matriz no los trae. Omite los datos de contacto y los porcentajes, y usa la secuencia de subagentes como pasos del proceso.
- Todo cierre, activación, pausa o retiro queda en el historial con usuario, fecha y hora.
- Cada cifra en pantalla debe coincidir con su archivo de origen.

## 8. Alcance técnico

- Primera versión como página privada en Claude, sin instalar plugins.
- El inicio de sesión y los permisos ocultan información en pantalla. Eso basta para datos ficticios, pero no protege datos reales: para usarlos hará falta un servidor con autenticación, contraseñas individuales y permisos validados fuera del navegador.
- Las conexiones con Workday, SAP, Salesforce y las demás herramientas se representan, no se ejecutan.

## 9. Criterios de aceptación

1. Los dos usuarios entran con la clave D-TI y una clave incorrecta se rechaza.
2. Capital Humano no puede llegar a información de otra área por menú, mapa, buscador ni copiloto.
3. El mapa muestra las 6 áreas, las 42 personas, los 36 procesos, las 24 herramientas y los 24 agentes.
4. Cerrar y volver a activar un acceso cambia la ficha, el mapa y el historial.
5. Los 24 agentes y los 24 artefactos abren su ficha con diagrama, versiones y bitácora.
6. Las cifras de consumo coinciden con los archivos de las carpetas.

## 10. Forma de trabajo

Construye una versión completa, pruébala con ambos usuarios y preséntala para revisión antes de agregar funcionalidades.
