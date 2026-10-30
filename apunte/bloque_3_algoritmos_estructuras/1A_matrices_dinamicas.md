---
title: 'Matrices dinámicas para algoritmos'
short_title: 'Matrices dinámicas'
subtitle: 'Representación, ownership y algoritmos sobre matrices'
---

(capitulo-matrices-dinamicas-b3)=
> **Prerrequisitos**: `apunte/bloque_2_memoria/6_aritmetica.md` y
> `1_matrices.md`.
>
> **Objetivo**: elegir una representación de matriz y justificar su costo de
> acceso, inicialización y destrucción.

# Matrices dinámicas para algoritmos

Este apunte concentra lo que el Bloque 2 debe dejar preparado: la matriz
contigua, la matriz de punteros y el puntero a array. Aquí se estudian sus
consecuencias algorítmicas: recorridos row-major, localidad, multiplicación,
validación de dimensiones y matrices tridimensionales.

## Regla de ownership

Cada constructor debe documentar quién libera la matriz. Un bloque contiguo se
libera con un `free`; una matriz de punteros requiere liberar primero cada fila y
después el vector de filas. Si una reserva intermedia falla, el constructor debe
destruir todo lo adquirido hasta ese momento.

## Relación con el Bloque 2

El capítulo 6 del Bloque 2 explica la aritmética de `matriz[i * columnas + j]` y
la liberación. Este capítulo no repite esa API: la usa para analizar algoritmos,
costos y localidad. Las matrices 3D también pertenecen aquí porque su interés
principal es el layout y el recorrido algorítmico, no la sintaxis de `malloc`.

% deckard export apunte: inicio (generado: no editar a mano)
:::{seealso} Ejercicios para practicar
- **[Matrices y Arreglos Multidimensionales](https://ingcom-unrn-p1.github.io/enunciados/tema-matrices)**: 46 ejercicios en el banco de enunciados.
  - [Matriz de Toeplitz](https://ingcom-unrn-p1.github.io/enunciados/ej-21-41-matriz-de-toeplitz) · B1 · ~10 min
  - [Matriz de Hankel](https://ingcom-unrn-p1.github.io/enunciados/ej-21-43-matriz-de-hankel) · B1 · ~10 min
  - [Mostrar matriz](https://ingcom-unrn-p1.github.io/enunciados/ej-21-1-mostrar-matriz) · B3 · ~25 min
  - [Suma por Filas y Columnas](https://ingcom-unrn-p1.github.io/enunciados/ej-21-10-suma-por-filas-y-columnas) · B3 · ~25 min
  - [Reflejar matriz](https://ingcom-unrn-p1.github.io/enunciados/ej-21-14-reflejar-matriz) · B3 · ~25 min
- **[Álgebra Lineal Numérica](https://ingcom-unrn-p1.github.io/enunciados/tema-algebra-lineal-numerica)**: 20 ejercicios en el banco de enunciados.
  - [Aproximación de Raíz por Método de Newton-Raphson](https://ingcom-unrn-p1.github.io/enunciados/num-linalg-01) · B1 · ~10 min
  - [Método de Bisección para Búsqueda de Raíces](https://ingcom-unrn-p1.github.io/enunciados/num-linalg-02) · B1 · ~10 min
  - [Método de la Secante para Ecuaciones no Lineales](https://ingcom-unrn-p1.github.io/enunciados/num-linalg-03) · B1 · ~10 min
  - [Eliminación Gaussiana Simple para Sistemas de Ecuaciones](https://ingcom-unrn-p1.github.io/enunciados/num-linalg-04) · B1 · ~10 min
  - [Eliminación Gaussiana con Pivoteo Parcial](https://ingcom-unrn-p1.github.io/enunciados/num-linalg-05) · B1 · ~10 min
- **[Grafos y Redes](https://ingcom-unrn-p1.github.io/enunciados/tema-grafos-y-redes)**: 20 ejercicios en el banco de enunciados.
  - [Representación de Grafo por Matriz de Adyacencia](https://ingcom-unrn-p1.github.io/enunciados/grafo-red-01) · B1 · ~10 min
  - [Representación de Grafo por Listas de Adyacencia](https://ingcom-unrn-p1.github.io/enunciados/grafo-red-02) · B1 · ~10 min
  - [Conversión entre Matriz y Lista de Adyacencia](https://ingcom-unrn-p1.github.io/enunciados/grafo-red-03) · B1 · ~10 min
  - [Cálculo de Grado de Entrada y Salida en Nodos Dirigidos](https://ingcom-unrn-p1.github.io/enunciados/grafo-red-04) · B1 · ~10 min
  - [Recorrido en Profundidad DFS Recursivo en Grafos](https://ingcom-unrn-p1.github.io/enunciados/grafo-red-05) · B1 · ~10 min

Cada ejercicio trae su paquete `.ripkg` con los casos de prueba: descargalo desde la página del
ejercicio y verificá tu solución con `ripley run <ejercicio>.ripkg`.
:::
% deckard export apunte: fin
