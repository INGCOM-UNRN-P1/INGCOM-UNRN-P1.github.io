---
title: 'Calidad de software: análisis estático y estándares de codificación'
short_title: 'Análisis estático'
subtitle: 'Advertencias del compilador, analizadores, reglas de estilo y su lugar en el flujo de compilación'
---

> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).
>
> **Prerrequisitos**: compilación con banderas de advertencia, [aserciones](../bloque_1_fundamentos/6_testing_basico.md) y [contratos](5_contratos_formales.md).
>
> **Objetivos**:
> 1. Distinguir formalmente entre las capacidades del análisis estático y el análisis dinámico.
> 2. Configurar el compilador y analizadores especializados para detectar defectos antes de ejecutar el código.
> 3. Integrar reglas de estilo y linters en el flujo de desarrollo automatizado con `make lint`.
>
> **Comprobación de salida**: tomá un programa con defectos sutiles de memoria y conversiones, ejecutá `-fanalyzer` y `cppcheck`, clasificá cada advertencia y refactorizá el código hasta lograr una salida completamente limpia.

(capitulo-analisis-estatico)=
# Calidad de software: análisis estático y estándares de codificación

```c
#include <stdio.h>
#include <stdlib.h>

// Defecto deliberado para análisis estático: fuga de memoria en camino de error
int procesar_archivo(const char *ruta) {
    char *buffer = malloc(1024);
    if (buffer == NULL) {
        return -1;
    }

    FILE *f = fopen(ruta, "r");
    if (f == NULL) {
        // ❌ Error: retorna sin liberar 'buffer' (fuga de memoria estática)
        return -2;
    }

    // Procesamiento...
    fclose(f);
    free(buffer);
    return 0;
}
```

Al compilar con el analizador profundo de GCC:

```bash
gcc -std=c11 -Wall -Wextra -fanalyzer -c procesar.c
```

El compilador emite de inmediato la traza exacta del flujo que causa la fuga sin necesidad de ejecutar el programa:

```text
procesar.c: In function ‘procesar_archivo’:
procesar.c:14:16: warning: leak of ‘buffer’ [CWE-401] [-Wanalyzer-malloc-leak]
   14 |         return -2;
      |                ^~
  ‘procesar_archivo’: events 1-4
    |    6 |     char *buffer = malloc(1024);
    |      |                    ^~~~~~~~~~~~
    |      |                    (1) allocated here
    |    7 |     if (buffer == NULL) {
    |      |        ~
    |      |        (2) assuming ‘buffer’ is non-NULL
    |......
    |   11 |     FILE *f = fopen(ruta, "r");
    |   12 |     if (f == NULL) {
    |      |        ~
    |      |        (3) following ‘true’ branch (when ‘f’ is NULL)...
    |   13 |         // Error: retorna sin liberar buffer
    |   14 |         return -2;
    |      |                ~~
    |      |                (4) ‘buffer’ leaks here; was allocated at (1)
```

---

## Introducción

En ingeniería de software, la **calidad** no es un atributo abstracto ni una propiedad estética accidental: es la disciplina técnica orientada a asegurar que un sistema satisfaga de forma verificable sus requerimientos funcionales y no funcionales. En sistemas programados en lenguaje C, donde no existen recolectores de basura (*garbage collectors*) ni verificaciones automáticas de límites de arreglos en tiempo de ejecución, la calidad se articula sobre cuatro pilares esenciales:

1. **Correctitud**: El programa produce resultados matemáticamente exactos y conformes a su especificación formal para todas las entradas válidas.
2. **Robustez y Seguridad**: El software reacciona previsiblemente ante datos hostiles o fallas de recursos del entorno, impidiendo desbordamientos de búfer (*buffer overflow*), desreferencias inválidas o vulnerabilidades de ejecución remota.
3. **Mantenibilidad**: La facilidad con la que otros desarrolladores pueden comprender, modificar y extender el código minimizando la introducción de defectos colaterales.
4. **Legibilidad**: La claridad intrínseca con la que el código fuente comunica su intención algorítmica sin requerir descifrar artificios crípticos.

### Análisis estático frente a análisis dinámico

Para garantizar estos atributos disponemos de dos familias complementarias de verificación:

| Dimensión | Análisis Estático | Análisis Dinámico |
| :--- | :--- | :--- |
| **Mecanismo** | Inspecciona el código fuente o el AST **sin ejecutar** el programa. | Evalúa el comportamiento del binario **durante su ejecución** real. |
| **Herramientas** | Compiladores (`gcc -Wall`), linters (`gaff`, `cppcheck`, `clang-tidy`). | Suites de pruebas unitarias (`p1_test`), depuradores (`gdb`), sanitizers (`ASan`, `UBSan`), `valgrind`. |
| **Cobertura** | Explora simbólicamente múltiples caminos teóricos del flujo de control (*code paths*), aplicando heurísticas para mitigar la explosión combinatoria. | Cubre **únicamente las líneas y ramas ejecutadas** por los casos de prueba provistos. |
| **Costo temporal** | Muy rápido (tiempo de compilación o análisis previo). | Depende del tiempo de ejecución y la cantidad de casos de prueba. |
| **Límites teóricos** | Susceptible a falsos positivos y aproximaciones conservadoras. | No garantiza ausencia de errores en ramas no transitadas (falsos negativos). |

### Falsos positivos y falsos negativos

Por el **teorema de Rice** y el problema de la parada de Turing, es teóricamente imposible que un analizador estático determine con exactitud perfecta cualquier propiedad semántica no trivial de un programa arbitrario sin ejecutarlo. Por lo tanto, los analizadores trabajan mediante aproximaciones:

* **Falso positivo**: El analizador emite una advertencia de error sobre un fragmento de código que en la práctica es completamente seguro o intencional.
* **Falso negativo**: El código contiene un defecto real (por ejemplo, una desreferencia nula en una rama oscura), pero el analizador no logra deducirlo y permanece en silencio.

El objetivo pedagógico y profesional no es deshabilitar las herramientas ante el primer falso positivo, sino calibrarlas y escribir código idiomático que haga explícitas las asunciones para que el analizador pueda certificar su seguridad.

---

## El compilador como primer analizador

El compilador de C no es un mero traductor de texto a lenguaje de máquina: es el primer y más potente analizador estático integrado en tu flujo de trabajo.

### Banderas fundamentales de diagnóstico

Todo proyecto de la cátedra debe compilarse con la combinación canónica:

```bash
gcc -std=c11 -Wall -Wextra -pedantic
```

* `-std=c11`: Exige conformidad con el estándar ISO/IEC 9899:2011, rechazando dialectos arcaicos o extensiones no estándar que comprometan la portabilidad.
* `-Wall`: Activa un conjunto amplio de advertencias sobre construcciones sintácticas dudosas (como variables no inicializadas, expresiones sin efecto o formatos de `printf` incompatibles).
* `-Wextra`: Activa diagnósticos adicionales más rigurosos no incluidos en `-Wall`, tales como comparaciones entre enteros con y sin signo (`signed` vs `unsigned`), parámetros de función no utilizados o aserciones vacías.
* `-pedantic`: Exige el cumplimiento estricto del estándar C, emitiendo advertencias obligatorias ante cualquier extensión propia de GNU que viole la norma internacional.

### Advertencias especializadas de alto impacto

Para elevar el estándar de calidad en proyectos avanzados, se deben incorporar banderas adicionales orientadas a prevenir fallos críticos:

```bash
gcc -Wshadow -Wconversion -Wformat=2 -Wnull-dereference
```

#### `-Wshadow` (Ocultamiento de variables)

Advierte cuando una variable local o parámetro declara el mismo identificador que una variable en un ámbito exterior (*scope*), provocando que la variable interna «haga sombra» a la externa y generando errores de asignación difíciles de rastrear:

```c
// ❌ Violación de -Wshadow
int total = 100;

void actualizar(int total) { // warning: declaration of 'total' shadows a global
    total += 10;             // Modifica el parámetro local, no el global pretendido
}
```

#### `-Wconversion` y `-Wsign-compare` (Conversiones implícitas y comparación de signos)

Detectan conversiones implícitas que pueden provocar pérdida de magnitud, alteración del signo o truncamiento de precisión numérica. La advertencia `-Wsign-compare` (activada por `-Wextra`) previene errores matemáticos sutiles al confrontar enteros con signo y sin signo:

```c
// ❌ Violación detectada por -Wsign-compare / -Wconversion
unsigned int u = 10;
int s = -5;
if (u > (unsigned int)s) { // Peligro si se compara u > s directamente sin atender el signo
    // En C, si se compara 'u > s', 's' se promueve a unsigned int, transformando -5 en 4294967291.
}
```

#### `-Wformat=2` (Seguridad en cadenas de formato)

Verifica rigurosamente que los especificadores de formato en `printf`, `scanf` y `sprintf` coincidan exactamente con los tipos de los argumentos pasados y que la cadena de formato no provenga de una variable manipulable por un usuario (previniendo ataques de inyección *format string*).

#### `-Wnull-dereference`

A través del análisis de flujo intraprocedural, advierte si existe algún camino de ejecución donde se desreferencie un puntero que el compilador deduce que podría contener el valor `NULL`.

### Tratamiento de advertencias como errores con `-Werror`

En entornos profesionales y en la integración continua (CI), se incorpora la bandera:

```bash
gcc -Werror
```

`-Werror` transforma cualquier advertencia en un error fatal de compilación, impidiendo la generación del binario hasta que el desarrollador subsane la causa. Esto evita que los avisos del compilador sean ignorados y se acumulen como deuda técnica.

### El analizador estático profundo de GCC: `-fanalyzer`

A partir de GCC 10 y maduro en GCC 11/12+, el compilador incluye el motor `-fanalyzer`. A diferencia de las advertencias sintácticas tradicionales, `-fanalyzer` construye un **grafo de control de flujo explotado** (*exploded supergraph*) que simula simbólicamente la ejecución del programa a través de todos los caminos posibles, manteniendo un modelo de la memoria stack y heap.

Detecta con precisión matemática:
* Fugas de memoria dinámica (*memory leaks*).
* Desreferencia de punteros nulos o no inicializados.
* Doble liberación de un bloque (*double free*).
* Uso de memoria tras su liberación (*use-after-free*).
* Cierre duplicado de descriptores de archivo (`fclose`).

---

## Analizadores dedicados

Más allá del compilador, existen herramientas dedicadas especializadas en auditoría estática profunda y reglas de estilo.

### `cppcheck`

**`cppcheck`** es una herramienta de análisis estático diseñada específicamente para C/C++. Su objetivo prioritario es identificar comportamiento indefinido (*undefined behavior*) y construcciones peligrosas garantizando un índice extremadamente bajo de falsos positivos:

```bash
# Ejecución exhaustiva en un proyecto
cppcheck --enable=all --inconclusive --std=c11 ./src
```

Analiza:
* Desbordamiento de límites en arreglos fijos.
* Fugas de recursos (archivos abiertos sin cerrar).
* Variables no inicializadas antes de su uso.
* Operaciones con punteros fuera de alcance.

### `clang-tidy`

Basado en el framework LLVM, **`clang-tidy`** es un *linter* extensible que no solo detecta anomalías lógicas, sino que audita el cumplimiento de guías de estilo, convenciones de nombres y patrones modernos:

```bash
clang-tidy mi_programa.c -- -std=c11 -Iinclude
```

Permite activar familias de chequeos como `cert-*` (normas de programación segura CERT C) y `bugprone-*` (construcciones propensas a errores lógicos).

### Las herramientas de la cátedra: `gaff` y `ripley`

En el entorno de la materia se utilizan dos satélites específicos:

* **`gaff`** ([manual](../../manual/2_desarrollo/gaff.md)): Validador estricto de las reglas de estilo y buenas prácticas de la cátedra (`0xXXXXh`). Comprueba sangría uniforme, longitud máxima de funciones, ausencia de números mágicos, nombres de tipos con sufijo `_t` y enumeraciones con sufijo `_e`.
* **`ripley`** ([manual](../../manual/2_desarrollo/ripley.md)): Orquestador docente que integra en una única pasada el diagnóstico del compilador, `gaff`, satélites de seguridad y verificaciones de memoria, produciendo un informe unificado de retroalimentación para el estudiante.

### Justificación explícita de hallazgos frente a silenciamiento ciego

Ante un reporte de un analizador estático, existen dos actitudes:

```c
// ❌ Mala práctica: Silenciar globalmente la regla o ignorar la advertencia
// Se oculta un posible defecto real sin documentar la causa.

// ✅ Práctica profesional: Si se trata de un falso positivo demostrado,
// justificar explícitamente la excepción en el código mediante anotaciones controladas:
#include <stdint.h>

extern void hardware_read(uint8_t *b);

/* cppcheck-suppress uninitvar */
/* Justificación: la variable 'buffer' es inicializada por la función externa del sistema hardware_read() */
uint8_t buffer[64];
hardware_read(buffer);
```

---

## Estándares de estilo y codificación limpia

Un estándar de codificación no es un capricho tipográfico: es un acuerdo colectivo de ingeniería que reduce la carga cognitiva durante la lectura del código. Cuando todo el código respeta una misma estructura, las anomalías y los defectos lógicos saltan a la vista de inmediato.

### Reglas esenciales de diseño limpio en C

1. **Identificadores autodescriptivos en inglés**: Los nombres de funciones y variables deben expresar con exactitud su propósito semántico (`calcular_promedio` o `calculate_average`, no `calc_p` o `aux`).
2. **Funciones cortas y cohesivas**: Una función no debe superar las 30–40 líneas de código y debe realizar **una sola tarea** (Principio de Responsabilidad Única).
3. **Un solo nivel de abstracción por función**: Una función de alto nivel coordina módulos; no debe mezclar algoritmos de ordenamiento con operaciones de bajo nivel de manipulación de bits o formateo de cadenas.
4. **Prohibición de números mágicos**: Toda constante numérica en el código debe declararse mediante un `#define` semántico o un `enum`, explicando su significado en el dominio del problema:

```c
// ❌ Número mágico incomprensible
if (estado == 3) {
    if (tamano > 1472) { ... }
}

// ✅ Constantes explícitas autodescriptivas
#define MTU_ETHERNET_PAYLOAD 1472

typedef enum {
    ESTADO_DESCONECTADO = 0,
    ESTADO_CONECTANDO   = 1,
    ESTADO_AUTENTICADO  = 2,
    ESTADO_CONECTADO    = 3
} estado_sesion_e;

if (estado == ESTADO_CONECTADO) {
    if (tamano > MTU_ETHERNET_PAYLOAD) { ... }
}
```

---

## Integración en el flujo de compilación

El análisis estático no debe ser una tarea manual relegada al final del cuatrimestre: debe formar parte indivisible del ciclo diario de compilación.

### Automatización en el `Makefile` con `make lint`

Todo proyecto bien estructurado debe incluir un objetivo específico en su `Makefile`:

```makefile
CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -pedantic -Wconversion -Wshadow -O2
LINT_FLAGS = -std=c11 -Wall -Wextra -pedantic -fanalyzer -Werror

.PHONY: all clean lint check

all: programa

programa: src/main.o src/logica.o
	$(CC) $(CFLAGS) $^ -o $@

# Objetivo de análisis estático automatizado
lint:
	@echo "=== Ejecutando analizador estático profundo ==="
	$(CC) $(LINT_FLAGS) -fsyntax-only src/*.c
	@echo "=== Ejecutando linter de estilo de la cátedra ==="
	gaff check src/
	@echo "=== Ejecutando cppcheck ==="
	cppcheck --enable=warning,performance,portability --error-exitcode=1 src/

check: lint test
```

Con solo ejecutar `make lint` en la terminal, el desarrollador valida en segundos la conformidad de todo el código.

### Análisis continuo en el repositorio (CI)

En plataformas como GitHub o GitLab, cada `git push` o *Pull Request* debe activar un flujo de integración continua (*GitHub Actions*) que ejecute `make lint`. Si algún archivo introduce advertencias o desobedece el estándar de estilo, el pipeline falla de forma automática, protegiendo la rama principal del repositorio de regresiones de calidad.

El flujo resultante funciona como una serie de barreras sucesivas:

:::{plantuml} ../uml/analisis_estatico_pipeline.puml
:label: fig-pipeline-lint
:align: center
:width: 55%
:caption: Barreras de `make check`: cada herramienta puede detener el pipeline, y sólo un cambio que las supera todas llega a la rama principal.
:::
<!-- {plantuml} ../uml/analisis_estatico_pipeline.puml -->


---

## Ejercicios de Autoevaluación

### Ejercicio 1: Saneamiento de advertencias con tipado estricto

El siguiente programa compila con advertencias ante banderas estrictas:

```c
#include <stdio.h>

int main(void) {
    int total = 10;
    int valores[3] = {1, 2, 3};

    for (unsigned int i = 0; i < 3; i++) {
        int total = 0;
        total += valores[i];
    }

    float factor = 2.5;
    total = total * factor;

    printf("Total: %d\n", total);
    return 0;
}
```

1. Compilá con `gcc -std=c11 -Wall -Wextra -Wshadow -Wconversion main.c`.
2. Identificá los tres problemas señalados por las advertencias.
3. Refactorizá el código hasta lograr cero avisos.

#### Solución comentada

Diagnóstico del compilador:
* `warning: declaration of 'total' shadows a previous local`: dentro del bucle se redeclaró `int total = 0;`, ocultando la variable externa e impidiendo la acumulación.
* `warning: comparison between signed and unsigned integer expressions`: el arreglo tiene tamaño signed implícito contra `unsigned int i`.
* `warning: conversion from 'double' to 'int' alters its value`: `total * factor` produce un tipo en coma flotante que se asigna a un entero sin cast explícito, perdiendo decimales.

Código corregido y limpio:

```c
#include <stdio.h>

#define CANTIDAD_VALORES 3

int main(void) {
    int total = 10;
    const int valores[CANTIDAD_VALORES] = {1, 2, 3};

    for (int i = 0; i < CANTIDAD_VALORES; i++) {
        total += valores[i]; // Se acumula en la variable principal
    }

    const double factor = 2.5;
    total = (int)((double)total * factor); // Conversión explícita documentada

    printf("Total: %d\n", total);
    return 0;
}
```

---

### Ejercicio 2: Interpretación de hallazgos de `-fanalyzer`

Analizá el siguiente informe generado por `-fanalyzer`:

```text
servidor.c:28:9: warning: use of uninitialized value ‘puerto’ [CWE-457] [-Wanalyzer-use-of-uninitialized-value]
   28 |     if (puerto > 1024)
      |         ^~~~~~
  ‘configurar_servidor’: events 1-2
    |    22 |     int puerto;
    |       |         ^~~~~~
    |       |         (1) region created on stack here
    |    23 |     leer_config(&puerto);
    |    24 |     // Si leer_config falla internamente y no escribe nada...
    |    28 |     if (puerto > 1024)
    |       |         ~~~~~~~~~~~~~~
    |       |         (2) use of uninitialized value ‘puerto’ here
```

1. Explicá la causa raíz del defecto señalado.
2. ¿Por qué una prueba dinámica con datos válidos podría no haber descubierto jamás este fallo?
3. Proponé la corrección idiomática.

#### Solución comentada

1. **Causa raíz**: La variable `puerto` se aloja en la pila sin inicializar. Si la función `leer_config` encuentra un error en el archivo de configuración y retorna temprano sin escribir en el puntero proporcionado, `puerto` conserva basura residual de la memoria de la pila. Al evaluar `if (puerto > 1024)`, el programa toma decisiones basadas en datos indeterminados (comportamiento indefinido).
2. **Límite del análisis dinámico**: En las pruebas de desarrollo habituales, el archivo de configuración casi siempre existe y es válido; por lo tanto, `leer_config` siempre inicializaba la variable y el error permanecía latente y silencioso, manifestándose solo en producción ante fallas de lectura.
3. **Corrección**:
   ```c
   int puerto = 0; // Inicialización defensiva
   if (leer_config(&puerto) == EXITO && puerto > 1024) {
       iniciar_servicio(puerto);
   }
   ```

---

## Glosario

* **Análisis estático**: Evaluación sistemática del código fuente, modelos o estructuras abstractas sin requerir la instanciación o ejecución del programa.
* **Análisis dinámico**: Verificación del comportamiento de un programa en tiempo de ejecución basada en trazas de memoria, entradas de prueba y sondas de ejecución.
* **Falso positivo**: Alerta emitida por un analizador estático donde se denuncia un supuesto defecto que en realidad no existe bajo las restricciones operativas reales del programa.
* **Falso negativo**: Defecto real presente en el código fuente que un analizador no logra detectar debido a limitaciones teóricas o aproximaciones heurísticas.
* **Linter**: Programa especializado en analizar código fuente para marcar errores sintácticos, construcciones sospechosas, riesgos de portabilidad y desvíos de un estándar de estilo.
* **Grafo de control de flujo (*CFG*)**: Estructura matemática dirigida cuyos nodos representan bloques básicos de instrucciones y cuyas aristas modelan las bifurcaciones y saltos posibles en la ejecución.

---

## Síntesis y Resumen

| Tipo de defecto a prevenir | Herramienta primaria | Banderas o comando de invocación |
| :--- | :--- | :--- |
| **Errores sintácticos y estándares C** | Compilador GCC/Clang | `gcc -std=c11 -Wall -Wextra -pedantic` |
| **Fugas de memoria y doble liberación**| Analizador de GCC | `gcc -fanalyzer` |
| **Ocultamiento de variables e inconsistencias** | Advertencias avanzadas | `gcc -Wshadow -Wconversion -Wformat=2` |
| **Comportamiento indefinido en C/C++** | `cppcheck` | `cppcheck --enable=all src/` |
| **Estándar de codificación de cátedra** | `gaff` | `gaff check src/` |
| **Diagnóstico pedagógico consolidado** | `ripley` | `ripley check .` |
| **Fugas en ejecución y límites dinámicos**| Sanitizers / Valgrind | `gcc -fsanitize=address,undefined` |
