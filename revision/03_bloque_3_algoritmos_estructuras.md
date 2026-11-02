# Informe de Editorialización · Bloque 3: Algoritmos y Estructuras de Datos

> **Ubicación:** `apunte/apunte/bloque_3_algoritmos_estructuras/`  
> **Unidades cubiertas del programa analítico:** Unidad 5 (Calidad de software y contratos), Unidad 6 (Matrices y registros), Unidad 10 (Recursión) y Unidad 11 (Complejidad, búsqueda y ordenamiento).  
> **Criterios de auditoría:** [meta/README.md](../meta/README.md) y [guia_apuntes.md](../meta/guia_apuntes.md).

---

## 1. Cuadro Resumen del Bloque 3

| Archivo | Título del Capítulo | Líneas | Madurez | Estado en TOC | Apertura | Autoeval. | Glosario |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_matrices.md` | Matrices y Arreglos Multidimensionales | 1.818 | Nivel 2 | **Publicado** | Parcial | Sí | Sí |
| `2_tad.md` | Tipos de Datos Abstractos (TAD) | 2.932 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| `3_tad_pilas_colas.md` | TADs Fundamentales: Pilas y Colas | 2.007 | Nivel 2 | **Publicado** | Parcial | Sí | No |
| `4_testing_avanzado.md` | Testing Avanzado y Casos de Borde | 295 | Nivel 2 | **Publicado** | Parcial | Sí | Sí |
| `5_contratos_formales.md` | Contratos Formales y Verificación | 506 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| `5B_analisis_estatico.md` | Calidad de software: análisis estático | 444 | **Nivel 1** | **Publicado** | **Completa** | **Sí** | **Sí** |
| `6_complejidad.md` | Nociones de Complejidad Algorítmica | 2.008 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| `6B_busqueda_ordenamiento.md`| Búsqueda, ordenamiento y medición empírica | 382 | **Nivel 1** | **Publicado** | **Completa** | **Sí** | **Sí** |
| `7_recursividad_intro.md` | Introducción a la Recursión | 701 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| *11 Borradores Huérfanos* | *(Archivos 1A a 1F, 2A, 6A, 6D, 7E, 7F)* | 12 a 73 | **Nivel 3** | **Fuera de TOC** | No | No | No |

* **Total de líneas del bloque:** 11.238 líneas.
* **Distribución de madurez:** 2 capítulos en Nivel 1 (Conforme), 7 capítulos en Nivel 2 (Parcial), 11 archivos en Nivel 3 (Borrador / Insuficiente fuera del TOC).

---

## 2. Auditoría Detallada por Apunte (Capítulos Troncales)

### 1. `1_matrices.md` — Matrices y Arreglos Multidimensionales
* **Propósito pedagógico:** Disposición en memoria por filas (*row-major order*), cálculo de índices bidimensionales planos (`i * COLS + j`), matrices estáticas y matrices de punteros.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público y Comprobación de salida formal.
  - *Desarrollo:* Extenso y profundo (1.818 líneas). Enseña la diferencia entre un bloque contiguo $M \times N$ y un arreglo de punteros a filas fragmentadas en el heap.
  - *Brecha:* No incluye pares contrastados ❌ / ✅ sobre la liberación incompleta de una matriz dinámica de punteros (liberar el vector principal sin liberar antes las filas).
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Absorber el contenido útil del borrador `1A_matrices_dinamicas.md` e insertar pares ❌ / ✅ de liberación correcta.

---

### 2. `2_tad.md` — Tipos de Datos Abstractos (TAD)
* **Propósito pedagógico:** Abstracción de datos, separación interfaz/implementación, invariantes de representación y encapsulamiento.
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Inicia directamente sin Prerrequisitos ni Objetivos formales.
  - *Desarrollo:* Masivo y pedagógicamente muy claro (2.932 líneas). Ejemplifica con el TAD Fracción y TAD Conjunto.
  - *Brecha:* Falta formalizar la propiedad de la memoria (*ownership*): quién es responsable de liberar los elementos insertados en un TAD contenedor (la estructura o el llamador).
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar bloque de apertura formal e incorporar el contenido del borrador `2A_ownership_tads.md` como sección definitiva de ownership.

---

### 3. `3_tad_pilas_colas.md` — TADs Fundamentales: Pilas y Colas
* **Propósito pedagógico:** Estructuras LIFO (Pila) y FIFO (Cola), implementaciones estáticas sobre arreglos circulares e implementaciones dinámicas sobre listas enlazadas.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público y Comprobación de salida.
  - *Desarrollo:* Muy completo (2.007 líneas). Trae diagramas visuales del avance de los punteros `frente` y `fondo`.
  - *Brecha:* Omite la sección de Glosario técnico al cierre.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Estandarizar la apertura y redactar el glosario de términos (LIFO, FIFO, subdesbordamiento, arreglo circular).

---

### 4. `4_testing_avanzado.md` — Testing Avanzado y Casos de Borde
* **Propósito pedagógico:** Partición en clases de equivalencia, análisis de valores límite, pruebas de regresión e inyección de fallos.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos presentes. Falta Público.
  - *Desarrollo:* Conciso y metodológico (295 líneas).
  - *Brecha:* Requiere enlazar con los satélites de la cátedra para testing (`tyrell` para generación de casos y `vassili` para mutación).
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Enlazar con las herramientas de testing avanzado de la materia e incorporar tabla de casos de borde típicos en C.

---

### 5. `5_contratos_formales.md` — Contratos Formales y Verificación
* **Propósito pedagógico:** Especificación formal con ACSL (*ANSI/ISO C Specification Language*), cláusulas `requires`, `ensures`, `assigns` y verificación deductiva con Frama-C.
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Inicia sin bloque normativo.
  - *Desarrollo:* Muy valioso conceptualmente (506 líneas). Demuestra formalmente la búsqueda binaria sin desbordamiento.
  - *Cierre:* Autoevaluación y glosario presentes.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Insertar el bloque de apertura normativo completo y enlazar con el satélite `callahan`.

---

### 6. `5B_analisis_estatico.md` — Calidad de software: análisis estático y estándares
* **Propósito pedagógico:** Banderas de diagnóstico estricto de GCC, analizador profundo `-fanalyzer`, linters `cppcheck` y `gaff`, integración con `make lint` y CI.
* **Evaluación de conformidad:**
  - *Apertura:* **Plenamente conforme**. Declara público, prerrequisitos, 3 objetivos y comprobación de salida con código mínimo ejecutable.
  - *Desarrollo:* Cubre los 19 puntos del programa analítico. Código conforme C11 verificado.
  - *Cierre:* Ejercicios resueltos paso a paso, glosario y tabla de selección de herramientas.
* **Nivel de Madurez:** **Nivel 1 (Madurez Plena)**.
* **Acción de Remediación:** Ninguna pendiente; capítulo de referencia canónica.

---

### 7. `6_complejidad.md` — Nociones de Complejidad Algorítmica
* **Propósito pedagógico:** Modelo RAM de cómputo, conteo de instrucciones primitivas, órdenes asintóticos $\mathcal{O}$, $\Omega$, $\Theta$, jerarquía de complejidad y análisis de bucles.
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Inicia sin el bloque de apertura formal.
  - *Desarrollo:* Muy riguroso matemáticamente (2.008 líneas). Grafica las curvas de crecimiento.
  - *Cierre:* Cuenta con ejercicios y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar e insertar el bloque de apertura reglamentario completo.

---

### 8. `6B_busqueda_ordenamiento.md` — Búsqueda, ordenamiento y medición empírica
* **Propósito pedagógico:** Búsqueda secuencial y binaria, Inserción, Selección y Burbuja con corte, estabilidad, algoritmos in situ, instrumentación y benchmarking frente a $\mathcal{O}(n^2)$.
* **Evaluación de conformidad:**
  - *Apertura:* **Plenamente conforme**. Bloque normativo completo, público, 3 objetivos y código seguro contra desborde aritmético.
  - *Desarrollo:* Cubre los 18 puntos del programa analítico. Medición de alta resolución con `clock_gettime(CLOCK_MONOTONIC)` y validación de cuadruplicación de tiempos.
  - *Cierre:* Ejercicios analíticos de amortización, glosario y tabla comparativa.
* **Nivel de Madurez:** **Nivel 1 (Madurez Plena)**.
* **Acción de Remediación:** Ninguna pendiente; capítulo de referencia canónica.

---

### 9. `7_recursividad_intro.md` — Introducción a la Recursión
* **Propósito pedagógico:** Pensamiento inductivo, caso base vs caso recursivo, crecimiento de marcos en la pila y conversión recursiva a iterativa.
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Inicia directamente con `# Recursividad`.
  - *Desarrollo:* Didáctico y progresivo (701 líneas). Traza el cálculo de factorial y Fibonacci.
  - *Brecha:* No profundiza en la recursión múltiple ni en la explosión exponencial de Fibonacci ingenuo.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar bloque de apertura e insertar contraste ❌ (Fibonacci exponencial sin memoización) frente a ✅ (Fibonacci lineal iterativo/acumulador).

---

## 3. Auditoría de los 11 Borradores Huérfanos Fuera del TOC

| Archivo de Borrador | Líneas | Contenido actual | Veredicto y Plan de Remediación |
| :--- | :---: | :--- | :--- |
| `1A_matrices_dinamicas.md` | 59 | Esbozo de matriz como vector único `malloc(f * c * sizeof(int))` vs punteros a filas. | **Fusionar**: Su contenido ya está cubierto con mayor profundidad en `1_matrices.md`. Fusionar ejemplos y eliminar archivo. |
| `1B_matrices_vla.md` | 16 | Tres párrafos sobre Variable-Length Arrays (VLA) en C99 y su carácter opcional en C11. | **Fusionar**: Mover como recuadro de advertencia `{warning}` en `1_matrices.md` desalentando su uso por riesgo de stack overflow. Eliminar archivo. |
| `1C_matrices3d.md` | 20 | Notas sobre arreglos de tres dimensiones. | **Descartar/Eliminar**: Contenido trivial sin valor pedagógico adicional. |
| `1D_fragmentacion_matrices.md` | 12 | Párrafo duplicado sobre fragmentación de heap al hacer `f` llamadas a `malloc`. | **Eliminar**: Duplicado exacto con `6D_fragmentacion_matrices.md`. |
| `1E_rendimiento_memoria.md` | 29 | Notas sobre recorrido por filas vs por columnas y fallos de caché (*cache misses*). | **Fusionar**: Mover a `1_matrices.md` en la sección de rendimiento y localidad espacial. |
| `1F_seguridad_memoria.md` | 41 | Advertencias sobre desbordamiento de búfer en matrices. | **Fusionar**: Integrar en `1_matrices.md`. |
| `2A_ownership_tads.md` | 73 | Excelente discusión sobre quién libera los elementos de un TAD (`free_fn` o destrucción profunda). | **Rescatar y Fusionar**: Integrar como subsección formal «Propiedad de la memoria (Ownership)» dentro de `2_tad.md`. |
| `6A_localidad_representacion.md` | 36 | Conceptos de localidad espacial y temporal en arreglos contiguos. | **Fusionar**: Integrar en `6_complejidad.md` o en `6B_busqueda_ordenamiento.md`. |
| `6D_fragmentacion_matrices.md` | 14 | Texto idéntico a `1D`. | **Eliminar**: Resíduo duplicado. |
| `7E_serializacion.md` | 12 | Notas sueltas sobre serialización binaria de TADs. | **Eliminar**: Cubierto ampliamente en `4_binarios_archivos.md` y `13E_padding_abi.md`. |
| `7F_estructuras_opacas.md` | 18 | Notas sueltas sobre punteros opacos. | **Eliminar**: Cubierto formalmente en `8A_compilacion_separada.md` y en `bloque_4_avanzados/3_opacos.md`. |

---

## 4. Plan de Remediación del Bloque 3

| Prioridad | Archivo / Tarea | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `2_tad.md` | Redactar bloque de apertura normativo y fusionar la sección de propiedad de memoria de `2A_ownership_tads.md`. | M |
| **Alta** | `1_matrices.md` | Incorporar bloque de apertura formal, integrar el análisis de VLA (`1B`) y localidad de caché (`1E`), y eliminar los borradores `1A, 1B, 1C, 1D, 1E, 1F`. | M |
| **Media** | `5_contratos_formales.md` | Redactar bloque de apertura normativo y comprobación de salida. | S |
| **Media** | `6_complejidad.md` | Redactar bloque de apertura normativo y comprobación de salida. | S |
| **Media** | `7_recursividad_intro.md` | Redactar bloque de apertura e insertar contraste ❌ / ✅ de Fibonacci exponencial vs lineal. | S |
| **Baja** | `3_tad_pilas_colas.md` | Redactar glosario conceptual al pie del capítulo. | S |
| **Baja** | Purga de residuos | Eliminar del repositorio los 5 borradores redundantes (`6D, 7E, 7F, 1C, 6A`). | S |
