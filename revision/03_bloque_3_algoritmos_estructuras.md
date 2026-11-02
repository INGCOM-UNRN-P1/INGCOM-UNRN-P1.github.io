# Informe de Editorialización — Bloque 3: Algoritmos y Estructuras

> **Ruta:** `apunte/bloque_3_algoritmos_estructuras/`
> **Unidades cubiertas:** Unidad 7 (Matrices y Memoria Dinámica), Unidad 9 (TADs y Modularización), Unidad 10 (Recursión), Unidad 11 (Complejidad y Búsqueda).
> **Fecha de corte:** 02/11/2026 (Segunda iteración tras remediación)
> **Branch de trabajo:** `next_generation`.

---

## 1. Diagnóstico del Bloque

El Bloque 3 aborda la formalización abstracta y algorítmica de la materia: Tipos de Datos Abstractos (TADs), estructuras lineales de datos (pilas y colas), matrices multidimensionales, diseño por contratos formales, recursividad e inducción, y análisis asintótico de algoritmos.

Tras la remediación:
- **Higiene total:** Se eliminaron los **11 borradores huérfanos** que fragmentaban el catálogo (`1A`, `1B`, `1C`, `1D`, `1E`, `1F`, `2A`, `6A`, `6D`, `7E`, `7F`), limpiando `myst.yml` y el índice principal.
- **Rescate de valor:**
  - La teoría y el código de propiedad de memoria (*ownership*) y destructores atómicos de `2A` se integraron como subsección formal en [`2_tad.md`](../apunte/bloque_3_algoritmos_estructuras/2_tad.md).
  - La síntesis entre matrices bidimensionales contiguas ($O(1)$ reservas) y arreglos de punteros de `1A`, `1B` y `1E` quedó consolidada dentro de [`1_matrices.md`](../apunte/bloque_3_algoritmos_estructuras/1_matrices.md).
  - Se redactó el bloque canónico de glosario al pie de [`3_tad_pilas_colas.md`](../apunte/bloque_3_algoritmos_estructuras/3_tad_pilas_colas.md).
- El **100% de los 9 capítulos** cuenta con apertura obligatoria estandarizada.

---

## 2. Matriz de Estado por Capítulo

| Capítulo | Líneas | Apertura Completa | Pares ❌ / ✅ | Autoevaluación Resuelta | Glosario Canónico | Nivel de Madurez |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_matrices.md` | 1.818 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (16 ejercicios) | ✅ Sí | **Nivel 2+** |
| `2_tad.md` | 2.935 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (18 ejercicios) | ✅ Sí | **Nivel 2+** |
| `3_tad_pilas_colas.md` | 2.032 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (15 ejercicios) | ✅ Sí | **Nivel 2+** |
| `4_testing_avanzado.md` | 468 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (4 ejercicios) | ✅ Sí | **Nivel 2+** |
| `5B_analisis_estatico.md` | 392 | ✅ Sí | ✅ Sí (Aserciones) | ✅ Sí (3 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `5_contratos_formales.md` | 485 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (5 ejercicios) | ✅ Sí | **Nivel 2+** |
| `6B_busqueda_ordenamiento.md` | 462 | ✅ Sí | ✅ Sí (Comparación) | ✅ Sí (3 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `6_complejidad.md` | 2.009 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (14 ejercicios) | ✅ Sí | **Nivel 2+** |
| `7_recursividad_intro.md` | 527 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (5 ejercicios) | ✅ Sí | **Nivel 2+** |
| **TOTAL BLOQUE 3** | **11.128** | **9/9 (100%)** | **2/9 (22%)** | **9/9 (100%)** | **9/9 (100%)** | **2 Conformes / 7 Avanzados** |

---

## 3. Plan de Remediación y Mejoras del Bloque 3

| Prioridad | Capítulo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `7_recursividad_intro.md` | Insertar par contrastado visual ❌ (Fibonacci exponencial $O(2^n)$ con explosión de llamadas redundantes) vs ✅ (Fibonacci lineal iterativo o con recursión de acumulador). | S |
| **Alta** | `2_tad.md` | Incorporar par contrastado entre cliente que accede a campos privados desarmando la abstracción frente al uso exclusivo de la API pública. | S |
| **Media** | `1_matrices.md` | Incorporar par contrastado entre recorrido *column-major* con fallos continuos de caché frente a recorrido secuencial *row-major* alineado a la línea de caché. | S |
| **Media** | `3_tad_pilas_colas.md` | Incorporar par contrastado entre extracción de pila sin verificar subdesbordamiento (*underflow*) frente a guarda previa `pila_vacia`. | S |
| **Baja** | `6_complejidad.md` | Agregar tabla comparativa de tasas de crecimiento $O(1), O(\log n), O(n), O(n \log n), O(n^2), O(2^n)$ con tiempos reales para $n = 10^6$. | S |
