---
title: "Manual de Referencia: tetsuo"
subtitle: "Tetsuo — Traductor y Explicador Pedagógico en Español de Sanitizers ASan/UBSan"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-tetsuo)=
# Tetsuo — Traductor y Explicador Pedagógico en Español de Sanitizers ASan/UBSan

:::{admonition} Resumen Técnico del Satélite
:class: note
**Versión documentada:** `2027-A.0` (`2026-12-02`) · **Rol en el ecosistema:** Satélite `sanitizer_translator`. Compilación instrumentada, ejecución controlada y traducción
pedagógica a español rioplatense de violaciones detectadas por **AddressSanitizer (ASan)**, **UndefinedBehaviorSanitizer (UBSan)**
y **LeakSanitizer (LSan)**. Transforma volcados técnicos en inglés en diagnósticos accionables para el estudiante.
:::

---

(manual-tetsuo-proposito)=
## 1. Propósito y Filosofía Pedagógica

Los sanitizers de GCC y LLVM/Clang son herramientas fundamentales para detectar fallas críticas de memoria y
comportamientos indefinidos en tiempo de ejecución. Sin embargo, sus reportes crudos están orientados a desarrolladores
expertos de sistemas: emiten textos densos en inglés, volcados hexadecimales de *Shadow Memory* y terminología
de bajo nivel que desorientan al estudiante de Programación 1.

**`tetsuo`** resuelve esta brecha interceptando la salida del compilador instrumentado y traduciéndola en tiempo
real a un diagnóstico didáctico y contextualizado:

1. **Localización Directa**: Extrae el archivo fuente `.c`, la función y el número de línea exacto donde se originó
   la infracción.
2. **Explicación Pedagógica en Español**: Explica en lenguaje claro por qué la operación viola el estándar de C
   o corrompe la memoria (por ejemplo, acceder a un arreglo en el índice $N$ cuando los índices van de $0$ a $N-1$).
3. **Prescripción de la Acción Correctiva**: Formula la modificación técnica requerida en el código para subsanar
   el problema.
4. **Modo Evaluativo (Pistas)**: Permite ocultar la línea exacta y la corrección durante exámenes mediante el flag
   `--pista` o la variable de entorno `P1_PISTA=1`, preservando únicamente el tipo de falla y la función culpable.

### Alcance y Fronteras de Responsabilidad
- **Qué cubre `tetsuo`**:
  - Compilación automática con banderas `-fsanitize=address,undefined -g -O0`.
  - Verificación de instrumentación en binarios existentes (evita falsos positivos si el binario carece de sanitizers).
  - Diagnóstico de desbordamientos de búfer en memoria dinámica (`heap-buffer-overflow`), en la pila local (`stack-buffer-overflow`) y en variables globales (`global-buffer-overflow`).
  - Detección de uso de memoria liberada (`heap-use-after-free`), dobles liberaciones (`double-free`) y liberaciones inválidas (`bad-free`).
  - Detección de punteros a variables locales que exceden su ámbito (`stack-use-after-return`, `stack-use-after-scope`).
  - Fugas de memoria dinámicas directas e indirectas mediante LeakSanitizer (LSan).
  - Detección de comportamientos indefinidos: desborde de enteros con signo, división por cero, desplazamientos de bits inválidos y accesos desalineados.
  - Traducción de salidas guardadas o tuberías en tiempo real con `tetsuo translate`.
- **Qué NO cubre `tetsuo` (Alcance Explícito y Delegaciones)**:
  - **Solo cubre ASan, UBSan y LSan**: no instrumenta ni traduce reportes de **Valgrind Memcheck**, **MemorySanitizer (MSan)** ni **ThreadSanitizer (TSan)**.
  - Depuración forense con GDB de core dumps no instrumentados (delegado a `hal`).
  - Análisis de fugas profundas mediante Valgrind Memcheck (delegado a `hal valgrind`).
  - Auditoría estática de vulnerabilidades en el código fuente (delegado a `kaneda`).
  - Aislamiento completo con `bwrap` y límite de memoria virtual en kernel de Linux (incompatible con el mapeo de memoria sombra de ASan y `ptrace` de LSan; ver §10).

---

(manual-tetsuo-instalacion)=
## 2. Instalación y Verificación del Entorno

### 2.1 Requisitos Previos del Sistema

`tetsuo` requiere **Python $\ge 3.11$** y un compilador C (`gcc` o `clang`) con soporte para las bibliotecas de sanitizers (`libasan` y `libubsan`).

::::{tab-set}

:::{tab-item} Ubuntu / Debian
```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    build-essential \
    gcc \
    libasan8 \
    libubsan1 \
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
    python \
    uv
```
:::

:::{tab-item} Fedora / RHEL
```{code-block} bash
:linenos:
sudo dnf install -y \
    gcc \
    libasan \
    libubsan \
    python3 \
    python3-pip
```
:::

:::{tab-item} Windows (MSYS2 / WSL2)
::::{important}
En Windows nativo (MSYS2 UCRT64/MinGW), el paquete estándar de GCC habitualmente no incluye `libasan` ni `libubsan`.
Cuando `tetsuo` detecta falta de soporte de sanitizers en el compilador o el enlazador, no se limita a mostrar el error
crudo del linker: emite un mensaje pedagógico indicando cómo instalar `libasan`/`libubsan` en Linux, cómo usar WSL2 en
Windows y sugiere como alternativa inmediata ejecutar **`hal check programa.c`** o **`hal valgrind`**.
::::
:::

::::

---

### 2.2 Métodos de Instalación

Instalá `tetsuo` mediante `uv` con el extra `[ecosistema]` para habilitar la integración directa como biblioteca con `daedalus` y `nostromo`:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)
```{code-block} bash
# Instalación con integración completa del ecosistema:
uv tool install "tetsuo[ecosistema] @ git+https://github.com/INGCOM-UNRN-P1/tetsuo"

# Instalación mínima sin extra [ecosistema]:
uv tool install git+https://github.com/INGCOM-UNRN-P1/tetsuo

# O mediante el instalador unificado del ecosistema:
mother instalar --perfil estudiante
```
:::

:::{tab-item} pip / venv
```{code-block} bash
python3 -m venv .venv
source .venv/bin/activate
pip install "tetsuo[ecosistema] @ git+https://github.com/INGCOM-UNRN-P1/tetsuo.git"
```
:::

::::

:::{admonition} ¿Qué ocurre sin el extra `[ecosistema]`?
:class: note
Sin `[ecosistema]`, `tetsuo` opera con su camino propio: compila directamente invocando `gcc -O0 -g -fsanitize=address,undefined` y ejecuta el binario con `subprocess.run` (manteniendo el tiempo límite de 5 segundos) sin `daedalus` ni `nostromo`.
:::

---

### 2.3 Verificación del Entorno con `doctor`

Tetsuo incluye una rutina de autodiagnóstico que verifica la presencia de GCC y prueba activamente la compilación
y enlace contra `libasan` y `libubsan`:

```{code-block} bash
tetsuo doctor
```

Para canalizar el resultado en scripts o herramientas de CI/CD:
```{code-block} bash
tetsuo doctor --json
```

#### Comprobaciones Ejecutadas:
- **Python Runtime**: Requiere Python $\ge 3.11$ (definido en el paquete; `doctor` valida el entorno de ejecución).
- **Compilador GCC**: Verifica la disponibilidad de `gcc` en el PATH.
- **AddressSanitizer (libasan/libubsan)**: Compila dinámicamente un binario de prueba con `-fsanitize=address,undefined`
  para validar que el enlazador no falle por bibliotecas ausentes.
- **Compilador Clang**: Comprueba opcionalmente la presencia de `clang` como motor de compilación alternativo.

| Alerta de `doctor` | Causa Raíz | Acción Correctiva |
| :--- | :--- | :--- |
| `❌ Compilador GCC no encontrado` | Toolchain ausente | Instalá `build-essential` (Debian/Ubuntu) o `base-devel` (Arch). |
| `❌ Falla al enlazar libasan` | Bibliotecas de sanitizers faltantes | Instalá `libasan8` y `libubsan1` (Ubuntu) o `libasan` (Fedora). |
| `❌ Entorno Windows MinGW sin soporte` | GCC de MinGW no soporta ASan | Utilizá WSL2 con Ubuntu para ejecutar sanitizers completos. |

---

(manual-tetsuo-comandos)=
## 3. Referencia Detallada de Comandos CLI

`tetsuo` implementa el contrato CLI común de **`yutani`**: acepta `-h` / `--help` para ver la ayuda en español y
`-v` / `--version` (además del subcomando `tetsuo version`) para consultar la versión instalada (`2027-A.0`).

### Tabla General de Subcomandos

| Subcomando | Propósito y Comportamiento |
| :--- | :--- |
| `tetsuo run <target>` | Compila con `-fsanitize=address,undefined` (si es `.c`), ejecuta y traduce fallos a español. |
| `tetsuo check <target>` | Alias formal de `tetsuo run`. Utilizado por `ripley` y evaluadores automáticos. |
| `tetsuo translate [informe]` | Traduce un informe de sanitizers ya generado (desde archivo o recibido por `stdin`). |
| `tetsuo report <target>` | Genera directamente la sección Markdown estandarizada para reportes de cátedra (`dredd-section`). |
| `tetsuo doctor` | Verifica el estado del entorno de compilación y el soporte de bibliotecas de sanitizers. |
| `tetsuo version` | Muestra la versión actual de la herramienta instalada. |

---

### 3.1 `tetsuo run` / `tetsuo check`

Compila y ejecuta un programa bajo la supervisión de AddressSanitizer y UndefinedBehaviorSanitizer:

```{code-block} bash
# Compilar y diagnosticar un archivo fuente C:
tetsuo run ejercicio.c

# Si el programa requiere datos por entrada estándar:
tetsuo run ejercicio.c --input "15\n20\n"

# Emitir el informe estructurado en formato JSON:
tetsuo run ejercicio.c --json

# Activar modo pista para exámenes (oculta la línea exacta y la corrección):
tetsuo run ejercicio.c --pista
```

#### Opciones y Banderas de `tetsuo run` / `tetsuo check`

| Opción / Bandera | Tipo | Por Defecto | Descripción |
| :--- | :---: | :---: | :--- |
| `target` | `Path` | Obligatorio | Archivo `.c` o binario ejecutable a evaluar. |
| `--input`, `-i` | `Texto` | `""` | Cadena de texto que se envía como entrada estándar (`stdin`). |
| `--json` | `Flag` | `False` | Emite el resultado como objeto JSON estructurado conforme al contrato de cátedra. |
| `--md`, `--output-md` | `Path` | `None` | Exporta la sección de reporte en formato Markdown para fusión en Dredd. |
| `--pista` | `Flag` | `False` | Modo examen: reporta el tipo de infracción y la función, ocultando la línea y la acción correctiva. |

#### Verificación Obligatoria de Instrumentación en Binarios
Si ejecutás `tetsuo run binario_precompilado`:
- `tetsuo` analiza los símbolos internos del ejecutable buscando `__asan_init`, `__ubsan_handle` o `__tsan_init`.
- Si el binario fue compilado sin `-fsanitize`, `tetsuo` **no reporta un falso OK**. Detiene la ejecución, devuelve código de salida `1` e informa:
  `El binario <nombre> no está instrumentado con sanitizers: ASan/UBSan no pueden observar su ejecución, así que no se puede afirmar que esté libre de desbordes o use-after-free. Compilalo con -fsanitize=address,undefined -g o pasale a tetsuo el archivo .c.`

---

### 3.2 `tetsuo translate`

Permite traducir reportes generados por programas ejecutados en terminales interactivas o entornos externos,
sin necesidad de volver a compilar o reejecutar el código. Acepta un archivo posicional opcional `informe`, `--json`
para emitir el contrato estructurado y `--pista` para ocultar línea y corrección:

```{code-block} bash
# Desde un archivo de registro:
tetsuo translate salida_asan.log

# Emitiendo el reporte traducido en JSON estructurado:
tetsuo translate salida_asan.log --json

# O directamente conectando la salida de un binario instrumentado:
./mi_programa_sanitizado 2>&1 | tetsuo translate

# Traducción en modo evaluativo (pistas):
./mi_programa_sanitizado 2>&1 | tetsuo translate --pista
```

Si invocás `tetsuo translate` sin pasar un archivo y `stdin` está conectado a una terminal interactiva (`isatty()`),
no se queda bloqueado esperando entrada: imprime un mensaje de error explicando cómo invocarlo por tubería y sale
con **código `2`**.

---

### 3.3 `tetsuo report`

Genera una sección Markdown lista para incorporar en la devolución de trabajos prácticos o reportes de corrección.
Acepta `--output` / `-o` (si se omite, imprime a `stdout`) y `--input` / `-i` para suministrar entrada estándar al
programa evaluado. A diferencia de `run`/`check`, `tetsuo report` **sale con código `0`** tanto si el programa pasó
como si se detectaron violaciones (salvo error de sintaxis CLI o archivo inexistente):

```{code-block} bash
tetsuo report tp.c -o seccion_tetsuo.md
tetsuo report tp.c --input "15\n20\n" -o seccion_tetsuo.md
```

El bloque generado cumple con el contrato oficial de Dredd:
```{code-block} markdown
<!-- dredd-section: tetsuo, tool=tetsuo, version=1.0.0, status=fail -->
## Diagnóstico de Sanitizers y Memoria Dinámica (Tetsuo)
...
```

---

(manual-tetsuo-variables-entorno)=
## 4. Variables de Entorno y Configuración

El comportamiento de los sanitizers y de `tetsuo` puede afinarse mediante variables de entorno estándar
del toolchain y del ecosistema:

| Variable de Entorno | Ejemplo de Configuración | Efecto Técnico |
| :--- | :--- | :--- |
| `ASAN_OPTIONS` | `detect_leaks=1:halt_on_error=1` | Configura el motor de AddressSanitizer. Permite activar detección de fugas, abortar en el primer fallo y controlar volcados. |
| `UBSAN_OPTIONS` | `halt_on_error=1:print_stacktrace=1` | Configura UndefinedBehaviorSanitizer para detener el programa inmediatamente y emitir el backtrace ante operaciones ilegales. |
| `LSAN_OPTIONS` | `suppressions=lsan.supp` | Configura el motor de LeakSanitizer (supresión de fugas de bibliotecas externas). |
| `P1_PISTA` | `1` | Activa automáticamente el modo pista en `tetsuo run`, `check` y `translate`. |

#### Opciones Clave de `ASAN_OPTIONS` para Estudiantes:
- `detect_leaks=1`: Fuerza la ejecución de LeakSanitizer al finalizar el programa (en Linux viene activo por defecto).
- `halt_on_error=1`: Detiene la ejecución en la primera violación detectada, evitando cascadas de errores.
- `detect_stack_use_after_return=1`: Habilita la detección de punteros a variables de pila locales que se usan tras retornar de la función.
- `abort_on_error=1`: Genera una señal `SIGABRT` ante el fallo para permitir captura forense con depurador.

---

(manual-tetsuo-codigos-salida)=
## 5. Códigos de Salida Documentados

`tetsuo` devuelve códigos de salida deterministas para integrarse en pipelines de evaluación y Makefiles:

| Código | Significado Técnico |
| :---: | :--- |
| `0` | **Limpio (OK)**: El programa ejecutó sin desbordamientos de búfer, sin memoria liberada indebidamente, sin fugas y sin comportamiento indefinido. En `doctor`, indica que el entorno está completamente configurado. En `tetsuo report`, siempre devuelve `0` al generar la sección Markdown (independientemente de si hubo hallazgos). |
| `1` | **Violación, Error de Compilación o Tiempo Límite**: Se detectó una violación de ASan/UBSan/LSan, el programa falló al compilar (o falta `libasan`/`libubsan`), el binario no está instrumentado, o se superó el tiempo límite de ejecución (5 segundos). |
| `2` | **Error de Sintaxis / Uso**: Parámetros CLI inválidos, archivo objetivo inexistente o invocación interactiva de `tetsuo translate` sin archivo y con `stdin` en terminal interactiva. |

---

(manual-tetsuo-catalogo-errores)=
## 6. Catálogo de Violaciones y Diagnósticos Paso a Paso

A continuación se detallan las infracciones detectadas por `tetsuo`, acompañadas de ejemplos reales de código C
y de la salida pedagógica emitida en la terminal.

### 6.1 Desbordamiento de Memoria Dinámica (`heap-buffer-overflow`)

Ocurre al intentar leer o escribir fuera de los límites de un bloque reservado con `malloc`, `calloc` o `realloc`.

#### Código C Defectuoso (`heap_overflow.c`)
```{code-block} c
:linenos:
#include <stdlib.h>

int main(void) {
    int *numeros = malloc(sizeof(int) * 5); // Índices válidos: 0 a 4
    numeros[5] = 99;                        // Falla: índice fuera de rango
    free(numeros);
    return 0;
}
```

#### Salida Traducida de Tetsuo
```{code-block} text
🚨 Desbordamiento de Búfer en el Heap
• Ubicación: heap_overflow.c:5 (en función main)
• Tipo de Acceso: WRITE of size 4
• Dirección de Memoria: 0x602000000024

Explicación Didáctica:
Tu programa intentó leer o escribir bytes fuera del bloque de memoria dinámica asignado con malloc/calloc.

↳ Acción Correctiva Recomendada:
Verificá los límites de tus lazos al recorrer arrays en Heap y asegurate de multiplicar por sizeof(tipo) al allocar.
```

---

### 6.2 Desbordamiento en la Pila (`stack-buffer-overflow`)

Ocurre cuando un acceso sobrepasa los límites de un arreglo local declarado en el marco de activación de una función.

#### Código C Defectuoso (`stack_overflow.c`)
```{code-block} c
:linenos:
void procesar_nombre(void) {
    char nombre[10];
    for (int i = 0; i <= 10; i++) { // Falla: escribe en nombre[10]
        nombre[i] = 'A';
    }
}

int main(void) {
    procesar_nombre();
    return 0;
}
```

#### Salida Traducida de Tetsuo
```{code-block} text
🚨 Desbordamiento de Búfer en la Pila (Stack)
• Ubicación: stack_overflow.c:4 (en función procesar_nombre)
• Tipo de Acceso: WRITE of size 1

Explicación Didáctica:
Tu programa sobrepasó el límite de un array local declarado en el Stack.

↳ Acción Correctiva Recomendada:
Chequeá que los índices de arrays locales no alcancen 'N' (los arreglos en C van de 0 a N-1) y evitá funciones inseguras como gets/strcpy.
```

---

### 6.3 Uso de Memoria tras Liberación (`heap-use-after-free`)

Ocurre al intentar leer o modificar memoria dinámica que ya fue devuelta al sistema mediante `free()`.

#### Código C Defectuoso (`uaf.c`)
```{code-block} c
:linenos:
#include <stdlib.h>
#include <stdio.h>

int main(void) {
    int *dato = malloc(sizeof(int));
    *dato = 42;
    free(dato);

    printf("Dato: %d\n", *dato); // Falla: use-after-free
    return 0;
}
```

#### Salida Traducida de Tetsuo
```{code-block} text
🚨 Uso de Memoria tras Liberación (Use-After-Free)
• Ubicación: uaf.c:9 (en función main)
• Tipo de Acceso: READ of size 4

Explicación Didáctica:
Intentaste leer o escribir en un puntero cuya memoria ya fue liberada con 'free()'.

↳ Acción Correctiva Recomendada:
Asigná 'ptr = NULL;' inmediatamente después de llamar a 'free(ptr)' para prevenir accesos accidentales.
```

---

### 6.4 Doble Liberación (`double-free`)

Ocurre cuando se invoca `free()` más de una vez sobre la misma dirección de memoria dinámica.

#### Código C Defectuoso (`double_free.c`)
```{code-block} c
:linenos:
#include <stdlib.h>

int main(void) {
    char *cadena = malloc(32);
    free(cadena);
    free(cadena); // Falla: double-free
    return 0;
}
```

#### Salida Traducida de Tetsuo
```{code-block} text
🚨 Doble Liberación de Memoria (Double Free)
• Ubicación: double_free.c:6 (en función main)

Explicación Didáctica:
Se invocó 'free()' dos veces sobre la misma dirección de memoria dinámica.

↳ Acción Correctiva Recomendada:
Asegurate de que cada llamada a malloc tenga exactamente una llamada a free.
```

---

### 6.5 Liberación de Punteros Inválidos (`bad-free`) y Otras Fallas de ASan

Además de los casos anteriores, `tetsuo` traduce directamente las siguientes violaciones de AddressSanitizer:

- **`bad-free`** (*`free()` sobre una Dirección que no Vino de `malloc`*): se llamó a `free()` con una variable local, un literal o un puntero desplazado con aritmética. Pasale a `free()` exactamente el puntero original que devolvió `malloc`.
- **`segv`** (*Acceso a una Dirección Inválida / Segmentation Fault*): el programa leyó o escribió en una dirección que no le pertenece (puntero `NULL`, sin inicializar o ya liberado). Inicializá los punteros, verificá `NULL` tras `malloc`/`fopen` y no los uses después de `free`.
- **`alloc-dealloc-mismatch`** (*Reserva y Liberación que no Coinciden*): la memoria se reservó con una función y se liberó con otra que no le corresponde. Liberá con `free()` lo que reservaste con `malloc`/`calloc`/`realloc`.
- **`global-buffer-overflow`** (*Desbordamiento de Variable Global*): acceso fuera de los límites de un arreglo estático o global. Revisá el tamaño definido en la constante del arreglo global.
- **`stack-use-after-return`** (*Uso de Variable de Pila tras Retorno de Función*): una función retornó un puntero a una variable local cuyo marco de pila ya fue destruido. Asigná en el Heap con `malloc` o pasá el búfer como parámetro.
- **`stack-use-after-scope`** (*Uso de una Variable Local fuera de su Bloque*): se usó la dirección de una variable declarada dentro de un bloque `{ ... }` (`if`, `for`) después de que el bloque terminó. Declará la variable en el bloque donde la vas a seguir usando o copiá su valor antes de salir.

#### Ejemplo (`bad-free`):
```{code-block} text
🚨 free() sobre una Dirección que no Vino de malloc
• Ubicación: logica.c:45 (en función liberar_recurso)

Explicación Didáctica:
Se llamó a free() con un puntero que no devolvió malloc/calloc/realloc (una variable local, un literal o un puntero desplazado con aritmética).

↳ Acción Correctiva Recomendada:
Pasale a free() exactamente el puntero que devolvió malloc, sin moverlo, y solo una vez.
```

---

### 6.6 Fugas de Memoria Dinámica (LeakSanitizer / LSan)

Ocurre cuando el programa finaliza sin haber liberado bloques reservados en el Heap, perdiendo la referencia a ellos.

#### Salida Traducida de Tetsuo
```{code-block} text
🚨 Fuga de Memoria Dinámica (Memory Leak)
• Ubicación: lista.c:18 (en función crear_nodo)
• Bloques comprometidos: 1 asignación sin liberar (32 bytes)

Explicación Didáctica:
El programa finalizó sin invocar free() sobre bloques de memoria reservados con malloc/calloc.

↳ Acción Correctiva Recomendada:
Implementá una función destructora para tu estructura de datos y asegurate de invocar free() antes del retorno de main().
```

---

### 6.7 Comportamiento Indefinido (UBSan)

#### Desborde de Enteros con Signo (`signed-integer-overflow`)
```{code-block} text
🚨 Desborde de un Entero con Signo
• Ubicación: calculo.c:12 (en función calcular_factorial)

Explicación Didáctica:
El resultado de una suma, resta o multiplicación no entra en el tipo (por ejemplo, pasa INT_MAX): en C eso es comportamiento indefinido, no «da la vuelta».

↳ Acción Correctiva Recomendada:
Verificá los límites antes de operar (INT_MAX en <limits.h>) o usá un tipo más grande (long long).
```

#### División Entera por Cero (`division-by-zero`)
```{code-block} text
🚨 División por Cero
• Ubicación: estadistica.c:30 (en función promedio)

Explicación Didáctica:
Se dividió (o se calculó el resto) por cero.

↳ Acción Correctiva Recomendada:
Verificá que el divisor no sea cero antes de dividir.
```

#### Desplazamiento de Bits Inválido (`shift-out-of-bounds`)
```{code-block} text
🚨 Desplazamiento de Bits Inválido
• Ubicación: mascara.c:8 (en función aplicar_mascara)

Explicación Didáctica:
Se desplazó un valor una cantidad de bits negativa, mayor o igual al ancho del tipo, o un negativo a la izquierda.

↳ Acción Correctiva Recomendada:
Desplazá solo entre 0 y el ancho del tipo menos uno, y preferí tipos sin signo para operar con bits.
```

#### Otros Errores Traducidos de UBSan (`null-pointer`, `misaligned`, `conversion`)
- **`null-pointer`** (*Uso de un Puntero NULL*): lectura, escritura o acceso a un campo a través de un puntero `NULL`. Verificá `ptr != NULL` antes de desreferenciarlo.
- **`misaligned`** (*Acceso Desalineado*): acceso a un dato mediante un puntero que no respeta la alineación de su tipo (por ejemplo, castear un `char[]` a `int *`). Copiá los bytes con `memcpy` en lugar de convertir punteros entre tipos distintos.
- **`conversion`** (*Conversión fuera de Rango*): un valor no entra en el tipo al que se lo convierte (implícita o explícitamente). Verificá el rango antes de convertir o usá un tipo que pueda representarlo.

---

(manual-tetsuo-makefile)=
## 7. Integración Práctica en el Makefile del Estudiante

Para que `tetsuo` supervise tus pruebas unitarias y compilaciones cotidianas, incorporá estas reglas a tu `Makefile`:

```{code-block} makefile
:linenos:
CC = gcc
CFLAGS = -Wall -Wextra -Werror -std=c11 -g3
TARGET = bin/programa
SRCS = $(wildcard src/*.c)

all: $(TARGET)

$(TARGET): $(SRCS)
	@mkdir -p bin
	$(CC) $(CFLAGS) $^ -o $@

# Compilación y ejecución directa supervisada por Tetsuo:
sanitize:
	@echo "=== Ejecutando bajo AddressSanitizer y UBSan ==="
	tetsuo run src/main.c

# Chequeo estricto con detección forzada de fugas de memoria:
check-leaks:
	@echo "=== Verificando fugas de memoria con LeakSanitizer ==="
	ASAN_OPTIONS=detect_leaks=1 tetsuo run src/main.c

# Traducción en pipeline de un binario ya compilado con instrumentación:
test-translate: $(TARGET)
	@echo "=== Traduciendo salidas de sanitizers en tubería ==="
	./$(TARGET) 2>&1 | tetsuo translate

# Generar reporte Markdown para la entrega:
reporte-tetsuo:
	tetsuo report src/main.c -o entrega_sanitizers.md

clean:
	rm -rf bin entrega_sanitizers.md

.PHONY: all sanitize check-leaks test-translate reporte-tetsuo clean
```

---

(manual-tetsuo-matriz-errores)=
## 8. Matriz de Diagnósticos Comunes y Guía de Resolución

| Sanitizer | Diagnóstico de Tetsuo | Mensaje Crudo Típico de Clang/GCC | Causa Raíz en Código C | Acción Correctiva Prescriptiva |
| :--- | :--- | :--- | :--- | :--- |
| **ASan** | Desbordamiento en Heap | `heap-buffer-overflow` | Acceso fuera del tamaño multiplicado en `malloc`. | Multiplicar siempre por `sizeof(*ptr)` y revisar lazo `i < N`. |
| **ASan** | Desbordamiento en Stack | `stack-buffer-overflow` | Escribir en `array[N]` en arreglo local de tamaño $N$. | Ajustar condición de parada a `i < N` en lugar de `i <= N`. |
| **ASan** | Desbordamiento de Variable Global | `global-buffer-overflow` | Acceso fuera de los límites de un arreglo estático o global. | Revisar el tamaño definido en la constante del arreglo global. |
| **ASan** | Uso tras Liberación | `heap-use-after-free` | Lectura o escritura en puntero ya liberado con `free`. | Asignar `ptr = NULL;` inmediatamente tras liberar. |
| **ASan** | Uso de Pila tras Retorno | `stack-use-after-return` | Retornar la dirección de una variable local destruida al salir de la función. | Reservar con `malloc` o pasar el búfer como parámetro. |
| **ASan** | Uso de Variable Local fuera de Bloque | `stack-use-after-scope` | Usar la dirección de una variable declarada en un bloque `{ ... }` ya cerrado. | Declarar la variable en el ámbito exterior o copiar su valor antes de salir. |
| **ASan** | Acceso a Dirección Inválida | `SEGV` (`segv`) | Lectura o escritura en dirección no perteneciente al proceso (`NULL`, sin inicializar). | Inicializar punteros, verificar `NULL` tras `malloc`/`fopen` y no usarlos tras `free`. |
| **ASan** | Doble Liberación | `attempting double-free` | Dos invocaciones de `free()` sobre la misma dirección. | Asegurar que cada bloque tenga un único responsable de liberación. |
| **ASan** | Liberación Inválida | `bad-free` | Llamar a `free()` sobre una variable de pila o puntero corrido. | Liberar únicamente el puntero original que devolvió `malloc`. |
| **ASan** | Reserva y Liberación Incompatibles | `alloc-dealloc-mismatch` | Reservar memoria con una función y liberarla con otra incompatible. | Liberar con `free()` lo reservado con `malloc`/`calloc`/`realloc`. |
| **LSan** | Fuga de Memoria | `detected memory leaks` | El programa finalizó sin liberar bloques con `free`. | Recorrer estructuras dinámicas (listas/árboles) liberando cada nodo. |
| **UBSan** | Desborde Entero con Signo | `signed integer overflow` | Operación que supera `INT_MAX` o es inferior a `INT_MIN`. | Validar límites antes de operar o promover a `long long`. |
| **UBSan** | División por Cero | `division by zero` | Divisor entero o módulo con valor 0. | Validar `if (denominador != 0)` previo a la operación. |
| **UBSan** | Desplazamiento Inválido | `shift exponent out of range` | Desplazar $\ge 32$ bits en un entero de 32 bits o valor negativo. | Acotar el desplazamiento a valores válidos `0 <= shift < ancho`. |
| **UBSan** | Índice Fuera de Límites | `index out of bounds` | Acceso indexado fuera del tamaño de un arreglo estático. | Chequear índices antes de consultar arreglos multidimensionales. |
| **UBSan** | Uso de Puntero NULL | `null pointer` | Desreferencia o acceso a campo a través de un puntero `NULL`. | Verificar `ptr != NULL` antes de operar con el puntero. |
| **UBSan** | Acceso Desalineado | `misaligned address` | Lectura o escritura con puntero que viola la alineación del tipo. | Copiar bytes con `memcpy` en vez de convertir punteros de distinto tipo. |
| **UBSan** | Conversión fuera de Rango | `outside the range of representable values` / `implicit conversion` | Valor que no entra en el tipo destino de la conversión. | Validar el rango antes de convertir o usar un tipo más amplio. |

---

(manual-tetsuo-ejercicios)=
## 9. Ejercicios Prácticos y Desafíos

Practicá el diagnóstico de errores de memoria con **`tetsuo`** resolviendo los siguientes desafíos:

::::{exercise} Desafío 1: Detección de Use-After-Free en Listas Enlazadas
:label: tetsuo-desafio-1
Creá una función que libere un nodo de una lista pero luego intente avanzar usando `nodo->siguiente`.
Ejecutá el análisis con `tetsuo run`.

**Instrucción de ejecución:**
```bash
tetsuo run src/borrar_nodo.c
```
::::

::::{solution} tetsuo-desafio-1
```bash
tetsuo run src/borrar_nodo.c
# Tetsuo detectará 'heap-use-after-free' en la línea donde se desreferenció 'nodo->siguiente'.
# Corrección: almacenar 'nodo->siguiente' en una variable auxiliar antes de invocar 'free(nodo)'.
```
::::

::::{exercise} Desafío 2: Desbordamiento de Arreglo en la Pila
:label: tetsuo-desafio-2
Verificá un algoritmo de ordenamiento que accidentalmente compara `arr[i]` con `arr[i+1]` cuando `i` alcanza el último elemento.

**Instrucción de ejecución:**
```bash
tetsuo run src/ordenamiento.c
```
::::

::::{solution} tetsuo-desafio-2
```bash
tetsuo run src/ordenamiento.c
# Tetsuo identificará 'stack-buffer-overflow' indicando que se intentó una lectura fuera del límite
# del array local.
# Corrección: limitar el lazo externo a 'i < N - 1'.
```
::::

::::{exercise} Desafío 3: Traducción en Tubería con Datos por Stdin
:label: tetsuo-desafio-3
Compilá manualmente con sanitizers y pasá la salida a `tetsuo translate` alimentando datos de prueba por teclado.

**Instrucción de ejecución:**
```bash
gcc -fsanitize=address,undefined -g3 src/calculadora.c -o bin/calc
./bin/calc 2>&1 | tetsuo translate
```
::::

::::{solution} tetsuo-desafio-3
```bash
gcc -fsanitize=address,undefined -g3 src/calculadora.c -o bin/calc
./bin/calc 2>&1 | tetsuo translate
# Tetsuo leerá la salida desde la tubería estándar, extraerá los diagnósticos de ASan y presentará
# los paneles traducidos en español rioplatense.
```
::::

---

(manual-tetsuo-arquitectura)=
## 10. Arquitectura Interna y Conexión con el Ecosistema

`tetsuo` opera como un puente pedagógico sobre la infraestructura de compilación del ecosistema:

- **Compilador e Instrumentación**: Invoca de forma transparente al compilador oficial `daedalus` (o `gcc` directo si
  se instaló sin `[ecosistema]`) inyectando las banderas `-fsanitize=address,undefined -g -O0`. Si faltan `libasan` o
  `libubsan`, emite un mensaje pedagógico con las instrucciones de instalación y las alternativas `hal check` / `hal valgrind`.
- **Ejecución Controlada con `nostromo` (`usar_bwrap=False`, `memoria_mb=0`)**: Si `nostromo` está disponible, `tetsuo`
  lo invoca explícitamente con `usar_bwrap=False` y `memoria_mb=0`. Esto es necesario porque ASan/UBSan reservan una
  gran región de memoria virtual (shadow memory) y LSan utiliza `ptrace`; bajo `bwrap` o con límite de memoria virtual,
  el kernel mataría el binario con `SIGSEGV` (código `139`) antes de llegar a `main()`. De este modo conserva el
  **tiempo límite de 5 segundos** (evitando cuelgues por lazos infinitos) y los límites de archivo de `nostromo` sin
  romper la instrumentación. Sin `nostromo`, cae en `subprocess.run` con el mismo tiempo límite de 5 segundos.
- **Motor de Parseo de Sanitizers (`sanitizer_parser.py`)**: Analiza la salida buscando las marcas distintivas de ASan
  (`==ERROR: AddressSanitizer:`), LSan (`==ERROR: LeakSanitizer:`) y UBSan (`runtime error:`). Sus expresiones regulares
  soportan rutas de Windows con letra de unidad (`C:\...`, mediante `(?:[A-Za-z]:)?`) para no confundir los dos puntos
  de la unidad con el separador del número de línea.
- **Mapeo Taxonómico y Traducción**: Asocia cada firma de error con el catálogo de fallas pedagógicas de cátedra,
  extrayendo la función culpable y el contexto en el código fuente.

### Diagrama de Interacción en el Ecosistema

::::{mermaid}
graph TD
    SRC[Código Fuente C del Alumno] -->|tetsuo run| DAE[Daedalus / GCC: Compilación con Sanitizers]
    DAE -->|Binario con libasan + libubsan| NOS["Nostromo (usar_bwrap=False, memoria_mb=0, 5 s)"]
    NOS -->|Falla o Violación de Memoria| RAW[Salida Cruda en Inglés de ASan/UBSan/LSan]
    RAW -->|Tubería / Parser Regex| PARS[tetsuo: Parser de Sanitizers]
    PARS -->|Diagnóstico en Español Rioplatense| TERM[Terminal del Alumno: Paneles Rich]
    PARS -->|Contrato JSON v1.0.0| RIP[Ripley Orquestador]
    PARS -->|dredd-section| DRD[Dredd: Reporte Docente]
::::

---

(manual-tetsuo-seccion-plugins)=
## 11. Extensión y Desarrollo de Plugins

`tetsuo` está registrado en el catálogo oficial de plugins de Ripley bajo la clave `sanitizer_translator`.
Emite secciones conforme a la especificación estándar de Dredd:
```markdown
<!-- dredd-section: tetsuo, tool=tetsuo, version=1.0.0, status=ok -->
```

Para incorporar nuevas reglas taxonómicas o conectar la herramienta a sistemas externos de corrección, consultá
la [Guía de Extensión y Creación de Plugins](../2_desarrollo/ripley.md).
