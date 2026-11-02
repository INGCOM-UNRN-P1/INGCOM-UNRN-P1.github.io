---
title: 'Búsqueda, ordenamiento y medición empírica'
short_title: 'Búsqueda y ordenamiento'
subtitle: 'Algoritmos canónicos, contadores de operaciones y benchmarking frente a la cota asintótica'
---

> **Prerrequisitos**: [complejidad algorítmica](6_complejidad.md), arreglos y [memoria dinámica](../bloque_2_memoria/5_memoria_dinamica.md).
>
> **Objetivos**: 1. Implementar búsqueda secuencial y binaria, y ordenamiento por inserción, selección y burbuja. 2. Contar comparaciones e intercambios. 3. Medir tiempos y contrastarlos con la notación O.
>
> **Comprobación de salida**: graficá el tiempo de los tres ordenamientos para tamaños crecientes y explicá si la forma de la curva coincide con $O(n^2)$.

(capitulo-busqueda-ordenamiento)=
# Búsqueda, ordenamiento y medición empírica

:::{warning} Capítulo en construcción
Este capítulo es un esqueleto: el punteo marca lo que hay que desarrollar para
cubrir la unidad 11 del [programa](../../catedra/3_programa.md). La descripción
de cada algoritmo está en la [referencia de búsqueda y
ordenamiento](../../referencia/ordenamiento.md); acá falta la implementación en
C, la medición y su contraste con la teoría.
:::

## Introducción

- [ ] Tiempo de ejecución frente a orden de crecimiento: por qué medir y por qué no alcanza con medir.

## Búsqueda

- [ ] Búsqueda secuencial: implementación, mejor y peor caso, $O(n)$.
- [ ] Búsqueda binaria sobre datos ordenados: invariante del intervalo, $O(\log n)$.
- [ ] Errores clásicos: cálculo del medio con desborde, intervalos que no se achican.

## Ordenamiento elemental

- [ ] Inserción: invariante (prefijo ordenado), casos favorables.
- [ ] Selección: número fijo de comparaciones, pocos intercambios.
- [ ] Burbuja: pasadas, corte temprano si no hubo intercambios.
- [ ] Estabilidad y ordenamiento in situ.

## Instrumentación

- [ ] Contadores de comparaciones e intercambios pasados por puntero.
- [ ] Generación de datos sintéticos en memoria dinámica: aleatorios, ordenados e invertidos.
- [ ] Medición de tiempo de CPU con `clock()` y `clock_gettime`; repetir y promediar.

## Contraste con la teoría

- [ ] Tabla de tamaños, tiempos y operaciones contadas.
- [ ] Estimar la constante y verificar el crecimiento al duplicar $n$.
- [ ] Por qué los resultados empíricos y la cota asintótica pueden diferir (cachés, tamaños chicos).

## Ejercicios de Autoevaluación

- [ ] Medir búsqueda secuencial frente a binaria (incluyendo el costo de ordenar antes).
- [ ] Comparar los tres ordenamientos sobre datos casi ordenados.

## Glosario

- [ ] *Benchmark*, invariante de lazo, estabilidad, in situ, peor caso, caso promedio.

## Síntesis y Resumen

- [ ] Cuándo elegir cada algoritmo según el tamaño y el estado de los datos.
