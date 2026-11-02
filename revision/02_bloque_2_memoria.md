# Informe de Editorialización · Bloque 2: Modelo de Memoria y Punteros

> **Ubicación:** `apunte/apunte/bloque_2_memoria/`  
> **Unidades cubiertas del programa analítico:** Unidad 3 (Punteros y memoria), Unidad 4 (Aritmética y secuencias), Unidad 6 (Registros y tipos de usuario), Unidad 7 (Memoria dinámica) y Unidad 8 (Archivos de texto).  
> **Criterios de auditoría:** [meta/README.md](../meta/README.md) y [guia_apuntes.md](../meta/guia_apuntes.md).

---

## 1. Cuadro Resumen del Bloque 2

| Archivo | Título del Capítulo | Líneas | Madurez | Apertura | ❌ / ✅ | Autoeval. | Glosario | Resumen |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_modelo_memoria.md` | Modelo de Memoria en C | 2.199 | Nivel 2 | Incompleta | No | Sí | Sí | Sí |
| `2_punteros.md` | Punteros y Direcciones de Memoria | 2.028 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `3_secuencias.md` | Cadenas de Caracteres y Secuencias | 1.714 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `4_archivos_texto.md` | Archivos de Texto y Flujos de E/S | 2.169 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `5_memoria_dinamica.md` | Gestión de Memoria Dinámica | 2.519 | **Nivel 1** | Parcial (sin Público) | No | Sí | Sí | Sí |
| `6_aritmetica.md` | Aritmética de Punteros | 1.973 | **Nivel 1** | Parcial (sin Público) | No | Sí | Sí | Sí |
| `7_estructuras.md` | Estructuras y Registros | 2.508 | **Nivel 1** | Parcial (sin Público) | No | Sí | Sí | Sí |
| `8_numeros.md` | Representación Numérica y Precisión | 440 | **Nivel 1** | Parcial (sin Público) | No | Sí | Sí | Sí |
| `9_casts.md` | Conversiones de Tipos y Casts | 417 | **Nivel 1** | Parcial (sin Público) | No | Sí | Sí | Sí |
| `10_alias_tipos.md` | Definición de Tipos con typedef | 398 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `11_enums.md` | Tipos Enumerados | 497 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |

* **Total de líneas del bloque:** 16.666 líneas de profundidad conceptual alta.
* **Distribución de madurez:** 5 capítulos en Nivel 1 (Conforme con observaciones menores de apertura), 6 capítulos en Nivel 2 (Parcial), 0 en Nivel 3.

---

## 2. Auditoría Detallada por Apunte

### 1. `1_modelo_memoria.md` — Modelo de Memoria en C
* **Propósito pedagógico:** Segmentos del espacio de direcciones virtual: texto (*code/text*), datos inicializados (`.data`), datos no inicializados (`.bss`), pila (*stack*) y montículo (*heap*).
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Inicia directamente con `# Modelo de Memoria en C` sin bloque de Prerrequisitos, Objetivos ni Comprobación de salida.
  - *Desarrollo:* Contenido excelente y riguroso (2.199 líneas) con diagramas SVG que ilustran la dirección de crecimiento de la pila frente al heap.
  - *Brecha:* No contrasta el ciclo de vida de variables locales que desaparecen al retornar con la persistencia en el heap.
  - *Cierre:* Posee autoevaluación amplia y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar e insertar el bloque de apertura reglamentario completo.

---

### 2. `2_punteros.md` — Punteros y Direcciones de Memoria
* **Propósito pedagógico:** Operadores de dirección (`&`) y desreferencia (`*`), punteros nulos (`NULL`), punteros genéricos (`void *`) y pasaje de parámetros por referencia.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos presentes. Falta Público y Comprobación de salida explícita.
  - *Desarrollo:* Masivo y pedagógicamente detallado (2.028 líneas). Enseña el operador `*` en declaración vs. en expresión.
  - *Brecha:* Faltan pares contrastados ❌ / ✅ de los dos errores más comunes: desreferenciar punteros sin inicializar (basura de la pila) y desreferenciar punteros nulos.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Incorporar pares ❌ / ✅ con código C11 contrastado y comprobación de salida en el encabezado.

---

### 3. `3_secuencias.md` — Cadenas de Caracteres y Secuencias
* **Propósito pedagógico:** Arreglos de caracteres, terminador nulo (`'\0'`), literales de cadena en memoria de solo lectura, funciones de `<string.h>` y desbordamiento de búfer.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos delimitados. Falta Público.
  - *Desarrollo:* Profundo (1.714 líneas). Trata las vulnerabilidades de `strcpy` y `gets` (retirada en C11).
  - *Brecha:* Debe insistir con contrastes visuales ❌ (`strcpy`) frente a ✅ (`snprintf` o `strncpy` con forzado de `'\0'`).
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Estandarizar la cabecera e incorporar tabla comparativa de funciones seguras vs inseguras de `<string.h>`.

---

### 4. `4_archivos_texto.md` — Archivos de Texto y Flujos de E/S
* **Propósito pedagógico:** Flujos estándar (`stdin`, `stdout`, `stderr`), `FILE *`, `fopen`, `fclose`, lectura línea por línea con `fgets` y formateo con `fprintf`/`fscanf`.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público.
  - *Desarrollo:* Muy completo (2.169 líneas). Explica el búfer de E/S del sistema operativo y la detección de `EOF`.
  - *Brecha:* Falta el contraste ❌ / ✅ de olvidar verificar el retorno de `fopen` antes de operar con el puntero a archivo.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Regularizar apertura e incluir el patrón canónico de verificación de apertura de archivos.

---

### 5. `5_memoria_dinamica.md` — Gestión de Memoria Dinámica
* **Propósito pedagógico:** Reserva en el heap con `malloc`, `calloc`, `realloc`, liberación con `free`, detección de fugas, punteros colgantes (*dangling pointers*) y doble liberación.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos completos. Falta Público.
  - *Desarrollo:* Capítulo modelo de alta calidad (2.519 líneas). Contiene 9 bloques de código C verificables.
  - *Cierre:* Autoevaluación excelente con ejercicios prácticos y glosario exhaustivo.
* **Nivel de Madurez:** **Nivel 1 (Conforme con observación menor)**.
* **Acción de Remediación:** Agregar la línea de Público en la apertura y enlazar con el satélite `bishop`.

---

### 6. `6_aritmetica.md` — Aritmética de Punteros
* **Propósito pedagógico:** Desplazamiento por tamaño de tipo base (`ptr + 1`), resta de punteros (`ptrdiff_t`), indexación como sintaxis alternativa (`*(p + i) == p[i]`) y límites del estándar.
* **Evaluación de conformidad:**
  - *Apertura:* Bien estructurada. Falta Público.
  - *Desarrollo:* Muy minucioso (1.973 líneas). Trata el comportamiento indefinido al rebasar el puntero «uno más allá del final» (*one-past-the-end*).
  - *Cierre:* Posee autoevaluación y glosario.
* **Nivel de Madurez:** **Nivel 1 (Conforme con observación menor)**.
* **Acción de Remediación:** Incorporar declaración de público e ilustrar con diagramas de memoria el cálculo de `ptrdiff_t`.

---

### 7. `7_estructuras.md` — Estructuras y Registros
* **Propósito pedagógico:** Tipos compuestos con `struct`, operador punto (`.`), operador flecha (`->`), paso de estructuras por valor vs referencia y asignación directa de registros.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos presentes. Falta Público.
  - *Desarrollo:* Excelente desarrollo (2.508 líneas). Complementa perfectamente con el capítulo de empaquetado.
  - *Cierre:* Completo y conforme.
* **Nivel de Madurez:** **Nivel 1 (Conforme con observación menor)**.
* **Acción de Remediación:** Agregar la línea de Público y enlazar cruzadamente con [13E_padding_abi.md](../apunte/bloque_4_avanzados/13E_padding_abi.md).

---

### 8. `8_numeros.md` — Representación Numérica y Precisión
* **Propósito pedagógico:** Enteros con signo (complemento a dos), enteros sin signo (aritmética modular), punto flotante IEEE 754, desbordamiento (*overflow*) y pérdida de precisión.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público.
  - *Desarrollo:* Preciso y matemático (440 líneas). Enseña por qué `0.1 + 0.2 != 0.3` en coma flotante.
  - *Cierre:* Completo.
* **Nivel de Madurez:** **Nivel 1 (Conforme con observación menor)**.
* **Acción de Remediación:** Agregar declaración de público e incorporar el satélite `kane` de la cátedra para visualización de bits.

---

### 9. `9_casts.md` — Conversiones de Tipos y Casts
* **Propósito pedagógico:** Promociones enteras implícitas, conversiones aritméticas usuales, conversiones explícitas (*casts*) y riesgos de aliasing estricto (*strict aliasing*).
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público.
  - *Desarrollo:* Conciso y sólido (417 líneas). Explica por qué castear el retorno de `malloc` es un antipatrón en C.
  - *Cierre:* Completo.
* **Nivel de Madurez:** **Nivel 1 (Conforme con observación menor)**.
* **Acción de Remediación:** Agregar declaración de público y par ❌ (`int *p = (int *)malloc(...)`) frente a ✅ (`int *p = malloc(...)`).

---

### 10. `10_alias_tipos.md` — Definición de Tipos con typedef
* **Propósito pedagógico:** Alias de tipos primitivos, punteros a funciones y estructuras; convención de cátedra de sufijo `_t`.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos delimitados. Falta Público.
  - *Desarrollo:* Claro (398 líneas).
  - *Brecha:* No distingue con suficiente énfasis la diferencia entre crear un alias (`typedef`) y definir un tipo nuevo en el sistema de tipos.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Enlazar con la regla canónica `0x3004h` e incorporar la regla de no ofuscar punteros detrás de un `typedef`.

---

### 11. `11_enums.md` — Tipos Enumerados
* **Propósito pedagógico:** Definición de constantes enteras con nombre, alcance de los identificadores, asignación automática de valores y regla canónica de sufijo `_e`.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público.
  - *Desarrollo:* Saneado en la Ola 31 con el sufijo canónico `_e` (497 líneas).
  - *Brecha:* Falta contrastar el uso de `enum` como generador de constantes en tiempo de compilación frente a `#define`.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Regularizar apertura e incorporar par contrastado de constantes con `enum` vs `#define` sin tipo.

---

## 3. Plan de Remediación del Bloque 2

| Prioridad | Capítulo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `1_modelo_memoria.md` | Redactar bloque de apertura obligatorio (`Público`, `Prerrequisitos`, `Objetivos`, `Comprobación de salida`) e insertar al inicio. | S |
| **Media** | `2_punteros.md` | Agregar comprobación de salida e incorporar pares ❌ / ✅ de punteros sin inicializar y punteros nulos. | S |
| **Media** | `3_secuencias.md` | Incorporar pares contrastados ❌ (`strcpy`) frente a ✅ (`snprintf`) y riesgos de omisión del `'\0'`. | S |
| **Media** | `4_archivos_texto.md` | Incorporar par ❌ / ✅ de verificación del retorno de `fopen` y cierre defensivo con `fclose`. | S |
| **Baja** | `10_alias_tipos.md` | Agregar par contrastado sobre el antipatrón de ocultar punteros tras `typedef` (`AP-0x2001h`). | S |
| **Baja** | Todos (11 caps) | Estandarizar la línea `> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).` en las aperturas. | S |
