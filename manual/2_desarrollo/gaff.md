---
title: "Manual de Referencia: gaff"
subtitle: "Gaff — Linter Pedagógico de Estilo Arquitectónico y Convenciones Cátedra con Autofix"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-gaff)=
# Gaff — Linter Pedagógico de Estilo Arquitectónico y Convenciones Cátedra con Autofix

:::{note} Resumen Técnico del Satélite

**Versión documentada:** `2027-A.0` (`2026-12-02`, catálogo de reglas `2.0.0`)

**Rol en el ecosistema:** Auditoría y corrección automática de estilo en C:
formato Allman, nomenclatura `snake_case`, espacios en palabras clave, guardas de
inclusión `#ifndef` y prohibición de variables globales.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-gaff-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`gaff`** forma parte del ecosistema oficial de software de la
cátedra. Su diseño sigue principios pedagógicos rigurosos:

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

(manual-gaff-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

Para proveer la reproducibilidad técnica de la cátedra, verificá instalar las
dependencias nativas del sistema operativo antes de instalar el paquete Python.

::::
<!-- {important} -->

### 2.1 Requisitos Previos del Sistema

`gaff` requiere **Python $\ge 3.11$**, **`git`** y **`gcc`**. El binario **`clang-format`** es opcional (si no está disponible, `gaff format` aplica su motor interno de autofix). No requiere `libclang` ni paquetes de sistema adicionales.

::::{tab-set}

:::{tab-item} Ubuntu / Debian

```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    gcc \
    git \
    python3 \
    python3-venv \
    clang-format
```

:::

:::{tab-item} Arch Linux / Manjaro

```{code-block} bash
:linenos:
sudo pacman -S --needed \
    gcc \
    git \
    python \
    uv \
    clang
```

:::

:::{tab-item} Fedora / RHEL

```{code-block} bash
:linenos:
sudo dnf install -y \
    gcc \
    git \
    python3 \
    python3-pip \
    clang-tools-extra
```

:::

:::{tab-item} macOS (Homebrew)

```{code-block} bash
brew install gcc git clang-format uv
```

:::

:::{tab-item} Windows (MSYS2 / WSL2)

```{code-block} bash
:linenos:
# En WSL2 (Ubuntu): usá los paquetes de Ubuntu/Debian arriba.
# En MSYS2 UCRT64:
pacman -S --needed \
    git \
    mingw-w64-ucrt-x86_64-gcc \
    mingw-w64-ucrt-x86_64-clang-tools-extra
```

:::

::::

---

### 2.2 Métodos de Instalación de `gaff`

Podés instalar `gaff` (`2027-A.0`) directamente desde el repositorio oficial de la cátedra:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

```{code-block} bash
# Instalación aislada de alta velocidad con uv
uv tool install git+https://github.com/INGCOM-UNRN-P1/gaff
```

:::

:::{tab-item} pip / venv

```{code-block} bash
# Crear y activar un entorno virtual (Python >= 3.11)
python3 -m venv .venv
source .venv/bin/activate

# Instalar desde el repositorio oficial
pip install git+https://github.com/INGCOM-UNRN-P1/gaff
```

:::

:::{tab-item} pipx

```{code-block} bash
# Instalación global aislada en tu PATH
pipx install git+https://github.com/INGCOM-UNRN-P1/gaff
```

:::

::::

---

### 2.3 Autocompletado en la Shell

La interfaz CLI de `gaff` cuenta con autocompletado nativo para comandos, flags
y archivos. Para configurarlo permanentemente en tu shell:

````{code-block} bash
# Configuración automática en Bash / Zsh / Fish
gaff --install-completion

# Recargá tu shell para activar el autocompletado de inmediato:
source ~/.bashrc  # o ~/.zshrc
````
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Toda herramienta del ecosistema cuenta con el subcomando unificado `doctor`.
Ejecutalo para auditar el estado del entorno:

````{code-block} bash
gaff doctor

# Salida estructurada en JSON (schema_version: "1.0.0"):
gaff doctor --json
````
<!-- {code-block} bash -->

#### Comprobaciones Ejecutadas por el Diagnóstico:

| Dependencia | Criticidad | Qué verifica |
| :--- | :---: | :--- |
| **`clang-format`** | Opcional | Presencia de `clang-format` para formateo externo con `gaff format`. |
| **`git`** | Requerida | Disponibilidad de Git para `gaff diff` y `gaff install-hook`. |
| **`gcc`** | Requerida | Presencia del compilador C del sistema en el `PATH`. |

#### Matriz de Resolución de Problemas:

| Síntoma / Alerta de `doctor` | Causa Raíz | Acción Correctiva |
| :--- | :--- | :--- |
| `❌ gcc no encontrado` | Toolchain C faltante | Instalá `gcc` desde tu gestor de paquetes (`mingw-w64-ucrt-x86_64-gcc` en MSYS2 UCRT64). |
| `❌ git no encontrado` | Git no instalado o fuera del `PATH` | Instalá `git` para habilitar `gaff diff` y hooks `pre-commit`. |
| `⚠️ clang-format no disponible` | Formateador externo ausente | Opcional: instalá `clang-format` o usá el respaldo automático de `gaff format`. |

(manual-gaff-comandos)=
## 3. Referencia Detallada de Uso y Sintaxis CLI

`gaff` es el linter pedagógico de convenciones arquitectónicas y estilo de código C de la cátedra. A diferencia de un formateador convencional, audita decisiones de diseño estructurado (como el principio de un único punto de salida por función, prohibición de variables globales y comprobaciones obligatorias de memoria) y provee autofix asistido para vicios frecuentes de tipeo.

### 3.1 Directivas Institucionales de Estilo y Filosofía de Exclusión

El estilo canónico exigido por la materia se sustenta en los siguientes pilares de legibilidad y robustez:

- **Llaves Estilo Allman (`0x0007h`)**: Cada llave de apertura `{` y cierre `}` debe ubicarse en su propia línea independiente, alineada verticalmente con la sentencia de control o firma de función correspondiente.
- **Indentación Estricta de 4 Espacios (`0x0004h`)**: Queda terminantemente prohibido el uso de caracteres de tabulación (`\t`). Cada nivel de anidamiento debe avanzar exactamente 4 espacios.
- **Nomenclatura `snake_case` (`0x0105h` / `0x0102h`)**: Funciones (`0x0105h`), variables y parámetros (`0x0102h`) deben escribirse en minúsculas separadas por guiones bajos (ej. `calcular_promedio`). En `typedef` (`0x3004h`), los tipos de estructuras usan sufijo `_t` y las enumeraciones (`enum`) usan sufijo `_e`.
- **Límite de Retorno Único (`0x200Ch`)**: Cada función debe tener un único punto de salida `return` al final de su cuerpo. Se prohíben retornos tempranos dispersos dentro de condicionales o lazos, promoviendo el uso de variables de estado o banderas lógicas.
- **Ausencia de Variables Globales**: El estado debe encapsularse y viajar explícitamente a través de punteros o parámetros por valor.
- **Guardas Canónicas `#ifndef` (`0x5003h`)**: Todo archivo de cabecera `.h` debe incluir guardas estándar basadas en su identificador (`#ifndef MODULO_H`, `#define MODULO_H`, `#endif`).
- **Filosofía de Exclusión**: En `gaff` todas las reglas del catálogo aplican **por defecto** (salvo las reglas opcionales explícitas como `0x3020h`, que se activan con `--activar` o `enabled_rules`). Solo se desactivan aquellas que la cátedra o el trabajo práctico indiquen mediante archivos de configuración o la bandera `--exclude`.

---

### 3.2 Archivos de Configuración y Jerarquía de Descubrimiento

Podés configurar exclusiones de reglas y parámetros cuantitativos en el proyecto mediante los siguientes archivos en la raíz del repositorio o del trabajo práctico:

1. `.gaffrc.yaml` (o `.gaffrc.yml`)
2. `.gaffrc.json` (o `.gaffrc`)
3. `gaff.toml` (o `.gaff.toml`)
4. `pyproject.toml` (bajo la sección `[tool.gaff]`)
5. `ripley.toml` (bajo la sección `[reglas] ignorar = [...]` o `.ripleyignore`)

#### Jerarquía de Descubrimiento Ascendente:
Al ejecutar `gaff`, la herramienta inspecciona el directorio actual y asciende jerárquicamente a través de los directorios padres hasta encontrar el archivo de configuración más cercano o alcanzar la raíz del repositorio Git (`.git`). Esto permite que configuraciones a nivel de TP tengan precedencia sobre la raíz del repositorio.

#### Ejemplo de Archivo `.gaffrc.yaml`:

```{code-block} yaml
# Configuración institucional de estilo GAFF (catálogo 2.0.0)
max_line_length: 80
max_file_lines: 500
max_function_lines: 40
max_nesting_depth: 3
disallow_tabs: true
enforce_allman: true

# Filtrar por familias o ajustar severidades por actividad
familias:
  - formato
  - nomenclatura
  - memoria
severidades:
  memoria: error
  "0x0006h": warning

# Activar reglas opcionales del catálogo (ej. separar definición de tipo y variables)
enabled_rules:
  - "0x3020h"

# Reglas desactivadas explícitamente para este trabajo práctico
excluded_rules:
  - "0x0107h"  # Macros en mayúsculas
```

---

### 3.3 Códigos de Salida (Exit Codes)

`gaff` implementa los códigos de retorno estándar para garantizar interoperabilidad con Makefiles y scripts de integración continua:

| Código | Estado | Significado Técnico |
| :---: | :--- | :--- |
| `0` | **Éxito (OK)** | Todos los archivos cumplen las directivas de estilo; las correcciones automáticas se aplicaron con éxito; no había archivos `.c`/`.h` para analizar (muestra el aviso `"GAFF: nada que analizar"`); o `doctor` pasó sin errores. |
| `1` | **Violaciones Detectadas** | Se encontraron violaciones de estilo pendientes que requieren intervención manual del estudiante; o falló el chequeo de `doctor`. |
| `2` | **Error de Argumentos / CLI** | Parámetros inválidos, rutas no encontradas, combinación indebida de opciones (ej. `--stdin` junto a rutas), o consulta de una regla inexistente en `explain`. |

---

### 3.4 Catálogo Exhaustivo de Subcomandos

| Subcomando | Propósito y Efecto Primario |
| :--- | :--- |
| `gaff check` | Audita archivos C comprobando el catálogo de reglas de estilo de cátedra (`2.0.0`). |
| `gaff fix` | Aplica correcciones automáticas sobre reglas autofixables (y ordena `#include`, estándar primero) con opción interactiva. |
| `gaff format` | Formatea archivos aplicando siempre el estilo embebido de cátedra vía `clang-format -style={...}` (con respaldo interno y `--idkfa`). |
| `gaff diff` | Audita exclusivamente las líneas agregadas o modificadas según `git diff`. |
| `gaff rules` | Lista el catálogo oficial de reglas de cátedra (`0x0001h` a `0x80XXh`). |
| `gaff explain` | Explica una regla en profundidad con ejemplos de código correctos e incorrectos. |
| `gaff explain-syntax` | Muestra cada sentencia de C sin azúcar sintáctico (`a[i] ≡ *(a + i)`, `p->x ≡ (*p).x`). |
| `gaff init-config` | Exporta la plantilla de configuración `.clang-format` o `.gaffrc.json`. |
| `gaff install-hook` | Instala un hook `pre-commit` de Git para bloquear commits con errores de estilo. |
| `gaff doctor` | Verifica dependencias del entorno (`clang-format`, `git`, `gcc`) y admite `--json`. |
| `gaff export-rules` | Exporta el catálogo completo de reglas de estilo en Markdown o JSON versionado (`2.0.0`, con `--json` / `-j` o extensión `.json`). |
| `gaff badge` | Genera un badge SVG con el puntaje de cumplimiento de estilo (Shields.io). |
| `gaff report` | Emite la sección de reporte Markdown estructurada para Dredd. |
| `gaff lsp-quickfix` | Emite acciones rápidas LSP (CodeActions) para editores e IDEs como la extensión `vscode-gaff`. |

---

(subcmd-gaff-check)=
### 3.5 `gaff check`

Audita archivos de código fuente C comprobando el cumplimiento de las directivas institucionales. Si las rutas indicadas no contienen archivos `.c` o `.h`, emite el aviso **`GAFF: nada que analizar`** y finaliza con código `0`.

```bash
gaff check [RUTAS...] [OPCIONES]
```

- **`rutas`** (`Optional[List[Path]]`): Archivos o directorios a analizar (ej. `src/ include/`).
- **`-r, --recursive`** (`bool`, default: `False`): Analiza recursivamente todos los subdirectorios.
- **`-f, --fix`** (`bool`, default: `False`): Aplica correcciones automáticas sobre las reglas que soportan autofix durante la misma pasada.
- **`-e, --exclude, -i, --ignore LISTA`** (`str`): Códigos de regla a ignorar separados por coma (ej. `-e "0x0004h,0x0107h"`).
- **`--rules, -R LISTA`** (`str`): Evalúa exclusivamente las reglas especificadas.
- **`--activar, --enable LISTA`** (`str`): Activa reglas opcionales (ej. `0x3020h`).
- **`--stdin`** (`bool`, default: `False`): Lee código directamente desde la entrada estándar (útil para plugins de editores sin guardar a disco).
- **`--stdin-filename RUTA`** (`Path`): Nombre de fantasía y ruta de referencia para resolución de configuración al usar `--stdin`.
- **`--linea NUMERO`** (`int`): Línea que se está editando en vivo (omite avisos en ella mientras se escribe).
- **`--json`** (`bool`, default: `False`): Emite el reporte en JSON estructurado (`schema_version: "1.0.0"`) incluyendo la lista normalizada `hallazgos` de la taxonomía común `yutani`.
- **`--sarif`** (`bool`, default: `False`): Emite el informe en formato estándar OASIS SARIF 2.1.0 para integración con GitHub Actions y visores en VS Code.
- **`--github-summary`** (`bool`, default: `False`): Exporta un resumen de cumplimiento en Markdown para GitHub Actions (`$GITHUB_STEP_SUMMARY`).
- **`-o, --md, --output-md RUTA`** (`Path`): Genera la sección Markdown estructurada para actas docentes.
- **`-b, --badge RUTA`** (`Path`): Guarda un badge SVG reflejando el estado de estilo.
- **`-q, --quiet`** (`bool`, default: `False`): Oculta advertencias y solo muestra errores críticos.
- **`--convert-guards`** (`bool`, default: `False`): Transforma directivas `#pragma once` a guardas canónicas `#ifndef ... #define ... #endif`.
- **`--idkfa`** (`bool`, default: `False`): Preserva intactos todos los comentarios existentes sin alterarlos durante formateos.

#### Supresión Puntual en Línea (`// gaff:ignore`)

Si un caso excepcional requiere suprimir una regla en una línea concreta, debés incluir una **justificación obligatoria** (sin justificación, la directiva no suprime la advertencia):

```{code-block} c
int *p = (int *)ctx; // gaff:ignore 0x0005h Interfaz opaca de callback externo
/* También admite 'all' con justificación explícita: */
#define BIT_MASK 0xFF // gaff:ignore all Registro de hardware documentado
```

---

(subcmd-gaff-fix)=
### 3.6 `gaff fix`

Aplica correcciones automáticas sobre todas las reglas marcadas con autofix (llaves Allman, espaciado intra-línea, operadores, formato de punteros) y ordena las directivas `#include` colocando primero las cabeceras estándar (`<...>`) y luego las locales (`"..."`).

```bash
gaff fix [RUTAS...] [OPCIONES]
```

- **`-r, --recursive`** (`bool`): Recorre recursivamente subdirectorios.
- **`-i, --interactive`** (`bool`, default: `False`): Modo interactivo con previsualización de diferencias (`diff` coloreado) y solicitud de confirmación por cada cambio.
- **`-e, --exclude LISTA`** (`str`): Reglas a excluir del proceso de corrección.
- **`--idkfa`** (`bool`): Protege los comentarios para que no sean modificados.

---

(subcmd-gaff-format)=
### 3.7 `gaff format`

Formatea archivos de código invocando `clang-format` con el estilo canónico embebido directamente vía `-style={...}` (`SortIncludes: Never`, `BreakBeforeBraces: Allman`, `IndentWidth: 4`, `ColumnLimit: 80`, `PointerAlignment: Right`), sin depender de que exista un archivo `.clang-format` en el proyecto:

```bash
gaff format -r src/ include/
gaff format -r src/ --idkfa
```

- **`--idkfa`**: Preserva intactos todos los comentarios sin formatearlos ni modificarlos.
- Si `clang-format` no está instalado en el sistema, `gaff` efectúa un respaldo automático aplicando su motor interno de autofix sobre los archivos indicados.

---

(subcmd-gaff-diff)=
### 3.8 `gaff diff`

Audita únicamente las líneas agregadas o modificadas en tu repositorio Git según `git diff`, permitiendo verificar que los cambios recientes respeten el estilo antes de armar un commit:

```bash
# Auditar modificaciones respecto a HEAD:
gaff diff

# Auditar y corregir automáticamente violaciones en el diff:
gaff diff --fix

# Comparar contra la rama principal:
gaff diff --base main
```

---

(subcmd-gaff-explain)=
### 3.9 `gaff explain`

Consulta la documentación técnica institucional de una regla específica del catálogo (`2.0.0`), exhibiendo su justificación pedagógica junto a ejemplos de código correctos e incorrectos:

```bash
gaff explain 0x0007h
gaff explain 0x200Ch
```

---

(subcmd-gaff-explain-syntax)=
### 3.10 `gaff explain-syntax`

Desazucara fragmentos o archivos de código en C. Muestra cómo traduce el estándar y el compilador las construcciones sintácticas cotidianas a su forma fundamental en memoria:

```bash
# Explicar un archivo completo:
gaff explain-syntax src/main.c

# Explicar una línea específica de un archivo:
gaff explain-syntax src/main.c --line 15

# Explicar un fragmento directo pasado por CLI:
gaff explain-syntax --code "p->total = vec[i++];"
```

#### Salida del Desazucarado:
```text
    1 │ p->total = vec[i++];
      ≡ (*p).total = *(vec + i); i = i + 1;
        · p->total ≡ (*p).total
        · vec[i] ≡ *(vec + i)
        · i++ ≡ i = i + 1 (evaluado tras el uso)
```

---

(subcmd-gaff-init-config)=
### 3.11 `gaff init-config`

Genera los archivos de configuración canónicos del curso en el directorio seleccionado:

```bash
# Generar el archivo canónico .clang-format:
gaff init-config

# Generar la plantilla institucional .gaffrc.json:
gaff init-config --gaffrc --tp "TP2 - Lista Enlazada"
```

---

(subcmd-gaff-install-hook)=
### 3.12 `gaff install-hook`

Instala un script de hook `pre-commit` en el directorio `.git/hooks/` de tu repositorio local. Cada vez que intentes realizar un `git commit`, el hook ejecutará automáticamente `gaff check .` y cancelará el commit si detecta violaciones de estilo pendientes.

```bash
gaff install-hook
```

---

(subcmd-gaff-export-rules)=
### 3.13 `gaff export-rules` e Integración con `vscode-gaff`

`gaff export-rules` exporta el catálogo completo de reglas (versión `2.0.0`) en Markdown o en JSON versionado usando `--json` / `-j` (también detecta automáticamente el formato JSON si el archivo de salida termina en `.json`):

```bash
# Exportar catálogo versionado 2.0.0 en JSON:
gaff export-rules --json -o catalogo_gaff.json
gaff export-rules -o catalogo_gaff.json
```

Para editores e IDEs, la extensión **`vscode-gaff`** consume las acciones rápidas emitidas por `gaff lsp-quickfix` y expone el comando **`gaff.autofix`** para corregir el archivo activo desde VS Code.

---

(manual-gaff-tutorial)=
## 4. Flujos de Uso Cotidiano Paso a Paso

### 4.1 Auditoría Inicial de un Trabajo Práctico

Supongamos que tenés el siguiente archivo con violaciones de espaciado, nomenclatura y formato (`src/prueba.c`):

```{code-block} c
:linenos:
#include <stdio.h>

void FuncionPrueba(int a){
    if(a>0){
        int* ptr=&a;
        printf("Valor: %d\n",*ptr);
    }
}
```

Ejecutá la auditoría desde la terminal:

```{code-block} bash
gaff check src/prueba.c
```

#### Salida Emitida en Consola:

```{code-block} text
⚠️ Se encontraron 5 violaciones de estilo:

┌──────────────────┬─────────┬───────────────────────────────────────┬────────┐
│ Ubicación        │ Regla   │ Mensaje                               │ Fix    │
├──────────────────┼─────────┼───────────────────────────────────────┼────────┤
│ prueba.c:3:6     │ 0x0105h │ Función 'FuncionPrueba' no snake_case │ manual │
│ prueba.c:3:26    │ 0x0007h │ Llave '{' K&R en vez de Allman        │ ✓ auto │
│ prueba.c:4:5     │ 0x0003h │ Falta espacio tras 'if' y operadores  │ ✓ auto │
│ prueba.c:5:9     │ 0x0005h │ Formato puntero 'int* ptr'            │ ✓ auto │
│ prueba.c:6:30    │ 0x0003h │ Falta espacio tras coma               │ ✓ auto │
└──────────────────┴─────────┴───────────────────────────────────────┴────────┘

💡 Ejecutá 'gaff fix src/prueba.c' para corregir automáticamente los problemas marcados con '✓ auto'.
```

---

### 4.2 Auto-corrección Automática Inmediata

Para subsanar instantáneamente todas las faltas de espaciado, llaves y punteros sin alterar tu lógica, invocá:

```{code-block} bash
gaff fix src/prueba.c
```

La herramienta aplicará las transformaciones y reportará:
`✓ Proceso completado: 4 correcciones automáticas aplicadas en 1 archivo(s).`

El archivo resultante adoptará el estilo Allman canónico:

```{code-block} c
:linenos:
#include <stdio.h>

void FuncionPrueba(int a)
{
    if (a > 0)
    {
        int *ptr = &a;
        printf("Valor: %d\n", *ptr);
    }
}
```

*Nota:* La violación `0x0105h` (`FuncionPrueba` no `snake_case`) requiere edición manual del alumno para renombrar la función a `funcion_prueba` y evitar desajustes en invocaciones externas.

---

### 4.3 Auto-corrección Interactiva con Previsualización de Diffs

Si querés revisar meticulosamente cada transformación antes de que sea escrita en disco, usá el modo interactivo:

```{code-block} bash
gaff fix --interactive src/
```

La consola mostrará el diff coloreado estilo Git:

```{code-block} text
--- src/prueba.c (original)
+++ src/prueba.c (modificado)
@@ -3,3 +3,4 @@
-void funcion(int a){
-    if(a>0){
+void funcion(int a)
+{
+    if (a > 0)
+    {
¿Aplicar este cambio en src/prueba.c? [s/N]: s
```

---

### 4.4 Verificación de Cambios Previos al Commit (`gaff diff`)

Antes de registrar un commit, verificá que tus modificaciones no introduzcan regresiones de estilo:

```{code-block} bash
gaff diff
```

Si todo tu trabajo reciente cumple las directivas, obtendrás:
`✓ Las modificaciones en 2 archivo(s) cumplen las reglas de estilo de la cátedra.`

---

(manual-gaff-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

Practicá el uso avanzado de **`gaff`** resolviendo los siguientes ejercicios:

::::{exercise} Desafío 1: Auditoría Recursiva de Proyecto
:label: gaff-desafio-1
Auditar todo el árbol de carpetas del proyecto asegurando procesar subdirectorios.

**Instrucción de ejecución:**
```bash
gaff check src/ include/ -r
```
::::

::::{solution} gaff-desafio-1
```bash
gaff check src/ include/ -r
# Verificá que la operación concluya exitosamente con código de salida 0.
```
::::

::::{exercise} Desafío 2: Auto-Corrección Interactiva de Estilo
:label: gaff-desafio-2
Corregir espaciados y llaves Allman previsualizando el diff línea por línea.

**Instrucción de ejecución:**
```bash
gaff fix --interactive src/
```
::::

::::{solution} gaff-desafio-2
```bash
gaff fix --interactive src/
# Confirmá los cambios propuestos y comprobá que 'gaff check src/' apruebe sin advertencias.
```
::::

::::{exercise} Desafío 3: Consulta Didáctica de Reglas
:label: gaff-desafio-3
Consultar la prescripción pedagógica de la regla de único return (`0x200Ch`).

**Instrucción de ejecución:**
```bash
gaff explain 0x200Ch
```
::::

::::{solution} gaff-desafio-3
```bash
gaff explain 0x200Ch
# Revisá la explicación de por qué los retornos múltiples dificultan el rastreo de recursos de memoria.
```
::::

---

(manual-gaff-makefile)=
## 6. Integración en el Flujo de Trabajo y Makefile

Incorporá las siguientes reglas en el `Makefile` de tu proyecto para integrar `gaff` de forma nativa a tu ciclo de desarrollo:

```{code-block} makefile
:linenos:
SRC_DIRS = src include

.PHONY: style-check style-fix style-diff style-hook format

# Auditar estilo en todo el proyecto
style-check:
	@echo "=== Verificando estilo con GAFF ==="
	gaff check -r $(SRC_DIRS)

# Corregir automáticamente violaciones de espaciado y formato
style-fix:
	@echo "=== Aplicando correcciones automáticas GAFF ==="
	gaff fix -r $(SRC_DIRS)

# Auditar únicamente las líneas modificadas en git
style-diff:
	gaff diff

# Formatear el código con clang-format según directivas de cátedra
format:
	gaff format -r $(SRC_DIRS)

# Instalar hook pre-commit de git
style-hook:
	gaff install-hook
```

Ejecutá `make style-check` antes de cada entrega o commit para validar el cumplimiento de las convenciones.

---

(manual-gaff-errores-comunes)=
## 7. Diagnósticos Comunes y Guía de Resolución

A continuación se resumen las violaciones más frecuentes reportadas por `gaff`, su causa y la forma canónica de resolverlas:

| Código | Título de la Regla | Causa Raíz en el Código | Solución Prescriptiva | Autofix |
| :---: | :--- | :--- | :--- | :---: |
| **`0x0007h`** | Llaves Allman Obligatorias | Se abrió la llave `{` al final de la sentencia (`if (...) {` estilo K&R). | Ubicá la llave en su propia línea alineada verticalmente. | ✓ Sí |
| **`0x0105h`** / **`0x0102h`** | Nomenclatura `snake_case` | Nombre de función (`0x0105h`) o variable (`0x0102h`) con mayúsculas (`calcularTotal`). | Renombrá utilizando minúsculas y guiones bajos (`calcular_total`). | Manual |
| **`0x0003h`** | Espacio en Palabras Clave y Operadores | Falta espacio antes o después de operadores binarios o palabras clave (`if(a+b>0)`). | Agregá espacios: `if (a + b > 0)`. | ✓ Sí |
| **`0x0005h`** | Formato de Puntero | El asterisco queda pegado al tipo (`int* ptr`) en lugar del identificador. | Pegá el asterisco al identificador: `int *ptr`. | ✓ Sí |
| **`0x200Ch`** | Máximo un Único Return por Función | La función contiene múltiples sentencias `return` en ramas intermedias. | Creá una variable de estado local (ej. `int estado`), asignale el resultado y retornala al final. | Manual |
| **`0x5003h`** | Guardas de Cabecera `#ifndef` | El archivo `.h` no posee guardas o usa `#pragma once` no portable. | Envolvé el archivo en `#ifndef ARCHIVO_H`, `#define ARCHIVO_H` y `#endif`. | ✓ Sí |
| **`0x3001h`** | Validación Inmediata de `malloc` | Se reservó memoria dinámica sin comprobar inmediatamente si el puntero es `NULL`. | Agregá la verificación: `if (ptr == NULL) { ... }`. | Manual |
| **`0x0004h`** | Indentación de 4 Espacios y Prohibición de Tabuladores | El archivo contiene caracteres `\t` o indentación distinta de 4 espacios. | Reemplazá cada tabulador por 4 espacios de indentación. | ✓ Sí |

#### Refactorización de Retornos Múltiples (`0x200Ch`):
En Programación 1 se enseña a evitar los retornos anticipados porque provocan fugas de memoria accidentales si se omite un `free()` previo.

```{code-block} c
// ✗ INCORRECTO: Múltiples puntos de salida (Regla 0x200Ch)
int buscar_elemento(int *arr, size_t n, int buscado)
{
    for (size_t i = 0; i < n; i++)
    {
        if (arr[i] == buscado)
        {
            return (int)i; // Retorno anticipado
        }
    }
    return -1;
}

// ✓ CORRECTO: Salida estructurada única con variable de estado
int buscar_elemento(int *arr, size_t n, int buscado)
{
    int posicion = -1;
    size_t i = 0;

    while (i < n && posicion == -1)
    {
        if (arr[i] == buscado)
        {
            posicion = (int)i;
        }
        i++;
    }

    return posicion; // Único punto de salida
}
```

---

(manual-gaff-arquitectura)=
## 8. Arquitectura Interna y Mecanismo Técnico

La herramienta **`gaff`** (`2027-A.0`) implementa un motor de análisis estático determinista basado en:

- **Tecnología Núcleo:** **`tree-sitter`** + **`tree-sitter-c`** (sin dependencia de `libclang`), combinado con un motor propio de reglas AST (catálogo versionado `2.0.0`) y formateo externo opcional vía `clang-format` con estilo embebido (`-style={...}`).
- **Taxonomía Común y Exportación:** La salida `--json` (`schema_version: "1.0.0"`) incluye la lista unificada `hallazgos` compartida con el resto del ecosistema (`yutani`), además de soportar OASIS SARIF 2.1.0 (`--sarif`) y resúmenes para GitHub Actions (`--github-summary`).
- **Aislamiento y Determinismo:** Diseñada para operar sin efectos colaterales en entornos de integración continua (CI), terminales de estudiantes y servidores docentes headless.

---

(manual-gaff-ecosistema)=
## 9. Integración y Conexión con el Ecosistema

::::{note}

Ninguna herramienta opera de forma aislada. **`gaff`** forma parte del pipeline
integral de evaluación, verificación y enseñanza de la cátedra.

::::
<!-- {note} -->

### Diagrama de Flujo e Interoperabilidad

::::{mermaid}

graph TD
    SRC[Código C del Estudiante] --> GAF[Gaff: Linter de Estilo]
    GAF -->|Autofix Allman / snake_case| CLANG[clang-format Engine]
    GAF -->|Reporte de Violaciones| RIP[Ripley: Microkernel de Reglas]
    RIP -->|Evaluación Automática| DRD[Dredd: Calificador Masivo]

::::
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Tipo de Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas (Inputs)** | - `Código fuente C (.c y .h)` | Código fuente, AST, binarios, testcases, contratos |
| **Salidas (Outputs)** | - `ripley (reglas de formato 0x0001h-0x00FFh)`
- `dredd (calificación de estilo)` | Informes Markdown, diagnósticos Rich, JSON,
  actas |
| **Sincronización** | `ripley`, `spunkmeyer`, `dredd` | Validación cruzada, flags compartidos y autofix |

### Pipeline de Integración Recomendado

Podés encadenar `gaff` con otras herramientas del ecosistema en una única línea
de comando:

```{code-block} bash
# Pipeline de integración típico
gaff fix -r src/ include/ && ripley check src/

```
<!-- {code-block} bash -->

---

(manual-gaff-seccion-plugins)=
## 10. Extensión, Desarrollo de Plugins y API Python

Para crear tus propias reglas, conectores de evaluación o integrar `gaff`
programáticamente en pipelines de CI/CD:

- 👉 **Consultá la guía completa:** [Guía de Extensión y Creación de
  Plugins](ripley.md)
