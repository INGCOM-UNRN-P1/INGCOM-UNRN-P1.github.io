---
title: Compilación separada y bibliotecas
short_title: 'Bibliotecas'
subtitle: 'Unidades de traducción, cabeceras, enlazado y bibliotecas estáticas propias'
---

> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).
>
> **Prerrequisitos**: [fases de compilación](5_compilacion.md), [Makefiles](8_makefiles.md) y [tipos de datos abstractos](../bloque_3_algoritmos_estructuras/2_tad.md).
>
> **Objetivos**:
> 1. Dividir una aplicación en módulos desacoplados compilados en unidades de traducción independientes.
> 2. Diseñar cabeceras idiomáticas con guardas de inclusión y tipos opacos que oculten los detalles de implementación.
> 3. Construir y enlazar una biblioteca estática propia (`.a`) utilizando `ar`, `-I`, `-L` y `-l`.
>
> **Comprobación de salida**: separá un programa monolítico de un único archivo en una interfaz `vector.h`, su implementación `vector.c` y un cliente `main.c`; empaquetá el módulo como `libvector.a` y enlazalo exitosamente mediante un `Makefile`.

(capitulo-compilacion-separada)=
# Compilación separada y bibliotecas

```text
proyecto/
├── Makefile
├── include/
│   └── matematica.h
└── src/
    ├── main.c
    └── matematica.c
```

**`include/matematica.h`**:
```c
#ifndef MATEMATICA_H
#define MATEMATICA_H

// Declaración de interfaz pública
int calcular_mcd(int a, int b);

#endif // MATEMATICA_H
```

**`src/matematica.c`**:
```c
#include "matematica.h"

int calcular_mcd(int a, int b) {
    while (b != 0) {
        int temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}
```

**`src/main.c`**:
```c
#include <stdio.h>
#include "matematica.h"

int main(void) {
    printf("MCD(48, 18) = %d\n", calcular_mcd(48, 18));
    return 0;
}
```

Al compilar por separado y enlazar:

```bash
gcc -std=c11 -Wall -Wextra -Iinclude -c src/matematica.c -o src/matematica.o
gcc -std=c11 -Wall -Wextra -Iinclude -c src/main.c -o src/main.o
gcc src/main.o src/matematica.o -o programa
./programa
```

Salida producida:
```text
MCD(48, 18) = 6
```

---

## Introducción

En proyectos de software reales, mantener todo el código fuente dentro de un único archivo `.c` monolítico resulta inviable. Cuando una base de código supera los cientos de líneas, surgen tres dificultades insalvables:

1. **Colapso de la colaboración en equipo**: Si múltiples programadores modifican simultáneamente el mismo archivo, el sistema de control de versiones (`git`) genera conflictos constantes e intratables.
2. **Tiempos prohibitivos de compilación**: Modificar un comentario o una línea en un archivo de 50.000 líneas obliga al compilador a volver a analizar, optimizar y generar código de máquina para todo el programa.
3. **Acoplamiento caótico y falta de abstracción**: En un solo archivo, cualquier función puede acceder a las variables y estructuras internas de cualquier otra, impidiendo el ocultamiento de información (*information hiding*) y violando el principio de encapsulamiento.

La **compilación separada** es la técnica fundamental provista por el estándar de C para resolver estos problemas: el software se divide en **módulos** independientes que se compilan a código objeto de forma aislada e incremental, unificándose únicamente en el paso final de enlazado (*linking*).

### La unidad de traducción (*translation unit*)

En el modelo de C (ISO/IEC 9899 §5.1.1.1), el compilador no procesa directamente «archivos en disco», sino **unidades de traducción**. Una unidad de traducción está constituida por:

* Un archivo fuente `.c`.
* **Más** todo el contenido textual de todos los archivos de cabecera (`.h`) incluidos directa o indirectamente mediante la directiva `#include`.
* **Menos** todas las líneas descartadas por directivas condicionales del preprocesador (`#if`, `#ifdef`, `#ifndef`).

Podés inspeccionar la unidad de traducción exacta que ve el compilador ejecutando únicamente la fase de preprocesamiento con `gcc -E`:

```bash
gcc -E -Iinclude src/matematica.c
```

---

## Declaraciones y definiciones entre módulos

Para estructurar un programa modular sin colisiones de nombres ni errores de enlazado, es imperativo dominar la diferencia semántica entre **declarar** y **definir**.

### Declaración frente a definición

* **Declarar**: Comunica al compilador que un símbolo (función, variable o tipo) existe y cuál es su firma o tipo de dato, **sin reservar memoria física ni generar instrucciones de máquina**. Puede repetirse múltiples veces en distintas unidades de traducción.
* **Definir**: Especifica el cuerpo ejecutable de una función o instruye al compilador para que **asigne espacio real en memoria** para una variable.

#### La regla de una sola definición (*One Definition Rule*)

> En un programa en C válido, cualquier variable global o función no estática puede declararse tantas veces como sea necesario, pero **debe poseer una y solo una definición en todo el conjunto de archivos objeto enlazados**.

```c
// Declaraciones válidas (pueden coexistir en la cabecera):
extern int contador_global;
int calcular_area(int base, int altura);

// Definiciones (deben residir exactamente en un único archivo .c):
int contador_global = 0;              // Reserva 4 bytes en el segmento BSS/Data
int calcular_area(int base, int altura) { // Emite código en el segmento de texto
    return base * altura;
}
```

### Modificadores de enlace: `extern` frente a `static`

El estándar define el concepto de **enlace** (*linkage*), que determina la visibilidad de un identificador a través de las distintas unidades de traducción:

1. **Enlace externo (`extern`)**: El símbolo es público. Cualquier otro módulo del programa puede invocarlo o referenciarlo. En C, **todas las funciones son `extern` por omisión**. Para variables globales, la palabra clave `extern` en una cabecera indica que la variable está definida en otro archivo.
2. **Enlace interno (`static`)**: Restringe la visibilidad del símbolo **exclusivamente al archivo `.c` donde está declarado**. El símbolo no se exporta a la tabla de símbolos pública del archivo objeto.

```c
// ❌ Mala práctica: función auxiliar sin static expuesta globalmente
// Si otro módulo crea una función auxiliar llamada 'validar', habrá choque de enlazado
#include <stdbool.h>

bool validar(int x) {
    return x > 0;
}
```

```c
// ✅ Práctica idiomática: función privada encapsulada con static en su propio .c
#include <stdbool.h>

static bool validar(int x) {
    return x > 0;
}
```

### Diagnóstico de errores típicos de enlazado

Cuando el enlazador (`ld`) intenta conectar los archivos objeto para generar el binario final, emite dos tipos de errores característicos:

#### 1. «undefined reference to `foo`»

* **Causa**: Una unidad de traducción invocó a la función `foo` (porque estaba declarada en un `.h`), pero **ningún archivo objeto (`.o`) ni biblioteca provista al enlazador contiene el código de `foo`**.
* **Solución**: Verificar que el archivo `.c` que implementa `foo` esté incluido en el comando de compilación o en las reglas del `Makefile`.

#### 2. «multiple definition of `foo`»

* **Causa**: Dos o más archivos objeto compilaron una definición con el mismo nombre y enlace externo. Es el error típico que ocurre cuando un programador coloca el cuerpo de una función o la asignación de una variable global dentro de un archivo de cabecera `.h` incluido por varios `.c`.
* **Solución**: Mover la definición al archivo `.c` y dejar únicamente la declaración con `extern` o el prototipo en el `.h`.

---

## Cabeceras (`.h`)

Un archivo de cabecera representa el **contrato público** entre un módulo y sus clientes.

### Qué debe y qué NO debe colocarse en un `.h`

| Elemento | ¿Va en el archivo `.h`? | Justificación técnica |
| :--- | :---: | :--- |
| **Prototipos de funciones públicas** | **SÍ** | Permite que otros módulos conozcan la firma para compilar. |
| **Definiciones de constantes (`#define`, `enum`)** | **SÍ** | Valores requeridos en tiempo de compilación por los clientes. |
| **Definiciones de tipos (`typedef`)** | **SÍ** | Establece el modelo de tipos visible. |
| **Cuerpos de funciones comunes** | **NO** | Provocaría `multiple definition` al incluirse en varios `.c`. |
| **Definiciones de variables (`int x = 10;`)** | **NO** | Reserva memoria duplicada y rompe el enlazado. |
| **Funciones privadas del módulo** | **NO** | Deben permanecer en el `.c` marcadas como `static`. |

### Guardas de inclusión (*include guards*)

Si una cabecera es incluida múltiples veces en una misma unidad de traducción (por ejemplo, `cliente.c` incluye `a.h` y `b.h`, y ambos incluyen a su vez `comun.h`), el compilador procesaría dos veces las declaraciones de tipos, provocando un error fatal de redeclaración.

Para evitarlo, toda cabecera debe protegerse con guardas de inclusión:

```c
#ifndef MODULO_ESTRUCTURADO_H
#define MODULO_ESTRUCTURADO_H

// Contenido de la cabecera...

#endif // MODULO_ESTRUCTURADO_H
```

### Tipos opacos y ocultamiento de estructura

Para lograr el máximo nivel de encapsulamiento, una cabecera no debe exponer los campos internos de sus estructuras. Esto se logra mediante **tipos opacos** (*opaque pointers*):

**`include/cola.h`** (Vista del cliente):
```c
#ifndef COLA_H
#define COLA_H

#include <stdbool.h>

// Declaración incompleta: el cliente sabe que existe el tipo, pero no su tamaño ni sus miembros
typedef struct cola cola_t;

cola_t *cola_crear(void);
void cola_destruir(cola_t *c);
bool cola_encolar(cola_t *c, int valor);
bool cola_desencolar(cola_t *c, int *valor);

#endif // COLA_H
```

**`src/cola.c`** (Vista privada del desarrollador del módulo):
```c
#include <stdlib.h>
#include "cola.h"

// Definición completa visible exclusivamente en esta unidad de traducción
struct nodo {
    int dato;
    struct nodo *siguiente;
};

struct cola {
    struct nodo *frente;
    struct nodo *fondo;
};

cola_t *cola_crear(void) {
    return calloc(1, sizeof(struct cola));
}
// ...
```

El cliente no puede acceder a `c->frente`, impidiendo que corrompa la estructura interna y permitiendo cambiar la implementación (por ejemplo, a un arreglo circular) sin romper ningún código cliente.

---

## Compilar y enlazar por partes

El proceso de construcción se divide en dos fases bien diferenciadas:

### Fase 1: Generación de código objeto (`-c`)

El compilador procesa cada archivo fuente individualmente, emitiendo un archivo objeto reubicable en formato binario estándar (ELF en Linux):

```bash
gcc -std=c11 -Wall -Wextra -Iinclude -c src/matematica.c -o build/matematica.o
```

La bandera `-Iinclude` le indica al preprocesador dónde buscar las cabeceras citadas con `#include "..."`.

### Fase 2: Enlazado final

El enlazador resuelve las referencias cruzadas entre objetos y enlaza las llamadas a funciones de la biblioteca estándar de C (`libc`):

```bash
gcc build/main.o build/matematica.o -o bin/programa
```

### Inspección de símbolos con `nm`

La herramienta **`nm`** permite auditar los símbolos almacenados en un archivo objeto:

```bash
nm build/matematica.o
```

Salida típica:
```text
0000000000000000 T calcular_mcd
                 U __stack_chk_fail
0000000000000040 t normalizar_signo
```

* `T` (*Text*): Símbolo exportado con enlace externo (público).
* `t`: Símbolo local con enlace interno (`static`, privado).
* `U` (*Undefined*): Símbolo referenciado pero no definido en este módulo; debe ser provisto por otro objeto o biblioteca durante el enlazado.

---

## Bibliotecas estáticas

Una **biblioteca estática** (archivo con extensión `.a`, de *archive*) es un contenedor que empaqueta múltiples archivos objeto `.o` en un único archivo indexado.

### Creación de una biblioteca con `ar`

Para compilar un módulo y empaquetarlo en una biblioteca:

```bash
gcc -std=c11 -Wall -Wextra -Iinclude -c src/matematica.c -o build/matematica.o
gcc -std=c11 -Wall -Wextra -Iinclude -c src/vector.c -o build/vector.o

# Crear el archivo libutilidades.a indexado
ar rcs lib/libutilidades.a build/matematica.o build/vector.o
```

* `r`: Inserta los archivos objeto en el archivo de biblioteca.
* `c`: Crea la biblioteca si no existe.
* `s`: Genera un índice de símbolos dentro del archivo para acelerar la resolución en el enlazador.

### Uso y enlazado de bibliotecas estáticas

Para compilar un programa cliente consumiendo la biblioteca estática creada:

```bash
gcc -std=c11 -Iinclude src/main.c -Llib -lutilidades -o bin/app
```

* `-Iinclude`: Directorio donde residen los `.h`.
* `-Llib`: Directorio donde el enlazador debe buscar bibliotecas.
* `-lutilidades`: Instruye al enlazador para que busque un archivo llamado exactamente `libutilidades.a` (o `libutilidades.so`). El prefijo `lib` y la extensión `.a` son implícitos.

El siguiente diagrama reúne las dos fases y la biblioteca estática en un único recorrido, desde las cabeceras hasta el ejecutable:

:::{plantuml} ../uml/compilacion_separada.puml
:label: fig-compilacion-separada
:align: center
:width: 100%
:caption: Recorrido completo de la compilación separada: cada `.c` se compila por su lado a un `.o`, los objetos reutilizables se empaquetan en `libutilidades.a` y el enlazador une `main.o` con la biblioteca para producir el ejecutable.
:::
<!-- {plantuml} ../uml/compilacion_separada.puml -->

### Estructura canónica de un proyecto profesional

```text
proyecto/
├── Makefile
├── include/       # Cabeceras públicas (.h)
│   └── tda_pila.h
├── src/           # Implementación privada (.c)
│   └── tda_pila.c
├── lib/           # Bibliotecas generadas (.a)
├── bin/           # Ejecutables finales
└── tests/         # Pruebas unitarias
    └── test_pila.c
```

---

## Arquitectura de un proyecto (TPI)

En el Trabajo Práctico Integrador (TPI), la aplicación debe organizarse en capas con dependencias estrictamente unidireccionales:

```mermaid
graph TD
    App[Capa de Interfaz / CLI: main.c] --> Negocio[Capa de Lógica: simulador.c]
    Negocio --> Datos[Capa de Datos: grafo.c, cola.c]
    Datos --> Libs[Bibliotecas Cátedra: treadstone / p1_test]
```

### Reglas de diseño arquitectónico:
1. **Sin dependencias circulares**: El módulo `A` no puede incluir a `B` si `B` incluye directa o indirectamente a `A`. Si dos módulos se necesitan mutuamente, se debe extraer la estructura común a un tercer módulo base.
2. **Desacoplamiento de entrada/salida**: Las funciones de lógica de datos o estructuras no deben contener llamadas a `printf` ni `scanf`. Deben recibir datos puros y retornar códigos de error o resultados, delegando toda interacción con el usuario a la capa superior `main.c`.

---

## Ejercicios de Autoevaluación

### Ejercicio 1: Creación de una biblioteca estática para un TAD Pila

Dado el TAD Pila, estructuralo en:
* `include/pila.h` con tipo opaco `pila_t`.
* `src/pila.c` con implementación dinámica.
* Construí `libpila.a`.
* Escribí un `main.c` cliente y un `Makefile` con compilación incremental.

#### Solución comentada (`Makefile`)

```makefile
CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -pedantic -Iinclude -O2
AR = ar
ARFLAGS = rcs

all: bin/programa

# Compilar objeto de biblioteca
build/pila.o: src/pila.c include/pila.h
	@mkdir -p build
	$(CC) $(CFLAGS) -c src/pila.c -o $@

# Empaquetar biblioteca estática
lib/libpila.a: build/pila.o
	@mkdir -p lib
	$(AR) $(ARFLAGS) $@ $^

# Compilar programa cliente
bin/programa: src/main.c lib/libpila.a
	@mkdir -p bin
	$(CC) $(CFLAGS) src/main.c -Llib -lpila -o $@

clean:
	rm -rf build lib bin

.PHONY: all clean
```

---

### Ejercicio 2: Diagnóstico y resolución de colisión de símbolos

Un estudiante escribe:

**`matematica.h`**:
```c
#ifndef MATEMATICA_H
#define MATEMATICA_H

int duplicar(int x) { // ❌ Definición en cabecera
    return x * 2;
}

#endif
```

Al incluir `matematica.h` tanto en `modulo.c` como en `main.c`, el enlazador aborta con:
```text
multiple definition of `duplicar'; build/main.o: duplicate symbol
```

1. Explicá por qué las guardas `#ifndef` no impidieron el error.
2. Proponé la corrección canónica.

#### Solución comentada

1. **Explicación**: Las guardas `#ifndef` operan a nivel de **preprocesador** y protegen la inclusión múltiple dentro de **una misma unidad de traducción**. Sin embargo, `main.c` y `modulo.c` son dos unidades de traducción distintas. Cada una procesó el `#include "matematica.h"` y emitió su propio código de máquina para la función `duplicar`. Al momento de enlazar los dos archivos objeto (`main.o` y `modulo.o`), el enlazador encontró dos definiciones públicas del mismo símbolo, violando la regla de una sola definición.
2. **Corrección**:
   * En `matematica.h`: dejar únicamente el prototipo `int duplicar(int x);`.
   * En `matematica.c`: escribir la definición de `int duplicar(int x) { return x * 2; }`.

---

## Glosario

* **Unidad de traducción (*translation unit*)**: Flujo de código resultante de procesar un archivo fuente `.c` tras expandir todas las inclusiones y directivas del preprocesador.
* **Enlazador (*linker*)**: Programa de la cadena de herramientas que resuelve direcciones de memoria y símbolos cruzados entre múltiples archivos objeto y bibliotecas para construir un ejecutable binario.
* **Símbolo**: Nombre asignado a una función o variable en la tabla de símbolos del archivo binario.
* **Enlace interno (*internal linkage*)**: Propiedad de un identificador declarado con `static` que limita su visibilidad al archivo objeto donde fue compilado.
* **Enlace externo (*external linkage*)**: Propiedad de un identificador que permite que sea resuelto y utilizado por otros archivos objeto en el programa.
* **Biblioteca estática (*static library*)**: Archivo contenedor (`.a`) que empaqueta colecciones de código objeto reubicable que se copian e integran físicamente al ejecutable durante el enlazado.

---

## Síntesis y Resumen

| Paso de desarrollo | Herramienta | Comando representativo | Resultado observable |
| :--- | :--- | :--- | :--- |
| **Preprocesar cabeceras** | `gcc -E` | `gcc -E -Iinclude src/modulo.c` | Texto C expandido sin `#include` |
| **Compilar a objeto** | `gcc -c` | `gcc -c -Iinclude src/modulo.c -o build/modulo.o` | Código máquina reubicable (`.o`) |
| **Auditar símbolos** | `nm` | `nm build/modulo.o` | Lista de símbolos `T`, `t`, `U` |
| **Empaquetar biblioteca** | `ar` | `ar rcs lib/libmodulo.a build/modulo.o` | Archivo estático `.a` |
| **Enlace final cliente** | `gcc` | `gcc src/main.o -Llib -lmodulo -o bin/app` | Binario ejecutable final |
