# Informe de Editorialización — Secciones Auxiliares

> **Rutas:** `catedra/`, `guias/`, `manual/`, `referencia/`, `reglas/`
> **Fecha de corte:** 02/11/2026 (Segunda iteración tras remediación)
> **Branch de trabajo:** `next_generation`.

---

## 1. Diagnóstico de Secciones Auxiliares

Las secciones auxiliares complementan los 4 bloques troncales proveyendo el marco normativo, tutoriales operativos, manuales de entorno y el catálogo canónico de estilo de la cátedra:

- **Total archivos Markdown:** **239**.
- **Líneas consolidadas:** **75.259**.
- **Catálogo de reglas de estilo:** **176 fichas canónicas** con código de regla hexadecimal `0xXXXXh` siguiendo la plantilla de [`meta/_guia_editorial.md`](../meta/_guia_editorial.md).

Tras la remediación:
- Se unificó la denominación institucional a **«Programación Estructurada»** en [`catedra/1_catedra.md`](../catedra/1_catedra.md), [`catedra/2_pacto.md`](../catedra/2_pacto.md) y [`readme.md`](../readme.md).
- [`catedra/3_programa.md`](../catedra/3_programa.md) alinea los contenidos mínimos con las 11 Unidades del Programa Analítico 2028.
- El verificador estricto (`verificar_enlaces_md.py`) certifica **cero enlaces rotos** entre las secciones auxiliares y los capítulos conceptuales.

---

## 2. Inventario y Madurez por Subsección

| Sección | Archivos | Líneas | Enfoque Pedagógico | Nivel de Madurez |
| :--- | :---: | :---: | :--- | :---: |
| `catedra/` | 4 | 43.988 | Condiciones de cursada, pacto ético, programa y finales. | **Nivel 1 (Conforme)** |
| `reglas/` | 176 | ~18.500 | Catálogo normativo `0xXXXXh` (problema, consecuencias, estándar, par ❌/✅). | **Nivel 1 (Conforme)** |
| `guias/` | 20 | ~4.800 | Tutoriales complementarios (Git, GDB, lógica proposicional, CMake). | **Nivel 2+ (Avanzado)** |
| `manual/` | 9 | ~3.200 | Operación de herramientas de cátedra (`dredd`, `ripley`, `deckard`, `p1_test`). | **Nivel 2+ (Avanzado)** |
| `referencia/` | 13 | ~4.770 | Tablas de consulta rápida (operadores, `<math.h>`, especificadores `printf`). | **Nivel 2+ (Avanzado)** |
| **TOTAL AUXILIARES** | **239** | **75.259** | — | — |

---

## 3. Plan de Remediación y Mejoras de Secciones Auxiliares

| Prioridad | Sección / Archivo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Media** | `guias/` | Incorporar en las 20 guías el bloque explícito de requisitos de entorno de ejecución (Linux / macOS / WSL2) antes de los comandos. | S |
| **Media** | `referencia/` | Añadir enlaces cruzados de retorno (*backlinks*) desde las tablas de referencia hacia los capítulos conceptuales correspondientes en `apunte/`. | S |
| **Baja** | `manual/` | Verificar sincronización de banderas y opciones de línea de comandos contra las versiones v2028 de `ripley` y `deckard`. | S |
