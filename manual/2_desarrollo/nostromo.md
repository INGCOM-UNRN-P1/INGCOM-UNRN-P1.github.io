---
title: "Manual de Referencia: nostromo"
subtitle: "Nostromo — Sandbox de Ejecución Segura en Linux con Bubblewrap y Test Runner"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-nostromo)=
# Nostromo — Sandbox de Ejecución Segura en Linux con Bubblewrap y Test Runner

:::{note} Resumen Técnico del Satélite

**Versión documentada:** `2027-A.0` (`2026-12-02`) · **Rol en el ecosistema:** Ejecución confinada y segura de binarios C en
contenedores ligeros sin privilegios mediante Bubblewrap (`bwrap`) y cuotas
`setrlimit`. Control estricto de tiempo de pared (`--timeout`), tiempo de CPU,
memoria RAM máxima (`--memory`), límite de escritura a disco (16 MB) y evaluación
automatizada de suites de casos de prueba `.in` / `.out` con diagnóstico forense
integrado de fallas vía `hal`.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-nostromo-proposito)=
## 1. Propósito y Filosofía Pedagógica

Durante el aprendizaje de la programación en C, los programas desarrollados por
los estudiantes suelen incurrir en condiciones de falla críticas:
- Lazos infinitos que congelan la terminal y saturan el 100% de los núcleos de
  la CPU.
- Fugas o peticiones desmedidas de memoria que activan el *Out-Of-Memory Killer*
  (OOM) del kernel de Linux, cerrando aplicaciones del sistema operativo.
- Lazos de impresión descontrolados que llenan el almacenamiento en disco en
  pocos segundos.
- Accesos no controlados o accidentales al sistema de archivos del usuario.

**`nostromo`** actúa como una cápsula de contención determinista. Todo binario
evaluado se ejecuta dentro de un entorno virtualizado no privilegiado (usando
namespaces de Linux de usuario, PID, red y montaje). Si el programa falla,
`nostromo` lo interrumpe de inmediato, preserva la estabilidad de la estación de
trabajo del alumno y reporta métricas exactas de consumo y causas de terminación.

Los principios rectores de `nostromo` son:

1. **Aislamiento y No Privilegio**: No requiere permisos de superusuario (`sudo`)
   ni demonios pesados de virtualización como Docker o Podman. Se basa en
   Bubblewrap (`bwrap`).
2. **Determinismo y Fidelidad de Recursos**: La medición de CPU y memoria mide
   únicamente al proceso del alumno mediante llamadas `os.wait4` y lanzadores
   aislados, sin contaminar las estadísticas entre sucesivas corridas.
3. **Diagnóstico Forense Inmediato**: Si el programa muere por una señal fatal
   (`SIGSEGV`, `SIGABRT`, `SIGFPE`), `nostromo` convoca automáticamente al motor de
   `hal` para informar la función exacta y la línea del código C que causó el
   colapso.
4. **Resiliencia y Degradación Segura**: En entornos restringidos de CI o
   contenedores donde ciertas capacidades de red no están habilitadas, la
   herramienta detecta los límites del host y ajusta las banderas de aislamiento
   sin interrumpir las pruebas.

---

(manual-nostromo-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

`nostromo` requiere **Python $\ge 3.11$**. En sistemas Linux, el aislamiento
fuerte depende además de los binarios nativos de **Bubblewrap** (`bwrap`).
Verificá instalar los paquetes del sistema antes de invocar la herramienta.

::::
<!-- {important} -->

### 2.1 Requisitos Previos del Sistema

Instalá los paquetes del sistema requeridos según tu distribución:

::::{tab-set}

:::{tab-item} Ubuntu / Debian

```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    build-essential \
    gcc \
    bubblewrap \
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
    bubblewrap \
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
    bubblewrap \
    python3-pip

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Fedora / RHEL -->

:::{tab-item} macOS (Homebrew)

``` bash
# Nota: Bubblewrap es exclusivo de Linux (namespaces de kernel).
# En macOS o entornos BSD se utiliza la degradación por tiempo límite y límites de proceso.
brew install gcc python uv
```
<!-- bash -->

:::
<!-- {tab-item} macOS (Homebrew) -->

:::{tab-item} Windows (WSL2 / Entorno Portable)

```{code-block} bash
:linenos:
# En WSL2 (Ubuntu): el soporte de Bubblewrap es completo.
sudo apt install -y bubblewrap gcc

# En el Entorno Portable (MSYS2 UCRT64):
# Bubblewrap no existe en la API Win32 nativa. nostromo ejecuta los binarios
# acotados por tiempo límite y resuelve automáticamente los ejecutables .exe.
```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Windows (WSL2 / Entorno Portable) -->

::::
<!-- {tab-set} -->

---

### 2.2 Métodos de Instalación de `nostromo`

Instalá `nostromo` de forma aislada en tu entorno de desarrollo:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

``` bash
# Instalación global aislada
uv tool install git+https://github.com/INGCOM-UNRN-P1/nostromo

# O en modo editable desde tu copia local del repositorio:
uv tool install . --editable
```
<!-- bash -->

:::
<!-- {tab-item} uv tool (Recomendado) -->

:::{tab-item} pip / venv

``` bash
# Entorno virtual dedicado
python3 -m venv .venv
source .venv/bin/activate

pip install git+https://github.com/INGCOM-UNRN-P1/nostromo
```
<!-- bash -->

:::
<!-- {tab-item} pip / venv -->

:::{tab-item} pipx

``` bash
pipx install git+https://github.com/INGCOM-UNRN-P1/nostromo
```
<!-- bash -->

:::
<!-- {tab-item} pipx -->

::::
<!-- {tab-set} -->

---

### 2.3 Autocompletado en la Shell

Para habilitar el autocompletado nativo de comandos y parámetros:

```{code-block} bash
nostromo --install-completion
```
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Ejecutá `nostromo doctor` para constatar que el kernel de Linux permita la
creación de espacios de nombres no privilegiados y que las dependencias de
medición estén operativas:

```{code-block} bash
nostromo doctor
```
<!-- {code-block} bash -->

#### Componentes Verificados por `nostromo doctor`:
- **Python Runtime**: Versión $\ge 3.11$.
- **Bubblewrap (`bwrap`) y chequeo real `bwrap_funciona`**: Comprueba no solo
  que `bwrap` esté en el `$PATH`, sino que arranque realmente creando namespaces
  de usuario sin privilegios (importante en distribuciones con AppArmor
  restrictivo como Ubuntu $\ge 23.10$). En Windows, donde `bwrap` no existe de
  forma nativa, su ausencia se reporta como `ADVERTENCIA` (no `ERROR`) y
  `nostromo doctor` retorna `0`.
- **`python3` del sistema**: Revisa la disponibilidad de un intérprete en
  `/usr/bin/python3` o `/bin/python3`, necesario para el lanzador interno de
  medición de CPU y memoria (`rusage`).
- **Perfil de examen (`--aislamiento examen`)**: Audita la compatibilidad con el
  filtro de arquitectura seccomp BPF (x86_64 o aarch64) para bloqueo absoluto de
  sockets de red.

#### Matriz de Resolución de Diagnósticos:

| Alerta de `nostromo doctor` | Causa Raíz | Acción Correctiva Inmediata |
| :--- | :--- | :--- |
| `❌ Bubblewrap (bwrap) ausente` *(en Linux)* | Paquete del sistema no instalado | Ejecutá `sudo apt install bubblewrap` o `sudo pacman -S bubblewrap`. En Windows es `ADVERTENCIA` (exit `0`). |
| `❌ bwrap no arranca (user namespaces)` | Falló la prueba real `bwrap_funciona` por AppArmor o sysctl | Habilitá namespaces con `sudo sysctl -w kernel.unprivileged_userns_clone=1` o configurá la regla de AppArmor. |
| `⚠️ Perfil de examen No disponible` | Arquitectura no soportada o falta seccomp | El modo examen solo corre en `x86_64` y `aarch64` con `bwrap` operativo y Python de sistema disponibles. |

---

(manual-nostromo-comandos)=
## 3. Referencia Completa de Comandos CLI

A continuación se detallan los subcomandos disponibles en la interfaz de
`nostromo`:

| Subcomando | Sintaxis Principal | Propósito y Efecto |
| :--- | :--- | :--- |
| **`run`** | `nostromo run <binario> [args...] [opciones]` | Ejecuta un binario aislado en sandbox con límites de tiempo y memoria. |
| **`test`** / **`check`** | `nostromo test <binario> <carpeta_casos> [opciones]` | Evalúa de punta a punta una suite de casos `.in` / `.out`. |
| **`stress`** | `nostromo stress <binario> <caso_in> [opciones]` | Ejecuta $N$ repeticiones seguidas para medir estabilidad y detectar fugas de memoria. |
| **`doctor`** | `nostromo doctor [--json]` | Audita el soporte de Bubblewrap y perfiles de aislamiento. |
| **`report`** | `nostromo report <binario> <carpeta_casos> [-o out.md]` | Genera directamente la sección Markdown estandarizada para Dredd. |

---

### 3.1 Subcomando `nostromo run`

Ejecuta un ejecutable individual dentro de la cápsula de Bubblewrap. Si el
programa se congela, supera el consumo de memoria o viola límites, es abortado de
forma segura.

``` bash
nostromo run <binario> [ARGS...] [BANDERAS]
```

#### Opciones y Banderas:
- `<binario>` (*obligatorio*): Ruta al ejecutable a probar (por ejemplo `./bin/tp1`).
  En Windows resuelve automáticamente la variante `.exe` si no se especifica.
- `[args...]`: Lista de argumentos adicionales que se traspasan al binario.
- `--stdin`, `-i <texto>`: Cadena de texto enviada a través de la entrada
  estándar (`stdin`).
- `--timeout`, `-t <segundos>`: Tiempo máximo de pared (*wall-clock*) en segundos
  (valor por defecto: `2.0`).
- `--memory`, `-m <megabytes>`: Límite de memoria RAM máxima en Megabytes (valor
  por defecto: `128`).
- `--aislamiento <perfil>`: Perfil del sandbox:
  - `estandar` (por defecto): Confinamiento de filesystem, `/proc`, `/dev` y límites
    POSIX.
  - `examen`: Confinamiento estricto sin red (filtro seccomp BPF), sin variables de
    entorno, `/proc` propio, cuota de 16 procesos y filesystem de solo lectura.
- `--exit-code`: En lugar de salir con el código de estado de `nostromo` (0/1/2),
  propaga el código de retorno exacto del programa evaluado (o $128 + \text{señal}$
  si colapsó por una señal).
- `--json`: Emite el informe completo en formato JSON por `stdout`.

#### Ejemplo de Invocación y Salida:
``` bash
nostromo run ./bin/calculadora 10 20
```

``` text
--- STDOUT ---
El resultado es: 30
```

Si el programa colapsa por una división por cero:
``` bash
nostromo run ./bin/calculadora 10 0
```
``` text
--- STDERR ---

Terminado con señal / error: FPE (12.4 ms, CPU: 820 μs, RSS: 3840 KB)
```

---

### 3.2 Subcomando `nostromo test` (o `nostromo check`)

Evalúa automáticamente una suite completa de casos de prueba basada en parejas
de archivos `<nombre>.in` (entrada) y `<nombre>.out` (salida esperada).

``` bash
nostromo test <binario> <directorio_de_casos> [BANDERAS]
```

#### Opciones y Banderas:
- `<binario>`: Ruta al binario a evaluar.
- `<directorio_de_casos>`: Directorio que contiene los pares de archivos `.in` y
  `.out`.
- `--timeout`, `-t <float>`: Tiempo límite por cada caso de prueba (por defecto: `2.0s`).
- `--memory`, `-m <int>`: Memoria límite por cada caso de prueba (por defecto: `128 MB`).
- `--adaptive-timeout`, `-a`: Ajusta dinámicamente el tiempo límite otorgando
  segundos adicionales a casos con archivos de entrada voluminosos ($> 10\text{ KB}$).
- `--side-by-side`, `-s`: Muestra una tabla comparativa lado a lado
  (*Side-by-Side Diff*) ante discrepancias entre la salida esperada y la
  obtenida.
- `--float-epsilon <float>`: Tolerancia numérica al comparar valores reales en la
  salida. Por ejemplo, `--float-epsilon 0.001` considerará equivalentes `3.1416`
  y `3.1415`.
- `--caso`, `-c <patron>`: Filtra y ejecuta únicamente los casos cuyos nombres
  coincidan con el patrón (admite comodines, por ejemplo `-c "borde-*"`).
  Repetible para múltiples filtros.
- `--etiqueta <tag>`: Ejecuta únicamente los casos marcados con dicha etiqueta en
  su archivo auxiliar `<nombre>.tags`.
- `--aislamiento <estandar|examen>`: Aplica el mismo perfil de sandbox que en
  `nostromo run` a cada caso de la suite (`estandar` por defecto; `examen` para
  confinamiento estricto sin red ni degradación).
- `--no-hal`: Desactiva el diagnóstico forense automático de fallas con HAL.
- `--md`, `--output-md`, `-o <archivo>`: Genera la sección Markdown estructurada
  para Dredd.
- `--json`: Emite el reporte consolidado en JSON.

Ante cada discrepancia (`FAIL (DIFF)`), `nostromo test` genera una **diferencia
pedagógica detallada** que señala la línea y columna exacta de la primera
divergencia, visibiliza espacios en blanco (`·`) y tabulaciones (`→`), distingue
diferencias solo de mayúsculas/minúsculas o tolerancias numéricas, e informa
explícitamente líneas faltantes o sobrantes.

#### Ejemplo de Salida de Evaluación:
``` text
                Evaluación de Casos de Prueba: tp1
┌────────────┬───────────┬─────────┬──────────┬──────────┬──────────┬────────────────────────┐
│ Caso       │ Resultado │ Retorno │   Tiempo │ CPU (μs) │ RAM (KB) │ Detalle                │
├────────────┼───────────┼─────────┼──────────┼──────────┼──────────┼────────────────────────┤
│ caso_01    │   PASS    │    0    │  14.2 ms │     1240 │     4210 │ Coincidencia exacta    │
│ caso_02    │   PASS    │    0    │  11.8 ms │      980 │     4190 │ Coincidencia exacta    │
│ caso_limite│   FAIL    │    0    │  15.1 ms │     1450 │     4320 │ Línea 2: esperaba '10' │
│            │   (DIFF)  │         │          │          │          │ pero obtuvo '11'       │
└────────────┴───────────┴─────────┴──────────┴──────────┴──────────┴────────────────────────┘

╭────────────────────────── Resumen de Evaluación ──────────────────────────╮
│ Aprobados: 2/3 (66.7%) · Tiempo Total: 41.1 ms · CPU Total: 3670 μs · Pico│
│ RAM: 4320 KB                                                              │
╰───────────────────────────────────────────────────────────────────────────╯
```

---

### 3.3 Subcomando `nostromo stress`

Somete al binario a $N$ repeticiones continuas con una entrada determinada para
detectar condiciones de carrera (*race conditions*), problemas de inicialización
y fugas de memoria acumulativas:

``` bash
nostromo stress <binario> <archivo.in_o_directorio> [BANDERAS]
```

#### Opciones y Banderas:
- `--iterations`, `-n <int>`: Cantidad de iteraciones consecutivas (por defecto: `100`).
- `--out`, `-o <archivo.out>`: Archivo de salida esperada para validar que el
  resultado sea determinista en cada ciclo.
- `--timeout`, `-t <float>`: Tiempo límite máximo por iteración (por defecto: `2.0s`).
- `--memory`, `-m <int>`: Límite de memoria por iteración (por defecto: `128 MB`).
- `--json`: Salida en JSON.

`nostromo stress` compara el consumo de memoria RSS inicial contra el final. Si
la memoria crece persistentemente por encima del **50%** con respecto al inicio
**y** el incremento absoluto supera los **1024 KB** (`rss_final - rss_inicial > 1024`),
emite la advertencia `⚠️ Posible fuga detectada`.

---

### 3.4 Mecanismos de Aislamiento, Montajes y Perfiles de Sandbox

`nostromo` implementa un modelo de seguridad por capas en el kernel de Linux:

```{mermaid}
graph TD
    PROG["Binario Compilado del Alumno"] --> BWR["Bubblewrap (bwrap)"]
    BWR --> FS["Aislamiento Filesystem (Montajes RO)"]
    BWR --> NS["Namespaces (PID, IPC, UTS, User)"]
    BWR --> RES["Límites POSIX (setrlimit)"]
    BWR --> SEC["Filtro Seccomp BPF (Modo Examen)"]
    RES --> L1["RLIMIT_CPU (Watchdog CPU)"]
    RES --> L2["RLIMIT_AS / RLIMIT_DATA (Memoria)"]
    RES --> L3["RLIMIT_FSIZE (16 MB Máx Disco)"]
```
<!-- {mermaid} -->

#### 1. Montaje del Sistema de Archivos en Modo Estándar
- **Solo Lectura (`--ro-bind`)**: `/usr`, `/lib`, `/lib64`, `/bin` y el
  directorio donde reside el binario (`binario.parent`) se montan en modo
  estricto de solo lectura. El programa no puede alterar las bibliotecas del
  sistema ni sobreescribir su propio ejecutable.
- **Pseudo-filesystems**: Se montan `/proc` y `/dev` virtuales.
- **Ciclo de vida acoplado (`--die-with-parent`)**: Garantiza que si el proceso
  padre termina, todos los subprocesos confinados dentro del sandbox mueran de
  inmediato, impidiendo la existencia de procesos huérfanos durmientes.

#### 2. Perfil Estándar vs. Perfil de Examen (`--aislamiento examen`)
Para instancias de evaluación formal y exámenes en vivo, `nostromo` provee el
perfil de máxima seguridad:

| Característica | Perfil Estándar (`estandar`) | Perfil de Examen (`examen`) |
| :--- | :--- | :--- |
| **Acceso a Red** | Confinamiento de namespaces (loopback local). | **Bloqueo Total con Seccomp**: toda syscall `socket()` falla con `EACCES` (salvo `AF_UNIX`). Bloquea `io_uring_setup`. |
| **Sistema de Archivos** | Binario y librerías en solo lectura. Directorio actual accesible. | **Solo Lectura Integral**: raíz `/` de solo lectura, `/tmp` efímero en memoria (`--tmpfs`), y un único directorio de trabajo temporal escribible. |
| **Variables de Entorno** | Hereda variables estándar del usuario. | **Entorno Limpio (`--clearenv`)**: solo define `PATH`, `HOME` y `LANG=C.UTF-8`. Ninguna variable docente o secreto es visible. |
| **Confinamiento de Procesos** | Namespace de PIDs estándar. | `/proc` propio y cuota de **máximo 16 procesos concurrentes** (`RLIMIT_NPROC`) para neutralizar *fork bombs*. |
| **Control de Terminal** | Terminal estándar del host. | Sesión propia (`--new-session`) para impedir inyecciones de caracteres `TIOCSTI` hacia el shell docente. |
| **Degradación** | Se adapta si faltan permisos de red en el host. | **Sin degradación**: si falta Bubblewrap o Seccomp, aborta con código `2` (`SANDBOX_NO_DISPONIBLE`). |

#### 3. Cuotas de Recursos del Sistema (`setrlimit`)
Dentro del contenedor se aplican límites estrictos por llamada al sistema:
- **Límite de CPU (`RLIMIT_CPU`)**: Configurado en $\lceil \text{timeout} \rceil + 1$
  segundos. Si un programa con múltiples hilos o un lazo infinito satura los
  núcleos, el kernel envía primero la señal `SIGXCPU` y un segundo después
  `SIGKILL`.
- **Límite de Memoria (`RLIMIT_AS` y `RLIMIT_DATA`)**: Aplica la cuota
  `memoria_mb * 1024 * 1024`. Todo desborde en peticiones `malloc()` o `brk()`
  falla inmediatamente con `ENOMEM` en lugar de congelar el equipo.
  - *Compatibilidad con AddressSanitizer / UBSan*: `nostromo` inspecciona el
    binario por bloques para detectar de forma robusta la presencia de
    `libasan` / `-fsanitize=address` y `libubsan` / `-fsanitize=undefined` y
    preservar `RLIMIT_AS`, evitando colisiones con la asignación masiva de
    *Shadow Memory* de Clang/GCC.
- **Límite de Tamaño de Archivo (`RLIMIT_FSIZE`)**: Fijado en 16 Megabytes. Si un
  alumno entra en un lazo que imprime millones de caracteres con `printf()` o
  escribe a un archivo en disco, el kernel interrumpe el proceso con la señal
  `SIGXFSZ` (`FILE_SIZE_LIMIT`).
- **Core Dumps Gigantes (`RLIMIT_CORE`)**: Se configura en `(0, 0)` durante las
  suites de prueba para no saturar el almacenamiento con volcados de memoria.

---

### 3.5 Medición Precisa de Recursos y Diagnóstico con HAL

A diferencia de herramientas que leen `getrusage(RUSAGE_CHILDREN)` (lo cual
acumula la memoria histórica de todos los subprocesos previos ejecutados en la
sesión), `nostromo` emplea un lanzador de medición propio (`_medidor.py`)
invocado con `python3 -S -E` dentro de un montaje temporal.

- **Medición Individual:** Registra el tiempo de usuario (`utime`), tiempo de
  sistema (`stime`) y el pico real de memoria residente (*Resident Set Size*,
  `ru_maxrss`) de **ese único proceso evaluado**.
- **Integración Forense con HAL:** Cuando un caso de prueba culmina con una señal
  crítica (`SEGFAULT`, `ABORT`, `FPE`), `nostromo` convoca automáticamente a
  `hal run <binario>` para desensamblar el fallo y emitir la causa raíz:
  ``` text
  💥 Falla detectada en 'caso_limite'
  ┌────────────────────────────────────────────────────────────────────────┐
  │ Diagnóstico Forense de HAL:                                            │
  │ Desreferencia de puntero NULL en matriz.c:42                           │
  └────────────────────────────────────────────────────────────────────────┘
  ```

---

### 3.6 Variables de Entorno y Configuración

| Variable | Descripción y Comportamiento |
| :--- | :--- |
| **`NO_COLOR`** | Si está definida, desactiva colores y tablas Rich en la salida de consola. |
| **`CLICOLOR_FORCE`** | Obliga la emisión de códigos de escape ANSI incluso si la salida se redirige. |
| **`PATH`** | Utilizado por `nostromo` para localizar `bwrap`, `python3` y `hal`. |

---

### 3.7 Códigos de Salida Documentados

`nostromo` implementa el siguiente contrato determinista de salida:

#### Contrato Estándar (por defecto):
- **`0`**: Éxito absoluto.
  - En `run`: el binario terminó normalmente con código `0` y dentro de las cuotas.
  - En `test` / `check`: el 100% de los casos de prueba fueron superados.
  - En `stress`: todas las repeticiones concluyeron satisfactoriamente.
  - En `doctor`: entorno y namespaces operativos.
- **`1`**: Fallo del programa evaluado.
  - El ejecutable retornó un código distinto de cero (`NON_ZERO`).
  - El ejecutable excedió el tiempo límite (`TIMEOUT`).
  - El ejecutable murió por una señal del sistema (`SEGFAULT`, `ABORT`, `FPE`, `CPU_LIMIT`).
  - La suite de casos presentó al menos una discrepancia (`DIFF`) o error.
- **`2`**: Error operativo de la herramienta.
  - El archivo binario especificado no existe (`FILE_NOT_FOUND`).
  - El directorio de casos de prueba no contiene archivos válidos.
  - Parámetros de línea de comandos inválidos.
  - Se solicitó `--aislamiento examen` en una máquina que no lo soporta (`SANDBOX_NO_DISPONIBLE`).

#### Modo `--exit-code` (en `nostromo run`):
Si necesitás que un script reciba directamente el retorno del programa:
- Retorna el valor `0..255` retornado por la función `main()` o `exit()`.
- Si el programa murió por una señal, retorna $128 + \text{número de señal}$ (por
  ejemplo, `139` para `SIGSEGV` o `134` para `SIGABRT`).

---

(manual-nostromo-tutorial)=
## 4. Tutorial Paso a Paso con Ejemplos Reales

### Flujo 1: Confinamiento de un Lazo Infinito

Supongamos que tenés un programa `src/lazo.c` con un lazo sin condición de
corte:

```{code-block} c
:linenos:
#include <stdio.h>

int main(void) {
    printf("Comenzando procesamiento intensivo...\n");
    fflush(stdout);
    while (1) {
        // Lazo infinito que satura la CPU
    }
    return 0;
}
```
<!-- {code-block} c -->

Compilalo y ejecutalo bajo `nostromo` acotándolo a 1.5 segundos:

```{code-block} bash
gcc -O0 src/lazo.c -o bin/lazo
nostromo run ./bin/lazo --timeout 1.5
```
<!-- {code-block} bash -->

Salida obtenida en consola (código de retorno `1`):
``` text
--- STDOUT ---
Comenzando procesamiento intensivo...

--- STDERR ---
Tiempo límite de ejecución excedido (Timeout).

Terminado con señal / error: TIMEOUT (1502.1 ms, CPU: 1498 μs, RSS: 3980 KB)
```
Tu estación de trabajo nunca se congela y el proceso es fulminado al cumplirse el
plazo.

---

### Flujo 2: Evaluación Automatizada de Casos de Prueba con Diff

Tenés un directorio `casos/` con:
- `casos/01_simple.in` con texto: `10 20`
- `casos/01_simple.out` con texto: `30`
- `casos/02_negativos.in` con texto: `-5 5`
- `casos/02_negativos.out` con texto: `0`

Ejecutá la verificación completa activando el diff lado a lado:

```{code-block} bash
nostromo test ./bin/calculadora casos/ --side-by-side
```
<!-- {code-block} bash -->

Salida en terminal:
``` text
                Evaluación de Casos de Prueba: calculadora
┌──────────────┬───────────┬─────────┬──────────┬──────────┬──────────┬─────────────────────┐
│ Caso         │ Resultado │ Retorno │   Tiempo │ CPU (μs) │ RAM (KB) │ Detalle             │
├──────────────┼───────────┼─────────┼──────────┼──────────┼──────────┼─────────────────────┤
│ 01_simple    │   PASS    │    0    │  12.1 ms │     1100 │     4120 │ Coincidencia exacta │
│ 02_negativos │   PASS    │    0    │  10.4 ms │      950 │     4090 │ Coincidencia exacta │
└──────────────┴───────────┴─────────┴──────────┴──────────┴──────────┴─────────────────────┘

╭────────────────────────── Resumen de Evaluación ──────────────────────────╮
│ Aprobados: 2/2 (100.0%) · Tiempo Total: 22.5 ms · CPU Total: 2050 μs ·    │
│ Pico RAM: 4120 KB                                                         │
╰───────────────────────────────────────────────────────────────────────────╯
```

---

(manual-nostromo-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

::::{exercise} Desafío 1: Ejecución Segura de Binario con Cuota de Memoria
:label: nostromo-desafio-1
Ejecutar un ejecutable asignándole un tope estricto de 32 Megabytes de RAM y 2
segundos de CPU.

**Instrucción de ejecución:**
``` bash
nostromo run ./bin/tp1 --memory 32 --timeout 2.0
```
<!-- bash -->

::::
<!-- {exercise} Desafío 1: Ejecución Segura de Binario con Cuota de Memoria -->

::::{solution} nostromo-desafio-1

``` bash
nostromo run ./bin/tp1 -m 32 -t 2.0
echo "Código de salida: $?"
```
<!-- bash -->

::::
<!-- {solution} nostromo-desafio-1 -->

::::{exercise} Desafío 2: Evaluación Focalizada de Casos Límite
:label: nostromo-desafio-2
Evaluar únicamente los casos de prueba cuyo nombre comience con `limite-`
mostrando el visor comparativo ante cualquier discrepancia.

**Instrucción de ejecución:**
``` bash
nostromo test ./bin/tp1 casos/ -c "limite-*" --side-by-side
```
<!-- bash -->

::::
<!-- {exercise} Desafío 2: Evaluación Focalizada de Casos Límite -->

::::{solution} nostromo-desafio-2

``` bash
nostromo test ./bin/tp1 casos/ -c "limite-*" -s
```
<!-- bash -->

::::
<!-- {solution} nostromo-desafio-2 -->

::::{exercise} Desafío 3: Prueba de Estrés para Validación de Fugas
:label: nostromo-desafio-3
Ejecutar 50 iteraciones continuas sobre el binario con el archivo de prueba
principal para descartar degradación de memoria.

**Instrucción de ejecución:**
``` bash
nostromo stress ./bin/tp1 casos/01_simple.in --iterations 50
```
<!-- bash -->

::::
<!-- {exercise} Desafío 3: Prueba de Estrés para Validación de Fugas -->

::::{solution} nostromo-desafio-3

``` bash
nostromo stress ./bin/tp1 casos/01_simple.in -n 50
```
<!-- bash -->

::::
<!-- {solution} nostromo-desafio-3 -->

---

(manual-nostromo-makefile)=
## 6. Integración en el Flujo de Trabajo y Makefile

Incorporá la ejecución confinada y la evaluación de pruebas en el `Makefile` de
tu trabajo práctico mediante las metas `run-safe`, `test` y `stress`:

```{code-block} makefile
# ==============================================================================
# Automatización de Pruebas y Sandbox con NOSTROMO
# ==============================================================================
BIN_DIR     ?= bin
TARGET      ?= $(BIN_DIR)/tp1
TEST_DIR    ?= testcases
TIMEOUT     ?= 2.0
MEMORY_MB   ?= 64

# Ejecución segura individual protegida ante lazos y fugas
run-safe: $(TARGET)
	@echo "=== [NOSTROMO] Ejecutando $(TARGET) en Sandbox ($(TIMEOUT)s, $(MEMORY_MB)MB) ==="
	nostromo run $(TARGET) --timeout $(TIMEOUT) --memory $(MEMORY_MB)

# Evaluación masiva de la suite de casos de prueba
test: $(TARGET)
	@echo "=== [NOSTROMO] Evaluando suite de pruebas en $(TEST_DIR)/ ==="
	nostromo test $(TARGET) $(TEST_DIR) --side-by-side

# Prueba de estrés para validar estabilidad
stress: $(TARGET)
	@echo "=== [NOSTROMO] Ejecutando prueba de estrés (100 iteraciones) ==="
	nostromo stress $(TARGET) $(TEST_DIR)/01.in --iterations 100

.PHONY: run-safe test stress
```
<!-- {code-block} makefile -->

Con `make run-safe`, podés correr tu solución sabiendo que ningún lazo infinito
bloqueará tu equipo. Con `make test`, verificás todos los casos antes del commit.

---

(manual-nostromo-arquitectura)=
## 7. Arquitectura Interna y Mecanismo Técnico

El motor de `nostromo` integra componentes de bajo nivel de Linux:

1. **Orquestador Bubblewrap**: Construye un contenedor efímero invocando
   `bwrap` con flags calculados al vuelo:
   - Desconexión de red: `--unshare-all` (o aislamiento modular si el host
     carece de `CAP_NET_ADMIN`).
   - Montaje de bind mounts de sistema (`/usr`, `/bin`, `/lib`, `/lib64`).
   - Pseudo-sistemas de archivos `/proc` y `/dev`.
2. **Lanzador Medidor (`_medidor.py`)**: Se ejecuta dentro del entorno confinado
   invocando `os.wait4(pid, 0)` para capturar con precisión de reloj de hardware
   el tiempo de cómputo en espacio de usuario, tiempo en espacio de kernel y la
   memoria máxima residente (`ru_maxrss`).
3. **Mapeador de Señales**: Traduce códigos de salida de terminación del kernel
   ($128 + \text{señal}$) en diagnósticos claros: `SEGFAULT` (11), `ABORT` (6),
   `FPE` (8), `CPU_LIMIT` (24) o `FILE_SIZE_LIMIT` (25).
4. **Normalizador y Evaluador Diff Pedagógico**: Normaliza retornos de carro
   (`\r\n` a `\n`), elimina espacios en blanco superfluos al final de las
   líneas, aplica comparación con tolerancia epsilon si fue solicitada y reporta
   diferencias pedagógicas detalladas (línea y columna exacta, espacios `·`,
   tabulaciones `→`, mayúsculas, diferencias numéricas y líneas
   faltantes/sobrantes).

---

(manual-nostromo-ecosistema)=
## 8. Integración y Conexión con el Ecosistema

:::{note}

`nostromo` es el motor de ejecución dinámica del ecosistema. Provee la base de
aislamiento sobre la cual corren los evaluadores automáticos de `ripley` y
`dredd`.

:::
<!-- {note} -->

### Diagrama de Interoperabilidad

```{mermaid}
graph TD
    DAE["daedalus (Compilador C)"] -->|Genera Binario| BIN["./bin/programa"]
    TESTS["Casos .in / .out"] --> NOS["nostromo test / run"]
    BIN --> NOS
    NOS -->|Cápsula de Kernel| BWRAP["Bubblewrap + setrlimit"]
    BWRAP -->|Fallo por Señal| HAL["hal (Diagnóstico Forense)"]
    NOS -->|Reporte Markdown / JSON| DRD["dredd (Autograding Masivo)"]
    NOS -->|Plugin 'sandbox'| RIP["ripley check (Linter Central)"]
```
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas** | `daedalus`, `deckard`, `tyrell` | Binarios compilados y casos de prueba generados. |
| **Salidas** | `dredd`, `hal`, Terminal | Reporte interactivo Rich, secciones Markdown `dredd-section`, trazas de consumo y diagnósticos forenses. |
| **Sincronización** | `ripley` | Integrado como plugin satélite `sandbox` para validación de entregas. |

---

(manual-nostromo-seccion-plugins)=
## 9. Extensión, Desarrollo de Plugins y API Python

Podés utilizar el motor de ejecución confinada de `nostromo` directamente desde
tus propios scripts o herramientas en Python:

```{code-block} python
from pathlib import Path
from nostromo.core.sandbox import ejecutar_aislado

# Ejecutar un binario de forma aislada
res = ejecutar_aislado(
    binario=Path("./bin/programa"),
    args=["arg1", "arg2"],
    stdin_texto="10 20\n",
    timeout_segundos=1.5,
    memoria_mb=64,
)

retorno, stdout, stderr, tiempo_ms, err_tipo = res
print(f"Retorno: {retorno}, Tiempo: {tiempo_ms:.1f} ms, Error: {err_tipo}")
print(f"CPU: {res.cpu_tiempo_us} μs, Pico RSS: {res.max_rss_kb} KB")
print(f"Salida: {stdout.strip()}")
```
<!-- {code-block} python -->

Cuando necesitás aislar una herramienta del sistema (por ejemplo el compilador
`gcc` durante un autograder) con directorios explícitos de lectura y escritura,
usá `ejecutar_comando_aislado(...)`:

```{code-block} python
from pathlib import Path
from nostromo.core.sandbox import ejecutar_comando_aislado

res = ejecutar_comando_aislado(
    cmd=["gcc", "-std=c11", "-Wall", "src/main.c", "-o", "build/app"],
    legibles=[Path("src")],
    escribibles=[Path("build")],
    directorio=Path("."),
    timeout_segundos=20.0,
    memoria_mb=1024,
)
```
<!-- {code-block} python -->

Para más detalles sobre la orquestación de satélites y plugins en el ecosistema,
consultá el [Manual de Referencia de Ripley (orquestador y sistema de plugins)](ripley.md).
