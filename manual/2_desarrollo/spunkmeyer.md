---
title: "Manual de Referencia: spunkmeyer"
subtitle: "Spunkmeyer — Detector de Antipatrones de Programación y Vicios Didácticos en C"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-spunkmeyer)=
# Spunkmeyer — Detector de Antipatrones de Programación y Vicios Didácticos en C

:::{note} Resumen Técnico del Satélite

**Versión documentada:** `2027-A.0` (`2026-12-02`)

**Rol en el ecosistema:** Detección estática mediante Tree-Sitter AST de 68 antipatrones didácticos (con alias hasta `AP081`) y vicios de programación típicos en estudiantes: casteo innecesario de `malloc()`, lazos `while (!feof(f))`, comparaciones redundantes `if (cond == true)`, punteros a variables locales devueltos desde el stack, `srand()` en un lazo (`AP078`), `EOF` en `char` (`AP080`) y comparaciones encadenadas `a < b < c` (`AP081`).

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-spunkmeyer-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`spunkmeyer`** forma parte del ecosistema oficial de software de la cátedra de Programación 1 (UNRN). Su diseño sigue principios pedagógicos rigurosos:

1. **Evidencia Técnica Directa**: Todo diagnóstico se fundamenta en la norma ISO C (C11/C23), en el modelo de memoria de la arquitectura Von Neumann o en contratos de interfaz formalizados.
2. **Acción Correctiva Concreta**: Cada advertencia incluye la prescripción técnica inmediata y el contraste entre código incorrecto y código idiomático.
3. **Autonomía del Estudiante**: Facilita la autoevaluación local en la terminal antes de la entrega final del trabajo práctico.
4. **Objetividad Docente**: Estandariza la corrección automática removiendo discrepancias subjetivas en la evaluación de calidad de código.

---

(manual-spunkmeyer-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

`spunkmeyer` **no requiere binarios externos** (ni `gcc`, ni `clang`, ni `valgrind`). Solo necesita **Python $\ge 3.11$**; los paquetes `tree-sitter` y `tree-sitter-c` se instalan automáticamente como dependencias Python con wheels precompilados.

::::
<!-- {important} -->

### 2.1 Requisitos Previos del Sistema

Verificá contar con Python $\ge 3.11$ y `uv` (o `pip`/`pipx`) según tu sistema operativo:

::::{tab-set}

:::{tab-item} Ubuntu / Debian

```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    python3 \
    python3-venv
```

:::

:::{tab-item} Arch Linux / Manjaro

```{code-block} bash
:linenos:
sudo pacman -S --needed \
    python \
    uv
```

:::

:::{tab-item} Fedora / RHEL

```{code-block} bash
:linenos:
sudo dnf install -y \
    python3 \
    python3-pip
```

:::

:::{tab-item} macOS (Homebrew)

```{code-block} bash
brew install python uv
```

:::

:::{tab-item} Windows (WSL2 / PowerShell)

```{code-block} bash
# En WSL2 (Ubuntu): usá los paquetes de Ubuntu/Debian arriba.
# En Windows nativo (PowerShell): instalá Python >= 3.11 y uv:
winget install --id Python.Python.3.12 -e
winget install --id astral-sh.uv -e
```

:::

::::

---

### 2.2 Métodos de Instalación de `spunkmeyer`

Podés instalar `spunkmeyer` (`2027-A.0`) directamente desde el repositorio oficial de la cátedra:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

```{code-block} bash
# Instalación aislada de alta velocidad desde el repositorio oficial:
uv tool install git+https://github.com/INGCOM-UNRN-P1/spunkmeyer
```

:::

:::{tab-item} pip / venv

```{code-block} bash
# Crear y activar un entorno virtual (Python >= 3.11)
python3 -m venv .venv
source .venv/bin/activate

# Instalar desde el repositorio oficial
pip install git+https://github.com/INGCOM-UNRN-P1/spunkmeyer
```

:::

:::{tab-item} pipx

```{code-block} bash
# Instalación global aislada en tu PATH
pipx install git+https://github.com/INGCOM-UNRN-P1/spunkmeyer
```

:::

::::

---

### 2.3 Autocompletado en la Shell

La interfaz CLI de `spunkmeyer` cuenta con autocompletado nativo para comandos, flags y archivos. Para configurarlo permanentemente en tu shell:

```{code-block} bash
# Configuración automática en Bash / Zsh / Fish
spunkmeyer --install-completion

# Recargá tu terminal o ejecutá:
source ~/.bashrc  # o ~/.zshrc
```
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Ejecutá el subcomando `doctor` para auditar el estado del analizador sintáctico y dependencias:

```{code-block} bash
spunkmeyer doctor
```
<!-- {code-block} bash -->

Comprobaciones ejecutadas por el diagnóstico:
- **Parser Tree-Sitter C**: Valida que la gramática C AST (`tree-sitter` + `tree-sitter-c`) esté disponible para el runtime de Python.
- **Entorno Python**: Comprueba la versión mínima de Python ($\ge 3.11$).

Podés emitir este diagnóstico como JSON versionado (`schema_version: "1.0.0"`) usando la bandera `--json`:

```{code-block} bash
spunkmeyer doctor --json
```
<!-- {code-block} bash -->

---

(manual-spunkmeyer-comandos)=
## 3. Referencia Detallada de Uso y Comandos CLI

A continuación se detallan exhaustivamente la sintaxis, los subcomandos, las opciones y el modelo de ejecución de `spunkmeyer`.

### 3.1 Resumen de Subcomandos

| Subcomando | Propósito y Efecto |
| :--- | :--- |
| `spunkmeyer check <rutas...>` | Analiza archivos C/H o directorios y reporta antipatrones (alias de `detect`). |
| `spunkmeyer detect <rutas...>` | Comando base de detección estática mediante AST Tree-Sitter. |
| `spunkmeyer explain <codigo>` | Explica en profundidad un antipatrón, con opción de autoevaluación socrática (`--quiz`). |
| `spunkmeyer catalog` | Muestra el catálogo completo de reglas, alias canónicos y descripciones. |
| `spunkmeyer report <rutas...>` | Genera la sección Markdown estandarizada para el informe de Dredd (con bloques `<details>` antes/después). |
| `spunkmeyer correlate-hal <rutas...> --crash-json <falla.json>` | Cruza antipatrones estáticos con el informe post-mortem forense de fallas emitido por `hal`. |
| `spunkmeyer diff-versions <dir_v1> <dir_v2>` | Compara dos entregas o versiones para auditar la evolución pedagógica del estudiante (admite `--json`). |
| `spunkmeyer doctor` | Audita la operatividad de las dependencias sintácticas locales. |

---

### 3.2 Subcomando `spunkmeyer check` / `spunkmeyer detect`

Es el comando principal de trabajo del estudiante. Escanea recursivamente los archivos `.c` y `.h` indicados.

```{code-block} bash
spunkmeyer check src/ main.c
```
<!-- {code-block} bash -->

#### Opciones y Banderas Disponibles

| Bandera / Opción | Tipo | Por Defecto | Descripción |
| :--- | :---: | :---: | :--- |
| `--ejemplos`, `-e` | Flag | `False` | Muestra paneles con el código incorrecto (Antes) y la versión idiomática recomendada (Después) para cada antipatrón hallado. |
| `--sin-compartidos` | Flag | `False` | Omite reglas cuyo dueño canónico en `MATRIZ_CONCORDANCIA` no es `spunkmeyer` (incluye reglas compartidas con `gaff`, `kaneda` y `zhora`) para evitar reportes duplicados en pipelines encadenados. |
| `--json` | Flag | `False` | Emite el reporte consolidado en JSON estricto (`stdout`), incluyendo la lista normalizada `hallazgos` y los campos de matriz de concordancia (`dueno`, `tambien_en_gaff`, `tambien_en_kaneda`, `tambien_en_zhora`). |
| `--md`, `--output-md`, `-o <path>` | Path | `None` | Guarda el informe en Markdown con el bloque de integración de Dredd y bloques `<details>` desplegables con ejemplos antes/después. |
| `--sarif` | Flag | `False` | Emite el reporte en formato OASIS SARIF 2.1.0 para integración con GitHub Actions y visores SARIF en VS Code. |
| `--rules`, `-r <archivo.yaml>` | Path | `None` | Carga un archivo YAML que restringe el análisis a un subconjunto de reglas activas para el trabajo práctico. |

---

### 3.3 Niveles de Severidad de los Diagnósticos

En el motor interno de `spunkmeyer`, cada antipatrón catalogado posee una severidad calculada:

1. **`warning` (Advertencia didáctica)**: Malas prácticas que no impiden la compilación ni provocan una falla inmediata, pero violan convenciones pedagógicas o degradan la legibilidad (ej: casteo redundante de `malloc()`, comparaciones `== true`, o chequeos antes de `free()`).
2. **`error` (Riesgo arquitectónico o de memoria crítico)**: Los 10 códigos críticos de antipatrones que provocan **comportamiento indefinido (Undefined Behavior)**, fugas de recursos, vulnerabilidades de seguridad o fallas de segmentación directos:
   - `0x3001h` (`AP010`): Uso de memoria dinámica sin validar retorno contra `NULL`.
   - `0x3002h` (`AP003`): Retorno de puntero a variable local del stack (*Dangling Stack Pointer*).
   - `0x300Ch`: Acceso fuera de límites de arreglos o uso de punteros tras liberación.
   - `0x3014h`: Doble liberación de memoria (*double free*) sobre el mismo puntero.
   - `0x3015h` (`AP024`): Sobrescritura directa de puntero en llamada a `realloc(ptr, ...)`.
   - `0x4001h` (`AP059`): Omisión de verificación de retorno `NULL` en `fopen()`.
   - `0x4006h` (`AP007`): Invocación a `fflush(stdin)` (comportamiento indefinido según ISO C).
   - `0x400Ah` (`AP049`): Lectura con `scanf("%s")` sin especificador de ancho en buffer fijo.
   - `0x5008h` (`AP019`): Invocación a la función prohibida `gets()`.
   - `0x5015h`: Invocación al intérprete de comandos mediante `system()` o `popen()`.

---

### 3.4 Subcomando `spunkmeyer explain`

Permite consultar el fundamento teórico, la justificación de cátedra y los ejemplos de refactorización de cualquier antipatrón del catálogo mediante su código de cátedra (`0x300Ah`, `SP0x300Ah`) o su alias canónico (`AP001`):

```{code-block} bash
# Explicación técnica directa
spunkmeyer explain AP002

# O utilizando el código de cátedra:
spunkmeyer explain 0x4002h
```
<!-- {code-block} bash -->

#### Modo Quiz Socrático (`--quiz`, `-q`)

Plantea un desafío conceptual de opción múltiple para que el estudiante reflexione sobre la causa raíz antes de ver la solución:

```{code-block} bash
spunkmeyer explain AP001 --quiz
```
<!-- {code-block} bash -->

---

### 3.5 Subcomando `spunkmeyer catalog`

Imprime la tabla completa de las 68 entradas del catálogo de antipatrones didácticos soportados (con alias hasta `AP081`, incluyendo `AP078`, `AP080` y `AP081` incorporados en `2027-A.0`), junto a sus códigos, explicaciones y sugerencias:

```{code-block} bash
spunkmeyer catalog
```
<!-- {code-block} bash -->

Para exportar el catálogo completo en formato JSON estructurado:

```{code-block} bash
spunkmeyer catalog --json > catalogo_spunkmeyer.json
```
<!-- {code-block} bash -->

---

### 3.6 Subcomando `spunkmeyer correlate-hal`

Cruza el informe forense post-mortem generado por `hal` tras una falla de segmentación con los antipatrones detectados estáticamente en el código fuente. Permite identificar de inmediato si una falla en una línea específica se debió a un vicio conceptual:

```{code-block} bash
# Ejecutar HAL y capturar el informe JSON de la falla
hal run ./bin/ejercicio --json > falla_report.json

# Correlacionar con los antipatrones del código fuente
spunkmeyer correlate-hal src/ --crash-json falla_report.json
```
<!-- {code-block} bash -->

---

### 3.7 Subcomando `spunkmeyer diff-versions`

Audita la evolución pedagógica entre dos momentos del desarrollo (por ejemplo, entre la primera entrega del trabajo práctico y la reentrega corregida). Admite `--json` para emitir el comparativo estructurado:

```{code-block} bash
spunkmeyer diff-versions entrega_v1/ entrega_v2/
spunkmeyer diff-versions entrega_v1/ entrega_v2/ --json
```
<!-- {code-block} bash -->

Muestra un panel con:
- Antipatrones resueltos exitosamente.
- Nuevos antipatrones introducidos involuntariamente.
- Antipatrones persistentes no corregidos.
- Mejora neta general de la entrega.

---

### 3.8 Configuración y Supresión de Falsos Positivos

#### Supresión en Línea con Directivas de Comentario

Si un fragmento de código requiere una construcción específica por una restricción de hardware o biblioteca externa, podés suprimir el diagnóstico agregando un comentario al final de la línea:

```{code-block} c
// Suprimir un antipatrón puntual por alias:
int *datos = (int *)malloc(sizeof(int) * 10); // spunkmeyer:ignore AP001

// Suprimir por código de cátedra:
bool flag = true;
if (flag == true) { // spunkmeyer:ignore 0x1005h
    /* ... */
}

// Suprimir múltiples reglas en la misma línea:
while (!feof(f)) { // spunkmeyer:ignore AP002, 0x4002h
    /* ... */
}

// Suprimir todas las advertencias en la línea:
int *ptr = &local; // spunkmeyer:ignore all
```
<!-- {code-block} c -->

#### Enmascaramiento Léxico Automático

`spunkmeyer` descarta automáticamente el código inactivo:
- Comentarios de bloque (`/* ... */`) y de línea (`// ...`).
- Bloques deshabilitados por directivas del preprocesador `#if 0 ... #endif`.

#### Archivo YAML de Reglas Personalizadas (`--rules`)

Podés limitar la verificación a reglas específicas requeridas para un trabajo práctico creando un archivo `reglas_tp.yaml`:

```{code-block} yaml
# reglas_tp.yaml
reglas:
  - AP001  # Casteo redundante de malloc
  - AP002  # while(!feof)
  - AP003  # Dangling Stack Pointer
  - AP010  # malloc sin validar NULL
```
<!-- {code-block} yaml -->

Invocalo así:

```{code-block} bash
spunkmeyer check src/ --rules reglas_tp.yaml
```
<!-- {code-block} bash -->

---

### 3.9 Códigos de Salida de la CLI

| Código de Salida | Significado Operativo | Acción Recomendada |
| :---: | :--- | :--- |
| `0` | **Éxito absoluto**: Código limpio sin antipatrones detectados. | Proceder a la siguiente etapa del flujo (compilación o entrega). |
| `1` | **Antipatrones detectados**: Se encontraron advertencias pedagógicas en los archivos auditados. | Corregir los vicios señalados o consultar `spunkmeyer explain <codigo>`. |
| `2` | **Error de invocación o datos**: Parámetros de CLI inválidos, archivo C inexistente o código inexistente en `explain`. | Revisar la ruta de los archivos o el código consultado. |

---

(manual-spunkmeyer-tutorial)=
## 4. Flujos de Uso Cotidianos y Ejemplos Reales

### Flujo Cotidiano del Estudiante

El estudiante de Programación 1 debe incorporar `spunkmeyer` como filtro previo a la compilación:

:::{dibu}
:label: fig-spunkmeyer-flujo
:caption: Flujo cotidiano del estudiante con `spunkmeyer` como filtro previo a la compilación.

type: flowchart
title: "Flujo cotidiano con spunkmeyer"
start: "Escribir Código C"
end: "daedalus compile"
steps:
  - "spunkmeyer check src/"
  - while: "¿Hay advertencias?"
    do:
      - "spunkmeyer explain APxxx --quiz"
      - "Refactorizar vicio de diseño"
      - "spunkmeyer check src/"
:::
<!-- {dibu} fig-spunkmeyer-flujo -->

---

### Caso de Estudio Práctico

Considerá el siguiente archivo `tp1_alumnos.c` con vicios habituales:

```{code-block} c
:linenos:
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

int* crear_entero_peligroso(void) {
    int valor = 100;
    // Error crítico: retornando puntero a memoria del stack local
    return &valor;
}

void procesar_archivo(const char *ruta) {
    FILE *f = fopen(ruta, "r");
    // Antipatrón: falta validar si f es NULL (AP059)
    
    int num;
    // Antipatrón: while(!feof) duplica el último registro (AP002)
    while (!feof(f)) {
        fscanf(f, "%d", &num);
        printf("Leído: %d\n", num);
    }
    fclose(f);
}

int main(void) {
    // Antipatrón: casteo de malloc (AP001) y uso de sizeof(puntero) (AP008)
    int *arreglo = (int *)malloc(sizeof(arreglo) * 5);
    
    bool procesado = false;
    // Antipatrón: comparación booleana redundante (AP005)
    if (procesado == false) {
        printf("Pendiente\n");
    }

    // Antipatrón: chequeo redundante antes de free (AP004)
    if (arreglo != NULL) {
        free(arreglo);
    }

    return 0;
}
```
<!-- {code-block} c -->

---

### Ejecución del Análisis con Ejemplos Activos

Ejecutá el análisis solicitando el contraste pedagógico de ejemplos:

```{code-block} bash
spunkmeyer check tp1_alumnos.c --ejemplos
```
<!-- {code-block} bash -->

#### Salida Obtenida en Consola

```{code-block} text
⚠️ Se detectaron 6 antipatrones didácticos:

Antipatrones de Programación Detectados
┌──────────────────┬────────┬───────────────────────────────┬───────────────────────────────────────────────┬────────────────────────────────────────────────────────┐
│ Ubicación        │ Código │ Antipatrón                    │ Explicación                                   │ Sugerencia                                             │
├──────────────────┼────────┼───────────────────────────────┼───────────────────────────────────────────────┼────────────────────────────────────────────────────────┤
│ tp1_alumnos.c:8  │ 0x3002h│ Retorno de puntero a local    │ Al finalizar la función su frame se destruye. │ Asigná con malloc() o pasá buffer como parámetro.      │
│ tp1_alumnos.c:17 │ 0x4002h│ Control con while(!feof())    │ feof() solo devuelve true luego de fallar.    │ Controlá con el retorno: while (fscanf(...) == 1).     │
│ tp1_alumnos.c:26 │ 0x300Ah│ Casteo redundante de malloc() │ En C void* se promociona automáticamente.      │ Escribí ptr = malloc(...) directamente sin cast.       │
│ tp1_alumnos.c:26 │ 0x300Fh│ sizeof(puntero) en malloc     │ Usar sizeof(puntero) calcula 4 u 8 bytes.     │ Usá sizeof(*puntero) para obtener el tipo de destino.  │
│ tp1_alumnos.c:30 │ 0x1005h│ Comparación booleana explícita│ Las expresiones booleanas ya son valores.     │ Escribí if (!procesado) directamente.                  │
│ tp1_alumnos.c:35 │ 0x3008h│ Chequeo innecesario antes free│ free(NULL) es seguro y no realiza nada.       │ Invocá free(ptr) directamente sin if.                  │
└──────────────────┴────────┴───────────────────────────────┴───────────────────────────────────────────────┴────────────────────────────────────────────────────────┘

╭─ 0x300Ah · Casteo redundante de malloc() ─────────────────────────────────────────────────────────────╮
│ ✗ Antes:                                                                                              │
│ int *ptr = (int *)malloc(sizeof(int) * 10);                                                           │
│                                                                                                       │
│ ✓ Después:                                                                                            │
│ int *ptr = malloc(sizeof(*ptr) * 10);                                                                 │
╰───────────────────────────────────────────────────────────────────────────────────────────────────────╯
```
<!-- {code-block} text -->

---

### Código Refactorizado e Idiomático

Aplicando las correcciones prescriptivas de Spunkmeyer, el archivo queda limpio:

```{code-block} c
:linenos:
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

int* crear_entero_seguro(void) {
    int *valor = malloc(sizeof(*valor));
    if (valor != NULL) {
        *valor = 100;
    }
    return valor;
}

void procesar_archivo(const char *ruta) {
    FILE *f = fopen(ruta, "r");
    if (f == NULL) {
        perror("Error al abrir archivo");
        return;
    }

    int num;
    // Lectura controlada por el resultado de fscanf
    while (fscanf(f, "%d", &num) == 1) {
        printf("Leído: %d\n", num);
    }
    fclose(f);
}

int main(void) {
    // Reserva idiomática: sin casteo y con sizeof(*arreglo)
    int *arreglo = malloc(sizeof(*arreglo) * 5);
    if (arreglo == NULL) {
        return 1;
    }

    bool procesado = false;
    // Evaluación booleana directa
    if (!procesado) {
        printf("Pendiente\n");
    }

    // free directo sin if
    free(arreglo);

    int *p = crear_entero_seguro();
    free(p);

    return 0;
}
```
<!-- {code-block} c -->

Volvé a verificar con `spunkmeyer check`:

```{code-block} bash
spunkmeyer check tp1_alumnos.c
```
<!-- {code-block} bash -->

Salida esperada:
```text
╭─ SPUNKMEYER OK ───────────────────────────────────────────────────╮
│ ✓ No se encontraron antipatrones en los 1 archivos analizados.     │
╰───────────────────────────────────────────────────────────────────╯
```

---

(manual-spunkmeyer-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

Practicá el uso analítico de **`spunkmeyer`** resolviendo los siguientes ejercicios:

::::{exercise} Desafío 1: Auditoría de Antipatrones en el Código de Entrega
:label: spunkmeyer-desafio-1
Escanear tu carpeta de fuentes `src/` antes de realizar una entrega y comprobar que el código de salida sea 0.

**Instrucción de ejecución:**
``` bash
spunkmeyer check src/
```
<!-- bash -->

::::
<!-- {exercise} Desafío 1: Auditoría de Antipatrones en el Código de Entrega -->

::::{solution} spunkmeyer-desafio-1

``` bash
spunkmeyer check src/
echo "Código de salida: $?"
# Si el código es 0, no hay antipatrones. Si es 1, revisá las advertencias emitidas.
```
<!-- bash -->

::::
<!-- {solution} spunkmeyer-desafio-1 -->

::::{exercise} Desafío 2: Consulta Conceptual de `feof()` y Autoevaluación
:label: spunkmeyer-desafio-2
Consultar el fundamento técnico de por qué el indicador `feof()` no predice el final de archivo y resolver la pregunta interactiva.

**Instrucción de ejecución:**
``` bash
spunkmeyer explain AP002 --quiz
```
<!-- bash -->

::::
<!-- {exercise} Desafío 2: Consulta Conceptual de feof() y Autoevaluación -->

::::{solution} spunkmeyer-desafio-2

``` bash
spunkmeyer explain AP002 --quiz
# Analizá la opción (1): feof() únicamente devuelve true luego de que una función
# de lectura intentó leer bytes inexistentes y falló. Por ello, usarlo en la cabecera
# del lazo produce la duplicación del último registro.
```
<!-- bash -->

::::
<!-- {solution} spunkmeyer-desafio-2 -->

::::{exercise} Desafío 3: Comparación Evolutiva entre Versiones
:label: spunkmeyer-desafio-3
Auditar la evolución entre la versión inicial del trabajo práctico y la versión refactorizada.

**Instrucción de ejecución:**
``` bash
spunkmeyer diff-versions tp_entrega_1/ tp_reentrega/
```
<!-- bash -->

::::
<!-- {exercise} Desafío 3: Comparación Evolutiva entre Versiones -->

::::{solution} spunkmeyer-desafio-3

``` bash
spunkmeyer diff-versions tp_entrega_1/ tp_reentrega/
# Verificá en el resumen de terminal que el contador de 'Antipatrones resueltos'
# supere a los 'Antipatrones nuevos' para asegurar una mejora neta de código.
```
<!-- bash -->

::::
<!-- {solution} spunkmeyer-desafio-3 -->

---

(manual-spunkmeyer-makefile)=
## 6. Integración Práctica en Makefile del Alumno

Para incorporar `spunkmeyer` automáticamente al flujo de trabajo del alumno y garantizar que ningún vicio pase desapercibido, agregá las siguientes reglas en el `Makefile` de tu proyecto:

```{code-block} makefile
:linenos:
# ==============================================================================
# Verificación de Calidad y Antipatrones con Spunkmeyer
# ==============================================================================

# Chequeo rápido de antipatrones en el código fuente
check-antipatterns:
	@echo "=== [SPUNKMEYER] Verificando antipatrones didácticos ==="
	spunkmeyer check src/ include/

# Chequeo detallado con ejemplos didácticos de corrección
check-antipatterns-verbose:
	@echo "=== [SPUNKMEYER] Verificación detallada con ejemplos ==="
	spunkmeyer check src/ include/ --ejemplos

# Generar informe Markdown para adjuntar al reporte de entrega
report-antipatterns:
	@echo "=== [SPUNKMEYER] Generando informe para Dredd ==="
	@mkdir -p build/informes
	spunkmeyer report src/ include/ -o build/informes/antipatrones.md
	@echo "Informe guardado en build/informes/antipatrones.md"

# Regla para CI/CD con formato SARIF estándar
check-sarif:
	@mkdir -p build/reports
	spunkmeyer check src/ --sarif > build/reports/spunkmeyer.sarif

.PHONY: check-antipatterns check-antipatterns-verbose report-antipatterns check-sarif
```
<!-- {code-block} makefile -->

Podés ejecutar `make check-antipatterns` antes de cada `git commit` o antes de subir tu entrega al entorno de evaluación docente.

---

(manual-spunkmeyer-diagnosticos)=
## 7. Diagnósticos Comunes y Guía de Resolución

La siguiente tabla resume los antipatrones más frecuentes cometidos por estudiantes, su justificación técnica y la resolución prescriptiva:

| Alias / Código | Antipatrón | Severidad | Código Incorrecto | Código Idiomático Correcto |
| :--- | :--- | :---: | :--- | :--- |
| **`AP001`** (`0x300Ah`) | Casteo redundante de `malloc()` | `warning` | `int *v = (int *)malloc(n);` | `int *v = malloc(n);` |
| **`AP002`** (`0x4002h`) | Control de lazo con `while(!feof(f))` | `warning` | `while (!feof(f)) { fread(&x, 1, 1, f); }` | `while (fread(&x, 1, 1, f) == 1) { ... }` |
| **`AP003`** (`0x3002h`) | Retorno de puntero a local (Dangling Stack) | `error` | `int* fn() { int x = 5; return &x; }` | `int* fn() { int *x = malloc(sizeof(*x)); return x; }` |
| **`AP004`** (`0x3008h`) | Chequeo redundante antes de `free()` | `warning` | `if (ptr != NULL) free(ptr);` | `free(ptr);` |
| **`AP005`** (`0x1005h`) | Comparación booleana explícita | `warning` | `if (es_valido == true)` | `if (es_valido)` |
| **`AP006`** (`0x1001h`) | Punto y coma accidental tras `if`/`while` | `warning` | `if (x > 0); { accion(); }` | `if (x > 0) { accion(); }` |
| **`AP007`** (`0x4006h`) | Uso de `fflush(stdin)` | `error` | `fflush(stdin);` | Limpieza manual leyendo con `getchar()` hasta `\n`. |
| **`AP008`** (`0x300Fh`) | `sizeof(puntero)` en reserva dinámica | `warning` | `ptr = malloc(sizeof(ptr) * n);` | `ptr = malloc(sizeof(*ptr) * n);` |
| **`AP010`** (`0x3001h`) | Falta de validación `NULL` en `malloc()` | `error` | `int *p = malloc(100); p[0] = 1;` | `int *p = malloc(100); if (p == NULL) return -1;` |
| **`AP019`** (`0x5008h`) | Invocación a función insegura `gets()` | `error` | `gets(buffer);` | `fgets(buffer, sizeof(buffer), stdin);` |
| **`AP024`** (`0x3015h`) | Sobrescritura directa en `realloc()` | `error` | `p = realloc(p, nuevo_tam);` | `void *t = realloc(p, tam); if (t) p = t;` |
| **`AP059`** (`0x4001h`) | Falta de chequeo `NULL` en `fopen()` | `error` | `FILE *f = fopen("x", "r"); getc(f);` | `FILE *f = fopen("x", "r"); if (!f) return;` |
| **`AP078`** (`0x2019h`) | `srand()` dentro de un lazo | `warning` | `for (int i = 0; i < n; i++) { srand(time(NULL)); r = rand(); }` | Invocá `srand(time(NULL));` una sola vez al inicio de `main()`. |
| **`AP080`** (`0x4010h`) | `EOF` guardado en una variable `char` | `warning` | `char c; while ((c = getchar()) != EOF)` | `int c; while ((c = getchar()) != EOF)` |
| **`AP081`** (`0x101Dh`) | Comparaciones encadenadas (`a < b < c`) | `warning` | `if (0 < x < 10)` | `if (0 < x && x < 10)` |

---

(manual-spunkmeyer-arquitectura)=
## 8. Arquitectura Interna y Mecanismo Técnico

La herramienta **`spunkmeyer`** (`2027-A.0`) implementa un motor de análisis estático rápido y determinista:

- **Tecnología Núcleo:** Árbol de sintaxis abstracta (**Tree-Sitter C AST Grammar**) con **consultas Tree-Sitter declarativas sin recursión** (`QueryCursor`), evitando desbordamientos de pila sobre archivos largos y parseando la estructura gramatical real del código C.
- **Enmascaramiento Previo:** Un preprocesador léxico enmascara comentarios de línea/bloque y secciones `#if 0 ... #endif` para evitar falsos positivos en código no compilado.
- **Taxonomía Canónica y Concordancia:** El catálogo cuenta con **68 entradas** con doble codificación —códigos hexadecimales de cátedra (`0x300Ah`, `0x4002h`) y alias didácticos hasta `AP081`— y una `MATRIZ_CONCORDANCIA` que declara el dueño canónico (`dueno`) y la superposición con otros satélites (`tambien_en_gaff`, `tambien_en_kaneda`, `tambien_en_zhora`).
- **Aislamiento y Determinismo:** No requiere compilador binario instalado para escanear código (no ejecuta el programa), lo que permite un análisis instantáneo en cualquier entorno.

---

(manual-spunkmeyer-ecosistema)=
## 9. Integración y Conexión con el Ecosistema

::::{note}

Ninguna herramienta opera de forma aislada. **`spunkmeyer`** forma parte del pipeline integral de evaluación, verificación y enseñanza de la cátedra.

::::
<!-- {note} -->

### Diagrama de Flujo e Interoperabilidad

::::{mermaid}

graph TD
    SRC[Código C del Estudiante] --> SPK[Spunkmeyer: Detector de Antipatrones]
    SPK -->|Árbol AST| TS[Tree-Sitter C Parser]
    SPK -->|Exportación Markdown| DREDD[Dredd: Rúbrica y Evaluación]
    SPK -->|Correlación de Fallas| HAL[Hal: Forense de Segfaults]
    SPK -->|Satélite Registrado| RIP[Ripley: Orquestador Integral]
    SPK -->|Omitir compartidos| GAF[Gaff / Kaneda / Zhora]

::::
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Tipo de Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas (Inputs)** | Código fuente C (`.c`, `.h`), archivo JSON de falla de `hal`, reglas YAML. | Archivos de texto C, AST nodes, informes JSON de falla forense. |
| **Salidas (Outputs)** | `dredd` (reportes Markdown con `<details>` antes/después), `ripley` (verificación unificada), terminal del estudiante. | Secciones Markdown (`<!-- dredd-section -->`), JSON estructurado (`hallazgos` + concordancia), SARIF 2.1.0. |
| **Sincronización** | `gaff`, `kaneda`, `zhora`, `hal`, `ripley` | Bandera `--sin-compartidos` según `MATRIZ_CONCORDANCIA` para evitar duplicación con `gaff`, `kaneda` y `zhora`; cruce causal con `hal`. |

### Pipeline de Integración Recomendado

Podés encadenar `spunkmeyer` con otras herramientas del ecosistema en una única línea de comando:

```{code-block} bash
# Pipeline de verificación previa a la entrega
spunkmeyer check src/ --sin-compartidos && gaff check src/ && daedalus compile src/main.c
```
<!-- {code-block} bash -->

---

(manual-spunkmeyer-seccion-plugins)=
## 10. Extensión, Desarrollo de Plugins y API Python

Para crear tus propias reglas de antipatrones, conectores de evaluación o integrar `spunkmeyer` programáticamente en pipelines de CI/CD:

- 👉 **Consultá la guía completa:** [Guía de Extensión y Creación de Plugins](ripley.md)
