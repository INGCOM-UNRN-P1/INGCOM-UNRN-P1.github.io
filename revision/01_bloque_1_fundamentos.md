# Informe de Editorialización · Bloque 1: Fundamentos de Programación y C

> **Ubicación:** `apunte/apunte/bloque_1_fundamentos/`  
> **Unidades cubiertas del programa analítico:** Unidad 1 (Fundamentos, tipos y estructuras discretas), Unidad 2 (Funciones y diseño modular), Unidad 3 (Testing inicial) y Unidad 9 (Compilación y Makefiles).  
> **Criterios de auditoría:** [meta/README.md](../meta/README.md) y [guia_apuntes.md](../meta/guia_apuntes.md).

---

## 1. Cuadro Resumen del Bloque 1

| Archivo | Título del Capítulo | Líneas | Madurez | Apertura | ❌ / ✅ | Autoeval. | Glosario | Resumen |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_base.md` | Fundamentos de Computación y Algoritmos | 1.201 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `2_gradual.md` | Introducción Gradual a C | 1.173 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `3A_estructuras_discretas.md` | Lógica booleana y estructuras discretas en C | 513 | **Nivel 1** | **Completa** | **Sí** | **Sí** | **Sí** | **Sí** |
| `3_control_flujo.md` | Control de Flujo en C | 1.302 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `4_funciones.md` | Funciones y Modularización | 1.696 | Nivel 2 | Incompleta | No | Sí | Sí | Sí |
| `5_compilacion.md` | Compilación y Herramientas | 2.175 | **Nivel 1** | Parcial (sin Público) | No | Sí | Sí | Sí |
| `6_testing_basico.md` | Testing Básico y Aserciones | 414 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `7_contratos_intro.md` | Introducción a Contratos de Funciones | 324 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `8A_compilacion_separada.md` | Compilación separada y bibliotecas | 458 | **Nivel 1** | **Completa** | **Sí** | **Sí** | **Sí** | **Sí** |
| `8_makefiles.md` | Automatización de la Compilación: Makefiles | 374 | Nivel 2 | Parcial (sin Público) | No | Sí | Sí | Sí |
| `9_depuracion.md` | Depuración instrumental con gdb | 555 | **Nivel 1** | **Completa** | **Sí** | **Sí** | **Sí** | **Sí** |

* **Total de líneas del bloque:** 10.467 líneas.
* **Distribución de madurez:** 4 capítulos en Nivel 1 (Conforme), 7 capítulos en Nivel 2 (Parcial), 0 en Nivel 3.

---

## 2. Auditoría Detallada por Apunte

### 1. `1_base.md` — Fundamentos de Computación y Algoritmos
* **Propósito pedagógico:** Nivelación conceptual previa a C; máquinas de Von Neumann, CPU, memoria, algoritmos en pseudocódigo.
* **Evaluación de conformidad:**
  - *Frontmatter:* Correcto (`title`, `short_title`, `subtitle`).
  - *Apertura:* Presenta Prerrequisitos, Objetivos y Comprobación de salida. **Falta:** Declaración formal de `Público: Estudiantes de Programación Estructurada (ciclo 2028).`.
  - *Desarrollo:* Excelente progresión didáctica con diagramas SVG. Emplea pseudocódigo en español estructurado de forma deliberada.
  - *Brecha:* Carece de contrastes antes/después ❌ / ✅ en el trazado de algoritmos (por ejemplo, omitir inicialización de un acumulador en la traza).
  - *Cierre:* Posee autoevaluación amplia y glosario conceptual.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Agregar la línea de Público en la apertura e incorporar una microactividad con un contraejemplo de traza errónea.

---

### 2. `2_gradual.md` — Introducción Gradual a C
* **Propósito pedagógico:** Primer contacto con la sintaxis de C, estructura de `main`, tipos escalares básicos y E/S simple con `printf`/`scanf`.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos bien delimitados. Falta declaración de Público.
  - *Desarrollo:* Código progresivo. Presenta las trampas clásicas de `scanf` con el operador `&`.
  - *Brecha:* Las advertencias sobre omitir el `&` en `scanf` están en párrafos descriptivos pero no formateadas como pares visuales canónicos ❌ / ✅.
  - *Cierre:* Glosario y autoevaluación presentes.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Transformar los recuadros de error de `scanf` en bloques comparativos ❌ (`scanf("%d", num)`) frente a ✅ (`scanf("%d", &num)`).

---

### 3. `3A_estructuras_discretas.md` — Lógica booleana y estructuras discretas en C
* **Propósito pedagógico:** Álgebra de Boole, operadores lógicos y de bits, emulación de compuertas, semisumador y conjuntos con enteros.
* **Evaluación de conformidad:**
  - *Apertura:* **Plenamente conforme**. Declara público, prerrequisitos, 3 objetivos observables, comprobación de salida y código mínimo ejecutable de permisos con bits.
  - *Desarrollo:* Riguroso y formal. Cubre los 20 puntos del programa analítico. Contrastes ❌ / ✅ en simplificación de guardas y operadores `&` vs `&&`.
  - *Cierre:* Ejercicios resueltos con verificación algorítmica, glosario y matriz de correspondencia lógica-bits-conjuntos.
* **Nivel de Madurez:** **Nivel 1 (Madurez Plena)**.
* **Acción de Remediación:** Ninguna pendiente; capítulo de referencia canónica.

---

### 4. `3_control_flujo.md` — Control de Flujo en C
* **Propósito pedagógico:** Ramificaciones condicionales (`if`, `switch`) y lazos (`while`, `for`, `do-while`), control de salto y guardas.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta prerrequisitos y objetivos, pero omite la comprobación de salida formal y la línea de público.
  - *Desarrollo:* Exhaustivo (1.302 líneas). Cubre bucles infinitos, tablas de decisión y sentencias `break`/`continue`.
  - *Brecha:* No incluye la regla canónica de estilo de la cátedra para enumeraciones (`_e`) en los `switch` ni el clásico error de confusión de `=` con `==` en formato de pares contrastados.
  - *Cierre:* Cuenta con ejercicios y glosario.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Sumar la comprobación de salida a la cabecera e incorporar el par ❌ / ✅ del error de asignación dentro del `if`.

---

### 5. `4_funciones.md` — Funciones y Modularización
* **Propósito pedagógico:** Prototipos, parámetros por valor, retorno, ámbito de variables (*scope*), paso de arreglos y modularidad.
* **Evaluación de conformidad:**
  - *Apertura:* **Incompleta**. Inicia directamente con la sección `# Funciones` sin el bloque normativo de Prerrequisitos / Objetivos / Comprobación de salida.
  - *Desarrollo:* Extenso y pedagógico (1.696 líneas). Buenas explicaciones de pasaje por copia frente a punteros simulados.
  - *Brecha:* Ausencia de apertura canónica; falta de pares contrastados sobre funciones que intentan modificar parámetros escalares por valor esperando reflejarlo en el llamador.
  - *Cierre:* Posee autoevaluación y glosario técnico.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Redactar e insertar el bloque de apertura reglamentario completo en el encabezado.

---

### 6. `5_compilacion.md` — Compilación y Herramientas
* **Propósito pedagógico:** Las cuatro fases de la compilación en C (preprocesamiento, compilación, ensamblado, enlazado), GCC, banderas de advertencia y depuración básica.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos presentes. Falta declaración de público.
  - *Desarrollo:* Muy sólido técnicamente (2.175 líneas). Detalla las transformaciones intermedias (`.i`, `.s`, `.o`) con comandos exactos.
  - *Cierre:* Completo con ejercicios de inspección de fases y glosario.
* **Nivel de Madurez:** **Nivel 1 (Conforme con observación menor)**.
* **Acción de Remediación:** Agregar la línea de Público en la apertura.

---

### 7. `6_testing_basico.md` — Testing Básico y Aserciones
* **Propósito pedagógico:** Aserciones con `assert.h`, diseño de casos de prueba elementales, oráculos de salida y límites del testing ingenuo.
* **Evaluación de conformidad:**
  - *Apertura:* Presenta Prerrequisitos y Objetivos. Falta Público y Comprobación de salida explícita.
  - *Desarrollo:* Breve y directo (414 líneas).
  - *Brecha:* No introduce formalmente el framework de pruebas de la cátedra (`p1_test` / `treadstone`), limitándose exclusivamente a `assert.h` de la biblioteca estándar.
  - *Cierre:* Actividades prácticas presentes.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Enlazar con el manual de `treadstone` e incluir un contraste ❌ (`assert(f() == 1)` que aborta sin mensaje) vs ✅ (`P1_ASSERT_EQUAL`).

---

### 8. `7_contratos_intro.md` — Introducción a Contratos de Funciones
* **Propósito pedagógico:** Diseño por contrato (*DbC*), precondiciones, postcondiciones e invariantes; aserciones defensivas.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos delimitados. Falta Público.
  - *Desarrollo:* Buen marco conceptual (324 líneas). Conecta adecuadamente con la verificación formal.
  - *Brecha:* Requiere mayor cantidad de ejemplos de código ejecutable que muestren la comprobación en tiempo de ejecución de precondiciones.
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Regularizar apertura e incluir pares ❌ / ✅ de funciones con y sin validación de contrato.

---

### 9. `8A_compilacion_separada.md` — Compilación separada y bibliotecas
* **Propósito pedagógico:** Unidades de traducción, cabeceras, guardas, tipos opacos, `extern`/`static`, símbolos con `nm`, bibliotecas estáticas (`.a`) con `ar` y arquitectura del TPI.
* **Evaluación de conformidad:**
  - *Apertura:* **Plenamente conforme**. Bloque normativo completo, público, 3 objetivos, comprobación de salida y árbol de proyecto mínimo.
  - *Desarrollo:* Cubre los 21 puntos del programa analítico. Código compilable verificado con GCC 16 y Makefiles completos.
  - *Cierre:* Ejercicios resueltos paso a paso, glosario y tabla de flujo de comandos.
* **Nivel de Madurez:** **Nivel 1 (Madurez Plena)**.
* **Acción de Remediación:** Ninguna pendiente; capítulo de referencia canónica.

---

### 10. `8_makefiles.md` — Automatización de la Compilación: Makefiles
* **Propósito pedagógico:** Sintaxis de Make, reglas, objetivos, dependencias, variables automáticas (`$@`, `$^`, `$<`), objetivos `.PHONY` y compilación incremental.
* **Evaluación de conformidad:**
  - *Apertura:* Prerrequisitos y objetivos presentes. Falta Público.
  - *Desarrollo:* Claro y bien secuenciado (374 líneas).
  - *Brecha:* No menciona las convenciones de extensión de la cátedra (`-include local.mk` y `-include dredd.mk` consolidadas en la Ola 30).
* **Nivel de Madurez:** **Nivel 2 (Parcial)**.
* **Acción de Remediación:** Agregar la referencia a la inclusión de `dredd.mk` y `local.mk` como mecanismo de extensibilidad de Makefiles de cátedra.

---

### 11. `9_depuracion.md` — Depuración instrumental con gdb
* **Propósito pedagógico:** Depuración sin `printf`, breakpoints condicionales, inspección de memoria cruda, navegación de pila con `backtrace`, diagnóstico de `SIGSEGV` y core dumps.
* **Evaluación de conformidad:**
  - *Apertura:* **Plenamente conforme**. Bloque normativo completo con Público, 3 objetivos observables, comprobación de salida y ejemplo inicial con defecto deliberado.
  - *Desarrollo:* Cubre los 27 puntos del programa analítico. Comandos explicados con sus salidas de terminal reales.
  - *Cierre:* Tres ejercicios de autoevaluación con trazas de GDB comentadas, glosario DWARF/marcos y tabla de atajos.
* **Nivel de Madurez:** **Nivel 1 (Madurez Plena)**.
* **Acción de Remediación:** Ninguna pendiente; capítulo de referencia canónica.

---

## 3. Plan de Remediación del Bloque 1

| Prioridad | Capítulo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `4_funciones.md` | Redactar bloque de apertura obligatorio (`Público`, `Prerrequisitos`, `Objetivos`, `Comprobación de salida`) e insertar al inicio. | S |
| **Media** | `2_gradual.md` | Transformar advertencias de `scanf` en bloques de pares contrastados ❌ / ✅. | S |
| **Media** | `3_control_flujo.md` | Incorporar comprobación de salida formal y pares ❌ / ✅ del error de asignación dentro de la condición. | S |
| **Media** | `6_testing_basico.md` | Conectar conceptualmente con el framework `p1_test` de la cátedra y agregar contrastes con aserciones enriquecidas. | S |
| **Baja** | `8_makefiles.md` | Incorporar notas sobre `-include local.mk` y ganchos docentes de corrección (`dredd.mk`). | S |
| **Baja** | Todos (7 caps) | Estandarizar la línea `> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).` en las aperturas. | S |
