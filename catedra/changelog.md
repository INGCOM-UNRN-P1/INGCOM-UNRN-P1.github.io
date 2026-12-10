---
title: Registro de Cambios
short_title: 5 - Changelog
subtitle: Evolución del material por ciclo académico (corte en agosto).
---

# Registro de Cambios

Este documento resume la evolución del apunte, las herramientas y el entorno de
la cátedra, agrupando el historial por **ciclo académico** con corte el **1 de
agosto** (inicio de cuatrimestre).

Para el detalle commit a commit a partir de la versión `2027-A.0`, consultá
[CHANGELOG.md](https://github.com/INGCOM-UNRN/apunte/blob/2027-A.0/CHANGELOG.md).

## Resumen por ciclo

| Ciclo | Período en git | Commits | Eje principal |
| :--- | :--- | :---: | :--- |
| **2026–2027 (en curso)** | `2026-08-03` → `2026-12-10` | 224 | Suites C11/CI en ejercicios, desacoplamiento de enunciados, manuales de herramientas, `dibu`, SVG y release `2027-A.0`. |
| **2025–2026** | `2025-08-01` → `2026-07-08` | 416 | Construcción completa de los Bloques I–IV, guías de referencia, roles de variables, glosarios y normalización MyST. |
| **Fundacional (previo a agosto 2025)** | `2025-07-03` → `2025-07-31` | 40 | Estructura inicial del sitio MyST, reglas de estilo 2025, bibliografía y borradores base. |

---

## Ciclo 2026–2027 (desde agosto 2026)

:::{dropdown} Detalle de cambios del ciclo 2026–2027
:open:

**Hito publicado:** Tag `2027-A.0` (`2026-12-02`).

### Agregado
- **Diagramas nativos (`dibu` y PlantUML):** Incorporación de `dibu-myst` y `plantuml-myst`, reemplazo de diagramas de flujo Mermaid por `dibu` (`type: flowchart`) y actualización de diagramas de memoria, estructuras y trazas.
- **Suites de verificación C11 y CI:** Estandarización de contratos C11, vectores de prueba y aserciones determinísticas en ejercicios de los 4 bloques, incluyendo ejercicios de firmware emulado con corrección automática.
- **Manuales del estudiante:** Incorporación de fichas para `jonesy` y `construct`, y actualización de `daedalus`, `gaff`, `spunkmeyer`, `bishop`, `kaneda`, `nostromo`, `ripley`, `hal`, `tetsuo`, `entorno` y `librerias_c` a la versión `2027-A.0`.
- **Microactividades y lectura:** Microactividades tras los conceptos de mayor carga cognitiva y bloques de ejemplo colapsados (`dropdown`) para agilizar la lectura.

### Cambiado
- **Desacoplamiento de enunciados:** Migración de los enunciados de ejercicios hacia un repositorio dedicado, actualizando los enlaces al sitio publicado.
- **Numeración canónica:** Alineación de la numeración de módulos y capítulos entre los cuatro bloques del apunte y los ejercicios.

### Corregido
- **SVG y accesibilidad:** Corrección de XML mal formado en diagramas de redirecciones, operadores de punteros y *trade-off* tiempo-espacio; rutas relativas a `resources/svg.css`; estilos embebidos para el *build* de MyST y fondo blanco para legibilidad en tema oscuro.
- **Build estricto MyST:** Resolución de glosarios duplicados, anclas faltantes, enlaces rotos y advertencias de compilación.

:::

---

## Ciclo 2025–2026 (agosto 2025 – julio 2026)

:::{dropdown} Detalle de cambios del ciclo 2025–2026

El ciclo se dividió en dos grandes etapas de actividad: el desarrollo del
2.º cuatrimestre (`2025-08` a `2025-12`, 286 commits) y la consolidación de
referencia y estructura (`2026-06` a `2026-07`, 130 commits).

### Agregado
- **Desarrollo completo de los Bloques I–IV:** Redacción y ampliación de los capítulos de fundamentos, modelo de memoria y punteros, estructuras de datos y algoritmos, y tópicos avanzados (archivos, compilación separada, concurrencia y sockets).
- **Sección de Referencia:** Creación de `referencia/` con guías de `Makefiles`, `printf`, `stdlib`, métodos de ordenamiento y catálogo de refactorizaciones.
- **Índice global y puentes pedagógicos:** Incorporación de resúmenes por capítulo, puentes hacia el tema siguiente, referencias cruzadas a reglas de estilo y guía de uso de GitHub.

### Cambiado
- **Integración de roles y glosarios:** Incorporación transversal de roles de variables, reorganización de glosarios y reubicación de contenido binario hacia el bloque avanzado.
- **Normalización MyST:** Anclas explícitas en encabezados, formato homogéneo de bloques de código, ejercicios y soluciones, y ajuste de *frontmatter*.

### Corregido
- Depuración de párrafos duplicados, ortografía, unificación de estilo PDF y resolución de advertencias de MyST.

:::

---

## Período fundacional (julio 2025)

:::{dropdown} Detalle del período fundacional (previo a agosto 2025)

Etapa inicial de puesta en marcha del repositorio (`2025-07-03` a `2025-07-31`, 40 commits).

### Agregado
- **Estructura base del sitio:** Commit inicial del proyecto MyST, página principal, *favicon*, bibliografía en BibTeX (`bibliografia.bib`) y material suplementario.
- **Reglas de estilo edición 2025:** Unificación inicial de las reglas de la cátedra (bloques, comparaciones explícitas y nomenclatura).
- **Primeros apuntes y prácticas:** Versiones iniciales de fundamentos (`1_base`, `2_gradual`), funciones, cadenas, programa de la materia y términos de exámenes finales.

### Cambiado
- Primera reorganización y numeración de capítulos, separación de temas fuera del camino principal y formateo de líneas a 80 caracteres.

:::
