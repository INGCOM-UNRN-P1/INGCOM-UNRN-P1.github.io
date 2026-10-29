---
title: "Manual de Referencia: daedalus"
subtitle: "Daedalus — Compilador Asistido con Cátedra Flags y Traducción de Diagnósticos GCC/Clang"
author: "Cátedra de Algoritmos y Programación"
date: "2026-08-31"
---

(manual-daedalus)=
# Daedalus — Compilador Asistido con Cátedra Flags y Traducción de Diagnósticos GCC/Clang

:::{note} Resumen Técnico del Satélite

**Rol en el ecosistema:** Compilador pedagógico que aplica los flags de cátedra
(-std=c11, -Wall, -Wextra, -Werror, -pedantic) y traduce mensajes crípticos del
compilador a español claro con explicaciones didácticas.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-daedalus-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`daedalus`** forma parte del ecosistema oficial de software de
la cátedra. Su diseño sigue principios pedagógicos rigurosos:

1. **Evidencia Técnica Directa**: Todo diagnóstico se fundamenta en la norma ISO
   C (C11/C23), en el modelo de memoria del sistema o en convenciones
   arquitectónicas formales.
2. **Acción Correctiva Concreta**: Cada advertencia incluye la prescripción
   técnica inmediata para resolver el defecto sin recurrir a conjeturas.
3. **Autonomía del Estudiante**: Facilita la autoevaluación local antes de la
   entrega final del trabajo práctico.
4. **Objetividad Docente**: Estandariza la corrección automática removiendo
   discrepancias subjetivas en la evaluación.

---

(manual-daedalus-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

Para proveer la reproducibilidad técnica de la cátedra, verificá instalar las
dependencias nativas del sistema operativo antes de instalar el paquete Python.

::::
<!-- {important} -->

### 2.1 Requisitos Previos del Sistema

Instalá los paquetes del sistema requeridos según tu distribución o entorno:

::::{tab-set}

:::{tab-item} Ubuntu / Debian

```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    build-essential \
    gcc \
    gdb \
    valgrind \
    clang-format \
    libclang-dev \
    bubblewrap \
    typst \
    graphviz \
    python3-pip \
    python3-venv

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Ubuntu / Debian -->

:::{tab-item} Arch Linux / Manjaro

```{code-block} bash
:linenos:
sudo pacman -S --needed \
    base-devel \
    gcc \
    gdb \
    valgrind \
    clang \
    bubblewrap \
    typst \
    graphviz \
    python-pip \
    uv

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Arch Linux / Manjaro -->

:::{tab-item} Fedora / RHEL

```{code-block} bash
:linenos:
sudo dnf install -y \
    gcc \
    gcc-c++ \
    gdb \
    valgrind \
    clang-tools-extra \
    bubblewrap \
    typst \
    graphviz \
    python3-pip

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Fedora / RHEL -->

:::{tab-item} macOS (Homebrew)

``` bash
brew install gcc gdb clang-format typst graphviz uv
```
<!-- bash -->

:::
<!-- {tab-item} macOS (Homebrew) -->

:::{tab-item} Windows (MSYS2 / WSL2)

```{code-block} bash
:linenos:
# En WSL2 (Ubuntu): utilizar los paquetes de Ubuntu/Debian arriba.
# En MSYS2 MINGW64:
pacman -S --needed \
    mingw-w64-x86_64-gcc \
    mingw-w64-x86_64-gdb \
    mingw-w64-x86_64-clang-tools-extra

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Windows (MSYS2 / WSL2) -->

::::
<!-- {tab-set} -->

---

### 2.2 Métodos de Instalación de `daedalus`

Podés instalar `daedalus` mediante cualquiera de los siguientes métodos
estándar:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

``` bash
# Instalación aislada de alta velocidad con uv
uv tool install . --editable

# O instalar todo el ecosistema de herramientas de la cátedra en lote:
source ./install_tools.sh
```
<!-- bash -->

:::
<!-- {tab-item} uv tool (Recomendado) -->

:::{tab-item} pip / venv

``` bash
# Crear y activar un entorno virtual
python3 -m venv .venv
source .venv/bin/activate

# Instalar en modo editable para desarrollo
pip install -e .
```
<!-- bash -->

:::
<!-- {tab-item} pip / venv -->

:::{tab-item} pipx

``` bash
# Instalación global aislada en tu PATH
pipx install --editable .
```
<!-- bash -->

:::
<!-- {tab-item} pipx -->

::::
<!-- {tab-set} -->

---

### 2.3 Autocompletado en la Shell

La interfaz CLI de `daedalus` cuenta con autocompletado nativo para comandos,
flags y archivos. Para configurarlo permanentemente en tu shell:

````{code-block} bash
# Configuración automática en Bash / Zsh / Fish
daedalus --install-completion

# Para cargar el autocompletado en la sesión actual de inmediato:
source ./install_tools.sh

````
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Toda herramienta del ecosistema cuenta con el subcomando unificado `doctor`.
Ejecutalo para auditar el estado del entorno:

````{code-block} bash
daedalus doctor

````
<!-- {code-block} bash -->

#### Comprobaciones Ejecutadas por el Diagnóstico:
- **Compilador C**: Verifica disponibilidad de `gcc` o `clang` con soporte de
  estándares C11 y C23.
- **Depurador y Core Dumps**: Comprueba que `gdb` esté instalado y que `ulimit
  -c` permita generación de core dumps.
- **Herramientas de Memoria**: Valida la presencia de `valgrind` y librerías
  `libasan`/`libubsan`.
- **Formateo y Estilo**: Verifica el binario `clang-format` (versión 16+).
- **Sandboxing de Kernel**: Audita permisos no privilegiados de `bwrap`
  (Bubblewrap namespaces).
- **Generador de Tipografía y Documentos**: Comprueba `typst` ($\ge 0.11$) y
  `dot` (Graphviz).

#### Matriz de Resolución de Problemas:

| Síntoma / Alerta de `doctor` | Causa Raíz | Acción Correctiva |
| :--- | :--- | :--- |
| `❌ gcc / clang no encontrado` | Toolchain C faltante | Instalá `build-essential` o `base-devel`. |
| `❌ bwrap permisos insuficientes` | User namespaces desactivados | Habilitá `sysctl kernel.unprivileged_userns_clone=1`. |
| `❌ typst no disponible` | Motor de PDF faltante | Descargá Typst vía `cargo install typst-cli` o gestor de paquetes. |
| `❌ gdb no responde` | GDB sin interfaz MI/Python | Reinstalá `gdb` completo desde el repositorio oficial. |

(manual-daedalus-comandos)=
## 3. Referencia Detallada de Uso y Sintaxis CLI

`daedalus` actúa como compilador pedagógico y traductor sobre el backend del sistema (`gcc` por defecto, o `clang`). Aplica el perfil estricto de banderas exigido por la cátedra, intercepta la salida estándar de error (`stderr`) y traduce diagnósticos técnicos crudos a explicaciones didácticas en español rioplatense orientadas al estudiante de Programación 1.

### 3.1 Banderas Predeterminadas de Cátedra y Variables de Entorno

Al compilar mediante `daedalus compile`, la herramienta inyecta automáticamente el siguiente perfil de flags defensivos:

```{code-block} text
-std=c11 -Wall -Wextra -pedantic -Wconversion -Werror=implicit-function-declaration -Werror=return-type -g -O0 -lm
```

- **`-std=c11`**: Fija el estándar ISO/IEC 9899:2011 como norma base de la materia.
- **`-Wall -Wextra -pedantic`**: Habilita advertencias sobre construcciones ambiguas y rechaza extensiones no estándar del compilador.
- **`-Wconversion`**: Advierte conversiones implícitas que alteren magnitud o signo (ej. `int` a `unsigned int`, `double` a `int`).
- **`-Werror=implicit-function-declaration`**: Trata como error fatal invocar funciones sin prototipo visible previo en cabeceras.
- **`-Werror=return-type`**: Impide que funciones no `void` omitan retornar un valor de forma explícita.
- **`-g -O0`**: Genera símbolos de depuración DWARF completos y anula optimizaciones para garantizar inspección paso a paso fiel con GDB y Bishop.
- **`-lm`**: Enlaza automáticamente la biblioteca matemática estándar de C (`libm`).

#### Variables de Entorno:

| Variable | Valores Permitidos | Efecto Técnico |
| :--- | :--- | :--- |
| `P1_PISTA` | `1`, `true`, `si`, `sí`, `yes` | Activa globalmente el **Modo Pista** para evaluaciones y parciales. Oculta la línea exacta, la columna, el fragmento de código y la sugerencia de corrección; informa únicamente la función afectada y la naturaleza conceptual del error. |

---

### 3.2 Códigos de Salida (Exit Codes)

La herramienta cumple rigurosamente el estándar POSIX para scripts y Makefiles:

| Código | Estado | Significado Técnico |
| :---: | :--- | :--- |
| `0` | **Éxito (OK)** | Compilación limpia sin errores ni advertencias; o comando de auditoría/diagnóstico sin anomalías. |
| `1` | **Fallo de Compilación / Verificación** | El compilador detectó errores o advertencias bajo flags estrictos, se detectaron ciclos en `#include`, faltan flags obligatorios, o `doctor` encontró dependencias ausentes. |
| `2` | **Error de Argumentos / CLI** | Parámetros inválidos, archivo fuente inexistente, o ausencia de texto en `stdin` al invocar `translate`. |
| `124` | **Timeout** | El proceso de compilación excedió el tiempo límite estipulado (por defecto 10 segundos). |

---

### 3.3 Catálogo Exhaustivo de Subcomandos

| Subcomando | Propósito y Efecto Primario |
| :--- | :--- |
| `daedalus compile` | Compila fuentes `.c` bajo perfil C11 estricto con traducción de errores. |
| `daedalus translate` | Traduce un log de compilador desde archivo o tubería (`stdin`) sin compilar. |
| `daedalus doctor` | Audita la disponibilidad de herramientas del toolchain C (`gcc`, `clang`, `gdb`, `make`, `ld`). |
| `daedalus report` | Compila y emite directamente la sección Markdown estructurada para Dredd. |
| `daedalus check-flags` | Audita un `Makefile` o lista de banderas y marca las obligatorias que faltan. |
| `daedalus suggest-flags` | Sugiere flags de enlazado o bibliotecas a partir de un fuente C o log de errores. |
| `daedalus check-deps` | Construye el grafo de `#include` y detecta dependencias circulares en cabeceras. |
| `daedalus check-standards` | Valida compatibilidad simultánea contra C99, C11, C17 y C23. |
| `daedalus check-arch` | Detecta incompatibilidades de portabilidad de tipos entre arquitecturas de 32 y 64 bits. |
| `daedalus expand-macro` | Expande macros anidadas paso a paso para revelar errores de preprocesador. |
| `daedalus preprocess` | Ejecuta `gcc -E -P` limpiando directivas internas del sistema. |
| `daedalus explain-opt` | Explica detalladamente el impacto didáctico de cada nivel de optimización (`-O0` a `-O3`, `-Os`, `-Og`). |
| `daedalus compile-commands` | Genera `compile_commands.json` para Language Servers (Clangd, VS Code, Neovim). |
| [`daedalus stats` / `history`](#subcmd-daedalus-stats) | Muestra estadísticas históricas de los errores más frecuentes cometidos por el estudiante. |
| [`daedalus catalog` / `list-warnings`](#subcmd-daedalus-catalog) | Lista el catálogo institucional de advertencias documentadas con su cita ISO C. |
| `daedalus guide` | Genera una guía interactiva paso a paso en Markdown para resolver los errores detectados. |

---

(subcmd-daedalus-compile)=
### 3.4 `daedalus compile`

Compila archivos fuentes `.c` con las directivas pedagógicas obligatorias y traduce errores a español didáctico.

```bash
daedalus compile FUENTES... [OPCIONES]
```

- **`fuentes`** (`List[Path]`, obligatorio): Uno o más archivos `.c` (ej. `src/main.c src/tda.c`).
- **`-o, --output RUTA`** (`Path`): Ruta del binario de salida ejecutable. Si se omite, se genera un binario temporal.
- **`--flags TEXTO`** (`str`): Banderas adicionales para el compilador separadas por espacio (ej. `--flags "-Iinclude -DDEBUG"`).
- **`--compiler, --cc [gcc|clang]`** (`str`, default: `gcc`): Compilador backend a utilizar.
- **`--json`** (`bool`, default: `False`): Emite el reporte en formato estructurado JSON.
- **`--md, --output-md RUTA`** (`Path`): Genera la sección Markdown estructurada para Dredd.
- **`--guide`** (`bool`, default: `False`): Genera una guía detallada de resolución paso a paso en Markdown.
- **`--dedup`** (`bool`, default: `False`): Suprime advertencias repetitivas o errores en cascada.
- **`--pista`** (`bool`, default: `False`): Activa el modo pista para exámenes (conserva el tipo de error y función; oculta línea, columna y sugerencia).
- **`--primer-error`** (`bool`, default: `False`): Muestra únicamente el primer error encontrado con su causa.

---

(subcmd-daedalus-translate)=
### 3.5 `daedalus translate`

Traduce un log de error de compilación previo sin volver a compilar los fuentes.

```bash
daedalus translate [ARCHIVO_LOG] [OPCIONES]
```

- **`stderr_file`** (`Optional[Path]`): Archivo con la salida de error de GCC/Clang. Si no se pasa ningún archivo, lee desde `stdin`.
- **`--json`**: Emite el sobre estándar en JSON.
- **`--dedup`**: Suprime advertencias redundantes.
- **`--pista`**: Filtra en modo pista.
- **`--primer-error`**: Muestra solo el primer error.

```bash
# Vía tubería estándar:
gcc -Wall src/main.c 2>&1 | daedalus translate

# Desde archivo guardado:
daedalus translate build_error.log --primer-error
```

---

(subcmd-daedalus-check-flags)=
### 3.6 `daedalus check-flags` y `daedalus suggest-flags`

Auditan los flags configurados en el proyecto o sugieren bibliotecas faltantes a partir del código o del error de enlazado.

```bash
# Auditar un Makefile:
daedalus check-flags -m Makefile

# Evaluar flags arbitrarios:
daedalus check-flags -f "-Wall -O2"

# Analizar un fuente para deducir dependencias faltantes (como -lm):
daedalus suggest-flags src/calculos.c
```

---

(subcmd-daedalus-check-deps)=
### 3.7 `daedalus check-deps`

Construye el grafo de directivas `#include` y verifica la ausencia de dependencias circulares en las cabeceras del proyecto.

```bash
daedalus check-deps src/ include/
```

- Retorna código `0` si el grafo es estrictamente acíclico, o `1` reportando los ciclos encontrados.

---

(subcmd-daedalus-check-standards)=
### 3.8 `daedalus check-standards`

Evalúa la compatibilidad de un archivo fuente simultáneamente contra C99, C11, C17 y C23.

```bash
daedalus check-standards src/algoritmo.c
```

---

(subcmd-daedalus-check-arch)=
### 3.9 `daedalus check-arch`

Analiza advertencias de compilación para detectar riesgos de portabilidad al compilar entre 32 y 64 bits (discrepancias entre `sizeof(int)`, `sizeof(long)` y tamaños de punteros).

```bash
daedalus check-arch build_stderr.log
```

---

(subcmd-daedalus-explain-opt)=
### 3.10 `daedalus explain-opt`

Explica didácticamente el efecto de los niveles de optimización de GCC (`-O0`, `-O1`, `-O2`, `-O3`, `-Os`, `-Og`).

```bash
daedalus explain-opt O0
daedalus explain-opt O2
```

---

(subcmd-daedalus-expand-macro)=
### 3.11 `daedalus expand-macro` y `daedalus preprocess`

Permiten inspeccionar el resultado del preprocesamiento:

```bash
# Preprocesar limpiando directivas internas:
daedalus preprocess src/main.c -o build/main.i

# Expandir una macro específica:
daedalus expand-macro src/main.c -m CALCULAR_MAXIMO
```

---

(subcmd-daedalus-compile-commands)=
### 3.12 `daedalus compile-commands`

Genera el archivo estándar `compile_commands.json` (Compilation Database) para Language Servers (Clangd / VS Code / Neovim):

```bash
daedalus compile-commands src/*.c -o compile_commands.json
```

---

(subcmd-daedalus-stats)=
### 3.13 `daedalus stats` / `daedalus history`

Muestra estadísticas históricas de los errores de compilación más frecuentes en el entorno local del estudiante:

```bash
daedalus stats
```

---

(subcmd-daedalus-catalog)=
### 3.14 `daedalus catalog` / `daedalus list-warnings`

Lista el catálogo institucional de advertencias documentadas con su correspondiente cita normativa ISO C:

```bash
daedalus catalog
```

---

(manual-daedalus-tutorial)=
## 4. Tutorial Paso a Paso con Ejemplos Reales

### 4.1 Compilación Estándar con Diagnóstico Guiado

Considerá el siguiente fragmento de código representativo con dos defectos típicos (`src/calculo.c`):

```{code-block} c
:linenos:
#include <stdio.h>

int main(void)
{
    int total;
    int opcion = 5;

    if (opcion = 10)
    {
        total = total + opcion;
    }

    printf("Resultado: %d\n", total);
    return 0;
}
```

Ejecutá la compilación con `daedalus`:

```{code-block} bash
daedalus compile src/calculo.c -o bin/calculo
```

#### Salida Obtenida en Consola:

```{code-block} text
❌ Falló la compilación (2 diagnósticos detectados):

╭─ ERROR: Asignación en Condicional ──────────────────────────────────────────────╮
│ 📍 Ubicación: src/calculo.c:8:9                                                 │
│ 🔍 Causa: Escribiste '=' (asignación) en lugar de '==' (comparación de igualdad)│
│    dentro de la condición de control. Esto hace que 'opcion' tome el valor 10 y │
│    la expresión sea siempre evaluada como VERDADERA.                           │
│                                                                                 │
│ 💡 Sugerencia: Reemplazá 'opcion = 10' por 'opcion == 10'.                      │
│    Si la asignación dentro del if era intencional, encerrala entre paréntesis.  │
╰─────────────────────────────────────────────────────────────────────────────────╯
╭─ ERROR: Variable no Inicializada ───────────────────────────────────────────────╮
│ 📍 Ubicación: src/calculo.c:10:9                                                │
│ 🔍 Causa: La variable local 'total' se utiliza en una expresión aritmética sin  │
│    haber recibido un valor previo. En C las variables automáticas contienen     │
│    basura residual de la pila (Stack).                                          │
│                                                                                 │
│ 💡 Sugerencia: Inicializá la variable al declararla: 'int total = 0;'.          │
╰─────────────────────────────────────────────────────────────────────────────────╯
```

---

### 4.2 Aislamiento con `--primer-error` ante Errores en Cascada

Cuando un error sintáctico provoca decenas de advertencias secundarias, usá `--primer-error` para ver únicamente la causa raíz:

```{code-block} bash
daedalus compile src/*.c -o bin/app --primer-error
```

La herramienta presentará el primer error y reportará la cantidad de mensajes ocultos:
`ℹ Se ocultaron 24 diagnósticos repetitivos, en cascada o posteriores al primero (--primer-error).`

---

### 4.3 Evaluaciones y Parciales: Flujo con Modo Pista (`--pista` / `P1_PISTA=1`)

En instancias de evaluación, activá el modo pista para orientar tu búsqueda sin anular el desafío del parcial:

```{code-block} bash
# Vía parámetro CLI:
daedalus compile src/parcial.c -o bin/parcial --pista

# O mediante variable de entorno:
export P1_PISTA=1
daedalus compile src/parcial.c -o bin/parcial
```

#### Salida en Modo Pista:

```{code-block} text
❌ Falló la compilación (1 diagnósticos detectados):

╭─ ERROR: Conversión Incompatible de Puntero a Entero ────────────────────────────╮
│ 📍 Ubicación: src/parcial.c, en la función procesar_datos()                      │
│ 🔍 Causa: Se intentó asignar una dirección de memoria (puntero) a una variable │
│    de tipo entero (o viceversa) sin conversión explícita válida.                 │
╰─────────────────────────────────────────────────────────────────────────────────╯
Modo pista: buscá cada error en la función indicada; la línea y la corrección no se muestran.
```

---

(manual-daedalus-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

Practicá el uso avanzado de **`daedalus`** resolviendo los siguientes ejercicios:

::::{exercise} Desafío 1: Corrección de Warnings Defensivos
:label: daedalus-desafio-1
Compilar un código C con variables no inicializadas y resolver todos los warnings defensivos.

**Instrucción de ejecución:**
```bash
daedalus compile src/calculadora.c -o bin/calc
```
::::

::::{solution} daedalus-desafio-1
```bash
daedalus compile src/calculadora.c -o bin/calc
# Corregí las alertas señaladas por los paneles Rich hasta obtener código de salida 0.
```
::::

::::{exercise} Desafío 2: Traducción de Error de Enlazado (`ld`)
:label: daedalus-desafio-2
Interpretar didácticamente el error `undefined reference to 'lista_crear'` cuando falta incluir la implementación.

**Instrucción de ejecución:**
```bash
gcc src/main.c -o bin/app 2>&1 | daedalus translate
```
::::

::::{solution} daedalus-desafio-2
```bash
gcc src/main.c -o bin/app 2>&1 | daedalus translate
# Daedalus explicará que el símbolo está declarado en la cabecera pero no fue incluido
# el archivo objeto o fuente que contiene el cuerpo de la función.
```
::::

::::{exercise} Desafío 3: Configuración de Flags de Optimización y Debug
:label: daedalus-desafio-3
Compilar con símbolos DWARF completos para depurar con GDB.

**Instrucción de ejecución:**
```bash
daedalus compile src/main.c -g3 -o bin/debug_app
```
::::

::::{solution} daedalus-desafio-3
```bash
daedalus compile src/main.c -g3 -o bin/debug_app
# Comprobá que la salida confirme la ausencia de advertencias o errores pendientes.
```
::::

---

(manual-daedalus-makefile)=
## 6. Integración en el Flujo de Trabajo y Makefile

Para incorporar `daedalus` de forma automática a tu flujo de desarrollo, agregá las siguientes reglas en el `Makefile` de tu proyecto:

```{code-block} makefile
:linenos:
CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -pedantic -Wconversion \
         -Werror=implicit-function-declaration -Werror=return-type -g -O0
LDFLAGS = -lm

SRC = $(wildcard src/*.c)
BIN = bin/programa

.PHONY: all build build-daedalus check-deps audit-flags compile-commands clean

all: build

build:
	@mkdir -p bin
	$(CC) $(CFLAGS) $(SRC) -o $(BIN) $(LDFLAGS)

# Compilación asistida con diagnósticos didácticos en español
build-daedalus:
	@mkdir -p bin
	daedalus compile $(SRC) -o $(BIN)

# Auditar que no existan dependencias circulares entre cabeceras
check-deps:
	daedalus check-deps src/ include/

# Auditar que las banderas de compilación del Makefile cumplan los requisitos de cátedra
audit-flags:
	daedalus check-flags -m Makefile

# Generar compile_commands.json para autocompletado en VS Code y Clangd
compile-commands:
	daedalus compile-commands $(SRC) -o compile_commands.json

clean:
	rm -rf bin compile_commands.json
```

Ejecutá `make build-daedalus` y `make check-deps` antes de cada commit para verificar que tu código conserve el estado de aprobación.

---

(manual-daedalus-errores-comunes)=
## 7. Diagnósticos Comunes y Guía de Resolución

A continuación se detallan las causas conceptuales y soluciones inmediatas de las advertencias más comunes:

| Diagnóstico / Flag | Causa Raíz en C | Acción Correctiva |
| :--- | :--- | :--- |
| **`variable 'x' is used uninitialized`** (`-Wuninitialized`) | La variable local se lee antes de asignarle un valor. Contiene basura residual del stack. | Inicializá la variable al declararla: `int x = 0;`. |
| **`assignment used as truth value`** (`-Wparentheses`) | Se usó `=` (asignación) en un condicional `if` o `while` en lugar de `==` (comparación). | Cambiá `=` por `==`. Si la asignación era deliberada: `if ((x = leer()))`. |
| **`implicit declaration of function`** (`-Wimplicit-function-declaration`) | La función se llamó sin un prototipo visible previo. | Agregá el `#include "modulo.h"` o declará el prototipo antes de `main`. |
| **`control reaches end of non-void function`** (`-Wreturn-type`) | Una función con tipo de retorno no `void` finaliza una rama sin `return`. | Asegurá que todas las ramas de ejecución retornen un valor válido. |
| **`conversion to 'int' from 'double' may alter its value`** (`-Wconversion`) | Conversión implícita con potencial pérdida de decimales o signo. | Declará un casteo explícito: `(int)valor` o ajustá los tipos involucrados. |
| **`undefined reference to 'funcion'`** (Error de `ld`) | Símbolo declarado pero sin cuerpo compilado enlazado. | Agregá el archivo `.c` que contiene la definición a la línea de compilación. |

---

(manual-daedalus-arquitectura)=
## 8. Arquitectura Interna y Mecanismo Técnico

La herramienta **`daedalus`** implementa un motor de alta precisión basado en:

- **Tecnología Núcleo:** `GCC 13/14 + Clang 18 + Regex Pedagogical Diagnostics
  Matcher + Cátedra Flags Engine`.
- **Aislamiento y Determinismo:** Diseñada para operar sin efectos colaterales
  en entornos de integración continua (CI), terminales de estudiantes y
  servidores docentes headless.
- **Manejo de Errores Pedagógico:** Todo fallo de sintaxis, memoria o lógica se
  traduce en una acción prescriptiva concreta con su respectiva justificación
  técnica.

---

(manual-daedalus-ecosistema)=
## 9. Integración y Conexión con el Ecosistema

::::{note}

Ninguna herramienta opera de forma aislada. **`daedalus`** forma parte del
pipeline integral de evaluación, verificación y enseñanza de la cátedra.

::::
<!-- {note} -->

### Diagrama de Flujo e Interoperabilidad

::::{mermaid}

graph TD
    SRC[Código C del Estudiante] --> DAE[Daedalus: Compilador Pedagógico]
    DAE -->|Traducción de Warnings| TERM[Terminal Estudiante]
    DAE -->|Citas Normativas| ESP[Esper: Estándar ISO C11/C23]
    DAE -->|Binario con ASan/UBSan| TET[Tetsuo: Explicador Sanitizers]
    DAE -->|Binario Listo| NOS[Nostromo: Sandbox y Tests]

::::
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Tipo de Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas (Inputs)** | - `Código fuente de estudiantes y starter kits` | Código fuente, AST, binarios, testcases, contratos |
| **Salidas (Outputs)** | - `tetsuo (sanitizers)`
- `hal (diagnósticos de crash)`
- `nostromo (ejecución)` | Informes Markdown, diagnósticos Rich, JSON, actas |
| **Sincronización** | `esper`, `ripley`, `hal`, `tetsuo` | Validación cruzada, flags compartidos y autofix |

### Pipeline de Integración Recomendado

Podés encadenar `daedalus` con otras herramientas del ecosistema en una única
línea de comando:

```{code-block} bash
# Pipeline de integración típico
daedalus compile src/*.c -o bin/app && nostromo run --binary ./bin/app

```
<!-- {code-block} bash -->

---

(manual-daedalus-seccion-plugins)=
## 10. Extensión, Desarrollo de Plugins y API Python

Para crear tus propias reglas, conectores de evaluación o integrar `daedalus`
programáticamente en pipelines de CI/CD:

- 👉 **Consultá la guía completa:** [Guía de Extensión y Creación de
  Plugins](plugins.md)
