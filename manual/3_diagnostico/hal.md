---
title: "Manual de Referencia: hal"
subtitle: "Hal — Asistente Forense de Core Dumps y Análisis Post-Mortem de Segfaults en C"
author: "Cátedra de Algoritmos y Programación"
date: "2026-08-31"
---

(manual-hal)=
# Hal — Asistente Forense de Core Dumps y Análisis Post-Mortem de Segfaults en C

:::{admonition} Resumen Técnico del Satélite
:class: note
**Rol en el ecosistema:** Responsabilidad `R-B6`. Diagnóstico forense automático post-mortem de caídas fatales
(`SIGSEGV`, `SIGABRT`, `SIGFPE`, `SIGILL`, `SIGBUS`), análisis de volcados de memoria (core dumps), extracción
de trazas de ejecución (backtraces) con GDB en modo batch y explicación didáctica en español rioplatense.
:::

---

(manual-hal-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`hal`** actúa como el asistente forense oficial de la cátedra para depurar fallos
catastróficos en tiempo de ejecución. En lugar de enfrentar al estudiante a volcados crudos de memoria o
mensajes genéricos del sistema operativo como `Segmentation fault (core dumped)`, `hal` inspecciona el estado
del procesador, la pila y la memoria para traducir la causa técnica a un diagnóstico pedagógico concreto.

### Principios Fundamentales
1. **Evidencia Técnica Directa**: Todo diagnóstico se fundamenta en la inspección de registros del procesador,
   marcos de pila (stack frames) y símbolos DWARF emitidos durante la compilación con `-g`.
2. **Acción Correctiva Concreta**: Cada reporte identifica la línea del código fuente C, la función, la variable
   o puntero comprometido y prescribe la solución sin conjeturas.
3. **Diferenciación Anatómica de Fallas**: Distingue con precisión entre desreferencia de punteros nulos,
   accesos tras liberación (`free`), lecturas fuera de límites, escrituras en literales de sólo lectura y
   múltiples tipos de desbordamiento de pila (recursión infinita vs. marcos sobredimensionados).
4. **Modo Evaluativo (Pistas)**: Permite ocultar la línea exacta y la corrección durante exámenes o entregas
   mediante el flag `--pista` o la variable `P1_PISTA=1`, preservando únicamente la función y la naturaleza de la señal.

### Alcance y Fronteras de Responsabilidad
- **Qué cubre `hal`**:
  - Compilación automática (si se proporciona un archivo `.c`) y ejecución bajo GDB en modo batch.
  - Diagnóstico de caídas por señales fatales (`SIGSEGV`, `SIGABRT`, `SIGFPE`, `SIGILL`, `SIGBUS`).
  - Identificación de punteros `NULL`, punteros salvajes con patrones basura (`0xbaad`, `0xcccc`, etc.) y accesos inválidos.
  - Análisis detallado del tamaño de marcos de activación en la pila frente a los límites del sistema (`ulimit -s`).
  - Navegación interactiva paso a paso del crash (`hal replay`) y volcado de registros de CPU (`hal registers`).
  - Decodificación y traducción de reportes de Valgrind Memcheck (`hal valgrind`).
  - Auditoría de descriptores de archivo huérfanos (`hal check-fds`).
  - Inyección de fallas controladas de memoria en runtime mediante integración con `vasquez`.
- **Qué NO cubre `hal` (Delegaciones)**:
  - Compilación estricta y traducción de errores de sintaxis (delegado a `daedalus`).
  - Auditoría preventiva de seguridad en código fuente estático (delegado a `kaneda`).
  - Aislamiento en sandbox de la ejecución con namespaces de Linux (delegado a `nostromo`).
  - Instrumentación en tiempo de compilación con AddressSanitizer y UBSan (delegado a `tetsuo`).

---

(manual-hal-instalacion)=
## 2. Instalación y Verificación del Entorno

### 2.1 Requisitos Previos del Sistema

`hal` requiere Linux (nativo o WSL2) junto con el compilador `gcc`, el depurador `gdb` y la herramienta `valgrind`.

::::{tab-set}

:::{tab-item} Ubuntu / Debian
```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    build-essential \
    gcc \
    gdb \
    valgrind \
    binutils \
    python3 \
    python3-pip
```
:::

:::{tab-item} Arch Linux / Manjaro
```{code-block} bash
:linenos:
sudo pacman -S --needed \
    base-devel \
    gcc \
    gdb \
    valgrind \
    binutils \
    python \
    uv
```
:::

:::{tab-item} Fedora / RHEL
```{code-block} bash
:linenos:
sudo dnf install -y \
    gcc \
    gdb \
    valgrind \
    binutils \
    python3 \
    python3-pip
```
:::

:::{tab-item} Windows (MSYS2 / WSL2)
::::{important}
En Windows nativo (MSYS2 UCRT64), `gdb` y `gcc` funcionan directamente. Sin embargo, `valgrind` no existe en Windows.
Para contar con soporte forense integral y diagnóstico con Valgrind, utilizá el entorno de la cátedra bajo **WSL2** (Ubuntu).
::::
:::

::::

---

### 2.2 Métodos de Instalación

Instalá `hal` mediante el gestor de paquetes de alto rendimiento `uv`:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)
```{code-block} bash
# Instalación individual desde el repositorio oficial:
uv tool install git+https://github.com/INGCOM-UNRN-P1/hal

# O a través del orquestador unificado de cátedra:
mother instalar --perfil estudiante
```
:::

:::{tab-item} pip / venv
```{code-block} bash
python3 -m venv .venv
source .venv/bin/activate
pip install git+https://github.com/INGCOM-UNRN-P1/hal.git
```
:::

::::

---

### 2.3 Verificación del Entorno con `doctor`

Ejecutá `hal doctor` para comprobar que el depurador GDB, el compilador GCC, addr2line y Valgrind estén
correctamente instalados y configurados en tu PATH:

```{code-block} bash
hal doctor
```

Para entornos de integración continua o scripts automáticos, solicitá la salida estructurada en JSON:
```{code-block} bash
hal doctor --json
```

| Componente | Requerido | Función dentro de HAL |
| :--- | :---: | :--- |
| **Python Runtime** | Sí ($\ge 3.10$) | Motor CLI y parseo de trazas forenses. |
| **Compilador GCC** | Sí | Compilación transparente de archivos `.c` con banderas `-g -O0`. |
| **Depurador GDB** | Sí | Ejecución batch, extracción de backtrace, inspección de registros y evaluación de variables. |
| **addr2line** | Sí | Traducción de direcciones hexadecimales de memoria a archivo y línea fuente. |
| **Valgrind** | Opcional | Detección profunda de fugas y accesos inválidos procesados por `hal valgrind`. |

---

(manual-hal-comandos)=
## 3. Referencia Detallada de Comandos CLI

La interfaz de `hal` provee herramientas forenses completas tanto para el trabajo diario del alumno en la terminal
como para la integración batch en correctores automáticos.

### Tabla General de Subcomandos

| Subcomando | Propósito y Comportamiento |
| :--- | :--- |
| `hal run <objetivo>` | Compila (si es `.c`), ejecuta bajo GDB batch y emite el diagnóstico pedagógico del fallo. |
| `hal check <objetivo>` | Alias canónico de `hal run`. Utilizado por orquestadores y pipelines de verificación. |
| `hal explain <objetivo>` | Ejecuta el programa y explica la caída; con `--resumen`, sintetiza en cuatro renglones sin jerga. |
| `hal inspect <binario>` | Ejecuta e inspecciona un binario ya compilado ante posibles fallos de ejecución. |
| `hal struct <objetivo> <nombre>` | Vuelca e inspecciona los campos y punteros internos de una estructura (`struct`) en memoria. |
| `hal inspect-struct` | Alias formal de `hal struct`. |
| `hal replay <objetivo>` | Re-ejecuta el crash permitiendo navegar paso a paso los marcos de la pila en terminal Rich. |
| `hal registers <objetivo>` | Muestra los valores de los registros de CPU (RAX, RSP, RIP, RBP, flags) al momento del crash. |
| `hal check-fds <fuente.c>` | Audita aperturas de archivos (`FILE*`, `fopen`, `open`) y reporta descriptores no cerrados. |
| `hal inspect-globals <binario>` | Inspecciona variables estáticas y globales en los segmentos `.data` y `.bss`. |
| `hal resolve-addr <binario> <dir>` | Traduce una dirección de memoria hexadecimal a archivo, línea y función mediante símbolos DWARF. |
| `hal valgrind` / `parse-valgrind` | Parsea la salida de Valgrind Memcheck y traduce violaciones de memoria a explicaciones claras. |
| `hal generate-reproducer <objetivo>` | Genera un script autónomo en Bash (`reproducer.sh`) que recrea exactamente las condiciones del fallo. |
| `hal report <objetivo>` | Genera la sección Markdown estándar de Dredd (`dredd-section`) o exporta a HTML/Discussions. |
| `hal advice` | Imprime el catálogo de buenas prácticas y defensas de programación para evitar caídas. |
| `hal doctor` | Verifica el estado de las herramientas del sistema (GCC, GDB, Valgrind, addr2line). |
| `hal schema` | Imprime el esquema formal JSON Schema para la salida estructurada de fallos. |

---

### 3.1 `hal run` / `hal check`

Es el comando principal de trabajo del estudiante. Acepta un archivo fuente C (`.c`) o un ejecutable precompilado.
Si se pasa un `.c`, lo compila automáticamente con símbolos de depuración (`-g -O0`) y lo ejecuta en un entorno
supervisado por GDB.

```{code-block} bash
# Uso estándar sobre código fuente:
hal run programa.c

# Con argumentos para el programa y datos por entrada estándar:
hal run programa.c --args "archivo.txt 100" --stdin "opcion_1\n"

# Generar script de GDB para continuar depurando a mano:
hal run programa.c --gdb-script depurar.gdb

# Generar traza visual navegable paso a paso con Bishop:
hal run programa.c --traza-html fallo_bishop.html
```

#### Opciones y Banderas de `hal run` / `hal check`

| Opción / Bandera | Tipo | Descripción |
| :--- | :---: | :--- |
| `objetivo` | `Path` | Archivo `.c` o binario ejecutable (obligatorio). |
| `--args` | `Texto` | Argumentos de línea de comandos que se le pasan al binario evaluado. |
| `--stdin`, `-i` | `Texto` | Cadena de texto suministrada como entrada estándar (`stdin`). |
| `--json` | `Flag` | Emite el reporte de diagnóstico estructurado en formato JSON estándar. |
| `--md`, `-o` | `Path` | Exporta la sección de reporte en formato Markdown compatible con Dredd. |
| `--html` | `Path` | Exporta un reporte interactivo autocontenido en HTML. |
| `--discussion-md` | `Path` | Genera una plantilla Markdown lista para publicar en el foro de consultas (GitHub Discussions). |
| `--gdb-script` | `Path` | Escribe un script `.gdb` que recrea los breakpoints y se detiene exactamente en el crash. |
| `--traza-html` | `Path` | Invoca a `bishop` para generar una visualización paso a paso de la memoria hasta la falla. |
| `--pista` | `Flag` | Activa el modo pista: informa la señal y la función culpable, omitiendo la línea y corrección. |
| `--all-frames` | `Flag` | Muestra marcos de biblioteca de sistema (`libc`, `glibc`) que normalmente se ocultan. |
| `--struct`, `-s` | `Texto` | Nombre de variable o puntero a `struct` a inspeccionar en el marco de la caída. |
| `--advice` | `Flag` | Incluye consejos pedagógicos adicionales en la salida de terminal. |

#### Inyección de Fallas de Memoria (Integración con Vasquez)
`hal run` permite auditar cómo reacciona tu código cuando el sistema operativo deniega memoria dinámica:

```{code-block} bash
# Forzar que la 1° llamada a malloc devuelva NULL:
hal run tp.c --inject-vasquez --fail-malloc-at 1

# Forzar fallo en la 2° llamada a realloc:
hal run tp.c --inject-vasquez --fail-realloc-at 2

# Fallos en cascada: tras el primer fallo, todos los malloc/realloc posteriores fallan:
hal run tp.c --inject-vasquez --fail-malloc-at 1 --cascade

# Envenenar la memoria asignada con bytes basura (0xAA) para desenmascarar lecturas sin inicializar:
hal run tp.c --inject-vasquez --garbage-memory
```

---

### 3.2 `hal explain`

Diseñado para consultas rápidas en el laboratorio. Con la bandera `--resumen`, descarta el lenguaje técnico del
sistema operativo y entrega una explicación en 4 renglones orientada al código C del estudiante:

```{code-block} bash
hal explain tp.c --resumen
```

Ejemplo de salida:
```{code-block} text
Se cortó en tp.c:24, en la función calcular_promedio():
    suma += vec[i];
Qué pasó: Se usó el puntero 'vec' que vale NULL: no apunta a ningún dato válido.
Qué hacer: Antes de usarlo, verificá que no sea NULL (por ejemplo, lo que devuelve malloc) y decidí qué hacer si lo es.
Para repasar: https://ingcom-unrn-p1.github.io/punteros
```

---

### 3.3 `hal replay` y `hal registers`

Cuando un crash ocurre en medio de una estructura de llamadas compleja, `hal replay` permite volver a ejecutar
el programa y navegar interactivamente entre los marcos de activación:

```{code-block} bash
hal replay tp.c
```

Para inspeccionar el bajo nivel de la máquina y verificar si se sobreescribió el puntero de instrucción o la base
de la pila:
```{code-block} bash
hal registers tp.c
```

`hal registers` reporta el estado de los registros clave:
- `RIP` (Instruction Pointer): Dirección de la instrucción de máquina donde ocurrió la violación.
- `RSP` (Stack Pointer): Límite superior actual de la pila.
- `RBP` (Base Pointer): Puntero base del marco de activación actual.
- `RAX`: Registro de retorno o acumulador, habitualmente portador del valor `0x0` tras un fallo de puntero nulo.

---

### 3.4 `hal struct` / `hal inspect-struct`

Permite desensamblar el contenido interno de un `struct` cuando el programa colapsa, mostrando el valor
de cada miembro y alertando si alguno apunta a una dirección prohibida o `NULL`:

```{code-block} bash
hal struct tp.c mi_nodo
```

---

### 3.5 `hal check-fds`

Audita de manera estática y dinámica el balance de descriptores de archivos. Revisa llamadas a `fopen()`, `open()`
y detecta si existen flujos que salen de la función sin invocar a `fclose()` o `close()`:

```{code-block} bash
hal check-fds src/archivos.c
```

---

### 3.6 `hal valgrind` / `hal parse-valgrind`

Valgrind Memcheck es el estándar para detectar fugas y accesos ilegales, pero sus volcados crudos son extensos
y difíciles de leer. `hal valgrind` interpreta el reporte y traduce cada violación:

```{code-block} bash
# Correr Valgrind volcando a archivo y traducir con hal:
valgrind --leak-check=full ./mi_programa 2> valgrind.log
hal valgrind --log-file valgrind.log

# O directamente por tubería (pipe):
valgrind --leak-check=full ./mi_programa 2>&1 | hal valgrind
```

---

### 3.7 `hal generate-reproducer`

Genera un script en Bash autocontenido (`reproducer.sh`) que recopila el código C, las banderas de compilación,
las variables de entorno y la entrada estándar exacta para que cualquier compañero o docente pueda recrear el fallo
sin diferencias de entorno:

```{code-block} bash
hal generate-reproducer tp.c -o crash_repro.sh --stdin "datos_de_prueba"
chmod +x crash_repro.sh
./crash_repro.sh
```

---

### 3.8 Análisis Forense de Core Dumps Post-Mortem

Cuando un binario colapsa de forma imprevista fuera del entorno de depuración, el kernel de Linux puede generar
un archivo `core` (volcado de memoria del proceso al momento de la caída).

#### Habilitación de Core Dumps en Linux
Por defecto, la mayoría de las distribuciones establecen un tamaño máximo de core dump de cero (`ulimit -c 0`).
Para habilitar la generación de volcados en tu terminal:

```{code-block} bash
# Permitir core dumps de tamaño ilimitado en la sesión actual:
ulimit -c unlimited

# Ejecutar el programa para producir el volcado ante un fallo:
./bin/programa_con_fallo
# El sistema reporta: Segmentation fault (core dumped)
```

#### Inspección con HAL y GDB
Una vez generado el archivo core, podés depurarlo post-mortem mediante GDB batch o generar un script de depuración
interactiva con HAL:

```{code-block} bash
# Depurar el core dump con GDB batch:
gdb --batch -ex "bt full" -ex "info registers" ./bin/programa_con_fallo core

# O usar hal inspect con generación de script para fijar el entorno:
hal inspect ./bin/programa_con_fallo --gdb-script depurar.gdb
gdb -x depurar.gdb ./bin/programa_con_fallo
```

---

(manual-hal-variables-entorno)=
## 4. Variables de Entorno y Configuración

`hal` respeta variables de entorno estándar que permiten controlar su comportamiento en terminales de estudiantes
y servidores de evaluación continua:

| Variable de Entorno | Valores Válidos | Efecto Técnico |
| :--- | :---: | :--- |
| `P1_PISTA` | `1`, `0` | Si vale `1`, activa el modo pista para evaluaciones (equivalente a pasar `--pista`). Oculta el número de línea, la variable culpable y la sugerencia de corrección. |
| `GDB_PATH` | Ruta a ejecutable | Permite especificar un binario alternativo de GDB si no se encuentra en el PATH estándar. |
| `LD_PRELOAD` | Ruta a `.so` | Utilizado internamente con `libvasquez_inject.so` al habilitar `--inject-vasquez`. |
| `NO_COLOR` | `1` | Desactiva colores ANSI y formato Rich en la terminal. |

---

(manual-hal-codigos-salida)=
## 5. Códigos de Salida Documentados

`hal` devuelve códigos de retorno deterministas conforme a las convenciones POSIX y el estándar de herramientas
de la cátedra:

| Código | Estado | Significado Técnico |
| :---: | :---: | :--- |
| `0` | **Éxito (Clean)** | El programa ejecutó y finalizó sin caídas por señales fatales (`SIGSEGV`, `SIGABRT`, etc.) y sin errores de uso. En `hal doctor`, indica que todas las dependencias requeridas están operativas. |
| `1` | **Fallo Detectado** | Se detectó una caída catastrófica (`crash`), una violación de memoria, o hallazgos pedagógicos que requieren corrección por parte del alumno. |
| `2` | **Error de Sintaxis / Uso** | Argumentos incorrectos en la línea de comandos, bandera desconocida o archivo fuente/binario no encontrado. |
| `>2` | **Error del Sistema** | Falla interna no recuperable del entorno, tiempo límite de compilación/GDB excedido o binario de sistema ausente. |

---

(manual-hal-flujos)=
## 6. Flujos de Uso Cotidianos y Diagnósticos Paso a Paso

A continuación se presentan los casos reales de fallas más frecuentes en trabajos prácticos de Programación 1,
con su manifestación en consola y su resolución.

### Caso 1: Desreferencia de Puntero NULO (`SIGSEGV` / `SEGV_MAPERR`)

#### Código C Defectuoso (`null_deref.c`)
```{code-block} c
:linenos:
#include <stdio.h>

typedef struct {
    int legajo;
    float promedio;
} t_alumno;

void mostrar_alumno(t_alumno *a) {
    // Falla: si 'a' es NULL, a->promedio intenta leer memoria prohibida
    printf("Legajo: %d, Promedio: %.2f\n", a->legajo, a->promedio);
}

int main(void) {
    t_alumno *alumno_actual = NULL;
    mostrar_alumno(alumno_actual);
    return 0;
}
```

#### Ejecución con HAL
```{code-block} bash
hal run null_deref.c
```

#### Salida en Terminal
```{code-block} text
💥 SEÑAL FATAL DETECTADA: SIGSEGV (Violación de Segmento)
Ubicación: null_deref.c:10 en función 'mostrar_alumno()'
Dirección de memoria inválida: 0x0000000000000000 (SEGV_MAPERR)

📋 STACK TRACE FORENSE:
  #0  mostrar_alumno (a=0x0) at null_deref.c:10
  #1  main () at null_deref.c:16

💡 DIAGNÓSTICO PEDAGÓGICO DE HAL:
  Intentaste acceder al campo 'a->legajo' a través de un puntero NULO (a == NULL).
  El procesador intentó leer la dirección 0x0, que no pertenece al espacio de direcciones del programa.

🔧 ACCIÓN RECOMENDADA:
  Antes de acceder a campos de 'a', verificá que no sea NULL:
  if (a == NULL) {
      fprintf(stderr, "Error: alumno no inicializado.\n");
      return;
  }
```

---

### Caso 2: Escritura en Memoria de Solo Lectura (`SIGSEGV` / `SEGV_ACCERR`)

#### Código C Defectuoso (`ro_memory.c`)
```{code-block} c
:linenos:
int main(void) {
    // Las cadenas literales residen en el segmento .rodata (sólo lectura)
    char *mensaje = "hola mundo";
    mensaje[0] = 'H'; // Crash: violación de permisos de página
    return 0;
}
```

#### Diagnóstico de HAL
```{code-block} text
💥 SEÑAL FATAL DETECTADA: SIGSEGV (Permisos de Acceso Inválidos - SEGV_ACCERR)
Ubicación: ro_memory.c:4 en función 'main()'
Dirección: 0x0000000000402008

💡 DIAGNÓSTICO PEDAGÓGICO DE HAL:
  Intentaste escribir en una zona de memoria que es de SÓLO LECTURA (segmento .rodata).
  La variable 'mensaje' apunta a un literal de cadena ("hola mundo"). En C, modificar un literal es comportamiento indefinido.

🔧 ACCIÓN RECOMENDADA:
  Si necesitás modificar el contenido, declaralo como un arreglo de caracteres en la pila:
  char mensaje[] = "hola mundo";
```

---

### Caso 3: Desbordamiento de Búfer Local y Canario de Pila (`SIGABRT` / `__stack_chk_fail`)

#### Código C Defectuoso (`canary.c`)
```{code-block} c
:linenos:
#include <string.h>

void procesar_clave(void) {
    char buffer[8];
    // Se copian 20 bytes en un buffer de 8: pisa el stack canary
    strcpy(buffer, "super_clave_muy_larga");
}

int main(void) {
    procesar_clave();
    return 0;
}
```

#### Diagnóstico de HAL
```{code-block} text
💥 SEÑAL FATAL DETECTADA: SIGABRT (Aborto del Proceso)
Causa: Corrupción del Marco de Activación (Stack Smashing Detected)
Ubicación: canary.c:6 en función 'procesar_clave()'

💡 DIAGNÓSTICO PEDAGÓGICO DE HAL:
  El compilador detectó que se sobreescribió el "canario de pila" (stack protector).
  Se escribieron más bytes de los que admite el arreglo local 'buffer[8]', destruyendo la dirección de retorno de la función.

🔧 ACCIÓN RECOMENDADA:
  Reemplazá 'strcpy' por 'strncpy' acotando la copia al tamaño máximo del búfer:
  strncpy(buffer, origen, sizeof(buffer) - 1);
  buffer[sizeof(buffer) - 1] = '\0';
```

---

### Caso 4: Falla de la Pila por Recursión Infinita vs. Marco Sobredimensionado

`hal` inspecciona el consumo de la pila midiendo con GDB el tamaño de cada marco y contrastándolo con el límite
del sistema (`ulimit -s`):

| Causa Identificada | Mecanismo Físico | Diagnóstico y Acción Correctiva |
| :--- | :--- | :--- |
| **`recursion-sin-caso-base`** | Miles de llamadas idénticas acumuladas. | La función recursiva carece de condición de corte (`if (n <= 0) return ...`). |
| **`caso-base-inalcanzable`** | Existe condición de corte, pero el paso recursivo no converge hacia ella. | Verificá el decremento/incremento de los parámetros (ej. llamaste con `f(n)` en lugar de `f(n - 1)`). |
| **`arreglo-local-demasiado-grande`** | Un solo marco excede el límite de la pila (ej. `int v[10000000];` en `main`). | La pila del sistema suele ser de 8 MiB (1 MiB en Windows). Asigná estructuras gigantes en el Heap mediante `malloc()`. |

---

### Caso 5: División Entera por Cero (`SIGFPE` / `FPE_INTDIV`)

#### Código C Defectuoso (`div_zero.c`)
```{code-block} c
:linenos:
int calcular_modulo(int total, int partes) {
    return total % partes; // Crash si partes == 0
}

int main(void) {
    calcular_modulo(10, 0);
    return 0;
}
```

#### Diagnóstico de HAL
```{code-block} text
💥 SEÑAL FATAL DETECTADA: SIGFPE (Excepción de Punto Flotante / Aritmética)
Subtipo: FPE_INTDIV (División Entera o Resto por Cero)
Ubicación: div_zero.c:2 en función 'calcular_modulo()'

💡 DIAGNÓSTICO PEDAGÓGICO DE HAL:
  La instrucción del procesador intentó realizar una operación de división o cálculo de resto con divisor igual a cero.

🔧 ACCIÓN RECOMENDADA:
  Validá el divisor antes de la operación aritmética:
  if (partes == 0) {
      // Manejar error o retornar valor centinela
  }
```

---

(manual-hal-makefile)=
## 7. Integración Práctica en el Makefile del Estudiante

Para integrar `hal` en tu rutina de desarrollo diario, incorporá los siguientes targets en el `Makefile` de tu
proyecto:

```{code-block} makefile
:linenos:
CC = gcc
CFLAGS = -Wall -Wextra -Werror -std=c11 -g3 -O0
TARGET = bin/programa
SRCS = $(wildcard src/*.c)

all: $(TARGET)

$(TARGET): $(SRCS)
	@mkdir -p bin
	$(CC) $(CFLAGS) $^ -o $@

# Ejecutar y diagnosticar automáticamente caídas con HAL:
run-hal: $(TARGET)
	@echo "=== Ejecutando bajo supervisión de HAL ==="
	hal run $(TARGET)

# Explicación pedagógica sintetizada sin jerga técnica:
explain: $(TARGET)
	hal explain $(TARGET) --resumen

# Auditoría de descriptores de archivo abiertos:
check-fds:
	hal check-fds $(SRCS)

# Generar script de reproducción en caso de crash:
repro: $(TARGET)
	hal generate-reproducer $(TARGET) -o crash_repro.sh
	@echo "Script reproductor generado en crash_repro.sh"

# Verificación con Valgrind parseada por HAL:
valgrind: $(TARGET)
	@echo "=== Ejecutando Valgrind con traducción de HAL ==="
	valgrind --leak-check=full --show-leak-kinds=all ./$(TARGET) 2>&1 | hal valgrind

clean:
	rm -rf bin valgrind.log crash_repro.sh

.PHONY: all run-hal explain check-fds repro valgrind clean
```

---

(manual-hal-matriz-errores)=
## 8. Matriz de Diagnósticos Comunes y Guía de Resolución

| Señal / Error del Sistema | Código Interno | Manifestación Típica en C | Causa Raíz Frecuente | Acción Correctiva Inmediata |
| :--- | :--- | :--- | :--- | :--- |
| `SIGSEGV` | `SEGV_MAPERR` | `ptr->campo` o `*ptr` | Puntero `NULL` (0x0) o puntero sin inicializar. | Verificá `ptr != NULL` antes de acceder; inicializá con `NULL` al declarar. |
| `SIGSEGV` | `SEGV_ACCERR` | `str[0] = 'a'` | Intento de escritura en literal de cadena `.rodata`. | Declarar como array modificable: `char str[] = "texto";`. |
| `SIGSEGV` | `pila:recursion` | `f(x)` recursiva | Recursión sin caso base o parámetro que no decrementa. | Asegurar caso base claro (`if (n <= 1) return;`) y avance hacia el corte. |
| `SIGSEGV` | `pila:arreglo-grande` | `int v[5000000]` | Arreglo local que excede el tamaño del stack (8 MB). | Reservar en Heap con `malloc(N * sizeof(int))` y luego `free()`. |
| `SIGABRT` | `__stack_chk_fail` | `strcpy(buf, largo)` | Desborde de arreglo local que destruye la dirección de retorno. | Utilizar funciones con límite de tamaño: `snprintf` o `strncpy`. |
| `SIGABRT` | `malloc_printerr` | `free(ptr)` | Doble liberación (`double free`) o liberación de puntero no dinámico. | Asignar `ptr = NULL;` inmediatamente tras `free(ptr)`. |
| `SIGFPE` | `FPE_INTDIV` | `a / b` o `a % b` | Divisor entero con valor 0. | Validar que el denominador no sea cero antes de operar. |
| `SIGBUS` | `BUS_ADRALN` | Cast indebido | Acceso a memoria con puntero desalineado según la arquitectura. | Evitar conversiones arbitrarias entre punteros de distinto tipo. |

---

(manual-hal-ejercicios)=
## 9. Ejercicios Prácticos y Desafíos

Practicá el uso forense de **`hal`** resolviendo los siguientes ejercicios:

::::{exercise} Desafío 1: Diagnóstico de Puntero Nulo en Estructura
:label: hal-desafio-1
Compilá un programa que intente leer `nodo->siguiente->dato` cuando `nodo->siguiente` es `NULL` y ejecutalo con `hal run`.

**Instrucción de ejecución:**
```bash
hal run src/lista_vacia.c
```
::::

::::{solution} hal-desafio-1
```bash
hal run src/lista_vacia.c
# HAL detectará SIGSEGV SEGV_MAPERR en la línea exacta del acceso encadenado,
# señalando que el segundo operando desreferenciado contenía el valor 0x0.
```
::::

::::{exercise} Desafío 2: Desensamble de Estructuras en Memoria
:label: hal-desafio-2
Ante una caída en una función que manipula un registro complejo de alumno, inspeccioná el valor de todos sus campos
con `hal struct`.

**Instrucción de ejecución:**
```bash
hal struct src/registro.c mi_alumno
```
::::

::::{solution} hal-desafio-2
```bash
hal struct src/registro.c mi_alumno
# HAL vuelca el estado de los campos de 'mi_alumno', indicando qué cadenas o punteros
# internos contienen direcciones basura o valores no inicializados.
```
::::

::::{exercise} Desafío 3: Auditoría de Descriptores Huérfanos
:label: hal-desafio-3
Verificá si una función que lee un archivo de configuración olvida cerrarlo en alguna rama condicional de error.

**Instrucción de ejecución:**
```bash
hal check-fds src/config.c
```
::::

::::{solution} hal-desafio-3
```bash
hal check-fds src/config.c
# HAL informará si existe algún retorno temprano (early return) que omita invocar a fclose().
```
::::

---

(manual-hal-arquitectura)=
## 10. Arquitectura Interna y Conexión con el Ecosistema

`hal` no intenta reinventar un depurador desde cero; articula herramientas probadas de sistemas operativos
mediante un motor forense inteligente:

- **Motor de Control GDB Batch**: Genera dinámicamente secuencias de comandos para GDB (`set pagination off`,
  `backtrace full 30`, `info registers`, `info locals`), capturando la salida en un proceso hijo aislado.
- **Parser de Símbolos DWARF y ELF**: Extrae información de tipos, offsets de estructuras y nombres de variables
  a partir de la tabla de depuración generada por GCC.
- **Motor de Diagnóstico Taxonómico**: Analiza la combinación de señal, subcódigo (`si_code`), dirección de memoria,
  valores de registros y contexto del código fuente para clasificar la falla según la taxonomía oficial de cátedra.
- **Formateador Dual**: Emite vistas enriquecidas con paneles y colores para terminales humanas (Rich) o contratos
  estrictos en JSON para el orquestador `ripley` y el evaluador docente `dredd`.

### Diagrama de Interacción en el Ecosistema

::::{mermaid}
graph TD
    PROG[Código C del Estudiante] -->|Compilación -g -O0| BIN[Binario con Símbolos]
    BIN -->|Ejecución Supervisada| GDB[GDB en Modo Batch]
    GDB -->|Crash: Señal Fatal| HAL[HAL: Motor Forense Post-Mortem]
    HAL -->|Backtrace + Variables + Registros| TAX[Taxonomía de Fallas de Cátedra]
    TAX -->|Salida Educativa| TERM[Terminal del Alumno: Rich / --resumen]
    TAX -->|Contrato JSON v1.0.0| RIP[Ripley / CI]
    TAX -->|Sección Markdown| DRD[Dredd: Informe alumno_rN.md]
    HAL -.->|Inyección de Fallas| VASQ[Vasquez LD_PRELOAD]
    HAL -.->|Traza Paso a Paso| BISH[Bishop Visualizador]
::::

---

(manual-hal-seccion-plugins)=
## 11. Extensión y Desarrollo de Plugins

`hal` se integra como plugin nativo en el ecosistema de evaluación:
- Está registrado en el catálogo de satélites de `ripley` bajo el identificador `hal`.
- Emite secciones de reporte conformes a la especificación `dredd-section` (`<!-- dredd-section: hal, tool=hal, version=0.1.0, status=... -->`).

Para extender sus capacidades o programar verificadores personalizados, consultá la [Guía de Extensión y Creación de Plugins](../2_desarrollo/ripley.md).
