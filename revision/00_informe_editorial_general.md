# Informe de Editorialización General del Apunte Cátedra

> **Fecha de corte:** 02/11/2026  
> **Marco normativo:** [meta/README.md](../meta/README.md), [_guia_editorial.md](../meta/_guia_editorial.md) y [guia_apuntes.md](../meta/guia_apuntes.md).  
> **Encuadre académico:** *Programación estructurada y gestión de recursos en lenguaje C: De los fundamentos algorítmicos al modelo de ejecución* (Programa Analítico 2028).  
> **Branch de trabajo:** `next_generation`.

---

## 1. Resumen Ejecutivo y Diagnóstico Global

El apunte de cátedra constituye una obra docente integral de más de 45.000 líneas de contenido técnico sobre programación estructurada, gestión de memoria, algoritmos y herramientas de análisis en C11. Con la reorganización del branch `next_generation` y la incorporación de los 6 capítulos fundamentales del programa analítico (commit `37ff448`), la totalidad de los 11 contenidos mínimos y objetivos de formación de las Unidades 1 a 11 quedaron formalmente cubiertos.

No obstante, al contrastar el corpus documental completo contra los criterios normativos de [meta/README.md](../meta/README.md), se observa una **asimetría de madurez editorial** entre los capítulos recientemente redactados con el estándar canónico y los capítulos fundacionales preexistentes (redactados bajo convenciones previas heterogéneas).

### Niveles de Madurez Editorial Definidos

* **Nivel 1 (Madurez Plena / Conforme)**: Cumple el contrato editorial completo. Frontmatter estandarizado, apertura normativa (`Público`, `Prerrequisitos`, `Objetivos observables`, `Comprobación de salida`), ejemplo mínimo ejecutable, pares contrastados ❌ / ✅, autoevaluación resuelta, glosario técnico y matriz de síntesis/cierre.
* **Nivel 2 (Madurez Parcial / Aceptable con observaciones)**: Contenido técnico sólido y pedagógicamente rico, pero con omisión de elementos del contrato formal (falta de declaración explícita de `Público`, ausencia de comprobación de salida o falta de contrastes visuales ❌ / ✅ antes/después).
* **Nivel 3 (Insuficiente / Borrador fuera de catálogo)**: Fragmentos residuales de versiones anteriores (menos de 80 líneas), archivos sin estructura didáctica o borradores no enlazados en `myst.yml` ni en el índice formal.

---

## 2. Métricas Consolidadas del Catálogo

| Bloque / Sección | Total Archivos | Nivel 1 (Conforme) | Nivel 2 (Parcial) | Nivel 3 (Borrador/Insuf.) | Líneas Totales | Estado en `myst.yml` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Bloque 1: Fundamentos** | 11 | 4 (36%) | 7 (64%) | 0 (0%) | 10.467 | 100% en catálogo |
| **Bloque 2: Memoria** | 11 | 5 (45%) | 6 (55%) | 0 (0%) | 16.666 | 100% en catálogo |
| **Bloque 3: Algoritmos y Estructuras** | 20 | 2 (10%) | 7 (35%) | 11 (55%) | 11.238 | 9 en catálogo / 11 huérfanos |
| **Bloque 4: Avanzados** | 19 | 1 (5%) | 5 (26%) | 13 (69%) | 11.398 | 6 en catálogo / 13 huérfanos |
| **Secciones Auxiliares** (`catedra`, `guias`, `manual`, `referencia`, `reglas`) | 52+ | 14 (27%) | 38 (73%) | 0 (0%) | 22.000+ | Heterogéneo (referencia y reglas canónicas) |
| **TOTAL CONSOLIDADO** | **113+** | **26 (23%)** | **63 (56%)** | **24 (21%)** | **~71.700** | — |

---

## 3. Principales Hallazgos Transversales

### A. Apertura obligatoria y contrato inicial (`guia_apuntes.md §1`)
* **Fortaleza**: Los capítulos recién desarrollados (`3A_estructuras_discretas.md`, `9_depuracion.md`, `5B_analisis_estatico.md`, `13E_padding_abi.md`, `8A_compilacion_separada.md`, `6B_busqueda_ordenamiento.md`) cumplen rigurosamente el cuarteto de apertura y declaran explícitamente el público destinatario.
* **Brecha transversal**: El 70% de los capítulos preexistentes carece de la línea formal `> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).`. Algunos capítulos troncales como `4_funciones.md`, `1_modelo_memoria.md` y `2_tad.md` omiten la tripleta completa (`Prerrequisitos`, `Objetivos`, `Comprobación de salida`), comenzando directamente con texto introductorio sin contrato pedagógico previo.

### B. Contraste Pedagógico Antes / Después (`_guia_editorial.md §1`)
* **Fortaleza**: El modelo de pares ❌ (antipatrón o código erróneo) frente a ✅ (idiomático y seguro) demostró máxima claridad conceptual y prevención de defectos.
* **Brecha transversal**: En los bloques 1 y 2 clásicos, los ejemplos suelen presentar directamente la forma canónica sin confrontarla con los errores estudiantiles típicos que la motivan (ejemplo: en `2_punteros.md` falta contrastar desreferencia no inicializada frente a inicialización defensiva con `NULL`; en `3_control_flujo.md` falta contrastar `=` vs `==` en guardas).

### C. Higiene del repositorio y borradores huérfanos
* **Problema crítico**: Existen **24 archivos de borrador** en el árbol de trabajo (`apunte/bloque_3_algoritmos_estructuras/` y `apunte/bloque_4_avanzados/`) que datan de snapshots de septiembre. Tienen entre 12 y 70 líneas, están desconectados del índice (`indice.md`) y ausentes en la tabla de contenidos de `myst.yml`.
* **Riesgo**: Generan fragmentación, colisiones de nombres (ejemplo: `1D_fragmentacion_matrices.md` duplicado con `6D_fragmentacion_matrices.md`) y confusión para los editores.

### D. Enlaces y trazabilidad MyST
* **Fortaleza**: Se eliminaron todos los enlaces rotos (`p1-tools/scripts/verificar_enlaces_md.py` reporta **0 errores** en todo el apunte).
* **Brecha a futuro**: Al reestructurar o renombrar carpetas para reflejar las Unidades del nuevo programa, será necesario coordinar la actualización del catálogo de consignas en `enunciados/temas.yaml` (38 rutas vinculadas).

---

## 4. Estructura de Informes Detallados por Bloque

La auditoría completa se encuentra desglosada en cinco informes específicos por bloque y apunte:

1. [01_bloque_1_fundamentos.md](01_bloque_1_fundamentos.md): Auditoría de los 11 capítulos de la Unidad 1 a la Unidad 5 (bases, gradual, estructuras discretas, control de flujo, funciones, compilación, testing, contratos, compilación separada, makefiles y depuración).
2. [02_bloque_2_memoria.md](02_bloque_2_memoria.md): Auditoría de los 11 capítulos de punteros, modelo de memoria, aritmética, secuencias, archivos de texto, heap, registros y enums.
3. [03_bloque_3_algoritmos_estructuras.md](03_bloque_3_algoritmos_estructuras.md): Auditoría de matrices, TADs, pilas, colas, análisis estático, búsqueda, ordenamiento, complejidad y el destino de los 11 borradores huérfanos.
4. [04_bloque_4_avanzados.md](04_bloque_4_avanzados.md): Auditoría de padding/ABI, punteros a funciones, opacos, bitmaps, recursión avanzada, sockets, hilos y rescate de unions/bitfields a U6.
5. [05_secciones_auxiliares.md](05_secciones_auxiliares.md): Auditoría de alineamiento con el programa en `catedra/`, manuales de herramientas, guías complementarias, referencias rápidas y el catálogo de 176 reglas `0xXXXXh`.

---

## 5. Plan de Remediación Global Priorizado

```mermaid
flowchart TD
    Fase1["Fase I: Estandarización de Aperturas y Contratos (S)"] --> Fase2["Fase II: Incorporación de Contrastes ❌/✅ y Código C11 (M)"]
    Fase2 --> Fase3["Fase III: Saneamiento y Rescate de Borradores Huérfanos (M)"]
    Fase3 --> Fase4["Fase IV: Autoevaluación, Glosarios y Cierre Unificado (L)"]
    Fase4 --> Fase5["Fase V: Sincronización Bidireccional con Banco y Release (S)"]
```

### Fase I: Estandarización de Aperturas y Contratos (Esfuerzo: S — 1 a 2 días)
- Incorporar en los 22 capítulos principales de los Bloques 1 y 2 el bloque normativo de apertura:
  - `> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).`
  - `> **Prerrequisitos**: ...`
  - `> **Objetivos**: ...`
  - `> **Comprobación de salida**: ...`
- Regularizar los metadatos YAML de frontmatter (`title`, `short_title`, `subtitle`) en los 9 capítulos que carecen de subtítulo descriptivo.

### Fase II: Incorporación de Pares Contrastados ❌ / ✅ (Esfuerzo: M — 3 a 4 días)
- Enriquecer los capítulos de conceptos de alta propensión a error (`2_punteros.md`, `3_control_flujo.md`, `4_funciones.md`, `6_aritmetica.md`, `7_estructuras.md`, `1_matrices.md`) con tablas de antes/después y pares de código ejecutable ❌ / ✅ que expliciten el mecanismo causal del fallo.

### Fase III: Saneamiento y Rescate de Borradores Huérfanos (Esfuerzo: M — 2 a 3 días)
- **Rescate de contenido de alto valor a unidades troncales**:
  - Mover y expandir `13D_union.md` y `13F_bitfields.md` integrándolos como secciones formales de la Unidad 6 dentro de `13E_padding_abi.md` o en un capítulo consolidado de tipos avanzados.
  - Integrar `2A_ownership_tads.md` dentro de `2_tad.md` para formalizar la propiedad de la memoria dinámica en tipos abstractos.
  - Fusionar `1A_matrices_dinamicas.md` y `1C_matrices3d.md` en `1_matrices.md`.
- **Purga de residuos**:
  - Eliminar los archivos vacíos o de notas fragmentarias (`13_struct_avanzado.md` de 0 bytes, `1D`/`6D_fragmentacion_matrices.md`, `7E_serializacion.md`, `7F_estructuras_opacas.md`).
  - Actualizar `myst.yml` para reflejar la estructura limpia y definitiva.

### Fase IV: Autoevaluación, Glosarios y Cierres (Esfuerzo: L — 1 semana)
- Completar las secciones de autoevaluación con actividades trazables y soluciones explicadas en los 12 capítulos que actualmente solo listan preguntas conceptuales sin guía de resolución.
- Incorporar glosarios canónicos al pie de los capítulos de memoria y algoritmos (`11_hilos.md`, `12_sockets.md`, `10_api_ingenieria.md`).

### Fase V: Sincronización y Release 2028 (Esfuerzo: S — 1 día)
- Ejecutar `deckard export apunte` desde el repositorio `deckard` para regenerar los bloques «Ejercicios para practicar» en los 39 capítulos vinculados al banco.
- Ejecutar `deckard lint --apunte` para certificar coherencia bidireccional entre teoría y ejercicios prácticos.
- Validación final de compilación MyST y generación de tag anotado de release.
