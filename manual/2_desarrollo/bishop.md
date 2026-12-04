---
title: "Manual de Referencia: bishop"
subtitle: "Bishop — Visualizador Pedagógico de Memoria Stack & Heap en ASCII, HTML y Mermaid"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-bishop)=
# Bishop — Visualizador Pedagógico de Memoria Stack & Heap en ASCII, HTML y Mermaid

:::{note} Resumen Técnico del Satélite

**Versión documentada:** `2027-A.0` (`2026-12-02`) · **Rol en el ecosistema:** Inspección dinámica de memoria en tiempo de ejecución para código C mediante la API Python de GDB y símbolos DWARF: renderiza marcos de pila (Stack Frames), variables locales, referencias de punteros y bloques del Heap. Genera trazas paso a paso navegables en HTML («Python Tutor para C»), diagramas estructurales de TDAs (listas y árboles) en Mermaid y Typst, esquemas de alineación de `struct` (layout), scripts interactivos para GDB (`gdb-script`) y auditorías automatizadas de fugas y punteros colgantes.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-bishop-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`bishop`** forma parte del ecosistema oficial de software de la cátedra de Programación 1 (UNRN). Su diseño atiende a la dificultad pedagógica más pronunciada en la materia: comprender el modelo de memoria de C, la dirección de crecimiento del stack, el ciclo de vida de los punteros y la memoria dinámica reservada en el heap.

1. **Evidencia Técnica Directa**: Todo dato visualizado proviene de la memoria real del proceso instrumentado bajo la API Python de GDB con símbolos DWARF `-g -O0`.
2. **Acción Correctiva Concreta**: Cada puntero huérfano, solapamiento de buffer o dangling pointer se señala con su dirección hexadecimal exacta y la variable culpable.
3. **Autonomía del Estudiante**: Permite «ver» la memoria paso a paso en el navegador o en la propia terminal, sin necesidad de comandos crípticos de GDB.
4. **Objetividad Docente**: Estandariza la evaluación de manejo de punteros y memoria dinámica en Dredd y Ripley.

---

(manual-bishop-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

Para proveer la reproducibilidad técnica de la cátedra, verificá contar con **Python $\ge 3.11$** e instalar las dependencias nativas del sistema operativo antes de instalar el paquete Python. `bishop` requiere únicamente `gcc` y `gdb` (con soporte Python) como binarios del sistema.

::::
<!-- {important} -->

### 2.1 Requisitos Previos del Sistema

Instalá los paquetes del sistema requeridos según tu distribución o entorno:

::::{tab-set}

:::{tab-item} Ubuntu / Debian

```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    gcc \
    gdb \
    python3-pip \
    python3-venv
```

:::

:::{tab-item} Arch Linux / Manjaro

```{code-block} bash
:linenos:
sudo pacman -S --needed \
    gcc \
    gdb \
    python-pip \
    uv
```

:::

:::{tab-item} Fedora / RHEL

```{code-block} bash
:linenos:
sudo dnf install -y \
    gcc \
    gdb \
    python3-pip
```

:::

:::{tab-item} macOS (Homebrew)

```{code-block} bash
brew install gcc gdb uv
```

:::

:::{tab-item} Windows (WSL2 Recomendado / MSYS2)

```{code-block} bash
:linenos:
# En WSL2 (Ubuntu): utilizar los paquetes de Ubuntu/Debian arriba.
# En MSYS2 UCRT64:
pacman -S --needed \
    mingw-w64-ucrt-x86_64-gcc \
    mingw-w64-ucrt-x86_64-gdb
```

:::

::::
<!-- {tab-set} -->

---

### 2.2 Métodos de Instalación de `bishop`

Instalá `bishop` mediante cualquiera de los siguientes métodos estándar. Si querés que `bishop` delegue la compilación en `daedalus` como biblioteca del ecosistema, incluí el extra opcional `[ecosistema]` (sin ese extra usa el fallback directo con `gcc -g -O0 -std=c11 ... -lm`):

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

```{code-block} bash
# Instalación aislada desde el repositorio oficial:
uv tool install git+https://github.com/INGCOM-UNRN-P1/bishop

# Con integración opcional del ecosistema (daedalus):
uv tool install "bishop[ecosistema] @ git+https://github.com/INGCOM-UNRN-P1/bishop"
```

:::

:::{tab-item} pip / venv

```{code-block} bash
# Crear y activar un entorno virtual (Python >= 3.11)
python3 -m venv .venv
source .venv/bin/activate

# Instalar desde el repositorio oficial
pip install git+https://github.com/INGCOM-UNRN-P1/bishop

# O con el extra opcional [ecosistema] (daedalus):
pip install "bishop[ecosistema] @ git+https://github.com/INGCOM-UNRN-P1/bishop"
```

:::

:::{tab-item} pipx

```{code-block} bash
# Instalación global aislada en tu PATH
pipx install git+https://github.com/INGCOM-UNRN-P1/bishop
```

:::

::::
<!-- {tab-set} -->

---

### 2.3 Autocompletado en la Shell

La interfaz CLI de `bishop` cuenta con autocompletado nativo para comandos, flags y archivos `.c`:

```{code-block} bash
# Configuración automática en Bash / Zsh / Fish
bishop --install-completion

# Recargá tu terminal:
source ~/.bashrc  # o ~/.zshrc
```
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Ejecutá el subcomando `doctor` para constatar que el compilador y el depurador cumplan las exigencias de instrumentación:

```{code-block} bash
bishop doctor
```
<!-- {code-block} bash -->

#### Componentes Auditados por el Diagnóstico:
- **Python Runtime**: Versión $\ge 3.11$.
- **Compilador GCC**: Presencia en `PATH` para compilar código fuente con `-g -O0` (fallback `gcc -g -O0 -std=c11 ... -lm`).
- **Depurador GDB**: Presencia en `PATH` y soporte de API Python interna (único motor de inspección dinámica de memoria; si no está disponible, `bishop` cae a dibujo estático del fuente emitiendo un aviso por `stderr`).

Podés solicitar el informe en JSON estructurado:

```{code-block} bash
bishop doctor --json
```
<!-- {code-block} bash -->

---

(manual-bishop-comandos)=
## 3. Referencia Detallada de Uso y Comandos CLI

::::{important} Regla Fundamental de Entrada

`bishop` inspecciona **archivos de código fuente C** (`.c` o `.h`), **NO binarios precompilados**. Si le pasás un binario compilado (ej: `./bin/programa`), `bishop` abortará de inmediato con error explicando que necesita el archivo fuente para compilarlo internamente con símbolos de depuración DWARF (`-g -O0`).

::::
<!-- {important} -->

### 3.1 Resumen General de Subcomandos

| Subcomando | Propósito y Efecto |
| :--- | :--- |
| `bishop trace <fuente.c> [ARGUMENTOS...]` | Traza la ejecución del programa (pasando argumentos opcionales a `argv`) y renderiza el estado vivo del Stack y Heap. |
| `bishop diagram <fuente.c\|datos.json>` | Genera diagramas de memoria o de TDAs (árboles y listas) en Mermaid, Typst o ASCII. |
| `bishop layout <archivo.c\|.h>` | Visualiza el layout byte a byte de un `struct`, destacando el relleno de alineación (*padding*) según `--abi`. |
| `bishop audit <fuente.c>` | Audita anomalías críticas: punteros colgantes (*dangling*), fugas de memoria y solapamientos (admite `--json`). |
| `bishop ascii <fuente.c>` | Muestra marcos de Stack y relaciones de punteros con flechas ASCII en terminal (admite `--json`). |
| `bishop beginner <fuente.c>` | Modo simplificado para principiantes con descripciones en lenguaje natural rioplatense (admite `--json`). |
| `bishop heap <fuente.c>` | Auditoría exclusiva del Heap: bloques activos, tamaños y punteros asociados (admite `--json`). |
| `bishop heap-map <fuente.c>` | Mapa visual de fragmentación del Heap (bloques libres vs ocupados; admite `--json`). |
| `bishop diff <fuente.c>` | Compara la memoria antes y después de una invocación de función (admite `--json`). |
| `bishop snapshot <fuente.c>` | Captura una instantánea exacta de memoria en un número de línea específico (admite `--json`). |
| `bishop report <fuente.c>` | Genera la sección Markdown para integración con Dredd (admite `--json`). |
| `bishop gdb-script` | Imprime la ruta a `gdb_memoria.py` para cargarlo en GDB con `source` (comandos `bishop-seguir` y `bishop-memoria`). |
| `bishop doctor` | Verifica las dependencias operativas del entorno (Python $\ge 3.11$, GCC, GDB con Python). |

---

### 3.2 Subcomando `bishop trace`

Ejecuta el código fuente instrumentado bajo GDB y renderiza la memoria. Admite argumentos posicionales `[ARGUMENTOS...]` que se reenvían como `argv` al programa trazado:

```{code-block} bash
bishop trace ejercicio.c -- arg1 arg2
```
<!-- {code-block} bash -->

#### Opciones y Banderas de Trazado

| Bandera / Opción | Tipo | Por Defecto | Descripción |
| :--- | :---: | :---: | :--- |
| `--break`, `-b <punto>` | `str` | `None` | Función o línea donde pausar la ejecución (ej: `-b main:14` o `-b swap`). |
| `--html <archivo.html>` | `Path` | `None` | **Visualizador web interactivo paso a paso** («Python Tutor para C»). |
| `--input`, `-i <archivo>` | `Path` | `None` | Redirige un archivo de texto hacia la entrada estándar (`stdin`) del programa trazado con `--html`. |
| `--max-steps <N>` | `int` | `300` | Límite máximo de pasos de instrucción registrados en la traza paso a paso (rango: 1 a 5000). |
| `--hasta-falla` | Flag | `False` | Captura forense: guarda los últimos `--max-steps` pasos antes de un `SIGSEGV` o fallo, abriendo la página web en la línea de la caída. |
| `--limite-pila <KiB>` | `int` | `None` | Reduce el límite de stack del proceso (ej: `64` KiB) para forzar rápidamente un Stack Overflow en recursiones infinitas. |
| `--mermaid`, `-m` | Flag | `False` | Emite el diagrama de relaciones de punteros en formato Mermaid por terminal. |
| `--json` | Flag | `False` | Emite la traza completa y los snapshots en formato JSON estructurado. |
| `--md`, `--output-md`, `-o <path>` | `Path` | `None` | Genera reporte Markdown con el bloque contractual para Dredd. |

---

### 3.3 Visualizador Web Interactivo Paso a Paso (`--html`)

Al invocar `bishop trace` con la bandera `--html traza.html`, `bishop` se transforma en un **entorno de ejecución paso a paso autónomo**:

1. **Ejecución Línea por Línea**: Utiliza la API Python interna de GDB para avanzar instrucción a instrucción. Ingresa a las funciones del estudiante y saltea automáticamente las rutinas internas de la biblioteca estándar (`printf`, `malloc`).
2. **Página Web Autónoma (Single-File Offline)**: El archivo `.html` generado no requiere conexión a Internet ni servidores locales. Podés abrirlo directamente con cualquier navegador (`firefox traza.html`, `google-chrome traza.html`).
3. **Componentes Visuales en el Navegador**:
   - **Visor de Código**: Resalta en verde la línea recién ejecutada y en azul la próxima línea a procesar.
   - **Pila de Llamadas (Stack Frames)**: Cada función activa muestra sus variables locales. Las variables aparecen recién después de declararse e inicializarse, evitando lecturas confusas de memoria basura.
   - **Resaltado Dinámico de Cambios**: Toda variable o puntero que cambia de valor en el paso actual se ilumina con una animación destacada.
   - **Visualización de Punteros**: Los punteros muestran las flechas que apuntan hacia variables locales en el stack o hacia bloques dinámicos en el heap.
   - **Consola de Salida Acumulada**: Muestra el `stdout` del programa actualizado paso a paso en sincronía con el código.
   - **Controles de Reproducción**: Navegación con botones («Paso Siguiente», «Paso Anterior»), barra deslizadora (*slider*) o directamente con las teclas de flecha del teclado.

```{code-block} bash
bishop trace tp1.c --html traza.html
```
<!-- {code-block} bash -->

#### Diagnóstico Forense de Fallas con `--hasta-falla`

Cuando un programa termina abruptamente con `Segmentation fault` tras ejecutar un lazo extenso, una traza normal guardaría únicamente los primeros 300 pasos y se perdería el momento de la caída.

Con `--hasta-falla`, `bishop` ejecuta el programa en **dos pasadas idénticas**:
- En la primera pasada, cuenta los pasos totales hasta la señal fatal (`SIGSEGV`, `SIGABRT`).
- En la segunda pasada, guarda la ventana final de los últimos `--max-steps` pasos previos a la muerte del proceso.
- La página web abre automáticamente en el paso exacto de la falla y resalta la instrucción que provocó la falta.

```{code-block} bash
bishop trace algoritmo_roto.c --hasta-falla --html falla.html
```
<!-- {code-block} bash -->

#### Control de Recursión con `--limite-pila`

Para diagnosticar recursiones que no convergen a su caso base, una pila convencional de Linux (8 MiB) tardaría cientos de miles de llamadas en agotarse. Con `--limite-pila 64` (restringido a 64 KiB), el desbordamiento de pila (*Stack Overflow*) ocurre en unas pocas decenas de llamadas, permitiendo visualizar la recursión descontrolada de forma inmediata:

```{code-block} bash
bishop trace recursion_infinita.c --hasta-falla --limite-pila 64 --html overflow.html
```
<!-- {code-block} bash -->

---

### 3.4 Subcomando `bishop diagram`

Genera diagramas gráficos listos para incluir en apuntes, informes de trabajos prácticos o enunciados de exámenes.

```{code-block} bash
bishop diagram lista.c --formato mermaid
```
<!-- {code-block} bash -->

#### Formatos Admitidos (`--formato`, `-f`):
- `mermaid`: Diagrama de nodos y enlaces para renderizar en GitHub, GitLab o MyST Markdown.
- `ascii`: Esquema de texto con cajas y flechas apto para terminales y comentarios de código.
- `typst`: Código Typst nativo listo para compilar con `typst compile` o embeber con `#include "diagrama.typ"`.

#### Abstracción de TDAs Recursivos (`--tda` y `--raiz`)

En lugar de renderizar cajas genéricas de memoria física, `--tda` interpreta la estructura de datos abstracta:

- `--tda arbol`: Dibuja un árbol jerárquico con la raíz arriba. En árboles binarios ubica los hijos a la izquierda o derecha según inorden; en árboles n-arios centra los padres sobre sus hijos.
- `--tda lista`: Dibuja una cadena de nodos conectados por flechas direccionales (`sig`, `ant` para listas dobles, o retorno a la cabeza en circulares).
- `--raiz <variable>`: Especifica la variable de cabecera o puntero que contiene la referencia al primer nodo.

```{code-block} bash
# Diagramar una lista enlazada a partir de un fuente C:
bishop diagram lista.c --tda lista --raiz cabeza --formato mermaid -o lista.md

# Diagramar un árbol binario en Typst para una evaluación:
bishop diagram arbol.c --tda arbol --raiz raiz_arbol --formato typst -o arbol.typ
```
<!-- {code-block} bash -->

También podés alimentar `bishop diagram` directamente con un archivo `.json` descriptivo sin compilar código C. Para `--tda arbol`, el nodo raíz se representa directamente como objeto:

```{code-block} json
{"dato": 8, "izq": {"dato": 3, "izq": null, "der": null}, "der": null}
```
<!-- {code-block} json -->

Para `--tda lista`, podés pasar un arreglo directo (`[1, 2, 3]`) o un objeto con lista doblemente enlazada (`{"valores": [1, 2, 3], "doble": true}`).

Invocalo así:

```{code-block} bash
bishop diagram datos.json --tda arbol --formato mermaid
```
<!-- {code-block} bash -->

---

### 3.5 Subcomando `bishop layout`

Inspecciona la disposición en memoria física byte a byte de un `struct` en C, calculando el relleno de alineación (*padding*) según la ABI elegida:

```{code-block} bash
bishop layout registros.h --struct Alumno --abi x86_64 --formato ascii
```
<!-- {code-block} bash -->

#### Opciones de Layout
- `-s, --struct <nombre>`: Nombre de la estructura a inspeccionar (obligatorio si el archivo define varios structs).
- `--abi <abi>`: Arquitectura/ABI de referencia para calcular tamaños y alineación. Valores admitidos: `x86_64`, `x86_64-windows`, `i386`, `aarch64`, `riscv64`.
- `-f, --formato <mermaid|typst|ascii>`: Formato del esquema visual (por defecto: `mermaid`).
- `--por-fila <N>`: Número de bytes mostrados por fila (por defecto: 8 bytes).
- `-o, --output <path>`: Guarda el esquema en un archivo de salida.

---

### 3.6 Subcomando `bishop audit`

Ejecuta una auditoría estricta de memoria sobre el código C e informa anomalías (admite `--json` para consumo automatizado):

1. **Punteros Colgantes (*Dangling Pointers*)**: Punteros que siguen apuntando a bloques del Heap ya liberados con `free()`, o a variables locales de funciones que ya retornaron.
2. **Bloques Huérfanos (*Memory Leaks*)**: Bloques de memoria asignados dinámicamente que perdieron todo puntero de referencia en el stack.
3. **Punteros Múltiples**: Múltiples variables apuntando al mismo bloque dinámico sin sincronización.
4. **Desbordamientos de Buffer en Stack**: Detección de cadenas o arreglos locales que invadieron el espacio contiguo del stack frame.

```{code-block} bash
bishop audit ejercicio.c -b final_procesamiento
```
<!-- {code-block} bash -->

Si se detectan anomalías, `bishop audit` sale con código de retorno `1`. Si la memoria está limpia, sale con código `0`.

---

### 3.7 Subcomandos Auxiliares de Inspección y `bishop gdb-script`

Todos los subcomandos de inspección abajo admiten la bandera `--json` para emitir el resultado estructurado:

- **`bishop ascii <fuente.c> [-b corte] [--json]`**: Dibuja en la terminal el stack y el heap con caracteres de caja ANSI y flechas ASCII.
- **`bishop beginner <fuente.c> [-b corte] [--json]`**: Ofrece una narración pedagógica para principiantes explicando qué variable contiene qué valor y qué significa cada dirección.
- **`bishop heap <fuente.c> [-b corte] [--json]`**: Imprime una tabla Rich detallando cada bloque dinámico reservado, su tamaño en bytes y qué puntero lo referencia.
- **`bishop heap-map <fuente.c> [-b corte] [--json]`**: Renderiza un mapa de caracteres que visualiza la fragmentación del montículo.
- **`bishop diff <fuente.c> -a <linea_antes> -d <linea_despues> [--json]`**: Calcula el delta de memoria producido por una función: marcos de pila creados y destruidos, bytes asignados en el heap y bloques liberados.
- **`bishop snapshot <fuente.c> -l <linea> [--json]`**: Captura y muestra el estado de la memoria detenido exactamente en la línea indicada.
- **`bishop report <fuente.c> [-o salida.md] [--json]`**: Genera la sección Markdown para Dredd o el reporte estructurado en JSON.
- **`bishop gdb-script`**: Imprime la ruta absoluta del script `gdb_memoria.py` empaquetado con `bishop` para cargarlo en una sesión interactiva de GDB (`source $(bishop gdb-script)`). Una vez cargado, habilita los comandos de GDB `bishop-seguir [RAIZ]` y `bishop-memoria ARCHIVO`, y permite la integración en vivo con **`jonesy`** mientras depurás paso a paso.

---

### 3.8 Variables de Entorno y Configuración Interna

`bishop` gestiona automáticamente la comunicación con el depurador GDB a través de canales temporales aislados:
- `BISHOP_SNAPSHOT_CONFIG`: Ruta al archivo JSON transitorio que transfiere las directivas de inspección a los scripts Python embebidos de GDB.
- `BISHOP_TRAZA_CONFIG`: Ruta de configuración para la traza paso a paso ejecutada en el proceso hijo de GDB.

---

### 3.9 Códigos de Salida de la CLI

| Código de Salida | Significado Operativo | Causa Raíz / Acción |
| :---: | :--- | :--- |
| `0` | **Éxito**: Ejecución completada sin errores y auditoría limpia de memoria. | Todo el flujo se completó de forma determinista. |
| `1` | **Anomalías detectadas o tipo de archivo inválido**: Se encontraron fugas o punteros colgantes en `audit`, o se pasó un binario ejecutable en lugar de un código fuente `.c`. | Pasar el archivo fuente `.c` o corregir los punteros y llamadas a `free()`. |
| `2` | **Error de ejecución o compilación**: Sintaxis CLI errónea, archivo fuente inexistente, código C que no compila con `gcc`, o GDB no disponible. | Verificar sintaxis de compilación con `daedalus compile` o ejecutar `bishop doctor`. |
| `>2` | **Falla interna**: Excepción no recuperable del sistema o tiempo límite excedido en GDB. | Revisar permisos del depurador o consultar `bishop doctor`. |

---

(manual-bishop-tutorial)=
## 4. Flujos de Uso Cotidianos y Ejemplos Reales

### Flujo 1: Visualización Paso a Paso en HTML de Punteros Dinámicos

Considerá el siguiente programa `demo_punteros.c`:

```{code-block} c
:linenos:
#include <stdio.h>
#include <stdlib.h>

void duplicar_valores(int *vector, int cantidad) {
    for (int i = 0; i < cantidad; i++) {
        vector[i] *= 2;
    }
}

int main(void) {
    int n = 3;
    int *numeros = malloc(sizeof(*numeros) * n);
    if (numeros == NULL) {
        return 1;
    }

    numeros[0] = 10;
    numeros[1] = 20;
    numeros[2] = 30;

    duplicar_valores(numeros, n);

    free(numeros);
    numeros = NULL;
    return 0;
}
```
<!-- {code-block} c -->

#### Generación de la Traza Web Interactiva

Ejecutá:

```{code-block} bash
bishop trace demo_punteros.c --html memoria_demo.html
```
<!-- {code-block} bash -->

Salida en terminal:
```text
✓ Traza de 26 pasos en: memoria_demo.html (el programa terminó con código 0; abrila en el navegador)
```

Al abrir `memoria_demo.html` en el navegador web:
- Podés pulsar la tecla $\rightarrow$ para ver cómo `numeros` en el frame de `main` pasa de apuntar a basura a referenciar el bloque del heap `0x55555556b2a0`.
- Al ingresar a `duplicar_valores`, se apila un nuevo marco en el Stack con el parámetro `vector` apuntando a la misma dirección del Heap.
- Cada multiplicación en el lazo actualiza el contenido del bloque del Heap en tiempo real.
- Al ejecutarse `free(numeros)`, el bloque pasa a estado liberado.
- Al asignarse `numeros = NULL`, la flecha desaparece de la interfaz.

---

### Flujo 2: Diagnóstico de Recursión Infinita y Stack Overflow

Considerá una función recursiva donde olvidaste el caso base de corte:

```{code-block} c
:linenos:
#include <stdio.h>

int factorial_roto(int n) {
    // Falta el caso base: if (n <= 1) return 1;
    return n * factorial_roto(n - 1);
}

int main(void) {
    int res = factorial_roto(5);
    printf("Resultado: %d\n", res);
    return 0;
}
```
<!-- {code-block} c -->

Para diagnosticarlo en segundos sin colgar la máquina:

```{code-block} bash
bishop trace factorial_roto.c --hasta-falla --limite-pila 64 --html recursion.html
```
<!-- {code-block} bash -->

Salida obtenida:
```text
✓ Traza de 300 pasos en: recursion.html (el programa terminó por SIGSEGV; la página abre en ese paso)
```

Al abrir `recursion.html`, el visor abre exactamente en la llamada recursiva número 45 donde la pila se agotó, mostrando los 45 frames apilados sucesivamente con `n = 5`, `n = 4`, `n = 3`... hasta números negativos, evidenciando de forma indiscutible la ausencia de la guarda de detención.

---

### Flujo 3: Diagramación de una Lista Enlazada en Mermaid

Considerá un programa de lista enlazada simple `lista.c`:

```{code-block} c
:linenos:
#include <stdlib.h>

typedef struct Nodo {
    int dato;
    struct Nodo *sig;
} Nodo;

int main(void) {
    Nodo *cabeza = malloc(sizeof(Nodo));
    cabeza->dato = 10;

    cabeza->sig = malloc(sizeof(Nodo));
    cabeza->sig->dato = 20;

    cabeza->sig->sig = malloc(sizeof(Nodo));
    cabeza->sig->sig->dato = 30;
    cabeza->sig->sig->sig = NULL;

    // Pausa para diagramar
    return 0;
}
```
<!-- {code-block} c -->

Generá el diagrama de la estructura con:

```{code-block} bash
bishop diagram lista.c --tda lista --raiz cabeza --formato mermaid
```
<!-- {code-block} bash -->

Salida obtenida (Mermaid):
```mermaid
graph LR
    subgraph Lista Enlazada
        N0["Nodo: 10"] --> N1["Nodo: 20"]
        N1 --> N2["Nodo: 30"]
        N2 --> NULL["NULL"]
    end
```

---

(manual-bishop-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

Practicá el uso analítico de **`bishop`** resolviendo los siguientes desafíos:

::::{exercise} Desafío 1: Inspección de Paso por Referencia con Flechas ASCII
:label: bishop-desafio-1
Escribir una función `swap(int *a, int *b)` y verificar en terminal cómo las variables locales del frame `swap` referencian las direcciones de memoria del frame `main`.

**Instrucción de ejecución:**
``` bash
bishop ascii swap.c --break swap
```
<!-- bash -->

::::
<!-- {exercise} Desafío 1: Inspección de Paso por Referencia con Flechas ASCII -->

::::{solution} bishop-desafio-1

``` bash
bishop ascii swap.c --break swap
# Observá en el diagrama ASCII cómo las variables 'a' y 'b' contienen direcciones
# del rango de la pila (ej: 0x7fffffffe340) apuntando hacia las variables x e y de main.
```
<!-- bash -->

::::
<!-- {solution} bishop-desafio-1 -->

::::{exercise} Desafío 2: Auditoría de Dangling Pointer
:label: bishop-desafio-2
Auditar un programa que invoca a `free(p)` pero olvida reasignar `p = NULL;` antes de continuar la ejecución.

**Instrucción de ejecución:**
``` bash
bishop audit dangling_test.c
```
<!-- bash -->

::::
<!-- {exercise} Desafío 2: Auditoría de Dangling Pointer -->

::::{solution} bishop-desafio-2

``` bash
bishop audit dangling_test.c
# Bishop detectará la anomalía con código de salida 1 e imprimirá:
# ⚠️ PUNTERO COLGANTE en main::p -> apunta a bloque liberado
```
<!-- bash -->

::::
<!-- {solution} bishop-desafio-2 -->

::::{exercise} Desafío 3: Análisis de Alineación y Padding de Estructuras
:label: bishop-desafio-3
Crear un struct con tipos intercalados (`char c; double d; int i;`) e inspeccionar el desperdicio de memoria física por relleno de alineación.

**Instrucción de ejecución:**
``` bash
bishop layout estructura.h --struct RegistroDesalineado --formato ascii
```
<!-- bash -->

::::
<!-- {exercise} Desafío 3: Análisis de Alineación y Padding de Estructuras -->

::::{solution} bishop-desafio-3

``` bash
bishop layout estructura.h --struct RegistroDesalineado --formato ascii
# Constatá cómo el tipo 'char' de 1 byte va seguido de 7 bytes de padding en gris
# para permitir que el 'double' quede alineado a una dirección múltiplo de 8.
```
<!-- bash -->

::::
<!-- {solution} bishop-desafio-3 -->

---

(manual-bishop-makefile)=
## 6. Integración Práctica en Makefile del Alumno

Para incorporar `bishop` en el flujo diario de estudio y depuración, añadí las siguientes reglas a tu `Makefile`:

```{code-block} makefile
:linenos:
# ==============================================================================
# Inspección y Visualización de Memoria con Bishop
# ==============================================================================

# Generar traza web interactiva paso a paso
trace-html:
	@echo "=== [BISHOP] Generando traza interactiva en HTML ==="
	@mkdir -p build/trazas
	bishop trace src/main.c --html build/trazas/traza.html
	@echo "Abrí build/trazas/traza.html en tu navegador."

# Diagnosticar falla con captura forense automática
trace-falla:
	@echo "=== [BISHOP] Trazando hasta la falla ==="
	@mkdir -p build/trazas
	bishop trace src/main.c --hasta-falla --html build/trazas/falla.html

# Auditar punteros colgantes y fugas de memoria
audit-memoria:
	@echo "=== [BISHOP] Auditando punteros y memoria dinámica ==="
	bishop audit src/main.c

# Diagramar el layout de las estructuras principales
layout-structs:
	@echo "=== [BISHOP] Diagramando layout de estructuras ==="
	bishop layout include/tda.h --struct Nodo --formato ascii

.PHONY: trace-html trace-falla audit-memoria layout-structs
```
<!-- {code-block} makefile -->

---

(manual-bishop-diagnosticos)=
## 7. Diagnósticos Comunes y Guía de Resolución

A continuación se describen los mensajes y diagnósticos más habituales emitidos por `bishop` junto con la acción correctiva correspondiente:

| Diagnóstico / Mensaje | Causa Raíz | Solución Práctica |
| :--- | :--- | :--- |
| **`Error: El archivo es un binario ejecutable`** | Le pasaste a Bishop el ejecutable compilado (ej: `./bin/app`) en lugar del código fuente. | Invocá Bishop indicando el archivo `.c` (ej: `bishop trace src/app.c`). |
| **`Error: no se registró ningún paso`** | El punto de corte indicado en `--break` nunca fue alcanzado durante la ejecución. | Verificá si la función indicada es efectivamente llamada desde `main()`. |
| **`⚠️ PUNTERO COLGANTE (Dangling Pointer)`** | Una variable tipo puntero conserva la dirección de un bloque que ya fue liberado con `free()`. | Inmediatamente después de llamar a `free(p);`, asigná `p = NULL;`. |
| **`⚠️ BLOQUE HUÉRFANO (FUGA / Memory Leak)`** | Se asignó memoria con `malloc()` pero el puntero que guardaba su dirección fue sobrescrito o se perdió sin llamar a `free()`. | Asegurate de invocar a `free(p)` antes de que la variable de referencia salga de su ámbito. |
| **`⚠️ SOLAPAMIENTO DE BUFFER`** | Se escribieron más bytes de los declarados en un arreglo local del stack, dañando variables contiguas. | Verificá los índices de tus lazos para evitar escribir fuera de rango (`buffer[N]`). |
| **`Terminó por SIGSEGV`** | El programa intentó desreferenciar un puntero `NULL`, una dirección desalineada o memoria no asignada. | Usá la bandera `--hasta-falla` para inspeccionar la línea exacta donde se produjo el acceso inválido. |

---

(manual-bishop-arquitectura)=
## 8. Arquitectura Interna y Mecanismo Técnico

La herramienta **`bishop`** implementa un pipeline de inspección de alta fidelidad:

- **Compilación Dinámica Automática:** Bishop compila el archivo `.c` al vuelo utilizando `daedalus` (si está instalado el extra `[ecosistema]`) o el fallback directo `gcc -g -O0 -std=c11 ... -lm`, garantizando la emisión de símbolos de depuración DWARF sin optimizaciones que alteren las variables locales.
- **Motor Único sobre la API Python de GDB:** La **API Python interna de GDB es el único motor de memoria** (no se utiliza el protocolo GDB/MI). Si GDB o su soporte Python no están disponibles en el sistema, `bishop` degrada a un dibujo estático a partir del código fuente y emite un aviso explícito por `stderr`.
- **Seguimiento del Heap en Vivo:** En Linux lee el rango real del heap desde `/proc/<pid>/maps` y mide el tamaño usable de cada bloque mediante `malloc_usable_size` (glibc) o `_msize` (Windows). Además instala breakpoints internos no bloqueantes en `malloc`, `calloc`, `realloc`, `free` (y `strdup`/`strndup`) para registrar cada reserva y liberación sin frenar la ejecución del alumno.
- **Extracción de Frames:** Consulta la tabla de símbolos y registros del procesador (`$rsp`, `$rbp`) para mapear cada variable local con su tipo exacto, tamaño y dirección de memoria.
- **Heurística de Punteros:** Inspecciona el valor almacenado en cada variable puntero y lo clasifica automáticamente:
  - Puntero a Pila: Dirección contenida entre los límites del Stack Frame.
  - Puntero a Heap: Dirección contenida dentro del rango del montículo reservado por `malloc()`.
  - Puntero Colgante: Dirección de un bloque marcado como liberado en el registro de asignaciones.
  - Puntero Nulo: Valor `0x0`.

---

(manual-bishop-ecosistema)=
## 9. Integración y Conexión con el Ecosistema

::::{note}

Ninguna herramienta opera de forma aislada. **`bishop`** forma parte del pipeline integral de evaluación, verificación y enseñanza de la cátedra.

::::
<!-- {note} -->

### Diagrama de Flujo e Interoperabilidad

::::{mermaid}

graph TD
    SRC[Código C del Estudiante] --> BSH[Bishop: Inspector de Memoria]
    BSH -->|Compilación con -g -O0| GCC[GCC Toolchain]
    BSH -->|API Python de GDB| GDB[GDB Python API & DWARF]
    BSH -->|Trazas HTML Interactivas| WEB[Navegador del Alumno]
    BSH -->|Diagramas TDA Mermaid/Typst| MYST[Apuntes y Evaluaciones]
    BSH -->|Reportes de Fugas y Punteros| DREDD[Dredd: Corrección Docente]
    BSH -->|Análisis Forense en Fallas| HAL[Hal: Diagnóstico de Segfaults]

::::
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Tipo de Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas (Inputs)** | Archivo C (`.c`), archivo JSON con datos de TDA, banderas de trazado. | Código fuente C, estructuras de árboles/listas en JSON. |
| **Salidas (Outputs)** | `dredd` (reportes Markdown), `hal` (diagnóstico visual de caídas), navegador web del alumno. | Traza paso a paso HTML, esquemas Mermaid/Typst/ASCII, JSON estructurado. |
| **Sincronización** | `brett`, `hal`, `ripley` | Cálculo de padding con `brett`, correlación de fallas con `hal`, auditoría satélite en `ripley`. |

### Pipeline de Integración Recomendado

Podés encadenar `bishop` con otras herramientas del ecosistema en una única línea de comando:

```{code-block} bash
# Compilación asistida, verificación de antipatrones y auditoría de memoria
spunkmeyer check src/main.c && bishop audit src/main.c && bishop trace src/main.c --html traza.html
```
<!-- {code-block} bash -->

---

(manual-bishop-seccion-plugins)=
## 10. Extensión, Desarrollo de Plugins y API Python

Para extender `bishop`, crear visualizadores personalizados para nuevos tipos de datos abstractos o interactuar directamente con su API:

- 👉 **Orquestación en el ecosistema:** [Manual de Referencia de Ripley (orquestador y sistema de plugins)](ripley.md)
