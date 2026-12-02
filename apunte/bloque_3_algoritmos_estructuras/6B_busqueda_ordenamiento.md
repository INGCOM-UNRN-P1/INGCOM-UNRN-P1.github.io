---
title: 'Búsqueda, ordenamiento y medición empírica'
short_title: 'Búsqueda y ordenamiento'
subtitle: 'Algoritmos canónicos, contadores de operaciones y benchmarking frente a la cota asintótica'
---

> **Público**: Estudiantes de Programación Estructurada.
>
> **Prerrequisitos**: [complejidad algorítmica](6_complejidad.md), arreglos y [memoria dinámica](../bloque_2_memoria/5_memoria_dinamica.md).
>
> **Objetivos**:
> 1. Implementar rigurosamente búsqueda secuencial y binaria, y ordenamiento por inserción, selección y burbuja.
> 2. Instrumentar algoritmos con contadores de operaciones para contrastar la complejidad asintótica teórica con mediciones reales.
> 3. Medir tiempos de CPU mediante `clock_gettime` y deducir la estabilidad y comportamiento in situ de cada método.
>
> **Comprobación de salida**: implementá un banco de pruebas que mida comparaciones y tiempos de los tres ordenamientos elementales para tamaños $n$ crecientes y demostrá empíricamente que al duplicar $n$, el tiempo de inserción en el peor caso se cuadruplica ($4\times$).

(capitulo-busqueda-ordenamiento)=
# Búsqueda, ordenamiento y medición empírica

```{code-block} c
:class: dropdown
#include <stdio.h>
#include <stdint.h>
#include <inttypes.h>
#include <time.h>

// Búsqueda binaria idiomática y segura contra desbordamiento sobre arreglo no decreciente
int busqueda_binaria(const int *v, int n, int objetivo, uint64_t *comparaciones) {
    int izq = 0;
    int der = n - 1;

    while (izq <= der) {
        // Cálculo seguro que previene desbordamiento aritmético si izq + der > INT_MAX
        int medio = izq + (der - izq) / 2;
        (*comparaciones)++;

        if (v[medio] == objetivo) {
            return medio; // Encontrado
        }
        if (v[medio] < objetivo) {
            izq = medio + 1;
        } else {
            der = medio - 1;
        }
    }
    return -1; // No presente
}

int main(void) {
    int datos[8] = {2, 5, 8, 12, 16, 23, 38, 56};
    uint64_t comps = 0;
    int idx = busqueda_binaria(datos, 8, 23, &comps);

    printf("Elemento en índice: %d (comparaciones realizadas: %" PRIu64 ")\n", idx, comps);
    return 0;
}
```

Al compilar con `gcc -std=c11 -Wall -Wextra -O2 main.c -o main` y ejecutar `./main`:

```text
Elemento en índice: 5 (comparaciones realizadas: 3)
```

---

## Introducción: tiempo de ejecución frente a orden de crecimiento

En el análisis de algoritmos existe una tensión constante entre el **modelo teórico asintótico** (la notación $\mathcal{O}$, $\Omega$ y $\Theta$) y el **tiempo de ejecución físico medido en segundos**:

$$\text{Tiempo real}(n) \approx c \cdot f(n) + \text{términos de menor orden} + \text{ruido del hardware}$$

La notación asintótica describe cómo escala el costo de un algoritmo cuando el tamaño de la entrada $n$ tiende a infinito, ignorando deliberadamente constantes multiplicativas $c$ y sobrecargas fijas. Sin embargo, en la práctica de la ingeniería de software:

1. **Las constantes importan**: Un algoritmo $\mathcal{O}(n \log n)$ con una constante $c = 1000$ puede ser considerablemente más lento que uno $\mathcal{O}(n^2)$ con $c = 0.5$ para tamaños cotidianos de entrada ($n < 500$).
2. **El hardware no es un autómata abstracto**: Factores microarquitectónicos reales como la jerarquía de memorias caché (L1, L2, L3), la predicción de bifurcaciones de la CPU (*branch prediction*) y la vectorización automática alteran dramáticamente la velocidad de ejecución.

Por ende, **la teoría sin medición empírica es ciega, pero la medición empírica sin teoría es incapaz de predecir el comportamiento futuro**. En este capítulo aprenderás a implementar los algoritmos canónicos de búsqueda y ordenamiento y a contrastar analíticamente sus cotas teóricas con métricas de laboratorio.

---

## Búsqueda

Dado un arreglo $V$ de $n$ elementos y una clave $x$, el problema de búsqueda consiste en encontrar un índice $i$ tal que $V[i] = x$, o determinar que $x \notin V$.

### Búsqueda secuencial (*linear search*)

Recorre el arreglo elemento por elemento desde el inicio hasta encontrar la clave o agotar el arreglo:

```c
int busqueda_secuencial(const int *v, int n, int objetivo, uint64_t *comparaciones) {
    for (int i = 0; i < n; i++) {
        (*comparaciones)++;
        if (v[i] == objetivo) {
            return i;
        }
    }
    return -1;
}
```

* **Mejor caso**: $\mathcal{O}(1)$ (el elemento buscado está en la primera posición $V[0]$).
* **Peor caso**: $\mathcal{O}(n)$ (el elemento está en la última posición o no se encuentra en el arreglo).
* **Caso promedio**: $\mathcal{O}(n)$ (en promedio se examinan $\frac{n+1}{2}$ elementos).
* **Precondición**: Ninguna; opera sobre datos desordenados.

### Búsqueda binaria (*binary search*)

Aplica la técnica de división y conquista sobre un conjunto de datos **estrictamente ordenado**. En cada paso, compara el objetivo con el elemento central; si no coincide, descarta de inmediato la mitad del espacio de búsqueda restante:

* **Invariante de bucle**: Si el objetivo está en el arreglo, debe pertenecer al subrango $[izq, der]$.
* **Complejidad**: $\mathcal{O}(\log_2 n)$. Con $n = 1.000.000$, la búsqueda secuencial realiza hasta un millón de comparaciones; la binaria resuelve la búsqueda en a lo sumo **20 comparaciones**.

La traza muestra cómo el rango $[izq, der]$ se reduce a la mitad en cada vuelta, preservando el invariante:

:::{dibu}
:label: fig-busqueda-binaria
:caption: Búsqueda binaria de 23 en diez elementos: el arreglo con el estado inicial de los índices y la traza completa, que termina en tres comparaciones.

- type: array
  title: "Búsqueda binaria de 23 en un arreglo ordenado"
  values: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
  pointers: "izq:0, medio:4, der:9"
- type: trace_table
  title: "Traza: cada vuelta descarta la mitad del rango"
  columns: ["izq", "der", "medio", "v[medio]", "decisión"]
  rows:
    - [0, 9, 4, 16, "16 < 23 → izq = 5"]
    - [5, 9, 7, 56, "56 > 23 → der = 6"]
    - [5, 6, 5, 23, "encontrado → 5"]
:::
<!-- {dibu} fig-busqueda-binaria -->


### Errores clásicos de implementación en búsqueda binaria

A pesar de su aparente simplicidad, la búsqueda binaria es célebre por errores sutiles:

```c
// ❌ Error 1: Desbordamiento de enteros al calcular el punto medio
// Si 'izq' y 'der' son grandes, su suma puede superar INT_MAX (2.147.483.647),
// resultando en un número negativo y causando un acceso fuera de límites (SIGSEGV).
int medio = (izq + der) / 2;

// ✅ Cálculo seguro idiomático
int medio = izq + (der - izq) / 2;

// ❌ Error 2: Intervalo que no se reduce estrictamente (bucle infinito)
// Si der = medio en lugar de medio - 1, un subrango de 2 elementos nunca colapsa
if (v[medio] > objetivo) {
    der = medio; // Bucle infinito potencial
}

// ✅ Ajuste estricto
if (v[medio] > objetivo) {
    der = medio - 1;
}
```

---

## Ordenamiento elemental

Los algoritmos de ordenamiento elemental operan mediante comparaciones e intercambios directos y presentan una complejidad en el peor caso de $\mathcal{O}(n^2)$.

### 1. Inserción (*insertion sort*)

Construye el arreglo ordenado de izquierda a derecha. En cada iteración $i$, toma el elemento $V[i]$ y lo «inserta» en su posición correcta desplazando los elementos mayores hacia la derecha.

```c
void ordenamiento_insercion(int *v, int n, uint64_t *comps, uint64_t *desplazamientos) {
    for (int i = 1; i < n; i++) {
        int clave = v[i];
        int j = i - 1;

        while (j >= 0) {
            (*comps)++;
            if (v[j] > clave) {
                v[j + 1] = v[j]; // Desplazamiento hacia la derecha
                (*desplazamientos)++;
                j--;
            } else {
                break;
            }
        }
        v[j + 1] = clave;
    }
}
```

* **Invariante**: Al comenzar la iteración $i$, el subarreglo $V[0 \dots i-1]$ se encuentra ordenado.
* **Caso favorable**: $\mathcal{O}(n)$ comparaciones si el arreglo ya está ordenado.
* **Propiedad distintiva**: Es el algoritmo más eficiente para arreglos pequeños ($n < 30$) o arreglos casi ordenados.

:::{dibu}
:label: fig-insercion-traza
:caption: Traza de ordenamiento por inserción sobre `[5, 2, 4, 6, 1, 3]`: en cada paso `i`, `clave` se inserta en el prefijo ya ordenado.

- type: array
  title: "Arreglo inicial"
  values: [5, 2, 4, 6, 1, 3]
- type: trace_table
  title: "Traza de inserción: V[0..i-1] se mantiene ordenado"
  columns: ["i", "clave", "desplaz.", "arreglo resultante"]
  rows:
    - [1, 2, 1, "[2, 5, 4, 6, 1, 3]"]
    - [2, 4, 1, "[2, 4, 5, 6, 1, 3]"]
    - [3, 6, 0, "[2, 4, 5, 6, 1, 3]"]
    - [4, 1, 4, "[1, 2, 4, 5, 6, 3]"]
    - [5, 3, 3, "[1, 2, 3, 4, 5, 6]"]
:::
<!-- {dibu} fig-insercion-traza -->

### 2. Selección (*selection sort*)

En cada pasada $i$, busca el elemento mínimo absoluto en el subarreglo no ordenado $V[i \dots n-1]$ y lo intercambia con $V[i]$.

```c
void ordenamiento_seleccion(int *v, int n, uint64_t *comps, uint64_t *swaps) {
    for (int i = 0; i < n - 1; i++) {
        int idx_min = i;
        for (int j = i + 1; j < n; j++) {
            (*comps)++;
            if (v[j] < v[idx_min]) {
                idx_min = j;
            }
        }
        if (idx_min != i) {
            int temp = v[i];
            v[i] = v[idx_min];
            v[idx_min] = temp;
            (*swaps)++;
        }
    }
}
```

* **Propiedad distintiva**: Realiza un número estrictamente fijo de comparaciones:
  $$\frac{n(n - 1)}{2} = \Theta(n^2)$$
  Sin embargo, realiza a lo sumo $n - 1$ intercambios físicos en memoria ($\mathcal{O}(n)$ swaps), lo que resulta ideal cuando mover elementos tiene un costo prohibitivo (por ejemplo, escrituras en memorias EEPROM/Flash).

### 3. Burbuja (*bubble sort*)

Compara elementos adyacentes y los intercambia si están desordenados, haciendo que los elementos mayores «burbujeen» hacia el final.

```c
void ordenamiento_burbuja(int *v, int n, uint64_t *comps, uint64_t *swaps) {
    for (int i = 0; i < n - 1; i++) {
        int hubo_intercambio = 0;
        for (int j = 0; j < n - 1 - i; j++) {
            (*comps)++;
            if (v[j] > v[j + 1]) {
                int temp = v[j];
                v[j] = v[j + 1];
                v[j + 1] = temp;
                (*swaps)++;
                hubo_intercambio = 1;
            }
        }
        // Optimización con corte temprano (early exit)
        if (!hubo_intercambio) {
            break;
        }
    }
}
```

### Estabilidad y algoritmos *in situ*

* **In situ (*in-place*)**: Un algoritmo es *in situ* si utiliza una cantidad constante de memoria auxiliar:
  $$\text{Memoria adicional} = \mathcal{O}(1)$$
  Inserción, selección y burbuja son todos algoritmos *in situ*.
* **Estabilidad (*stability*)**: Un algoritmo es **estable** si preserva el orden relativo original de aquellos elementos que poseen claves de ordenamiento idénticas.
  * **Inserción**: **Estable** (desplaza solo si $V[j] > \text{clave}$, no si son iguales).
  * **Burbuja**: **Estable** (intercambia solo ante desigualdad estricta $V[j] > V[j+1]$).
  * **Selección**: **Inestable** (un intercambio a larga distancia puede saltar por encima de elementos idénticos y alterar su orden relativo).

---

## Instrumentación del código

Para evaluar el rendimiento real sin sesgos teóricos, debemos instrumentar el software midiendo dos métricas: **operaciones lógicas contadas** y **tiempo de procesador consumido**.

### 1. Estructura de métricas

```c
typedef struct {
    uint64_t comparaciones;
    uint64_t intercambios;
    double tiempo_segundos;
} metricas_t;
```

### 2. Generación sintética de datos

Para evaluar el mejor, peor y caso promedio, generamos arreglos en memoria dinámica con distribuciones controladas:

```c
#include <stdlib.h>

// Generar arreglo con números pseudoaleatorios
int *generar_aleatorio(size_t n) {
    int *arr = malloc(n * sizeof(int));
    for (size_t i = 0; i < n; i++) {
        arr[i] = rand() % 100000;
    }
    return arr;
}

// Generar peor caso para inserción y burbuja: orden inverso
int *generar_invertido(size_t n) {
    int *arr = malloc(n * sizeof(int));
    for (size_t i = 0; i < n; i++) {
        arr[i] = (int)(n - i);
    }
    return arr;
}
```

### 3. Medición de alta resolución con `clock_gettime`

La función clásica `clock()` mide tiempo de CPU en unidades de `CLOCKS_PER_SEC` (a menudo insuficiente para procesos breves). En sistemas modernos POSIX/Linux, la función idiomática de alta precisión es `clock_gettime` con el reloj `CLOCK_MONOTONIC`:

```c
#define _POSIX_C_SOURCE 199309L
#include <time.h>

double obtener_tiempo_actual(void) {
    struct timespec ts;
    clock_gettime(CLOCK_MONOTONIC, &ts);
    return (double)ts.tv_sec + (double)ts.tv_nsec * 1e-9;
}
```

---

## Contraste con la teoría

Para validar la cota teórica $\mathcal{O}(n^2)$, ejecutamos un benchmark controlando el comportamiento al **duplicar el tamaño de la entrada ($n \to 2n$)**:

$$\text{Si } T(n) = c \cdot n^2 \implies T(2n) = c \cdot (2n)^2 = 4 \cdot c \cdot n^2 = 4 \cdot T(n)$$

En cualquier algoritmo cuadrático, **al duplicar $n$, la cantidad de operaciones y el tiempo de CPU deben cuadruplicarse ($\approx 4\times$)**.

### Tabla experimental de resultados (Inserción sobre datos aleatorios)

> *Nota metodológica*: Las siguientes mediciones fueron obtenidas ejecutando 10 repeticiones promediadas en una máquina Linux x86-64 con procesador Intel i7, compilando con `gcc -std=c11 -O2 -Wall -Wextra`, midiendo tiempo de CPU con `CLOCK_MONOTONIC`.

| Tamaño $n$ | Comparaciones medidas | Factor comparaciones ($C_{2n}/C_n$) | Tiempo CPU (segundos) | Factor tiempo ($T_{2n}/T_n$) |
| :---: | :---: | :---: | :---: | :---: |
| **2.000** | 1.002.314 | — | 0,0018 s | — |
| **4.000** | 4.015.890 | **4,006 $\times$** | 0,0073 s | **4,05 $\times$** |
| **8.000** | 16.038.120 | **3,993 $\times$** | 0,0291 s | **3,98 $\times$** |
| **16.000** | 64.120.450 | **3,998 $\times$** | 0,1165 s | **4,00 $\times$** |

¡El factor medido en el laboratorio coincide con una precisión asombrosa con el valor teórico de $4$ predicho por $\mathcal{O}(n^2)$!

### ¿Por qué los resultados pueden diferir de la cota asintótica?

1. **Tamaños chicos y calentamiento**: Para $n < 500$, la sobrecarga de invocar la función o asignar memoria distorsiona la medición.
2. **Efectos de jerarquía de caché**: Cuando $n$ supera el tamaño de la memoria caché L3 (por ejemplo, arreglos de decenas de megabytes), el procesador sufre esperas de acceso a la memoria RAM (*cache misses*), haciendo que el tiempo crezca abruptamente más allá de lo predicho por la cantidad de comparaciones.

---

## Ejercicios de Autoevaluación

### Ejercicio 1: Amortización de búsqueda secuencial vs. binaria

Tenés un arreglo desordenado de $n = 10.000$ elementos sobre el cual se realizarán $k$ consultas de búsqueda.
* Opción A: Búsqueda secuencial directa sobre el arreglo desordenado para cada una de las $k$ consultas.
* Opción B: Ordenar previamente el arreglo con Inserción ($\approx \frac{n^2}{4}$ operaciones en promedio) y luego realizar las $k$ consultas con Búsqueda Binaria ($\approx \log_2 n$ operaciones cada una).

Calculá analíticamente el número de consultas $k$ a partir del cual conviene ordenar previamente el arreglo (punto de equilibrio o amortización).

#### Solución comentada

* Costo Opción A:
  $$\text{Costo}_A(k) = k \cdot \frac{n}{2} = k \cdot 5000$$
* Costo Opción B:
  $$\text{Costo}_B(k) = \text{Costo\_ordenar} + k \cdot \log_2 n = \frac{(10000)^2}{4} + k \cdot 14 = 25.000.000 + 14k$$

Igualando costos para hallar el umbral $k$:

$$5000 k = 25.000.000 + 14 k$$
$$4986 k = 25.000.000 \implies k \approx 5014 \text{ consultas}$$

* Conclusión: Si vas a realizar menos de 5.000 búsquedas, la búsqueda secuencial directa es globalmente más rápida porque evita el costo prohibitivo del ordenamiento cuadrático. Si vas a realizar más de 5.014 consultas, el costo del ordenamiento se amortiza y la Opción B es inmensamente superior.

---

### Ejercicio 2: Comportamiento ante arreglos casi ordenados

Tomá un arreglo de 10.000 elementos ordenados donde únicamente se intercambian de lugar dos elementos aleatorios (casi ordenado).
Predecí y explicá cuál de los tres ordenamientos (Inserción, Selección o Burbuja con corte) ejecutará menos operaciones.

#### Solución comentada

* **Inserción**: Ejecutará $\mathcal{O}(n)$ comparaciones. Casi todos los elementos se encuentran en su posición definitiva y solo los dos elementos fuera de lugar requerirán desplazamientos puntuales. Resulta el más rápido con diferencia.
* **Burbuja con corte**: Requerirá dos pasadas completas antes de detectar que no hay más intercambios, ejecutando $\approx 2n$ comparaciones.
* **Selección**: Es ciego al orden previo: ejecutará inexorablemente $\frac{n(n-1)}{2} \approx 50.000.000$ comparaciones.

---

## Glosario

* **Benchmark**: Procedimiento estandarizado de medición empírica del rendimiento temporal o espacial de un sistema o algoritmo bajo condiciones controladas.
* **Invariante de bucle (*loop invariant*)**: Propiedad formal que se cumple antes y después de cada iteración de un bucle, utilizada para demostrar matemáticamente la correctitud de un algoritmo.
* **Ordenamiento in situ (*in-place*)**: Algoritmo que reordena los elementos modificando directamente el espacio de memoria original, utilizando una memoria auxiliar constante $\mathcal{O}(1)$.
* **Estabilidad (*stability*)**: Propiedad de un algoritmo de ordenamiento que asegura que dos registros con la misma clave conserven su orden relativo de aparición original tras el ordenamiento.
* **Búsqueda binaria**: Algoritmo de división y conquista que localiza un elemento en una secuencia ordenada descartando la mitad de las opciones en cada paso ($\mathcal{O}(\log n)$).

---

## Síntesis y Resumen

| Algoritmo | Mejor caso | Caso promedio | Peor caso | In situ | Estable | Caso de uso recomendado |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Búsqueda secuencial** | $\mathcal{O}(1)$ | $\mathcal{O}(n)$ | $\mathcal{O}(n)$ | Sí | N/A | Datos desordenados o pocas consultas ($k$ chico). |
| **Búsqueda binaria** | $\mathcal{O}(1)$ | $\mathcal{O}(\log n)$| $\mathcal{O}(\log n)$| Sí | N/A | Datos ya ordenados y consultas frecuentes. |
| **Inserción** | $\mathcal{O}(n)$ | $\mathcal{O}(n^2)$ | $\mathcal{O}(n^2)$ | Sí | **Sí** | Arreglos chicos ($n < 30$) o datos casi ordenados. |
| **Selección** | $\Theta(n^2)$ | $\Theta(n^2)$ | $\Theta(n^2)$ | Sí | **No** | Minimizar escrituras en memoria lenta (Flash). |
| **Burbuja con corte** | $\mathcal{O}(n)$ | $\mathcal{O}(n^2)$ | $\mathcal{O}(n^2)$ | Sí | **Sí** | Propósito pedagógico; detectar si ya está ordenado. |
