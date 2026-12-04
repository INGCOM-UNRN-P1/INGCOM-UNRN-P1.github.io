---
title: "Manual de Referencia: librerias-c"
subtitle: "Bibliotecas Oficiales de la Cátedra para Pruebas, Memoria, Imágenes y Audio"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-librerias-c)=
# librerias-c — Bibliotecas Oficiales de Cátedra en C11

:::{note} Resumen Técnico (Release `2027-A.0`)

**Rol en el ecosistema:** Conjunto de las cuatro bibliotecas C11 oficiales mantenidas por la cátedra para la release `2027-A.0`: pruebas unitarias y contratos (`treadstone`), detección didáctica de fugas de memoria en Windows/MinGW (`mini_valgrind`), manipulación de imágenes BMP (`bitmaps`) y generación/lectura de audio WAV (`sonido`).

:::
<!-- {note} Resumen Técnico -->

| Biblioteca | Artefacto | Cabecera principal | Propósito |
| :--- | :--- | :--- | :--- |
| **`treadstone`** | `libp1_test.a` | `p1_test.h` | Pruebas unitarias C11, rescate de señales, tiempo límite y contratos TDA. |
| **`mini_valgrind`** | `libmini_valgrind.a` o *header-only* | `mini_valgrind.h` | Rastreador didáctico de fugas, *double free* y liberaciones inválidas (Windows/MSYS2). |
| **`bitmaps`** | `libbitmap.a` | `bitmap/libreria.h` | Creación, lectura y escritura de imágenes `.bmp` de 24 bits sin compresión. |
| **`sonido`** | `libreria/liblibreria.a` | `libreria/libreria.h` | Creación, lectura y escritura de audio `.wav` PCM de 16 bits sin compresión. |

---

(manual-librerias-c-treadstone)=
## 1. `treadstone` (`libp1_test.a`) — Pruebas Unitarias y Contratos

Framework de pruebas unitarias para C11 con soporte POSIX, distribuido como biblioteca estática `libp1_test.a` (disponible en `build/` y en la raíz del repositorio) y administrable con `manage.sh`, `library.spec` y `library.json`.

### 1.1 Cabeceras Incluidas

- `p1_test.h`: motor de ejecución, orquestador CLI, rescate de señales, tiempo límite, hooks y aserciones generales.
- `p1_arrays.h`: aserciones sobre arreglos numéricos, ordenamiento y contención.
- `p1_files.h`: comprobaciones sobre existencia y contenido de archivos de texto o binarios.
- `p1_stdio.h`: captura y simulación de `stdin`, `stdout` y `stderr`.
- `tda/contracts.h`: macros de diseño por contrato e invariantes estructurales para TDAs.

### 1.2 Persistencia, Señales y Tiempo Límite

- **Persistencia bajo `-DNDEBUG`:** a diferencia de `assert()` de `<assert.h>`, las aserciones de `p1_test` permanecen activas tanto con `-DNDEBUG` como con `-DDEBUG`.
- **Aislamiento de fallas (`setjmp`/`longjmp`):** una aserción que falla detiene únicamente el test en curso y permite continuar con el resto de la suite.
- **Rescate de señales de hardware:** captura `SIGSEGV`, `SIGFPE`, `SIGILL` y `SIGBUS` para reportar accesos inválidos o divisiones por cero como pruebas fallidas sin abortar el runner.
- **Tiempo límite POSIX:** utiliza `alarm()` y `SIGALRM` para interrumpir pruebas colgadas en lazos infinitos.

### 1.3 Opciones de Línea de Comandos (CLI)

| Opción | Efecto |
| :--- | :--- |
| `-k`, `--filter <texto>` | Ejecuta únicamente las pruebas cuyo nombre contiene `<texto>`. |
| `-f`, `--fail-fast` | Detiene la suite tras la primera falla. |
| `-q`, `--quiet` | Salida compacta en una línea (`.` acierto, `F` falla, `S` omitido). Emite en `stderr` líneas estructuradas `P1_FALLO<TAB>test<TAB>archivo:línea<TAB>aserción` o `P1_CRASH<TAB>test<TAB>señal` (usadas por `vassili`). |
| `-t`, `--timeout <seg>` | Configura el tiempo límite en segundos por prueba. |
| `--tap` | Emite salida en formato Test Anything Protocol v13. |
| `--md-report <ruta>` | Genera un reporte consolidado en Markdown (GFM). |
| `--no-color` | Desactiva las secuencias ANSI de color. |

### 1.4 Catálogo de Aserciones, Heap y Hooks

- **Valores y memoria:** `ASSERT_TRUE`/`FALSE`, `ASSERT_INT_EQ`/`NE`/`LT`/`LE`/`GT`/`GE`/`BETWEEN`, `ASSERT_UINT_EQ`/`NE`, `ASSERT_DOUBLE_EQ`/`NE`/`NEAR_REL`, `ASSERT_PTR_NULL`/`NOT_NULL`/`EQ`/`NE`, `ASSERT_MEM_EQ` (volcado hexadecimal), variantes con pista pedagógica `ASSERT_*_HINT(..., "pista")`.
- **Cadenas con diff posicional:** `ASSERT_STR_EQ`, `ASSERT_STR_NE`, `ASSERT_STR_CASE_EQ`, `ASSERT_STR_CONTAINS`. Cuando `ASSERT_STR_EQ` falla, informa la primera posición distinta con línea y columna, muestra fragmentos con `\n`, `\t` y `\r` visibles, señala el punto con `^` e indica cuántos caracteres faltan o sobran si una cadena es prefijo de la otra.
- **Arreglos y flujos estándar:** `ASSERT_ARRAY_INT_EQ`, `ASSERT_ARRAY_INT_SORTED_ASC`/`DESC`, `ASSERT_ARRAY_DOUBLE_EQ`, `ASSERT_STR_ARRAY_EQ`, `ASSERT_ARRAY_INT_CONTAINS`/`NOT_CONTAINS`, `ASSERT_STDOUT_EQ`/`CONTAINS`, `ASSERT_STDERR_EQ`/`CONTAINS`, `ASSERT_STDIO_EQ`, `ASSERT_STDIN_CONSUMED`.
- **Tracking de heap en tiempo de ejecución:** `ASSERT_NO_LEAKS`, `ASSERT_ALLOC_COUNT` y `ASSERT_FREE_COUNT` verifican asignaciones y liberaciones dentro de la prueba.
- **Ciclo de vida y determinismo:** `BEFORE_EACH` y `AFTER_EACH` (preparación y limpieza por prueba), `SUBCASE` (subcasos dentro de un test), `SKIP_TEST` / `TEST_SKIP` (omisión explícita) y `RUN_TEST_SEEDED` (ejecución determinista con semilla fija para `rand()`).

### 1.5 Inyección de Fallas con `holden` (`P1_FALLAR_EN`)

`P1_FALLAR_EN(funcion, n)` fuerza la falla a partir de la invocación `n` de `malloc`, `fopen`, `fread`, `fwrite` o `fclose`, y se desarma automáticamente al terminar cada prueba. `treadstone` no implementa mocks propios: delega la generación en `holden` y se compila con `-DP1_HOLDEN` y el envolvimiento del enlazador (`-Wl,--wrap=...`):

```{code-block} bash
holden generate malloc fopen fread fwrite fclose -n 0 -o build/holden_mocks.c
gcc -std=c11 -Wall -Wextra -Werror -pedantic -Iinclude -DP1_HOLDEN \
    tests/test_p1_holden.c build/holden_mocks.c -Lbuild -lp1_test \
    -Wl,--wrap=malloc -Wl,--wrap=fopen -Wl,--wrap=fread -Wl,--wrap=fwrite -Wl,--wrap=fclose \
    -o build/test_p1_holden_mocks
```
<!-- {code-block} bash -->

Si `holden` no está instalado, las pruebas con `P1_FALLAR_EN` se omiten indicando el motivo.

### 1.6 Contratos para TDAs (`tda/contracts.h`)

Cabecera orientada al diseño por contrato en implementaciones de TDAs con encapsulamiento opaco. Bajo `-DNDEBUG` todas las macros se expanden a `((void)0)` con costo cero en tiempo de ejecución.

| Símbolo | Función |
| :--- | :--- |
| `TDA_REQUIERE(cond)` | Verifica una precondición; ante una falla imprime archivo, línea y expresión y llama a `abort()`. |
| `TDA_GARANTIZA(cond)` | Verifica una postcondición antes de retornar. |
| `TDA_INVARIANTE(inst, fn)` | Evalúa el invariante de representación mediante `fn(inst)` e incrementa el contador de contratos evaluados. |
| `tda_contratos_evaluados()` | Devuelve la cantidad de invariantes evaluados en la unidad de traducción (`0` bajo `-DNDEBUG`). |
| `tda_siguiente(nodo, offset_sig)` | Helper genérico que lee el puntero al nodo siguiente a partir del `offsetof` del campo de enlace. |
| `tda_tiene_ciclo(primero, offset_sig, max_nodos)` | Recorre de forma acotada una estructura enlazada y devuelve `1` si detecta un ciclo o `0` en caso contrario. |

### 1.7 Objetivos de `Makefile` de `treadstone`

```{code-block} bash
make all              # Compila libp1_test.a (en build/ y raíz) y todos los binarios de prueba
make test             # Ejecuta toda la suite de autoverificación
make test-silencioso  # Verifica las líneas P1_FALLO y P1_CRASH en stderr con -q
make test-ndebug      # Verifica persistencia de aserciones bajo -DNDEBUG
make test-debug       # Verifica ejecución bajo -DDEBUG
make test-holden      # Ejecuta pruebas de P1_FALLAR_EN con mocks de holden
make test-ejemplo     # Compila y prueba el proyecto de ejemplo basado en plantilla-TP
make run-ejemplo      # Ejecuta el binario del proyecto de ejemplo
make memcheck         # Audita la suite con Valgrind
make clean            # Limpia artefactos generados
./manage.sh info      # Inspecciona metadatos de library.spec / library.json
```
<!-- {code-block} bash -->

---

(manual-librerias-c-mini-valgrind)=
## 2. `mini_valgrind` (`libmini_valgrind.a`) — Rastreador de Fugas en C11

Biblioteca liviana en C11 para detectar **fugas de memoria**, ***double free*** y **liberaciones de punteros inválidos** mediante macros que interceptan `malloc`, `calloc`, `realloc` y `free`, registrando archivo y línea de cada asignación. Está pensada especialmente para **Windows (MSYS2/MinGW)**, donde Valgrind no existe de forma nativa y el soporte de sanitizers es incompleto.

### 2.1 Modos de Uso

1. **Modo *header-only*** (programas de un único archivo): copiá `mini_valgrind.h`, incluilo **como último `#include`** y compilá normalmente sin banderas extra.
2. **Modo biblioteca estática** (proyectos multifuente, registro global compartido entre todos los `.c`):

```{code-block} bash
make librerias
gcc -std=c11 -Wall -Wextra -pedantic -DMINI_VALGRIND_LIB -Iinclude \
    main.c modulo.c -Lbuild -lmini_valgrind -o mi_programa
```
<!-- {code-block} bash -->

### 2.2 API Pública

| Función | Descripción |
| :--- | :--- |
| `mv_report_leaks()` | Imprime el reporte detallado de bloques fugados, estadísticas y liberaciones inválidas; devuelve la cantidad de fugas (`size_t`). |
| `mv_get_leak_count()` | Devuelve la cantidad de bloques activos sin liberar. |
| `mv_get_leaked_bytes()` | Devuelve el total de bytes actualmente sin liberar. |
| `mv_get_stats()` | Devuelve un `mv_stats_t` con asignaciones totales, liberaciones totales y pico de memoria viva. |
| `mv_enable_auto_report()` | Registra `mv_report_leaks()` vía `atexit()` para imprimir el reporte automáticamente al salir de `main()`. |
| `mv_reset()` | Limpia el registro interno y reinicia contadores (útil entre casos de prueba unitarios). |

### 2.3 Objetivos de `Makefile` de `mini_valgrind`

```{code-block} bash
make                  # Compila libmini_valgrind.a, ejemplos y suites de prueba
make librerias        # Compila únicamente la biblioteca estática build/libmini_valgrind.a
make test             # Ejecuta ambas suites (nativa y Treadstone)
make test-treadstone  # Ejecuta solo la suite integrada con p1_test
make test-nativo      # Ejecuta solo la suite autónoma en C11
make run              # Ejecuta los ejemplos demostrativos (correcto y con fugas)
make clean            # Limpia binarios y objetos intermedios
```
<!-- {code-block} bash -->

---

(manual-librerias-c-bitmaps)=
## 3. `bitmaps` (`libbitmap.a`) — Imágenes BMP de 24 Bits

Biblioteca para crear, abrir, modificar y guardar imágenes `.bmp` de 24 bits por píxel **sin compresión**.

:::{warning} Tamaño de Archivos sin Compresión
Al no comprimir, una imagen de 1920×1080 píxeles ocupa aproximadamente 6,2 MB en disco. Usá resoluciones acotadas en pruebas y ejercicios.
:::
<!-- {warning} Tamaño de Archivos sin Compresión -->

### 3.1 Compilación y Enlazado

Incluí `#include "bitmap/libreria.h"` y enlazá con `-L./bitmap -lbitmap`:

```{code-block} bash
make -C bitmap
gcc -std=c11 -Wall -Wextra -o mi_programa mi_programa.c -L./bitmap -lbitmap
```
<!-- {code-block} bash -->

### 3.2 Tipos y API

- **`bmp_t`**: estructura opaca que representa la imagen en memoria. Toda imagen devuelta por `bmp_crear` o `bmp_abrir` debe liberarse con `bmp_destruir`.
- **`coordenada_t`**: `struct { int x; int y; }`.
- **`color_t`**: `struct { unsigned char r; unsigned char g; unsigned char b; }` (componentes entre `0` y `255`).

| Función | Firma |
| :--- | :--- |
| Creación / apertura | `bmp_t *bmp_crear(int ancho, int alto);` · `bmp_t *bmp_abrir(const char *ruta);` |
| Guardado / liberación | `bool bmp_guardar(const bmp_t *bmp, const char *ruta);` · `void bmp_destruir(bmp_t *bmp);` |
| Píxeles | `bool bmp_get_pixel(const bmp_t *bmp, coordenada_t coor, color_t *color);` · `bool bmp_set_pixel(bmp_t *bmp, coordenada_t coor, color_t color);` |
| Dimensiones | `int bmp_get_ancho(const bmp_t *bmp);` · `int bmp_get_alto(const bmp_t *bmp);` |
| Colores | `color_t bmp_crear_color(unsigned char r, unsigned char g, unsigned char b);` · `bool bmp_colores_iguales(color_t color1, color_t color2);` |

**Paleta de 16 constantes `BMP_COLOR_*`:** `BMP_COLOR_NEGRO`, `BMP_COLOR_BLANCO`, `BMP_COLOR_ROJO`, `BMP_COLOR_VERDE`, `BMP_COLOR_AZUL`, `BMP_COLOR_AMARILLO`, `BMP_COLOR_MAGENTA`, `BMP_COLOR_CIAN`, `BMP_COLOR_GRIS_CLARO`, `BMP_COLOR_GRIS_OSCURO`, `BMP_COLOR_NARANJA`, `BMP_COLOR_PURPURA`, `BMP_COLOR_MARRON`, `BMP_COLOR_ROSA`, `BMP_COLOR_LIMA` y `BMP_COLOR_TURQUESA`.

### 3.3 Objetivos de `Makefile` de `bitmaps`

```{code-block} bash
make            # Compila la biblioteca, main.c y prueba.c
make librerias  # Compila únicamente libbitmap.a
make ejercicio  # Compila el código principal del ejercicio
make run        # Ejecuta el ejemplo principal
make test       # Ejecuta las pruebas básicas y avanzadas
make clean      # Elimina binarios (.exe) e intermedios (.o, .a)
```
<!-- {code-block} bash -->

---

(manual-librerias-c-sonido)=
## 4. `sonido` (`libreria/liblibreria.a`) — Audio WAV PCM de 16 Bits

Biblioteca para crear, generar tonos, leer y guardar archivos `.wav` PCM sin compresión (cabecera fija de 44 bytes seguida de muestras `int16_t`).

:::{warning} Tamaño y Limitaciones Documentadas
- **Sin compresión:** 1 segundo mono a 44.100 Hz y 16 bits ocupa ~86 KB; 1 minuto en estéreo ocupa ~10 MB.
- **Formato único de 16 bits:** las muestras se almacenan siempre como `int16_t`; aunque la cabecera acepta otros valores, el único formato soportado de punta a punta es **16 bits por muestra**.
- **Cabecera estricta en `wav_leer`:** lee los 44 bytes tal cual, no valida que el archivo sea un WAV PCM y **no soporta bloques extra** (como `LIST` o metadatos) entre `"fmt "` y `"data"`.
:::
<!-- {warning} Tamaño y Limitaciones Documentadas -->

### 4.1 Compilación y Enlazado

La biblioteca utiliza `sin()` de `<math.h>`, por lo que `-lm` debe incluirse al final del enlazado (`LDLIBS = -lm` en el `Makefile`):

```{code-block} bash
make -C libreria
gcc -std=c11 -Wall -Wextra -o mi_programa mi_programa.c -L./libreria -llibreria -lm
```
<!-- {code-block} bash -->

### 4.2 Tipos y API (`libreria/libreria.h`)

- **`wav_header_t`**: cabecera RIFF/WAVE campo por campo (`"RIFF"`, `"WAVE"`, bloque `"fmt "` y bloque `"data"`).
- **`wav_t`**: estructura en memoria con su `header` y el arreglo dinámico `samples` de `int16_t` (en estéreo, muestras intercaladas izquierda/derecha). Todo `wav_t` creado con `wav_crear` o `wav_leer` se libera con `wav_destruir`.

| Función | Comportamiento y retorno |
| :--- | :--- |
| `wav_t *wav_crear(uint32_t sample_rate, uint16_t num_channels, uint16_t bits_per_sample, uint32_t num_samples)` | Reserva cabecera y `num_samples` muestras por canal sin inicializar; devuelve `NULL` ante parámetro `0` o falta de memoria. |
| `void wav_destruir(wav_t *wav)` | Libera el arreglo de muestras y la estructura `wav_t`. |
| `int wav_guardar(const wav_t *wav, const char *path)` | Escribe cabecera y muestras en `path`; devuelve `0` o `-1` si falla. |
| `wav_t *wav_leer(const char *path)` | Carga un `.wav` desde disco; devuelve `NULL` si no existe o falla la lectura. |
| `int wav_generar_tono(wav_t *wav, float frecuencia, float duracion, float amplitud)` | Genera una onda senoidal (`amplitud` en `[0.0, 1.0]`); devuelve `0` o `-1` si algún parámetro es inválido. |

### 4.3 Objetivos de `Makefile` de `sonido`

```{code-block} bash
make            # Compila libreria/liblibreria.a y el ejercicio
make librerias  # Compila únicamente la biblioteca estática
make run        # Ejecuta ejercicio/main.c y genera tono.wav
make test       # Compila y ejecuta las pruebas de librería y ejercicio
make clean      # Elimina ejecutables e intermedios (.o, .a)
```
<!-- {code-block} bash -->
