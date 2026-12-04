---
title: "Manual de Referencia: ripley"
subtitle: "Ripley — Linter Pedagógico de Reglas Institucionales 0xXXXXh y Microkernel de Auditoría"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-ripley)=
# Ripley — Linter Pedagógico de Reglas Institucionales 0xXXXXh y Microkernel de Auditoría

:::{note} Resumen Técnico del Satélite

**Versión documentada:** `2027-A.0` (`2026-12-02`) · **Rol en el ecosistema:** Orquestador y linter central de cátedra que ejecuta el catálogo canónico V2 de 176 reglas pedagógicas `0xXXXXh` (con soporte multilenguaje para `c`, `python` y `java`), delega compilación/sandbox en `daedalus` + `nostromo` y documentación en `tetsuo`, y coordina plugins desacoplados vía `importlib.metadata`.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-ripley-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`ripley`** forma parte del ecosistema oficial de software de la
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

(manual-ripley-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

`ripley` requiere **Python $\ge 3.11$**. Para proveer la reproducibilidad técnica de la cátedra, verificá instalar las dependencias nativas del sistema operativo antes de instalar el paquete Python.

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
# En MSYS2 UCRT64:
pacman -S --needed \
    mingw-w64-ucrt-x86_64-gcc \
    mingw-w64-ucrt-x86_64-gdb \
    mingw-w64-ucrt-x86_64-clang-tools-extra
```

:::

::::
<!-- {tab-set} -->

---

### 2.2 Métodos de Instalación de `ripley`

La instalación provee dos ejecutables: **`ripley`** (CLI completa) y **`ripley-check`** (binario estudiantil acotado a los subcomandos del alumno). Para integrar `daedalus` y `nostromo` como bibliotecas en memoria, instalá con el extra opcional **`[ecosistema]`**:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

```{code-block} bash
# Instalación aislada desde el repositorio oficial:
uv tool install git+https://github.com/INGCOM-UNRN-P1/ripley

# Con el extra [ecosistema] (daedalus + nostromo):
uv tool install "ripley[ecosistema] @ git+https://github.com/INGCOM-UNRN-P1/ripley"
```

:::

:::{tab-item} pip / venv

```{code-block} bash
# Crear y activar un entorno virtual (Python >= 3.11)
python3 -m venv .venv
source .venv/bin/activate

# Instalar desde el repositorio oficial
pip install git+https://github.com/INGCOM-UNRN-P1/ripley

# O con el extra [ecosistema] (daedalus + nostromo):
pip install "ripley[ecosistema] @ git+https://github.com/INGCOM-UNRN-P1/ripley"
```

:::

:::{tab-item} pipx

```{code-block} bash
# Instalación global aislada en tu PATH
pipx install git+https://github.com/INGCOM-UNRN-P1/ripley
```

:::

:::{tab-item} Zipapp Standalone (ripley.pyz)

```{code-block} bash
# Descarga directa sin instalar paquetes (solo requiere Python >= 3.11):
curl -fL https://github.com/ingcom-unrn-p1/ripley/releases/latest/download/ripley.pyz -o ripley.pyz
python3 ripley.pyz check .
```

:::

::::
<!-- {tab-set} -->

---

### 2.3 Autocompletado en la Shell

La interfaz CLI de `ripley` cuenta con autocompletado nativo para comandos,
flags y archivos. Para configurarlo permanentemente en tu shell:

````{code-block} bash
# Configuración automática en Bash / Zsh / Fish
ripley --install-completion

# Recargá tu sesión de shell:
source ~/.bashrc  # o ~/.zshrc
````
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Toda herramienta del ecosistema cuenta con el subcomando unificado `doctor`.
Ejecutalo para auditar el estado del entorno:

````{code-block} bash
ripley doctor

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

(manual-ripley-comandos)=
## 3. Referencia Completa de Comandos CLI

`ripley` proporciona una interfaz unificada de línea de comandos para verificar código C, ejecutar diagnósticos, gestionar plugins y pre-validar entregas académicas.

### 3.1 Subcomandos del CLI

| Subcomando | Sintaxis Base | Propósito Operativo |
| :--- | :--- | :--- |
| `check` | `ripley check [OPCIONES] [target]` | Verificación estática y dinámica unificada (AST, reglas P1, compilación y ASan). |
| `doctor` | `ripley doctor [--json]` | Diagnóstico de herramientas externas requeridas (`gcc`, `clang`, `valgrind`, `bwrap`). |
| `run` | `ripley run <fuentes.c...> -p <paquete.ripkg>` | Verificación contra paquetes de práctica cerrados de cátedra. |
| `show` | `ripley show <paquete.ripkg> [-e] [-p] [-t]` | Inspecciona un paquete `.ripkg` mostrando consigna (`--enunciado`), pistas (`--pistas`) y casos públicos (`--tests`). |
| `diff-check` | `ripley diff-check [--base\|-b <git-ref>] [--json]` | Verificación incremental acotada a cambios respecto a una rama o commit base (retorna código `2` si el directorio no es un repo git). |
| `watch` | `ripley watch [target] [-p <paquete.ripkg>]` | Modo Live TDD continuo: recompila y ejecuta checks al guardar archivos. |
| `explain` | `ripley explain <regla>` | Explica el fundamento pedagógico y prescribe la solución de una regla `0xXXXXh` (resuelve alias V1 automáticamente). |
| `gcc-explain` | `ripley gcc-explain [archivo\|-] [--json]` | Traduce diagnósticos crípticos de compilador GCC/ld a explicaciones didácticas en español. |
| `analyze` | `ripley analyze [target] [--format json] [--html <ruta>]` | Emite análisis estructurado JSON y/o tablero interactivo HTML con badges de cátedra. |
| `report` | `ripley report [target] [-o <salida.md>]` | Genera directamente la sección Markdown de Ripley para integración con `dredd`. |
| `badge` | `ripley badge [target] [-o <badge.svg>] [-l <etiqueta>]` | Genera un badge SVG reflejando el estado de calidad del proyecto. |
| `lsp` | `ripley lsp` | Inicia el servidor Language Server Protocol (LSP) por `stdio` para diagnóstico en editores. |
| `fix-interactive` | `ripley fix-interactive <archivo.c> [--auto\|-y]` | Aplica auto-correcciones pedagógicas para vicios comunes de C. |
| `style-check` | `ripley style-check <archivos...>` | Verifica conformidad estilística directa contra el estándar oficial de la cátedra. |
| `history` | `ripley history [target]` | Muestra el historial de evolución de corrección de errores del estudiante. |
| `checks` | `ripley checks list [--scope student\|teacher\|all]` | Lista el catálogo unificado de verificaciones y disponibilidad por herramientas. |
| `plugins` | `ripley plugins <list\|dispatch\|git-hook>` | Gestión de plugins locales, ejecución manual de hooks y shims de git. |

:::{note} Subcomandos Docentes
El binario estudiantil `ripley-check` expone únicamente los subcomandos de la tabla anterior. El comando completo `ripley` agrega los subcomandos docentes `evaluate` (evaluación masiva contra rúbricas), `template` (`init`, `skeleton`, `list`, `check`), `testcase` (`skeleton`, `list`, `check`) y `practica` (`init`, `list`, `sync`, `pack`, `show`, `graphics-capture`, `graphics-eval`).
:::

---

### 3.2 Sintaxis Exhaustiva de `ripley check`

El comando `ripley check` es el punto de entrada principal para el estudiante y los pipelines de integración continua.

```{code-block} text
ripley check [OPCIONES] [target]
```

- **`target`**: Ruta al archivo `.c` individual o al directorio raíz del proyecto (por defecto: `.`).

#### Catálogo de Flags y Opciones

| Flag / Opción | Tipo / Valores | Valor por Defecto | Efecto Operativo |
| :--- | :--- | :--- | :--- |
| `--strict` | Booleano | `false` | Retorna código de salida `1` ante cualquier advertencia (`WARN` o `ADVERTENCIA`), bloqueando la pre-entrega. |
| `--profile`, `-p` | `strict` \| `relaxed` \| `exam` | `strict` | Perfil de rigurosidad evaluativa. `exam` trata toda advertencia como fallo bloqueante; `relaxed` tolera advertencias no críticas. |
| `--json` | Booleano | `false` | Emite el reporte de auditoría en formato JSON estructurado hacia `stdout` (alias de `--format json`). |
| `--format` | `rich` \| `json` \| `sarif` | `rich` | Selecciona el motor de visualización del reporte. |
| `--sarif` | `<ruta.sarif>` | Ninguno | Exporta diagnósticos según el estándar OASIS SARIF v2.1.0 (combinable con `--md` en la misma corrida; incluye rutas relativas a `%SRCROOT%`, enlaces al apunte y errores de compilación). |
| `--md`, `--output-md`, `-o` | `<ruta.md>` | Ninguno | Genera un reporte Markdown con veredicto del perfil, secciones `<details>` colapsables (incluyendo «📚 Para estudiar») y marcador `dredd-section`. |
| `--html` | `<ruta.html>` | Ninguno | Genera un informe web interactivo con badges de cátedra y visualización gráfica del puntaje. |
| `--socratic`, `-s` | Booleano | `false` | Modo tutor socrático: muestra pistas conceptuales progresivas en lugar de la solución directa. |
| `--pista` | Booleano | `false` | Oculta números de línea exactos de error en compilación y ejecución, forzando deducción por función y tipo. |
| `--bench` | `O(1)` \| `O(n)` \| `O(n log n)` \| `O(n^2)` | Ninguno | Activa `complexity-bench`: mide la cota asintótica empírica del ejecutable generado. |
| `--bench-pattern` | `<string>` | `"{n}\n"` | Patrón de datos inyectados por stdin para cada corrida de tamaño $N$. |
| `--strict-ub` | Booleano | `false` | Activa `ub-sentinel`: pipeline exhaustivo de detección de comportamiento indefinido tras compilar. |
| `--ub-level` | Entero (1 a 4) | `2` | Nivel de rigor de `ub-sentinel`: 1=Sanitizers, 2=+Clang-Analyzer, 3=+Frama-C, 4=+TSan. |
| `--ub-timeout` | Segundos (entero) | `30` | Límite de tiempo máximo por testcase dentro del análisis de comportamiento indefinido. |
| `--quiet`, `-q` | Booleano | `false` | Suprime toda salida por terminal (útil en git hooks desatendidos). |
| `--exit-zero` | Booleano | `false` | Fuerza código de retorno `0` aunque existan violaciones graves o fallos de compilación. |

:::{important}
En la arquitectura de Ripley, los checks rápidos de AST (`ast.deprecated_api`, `ast.backward_goto`, `ast.loop_termination`, `ast.string_literal_write`, `ast.enum_bitmask`) se ejecutan de forma instantánea tanto en `ripley check` como en el despachador de pre-commit (`ripley plugins dispatch pre_commit_git`) y en el lazo de `ripley watch`.
:::
<!-- {important} -->

---

### 3.3 Diagnóstico del Entorno con `ripley doctor`

`ripley doctor` valida la disponibilidad operativa de binarios y dependencias del sistema:

```{code-block} bash
# Diagnóstico interactivo en consola
ripley doctor

# Diagnóstico estructurado JSON para orquestadores (schema_version 1.0.0)
ripley doctor --json
```

Comprobaciones ejecutadas:
- Compilador obligatorio: `gcc` (si falta, el comando finaliza inmediatamente con código de salida `1`).
- Herramientas de instrumentación dinámica: `valgrind`, `bwrap` (Bubblewrap sandbox), `gdb`.
- Herramientas de análisis y formateo: `clang-format`, `clang-analyzer`, `frama-c`.
- Motores de documentación y reportes: `typst`, `graphviz`.

---

### 3.4 Sistema de Plugins y Entry-Points

`ripley` implementa un microkernel desacoplado que descubre analizadores mediante el grupo de entry-points de Python `ripley.plugins`.

::::{tab-set}

:::{tab-item} Entry-Points Institucionales

Los satélites oficiales del ecosistema exponen adaptadores híbridos (`SatellitePluginAdapter`) en el grupo `ripley.plugins`:

```toml
# En pyproject.toml del satélite colaborador (ej. daedalus, gaff, spunkmeyer)
[project.entry-points."ripley.plugins"]
compiler = "daedalus.ripley_plugin:DaedalusPlugin"
style = "gaff.ripley_plugin:GaffPlugin"
antipatterns = "spunkmeyer.ripley_plugin:SpunkmeyerPlugin"
security = "kaneda.ripley_plugin:KanedaPlugin"
headers_audit = "wierzbowski.ripley_plugin:WierzbowskiPlugin"
macro_security = "zhora.ripley_plugin:ZhoraPlugin"
sandbox = "nostromo.ripley_plugin:NostromoPlugin"
```

El microkernel ejecuta el plugin en memoria (vía llamadas nativas Python) si el paquete está instalado en el mismo entorno, o realiza *CLI fallback* ejecutando el subcomando binario si solo se encuentra en el `$PATH`.

:::
<!-- {tab-item} Entry-Points Institucionales -->

:::{tab-item} Plugins de Proyecto y Git Hooks

Podés definir hooks locales de proyecto en la carpeta `plugins/` de tu repositorio. Ripley despacha estos hooks durante el ciclo de vida:

```bash
# Listar plugins descubiertos en el directorio actual
ripley plugins list --dir .

# Despachar manualmente un hook sobre fuentes stageados de git
ripley plugins dispatch pre_commit_git --git-staged --strict

# Instalar el shim oficial en .git/hooks/pre-commit
ripley plugins git-hook install pre-commit --strict

# Consultar el estado del hook
ripley plugins git-hook status pre-commit
```

Hooks de ciclo de vida disponibles: `session_start`, `pre_compile`, `post_compile`, `pre_test`, `post_test`, `pre_commit_git`.

:::
<!-- {tab-item} Plugins de Proyecto y Git Hooks -->

::::

---

### 3.5 Códigos de Salida (Exit Codes) y Determinismo

Ripley se rige por códigos de terminación POSIX estrictos para integrarse en Makefiles, CI/CD y scripts de pre-entrega:

| Código | Estado | Criterio de Activación |
| :---: | :--- | :--- |
| **`0`** | **Aprobado (Éxito)** | Compilación exitosa, pruebas aprobadas, y cero errores de AST. Si no se usa `--strict`, se admiten advertencias menores. |
| **`1`** | **Rechazado (Bloqueo)** | • Error de compilación GCC/Clang.<br/>• Pruebas funcionales fallidas o memory leaks.<br/>• Violación de reglas AST con severidad `ERROR`.<br/>• Violación de reglas AST con severidad `ADVERTENCIA` si se activó `--strict` o perfil `exam`.<br/>• Fallo en cota asintótica de `--bench` o comportamiento indefinido en `--strict-ub`.<br/>• En `ripley doctor`: falta `gcc` en `$PATH`. |
| **`2`** | **Error de Invocación** | Argumento CLI no reconocido, target inexistente, hook desconocido en `plugins dispatch`, o ejecución de `diff-check` fuera de un repositorio git. |

Si pasás el flag `--exit-zero`, el comando retorna código `0` aun cuando existan errores de código, reservado únicamente para recopiladores de métricas no bloqueantes.

---

### 3.6 Formatos de Reportes de Pre-entrega

Ripley genera devoluciones técnicas con diagnósticos accionables en múltiples formatos:

1. **Rich Console (Por defecto)**: Tablas ANSI en terminal, diagnósticos traducidos de GCC en español, punteros visuales al archivo y sugerencias pedagógicas con código corregido.
2. **JSON Estructurado (`--json` / `--format json`)**:
   Objeto con `schema_version`, `compilation`, `hallazgos` (con rutas relativas, severidad, archivo, línea, código de regla y sugerencia), `ast_findings`, `tests` y `metrics`.
3. **SARIF 2.1.0 (`--sarif ruta.sarif`)**:
   Estándar de análisis estático consumible por GitHub Code Scanning, GitLab CI y VS Code SARIF Viewer. Puede emitirse **en la misma corrida que `--md`**, normaliza rutas relativas a `%SRCROOT%`, incluye enlaces directos al apunte y reporta también errores de compilación.
4. **Markdown (`--md` / `--output-md reporte.md`)**:
   Documento con el veredicto del perfil evaluado, bloques colapsables `<details>` (incluyendo la sección **«📚 Para estudiar»** con referencias al apunte) y marcador `dredd-section` listo para Pull Requests de GitHub o informes de `dredd`.
5. **HTML Interactivo (`--html informe.html`)**:
   Tablero autocontenido con desglose de puntaje sobre 10 puntos, resumen visual de reglas respetadas y badges pedagógicos de cátedra.

---

### 3.7 Configuración (`ripley.toml`), Exclusiones y Supresiones

Podés configurar el comportamiento por proyecto mediante un archivo `ripley.toml` en la raíz del repositorio:

```{code-block} toml
[general]
pistas = true                  # Equivalente a activar P1_PISTA=1 en el entorno

[reglas]
ignorar = ["0x0007h"]          # Códigos de regla a omitir globalmente en el proyecto

[actividad]
tema = "punteros"              # Perfil temático de la práctica
satelites = ["gaff", "kaneda", "spunkmeyer"]
```
<!-- {code-block} toml -->

- **Exclusión de archivos (`.ripleyignore`)**: Lista patrones de rutas (sintaxis tipo `.gitignore`) que `ripley` omitirá durante el análisis.
- **Supresión puntual en línea**: Agregá `// ripley:disable-line=<codigo>` al final de una línea específica para suprimir una regla justificada en ese punto.
- **Catálogos multilenguaje**: Además del catálogo principal de **C**, `ripley` soporta catálogos de reglas para **`python`** y **`java`**.

---

(manual-ripley-tutorial)=
## 4. Tutorial Paso a Paso con Ejemplos Reales

### Caso de Estudio

Considerá el siguiente fragmento de código representativo:

````{code-block} c
:linenos:
// Violación de regla institucional 0x1001h (Estructura de control sin bloque de llaves)
void procesar(int a) {
    if (a > 0)
        a++; // Falla 0x1001h: Toda sentencia de control debe tener llaves {}
}

````
<!-- {code-block} c -->

### Ejecución de la Herramienta

Ejecutá el análisis desde tu terminal:

````{code-block} bash
ripley check src/ include/

````
<!-- {code-block} bash -->

### Salida Obtenida en Consola

````{code-block} text
:linenos:
⚠️ REPORTE DE AUDITORÍA RIPLEY (Reglas de Cátedra):
┌──────────────┬─────────┬────────────────────────────────────────────────────────┐
│ Archivo:L:C  │ Regla   │ Descripción del Diagnóstico                            │
├──────────────┼─────────┼────────────────────────────────────────────────────────┤
│ proc.c:3:5   │ 0x1001h │ Estructura de control 'if' sin bloque explícito '{}'.  │
│ proc.c:1:23  │ 0x0007h │ Llave de apertura en estilo K&R (exigido: Allman).     │
└──────────────┴─────────┴────────────────────────────────────────────────────────┘
💡 Ejecutá 'ripley explain 0x1001h' para ver el ejemplo correcto y fundamento.

````
<!-- {code-block} text -->

::::{note}

El catálogo actual corresponde a la **versión V2** de **176 reglas canónicas**
sincronizadas con `gaff` (por ejemplo, estilo Allman pasó a `0x0007h`). Si
invocás `ripley explain` o configurás `[reglas] ignorar` con un código de la
numeración anterior V1 (como `0x000Bh`), `ripley` resuelve automáticamente el
alias V1 → V2.

::::
<!-- {note} -->

---

(manual-ripley-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

Practicá el uso avanzado de **`ripley`** resolviendo los siguientes ejercicios:

::::{exercise} Desafío 1: Auditoría Integral de Código Estudiantil
:label: ripley-desafio-1
Escanear todo el código fuente antes de enviar al autograder.

**Instrucción de ejecución:**
``` bash
ripley check src/ include/
```
<!-- bash -->

::::
<!-- {exercise} Desafío 1: Auditoría Integral de Código Estudiantil -->

::::{solution} ripley-desafio-1

``` bash
ripley check src/ include/
# Verificá que la operación concluya exitosamente con código de salida 0.
```
<!-- bash -->

::::
<!-- {solution} ripley-desafio-1 -->

::::{exercise} Desafío 2: Consulta de Fundamentos Pedagógicos
:label: ripley-desafio-2
Consultar por qué está prohibida la sentencia `goto` (0x1006h).

**Instrucción de ejecución:**
``` bash
ripley explain 0x1006h
```
<!-- bash -->

::::
<!-- {exercise} Desafío 2: Consulta de Fundamentos Pedagógicos -->

::::{solution} ripley-desafio-2

``` bash
ripley explain 0x1006h
# Revisá el archivo generado o el informe en terminal para confirmar la resolución del problema.
```
<!-- bash -->

::::
<!-- {solution} ripley-desafio-2 -->

::::{exercise} Desafío 3: Verificación con Modo Estricto de Cátedra
:label: ripley-desafio-3
Correr auditoría bloqueando commits si existen violaciones institucionales.

**Instrucción de ejecución:**
``` bash
ripley check src/ --strict
```
<!-- bash -->

::::
<!-- {exercise} Desafío 3: Verificación con Modo Estricto de Cátedra -->

::::{solution} ripley-desafio-3

``` bash
ripley check src/ --strict
# Comprobá que la salida confirme la ausencia de advertencias o errores pendientes.
```
<!-- bash -->

::::
<!-- {solution} ripley-desafio-3 -->

---

(manual-ripley-makefile)=
## 6. Integración en el Flujo de Trabajo y Makefile

Para garantizar entregas sin penalizaciones, incorporá `ripley` directamente en el `Makefile` de tu proyecto mediante el target estándar `check`. De esta manera podés auditar tu solución antes de realizar commits o generar el paquete final de entrega.

### 6.1 Configuración Canónica de Targets

Agregá los siguientes targets al `Makefile` de tu trabajo práctico:

````{code-block} makefile
:linenos:
CC ?= gcc
CFLAGS ?= -std=c11 -Wall -Wextra -Werror -pedantic -g
RIPLEY ?= ripley

# Directorios de código fuente y encabezados
SRC_DIR = src
INC_DIR = include
BUILD_DIR = build
TARGET = $(BUILD_DIR)/tp

.PHONY: all clean check check-strict check-json pre-entrega

all: $(TARGET)

$(TARGET): $(SRC_DIR)/main.c
	@mkdir -p $(BUILD_DIR)
	$(CC) $(CFLAGS) -I$(INC_DIR) $< -o $@

# Verificación estándar de desarrollo (diagnósticos en terminal)
check:
	@echo "=== Verificando calidad y reglas de cátedra con Ripley ==="
	$(RIPLEY) check .

# Verificación estricta de pre-entrega (falla ante cualquier advertencia)
check-strict:
	@echo "=== Verificación estricta previa a entrega ==="
	$(RIPLEY) check . --strict --profile strict

# Generación de reporte JSON para CI / validación desatendida
check-json:
	@mkdir -p $(BUILD_DIR)
	$(RIPLEY) check . --json > $(BUILD_DIR)/ripley_report.json

# Pipeline completo de pre-entrega: compila, audita y valida contratos
pre-entrega: all check-strict
	@echo "✓ Proyecto listo para empaquetar y entregar."

clean:
	rm -rf $(BUILD_DIR)
````
<!-- {code-block} makefile -->

### 6.2 Flujo de Trabajo en Terminal

1. **Durante el desarrollo:** Ejecutá `make check` tras modificar funciones o estructuras. Obtenés diagnósticos pedagógicos inmediatos sin interrumpir el flujo si solo existen advertencias menores.
2. **Antes de entregar:** Ejecutá `make check-strict`. Si el comando termina con código de error `1`, corregí las observaciones antes de subir tu commit.
3. **Automatización con Git Hook:** Si querés impedir commits con errores en tu máquina local, activá el hook integrado de Ripley:
   ```bash
   ripley plugins git-hook install pre-commit --strict
   ```

---

(manual-ripley-arquitectura)=
## 7. Arquitectura Interna y Mecanismo Técnico

La herramienta **`ripley`** implementa un motor de alta precisión basado en:

- **Tecnología Núcleo:** Microkernel Python con descubrimiento de plugins vía
  `importlib.metadata` entry-points (`ripley.plugins`), adaptadores híbridos
  `SatellitePluginAdapter` (llamada en memoria o *CLI fallback*) y generadores
  de reportes multiformato (Rich, JSON, SARIF 2.1.0, Markdown, HTML).
- **Delegación en el Ecosistema:** Delega la compilación y ejecución aislada en
  `daedalus` + `nostromo`, y la auditoría de documentación en `tetsuo` (en
  reemplazo de `esper`, ya retirado del ecosistema).
- **Catálogos Multilenguaje y Reglas V2:** Mantiene el catálogo unificado V2 de
  176 reglas canónicas sincronizadas con `gaff` (con resolución de alias V1) y
  soporte de catálogos para `c`, `python` y `java`.
- **Aislamiento y Determinismo:** Diseñada para operar sin efectos colaterales
  en entornos de integración continua (CI), terminales de estudiantes y
  servidores docentes headless.

---

(manual-ripley-ecosistema)=
## 8. Integración y Conexión con el Ecosistema

::::{note}

Ninguna herramienta opera de forma aislada. **`ripley`** forma parte del
pipeline integral de evaluación, verificación y enseñanza de la cátedra.

::::
<!-- {note} -->

### Diagrama de Flujo e Interoperabilidad

::::{mermaid}

graph TD
    SRC[Código C del Estudiante] --> RIP[Ripley: Microkernel de Cátedra]
    GAF[Gaff: Estilo 0x00XXh] --> RIP
    SPK[Spunkmeyer: Antipatrones 0x10XXh] --> RIP
    MOT[Motoko: Modularidad 0x20XXh] --> RIP
    KND[Kaneda: Seguridad KAN001-KAN007] --> RIP
    ZHO[Zhora: Macros 0x40XXh] --> RIP
    RIP -->|Evaluación Unificada| DRD[Dredd: Autograding Masivo]
    RIP -->|Reporte Pedagógico| TERM[Terminal del Estudiante]

::::
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Tipo de Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas (Inputs)** | - `Código C de entregas de estudiantes` | Código fuente, AST, binarios, testcases, contratos |
| **Salidas (Outputs)** | - `dredd (orquestación masiva)`
- `Estudiante (diagnósticos en terminal)` | Informes Markdown, diagnósticos
  Rich, JSON, actas |
| **Sincronización** | `daedalus`, `nostromo`, `gaff`, `spunkmeyer`, `kaneda`, `zhora`, `motoko`, `wierzbowski`, `tetsuo`, `dredd` | Compilación/sandbox, validación cruzada, flags compartidos y autofix |

### Pipeline de Integración Recomendado

Podés encadenar `ripley` con otras herramientas del ecosistema en una única
línea de comando:

````{code-block} bash
# Pipeline de integración típico
ripley check src/ include/ --md reporte_auditoria.md

````
<!-- {code-block} bash -->

---

(manual-ripley-seccion-plugins)=
## 9. Extensión, Desarrollo de Plugins y API Python

Para crear tus propias reglas, conectores de evaluación o integrar `ripley`
programáticamente en pipelines de CI/CD, registrá tu paquete en el grupo de
entry-points `ripley.plugins` (ver sección **3.4 Sistema de Plugins y
Entry-Points** arriba) o agregá scripts de hook en el directorio `plugins/` de
tu repositorio y verificalos con `ripley plugins list`.
