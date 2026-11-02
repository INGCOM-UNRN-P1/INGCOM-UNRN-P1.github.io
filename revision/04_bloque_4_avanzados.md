# Informe de Editorialización · Bloque 4: Temas Avanzados y Extensiones

> **Ubicación:** `apunte/apunte/bloque_4_avanzados/`  
> **Encuadre académico:** Contenidos de profundización técnica, extensiones electivas y materias subsiguientes (Sistemas Operativos, Redes, Arquitectura). Unidad 6 (Padding y ABI), Unidad 8 (Persistencia binaria) y Unidad 10 (Recursión avanzada).  
> **Criterios de auditoría:** [meta/README.md](../meta/README.md) y [guia_apuntes.md](../meta/guia_apuntes.md).

---

## 1. Cuadro Resumen del Bloque 4

| Archivo | Título del Capítulo | Líneas | Madurez | Estado en TOC | Apertura | Autoeval. | Glosario |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `13E_padding_abi.md` | Alineamiento, padding y empaquetado | 428 | **Nivel 1** | **Publicado** | **Completa** | **Sí** | **Sí** |
| `2_punteros_funciones.md` | Punteros a Funciones y Callbacks | 714 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| `3_opacos.md` | Encapsulamiento y Tipos Opacos | 1.833 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| `4_binarios_archivos.md` | Archivos Binarios y Serialización | 442 | Nivel 3 | **Publicado** | Incompleta | No | No |
| `5_binarios_bitwise.md` | Operaciones a Nivel de Bits | 1.558 | Nivel 2 | **Publicado** | Parcial | Sí | Sí |
| `6_bitmaps.md` | Procesamiento de Imágenes BMP | 504 | Nivel 3 | **Publicado** | Incompleta | No | No |
| `7_recursividad_avanzada.md` | Recursión con Backtracking | 710 | Nivel 2 | **Publicado** | Incompleta | Sí | Sí |
| `8_idiomatico.md` | C Idiomático y Patrones de Diseño | 1.477 | Nivel 3 | **Publicado** | Incompleta | No | Sí |
| `9_api_diseno.md` | Diseño de APIs y Bibliotecas | 1.128 | Nivel 3 | **Publicado** | Incompleta | Sí | No |
| `10_api_ingenieria.md` | Ingeniería de Software en C | 1.288 | Nivel 3 | **Publicado** | Incompleta | Sí | No |
| `11_hilos.md` | Concurrencia e Hilos con POSIX Threads | 1.908 | Nivel 2 | **Publicado** | Parcial | Sí | No |
| `12_sockets.md` | Programación de Red con Sockets Berkeley | 2.034 | Nivel 3 | **Publicado** | Incompleta | Sí | No |
| *7 Borradores Huérfanos* | *(1, 13, 13B, 13C, 13D, 13F, 14A)* | 0 a 112 | **Nivel 3** | **Fuera de TOC** | No | No | No |

* **Total de líneas del bloque:** 11.398 líneas.
* **Distribución de madurez:** 1 capítulo en Nivel 1 (Conforme), 5 capítulos en Nivel 2 (Parcial), 13 archivos en Nivel 3 (Insuficiente o Borradores huérfanos).

---

## 2. Auditoría Detallada por Apunte (Capítulos en Catálogo)

### 1. `13E_padding_abi.md` — Alineamiento, padding y empaquetado
* **Propósito pedagógico:** Disposición física de structs en memoria, alineamiento natural de hardware, padding intermedio/final, directivas `packed`, campos de bits, ABI y prohibición del volcado crudo.
* **Evaluación de conformidad:**
  - *Apertura:* **Plenamente conforme**. Declara público, prerrequisitos, 3 objetivos observables, comprobación de salida y ejemplo inicial ejecutable.
  - *Desarrollo:* Riguroso y cuantitativo (428 líneas). Demuestra el ahorro del 50% de memoria al reordenar campos en x86-64.
  - *Cierre:* Ejercicios resueltos de cálculo manual y medición empírica con `offsetof`, glosario y tabla de decisiones.
* **Nivel de Madurez:** **Nivel 1 (Madurez Plena)**.
* **Acción de Remediación:** Ninguna pendiente; capítulo de referencia canónica.

---

### 2. `2_punteros_funciones.md` — Punteros a Funciones y Callbacks
* **Propósito pedagógico:** Sintaxis de punteros a función, tablas de salto (*jump tables*), callbacks, ordenamiento genérico con `qsort` y predicados.
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Carece del bloque normativo de apertura.
  - *Desarrollo:* Muy didáctico (714 líneas). Enseña a descifrar la sintaxis compleja `int (*fn)(int, int)`.
  - *Cierre:* Cuenta con ejercicios y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar e incorporar el bloque de apertura normativo (`Público`, `Prerrequisitos`, `Objetivos`, `Comprobación de salida`).

---

### 3. `3_opacos.md` — Encapsulamiento y Tipos Opacos
* **Propósito pedagógico:** Ocultamiento radical de implementación mediante punteros incompletos (`typedef struct tda tda_t;`), constructores, destructores y aislamiento de dependencias.
* **Evaluación de conformidad:**
  - *Apertura:* Incompleta. Inicia directamente sin Prerrequisitos ni Objetivos formales.
  - *Desarrollo:* Muy extenso y detallado (1.833 líneas). Contiene pares contrastados ❌ (cliente accediendo a campos internos) frente a ✅ (cliente consumiendo la API de funciones).
  - *Cierre:* Presenta ejercicios y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar e insertar el bloque de apertura reglamentario.

---

### 4. `4_binarios_archivos.md` — Archivos Binarios y Serialización
* **Propósito pedagógico:** Modo binario (`"rb"`, `"wb"`), lectura/escritura con `fread` y `fwrite`, navegación posicional con `fseek`/`ftell` y serialización campo por campo.
* **Evaluación de conformidad:**
  - *Apertura:* Incompleta.
  - *Desarrollo:* Breve (442 líneas). Explica la diferencia entre representación ASCII (`12345` como 5 caracteres de texto) y binaria (4 bytes de entero).
  - *Brecha:* Carece de autoevaluación formal y de glosario al pie. No advierte con suficiente contundencia los peligros del volcado crudo de punteros a disco.
* **Nivel de Madurez:** **Nivel 3 (Insuficiente)**.
* **Acción de Remediación:** Redactar apertura, incorporar contraste ❌ (guardar structs con punteros internos a disco) vs ✅ (serialización profunda) y redactar autoevaluación y glosario.

---

### 5. `5_binarios_bitwise.md` — Operaciones a Nivel de Bits
* **Propósito pedagógico:** Manipulación avanzada de registros, máscaras, banderas y criptografía elemental (cifrado XOR).
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público y Comprobación de salida.
  - *Desarrollo:* Muy exhaustivo (1.558 líneas). Complementa la teoría básica de `3A_estructuras_discretas.md` con aplicaciones prácticas de hardware.
  - *Cierre:* Posee autoevaluación y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Estandarizar la apertura y enlazar bidireccionalmente con `3A_estructuras_discretas.md`.

---

### 6. `6_bitmaps.md` — Procesamiento de Imágenes BMP
* **Propósito pedagógico:** Aplicación integradora de lectura binaria, estructuras empaquetadas, alineamiento de filas a múltiplos de 4 bytes (*stride padding*) y transformación de píxeles.
* **Evaluación de conformidad:**
  - *Apertura:* Incompleta.
  - *Desarrollo:* Ejercicio práctico muy valioso para el estudiante (504 líneas).
  - *Brecha:* Omite autoevaluación, glosario y la justificación formal del empaquetado de cabeceras BMP (`BITMAPFILEHEADER`).
* **Nivel de Madurez:** **Nivel 3 (Insuficiente)**.
* **Acción de Remediación:** Redactar apertura reglamentaria, incorporar autoevaluación con filtros de imagen (escala de grises, inversión) y glosario de términos.

---

### 7. `7_recursividad_avanzada.md` — Recursión con Backtracking
* **Propósito pedagógico:** Búsqueda exhaustiva sistemática, árboles de decisión, poda de ramas (*pruning*) y problemas clásicos (laberinto, N reinas, suma de subconjuntos).
* **Evaluación de conformidad:**
  - *Apertura:* Incompleta.
  - *Desarrollo:* Muy pedagógico y claro (710 líneas). Ilustra el avance y retroceso en el árbol de llamadas.
  - *Cierre:* Cuenta con ejercicios y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar bloque de apertura formal y comprobación de salida.

---

### 8. `8_idiomatico.md` a `10_api_ingenieria.md` — C Idiomático y Diseño de APIs
* **Propósito pedagógico:** Convenciones de código maduro, gestión de errores con códigos de retorno frente a variables `errno`, diseño de cabeceras estables y versionado semántico.
* **Evaluación de conformidad:**
  - *Estado:* Capítulos conceptuales extensos (1.100 a 1.400 líneas cada uno).
  - *Brecha:* Fueron redactados como ensayos técnicos más que como apuntes docentes interactivos: carecen de comprobaciones de salida observables, ejemplos mínimos aislados y glosarios estructurados.
* **Nivel de Madurez:** **Nivel 3 (Requiere reestructuración pedagógica)**.
* **Acción de Remediación:** Adaptar a la plantilla de [guia_apuntes.md](../meta/guia_apuntes.md), incorporando aperturas normativas y autoevaluaciones con rúbrica.

---

### 9. `11_hilos.md` y `12_sockets.md` — Concurrencia y Redes
* **Propósito pedagógico:** Introducción opcional a programación multihilo (`pthread_create`, mutex, condiciones de carrera) y sockets TCP cliente/servidor.
* **Evaluación de conformidad:**
  - *Estado:* Ambos capítulos son muy extensos (alrededor de 2.000 líneas cada uno).
  - *Encuadre:* El nuevo programa analítico 2028 no incluye hilos ni sockets como contenidos obligatorios de Programación Estructurada; corresponden a asignaturas subsiguientes.
  - *Brecha:* `12_sockets.md` carece de apertura y de glosario.
* **Nivel de Madurez:** **Nivel 2 (`11_hilos.md`) / Nivel 3 (`12_sockets.md`)**.
* **Acción de Remediación:** Documentar explícitamente en su encabezado que constituyen **lecturas electivas y de ampliación fuera del programa de examen**, completando su apertura y glosario.

---

## 3. Auditoría de los 7 Borradores Huérfanos Fuera del TOC

| Archivo de Borrador | Líneas | Contenido actual | Veredicto y Plan de Remediación |
| :--- | :---: | :--- | :--- |
| `1_indice_avanzados.md` | 57 | Índice residual de la versión vieja del apunte (Bloque 4 antiguo). | **Eliminar**: Desactualizado; la navegación oficial está centralizada en `apunte/indice.md` y `myst.yml`. |
| `13_struct_avanzado.md` | **0** | Archivo completamente vacío (0 bytes). | **Eliminar inmediatamente**: Basura residual del repositorio. |
| `13B_serializacion.md` | 13 | Tres líneas sobre serialización manual de campos. | **Eliminar**: Cubierto exhaustivamente en `4_binarios_archivos.md` y `13E_padding_abi.md`. |
| `13C_estructuras_opacas.md` | 14 | Fragmento mínimo de notas. | **Eliminar**: Duplicado innecesario de `3_opacos.md`. |
| `13D_union.md` | 31 | Sintaxis y modelo de memoria de `union` (compartir el mismo espacio de memoria para distintos tipos). | **Rescatar y Fusionar**: Expandir e integrar como subsección formal en la Unidad 6 (`13E_padding_abi.md`) o como capítulo propio breve `13D_uniones.md`. |
| `13F_bitfields.md` | 13 | Sintaxis básica de campos de bits (`int b : 1;`). | **Fusionar**: Ya fue integrado conceptualmente en `13E_padding_abi.md`. Eliminar borrador. |
| `14A_enums_avanzados.md` | 112 | Enumeraciones como máquinas de estados y banderas con bits. | **Fusionar**: Mover ejemplos útiles a `bloque_2_memoria/11_enums.md` y eliminar archivo. |

---

## 4. Plan de Remediación del Bloque 4

| Prioridad | Archivo / Tarea | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | Purga de archivos vacíos | Eliminar inmediatamente `13_struct_avanzado.md` (0 bytes), `1_indice_avanzados.md`, `13B` y `13C`. | S |
| **Alta** | `13D_union.md` | Rescatar e integrar la teoría de `union` (tipo suma, reinterpretación de bits y discriminadores) dentro de la Unidad 6. | M |
| **Media** | `4_binarios_archivos.md` | Redactar bloque de apertura normativo, autoevaluación y glosario; contrastar serialización campo a campo vs volcado crudo. | M |
| **Media** | `6_bitmaps.md` | Redactar apertura, autoevaluación y glosario; explicar el cálculo de relleno de fila (`stride padding`). | M |
| **Baja** | `2_punteros_funciones.md` | Redactar bloque de apertura reglamentario. | S |
| **Baja** | `11_hilos` y `12_sockets` | Agregar advertencia de contenido electivo fuera de programa analítico y regularizar aperturas. | S |
