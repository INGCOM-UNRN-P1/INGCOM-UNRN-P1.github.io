---
title: Índice de Referencia
short_title: Índice
subtitle: Compendio de guías, algoritmos y técnicas de refactorización para C
---

# Índice de Referencia y Material Complementario

En esta sección se consolidan las guías de consulta rápida, compendios de
algoritmos de la cátedra y guías de refactorización para escribir código C
limpio, robusto y conforme a los estándares.

## Guías y Manuales de Referencia

*   **[La stdlib](stdlib.md)**: Manual de referencia de la Biblioteca Estándar de C
    (Standard Library) organizado por archivos de cabecera (*headers*).
*   **[Algoritmos](ordenamiento.md)**: Compendio detallado de algoritmos de búsqueda
    (secuencial, binaria) y ordenamiento (burbuja, selección, inserción,
    QuickSort, MergeSort, HeapSort) junto con su análisis de complejidad
    temporal y espacial.
*   **[Guía makefiles](guide-makefiles.md)**: Guía práctica y recetas de automatización de
    compilación de proyectos modulares utilizando `make` y archivos `Makefile`.
*   **[Guía printf](guide-printf.md)**: Manual de uso y especificadores de formato para las
    funciones de entrada y salida estándar con formato (`printf` y `scanf`).
*   **[Guía GDB](guide-gdb.md)**: Guía práctica de depuración con GDB, inspección de
    pila (*stack frames*), puntos de interrupción y evaluación de variables.
*   **[Guía Valgrind / ASan](guide-valgrind-asan.md)**: Manual de lectura de reportes de fugas de
    memoria y accesos inválidos con Valgrind y AddressSanitizer.
*   **[Guía Preprocesador](guide-preprocesador.md)**: Documentación del preprocesador de C,
    inclusión condicional, macros defensivas y prevención de colisiones.

## Guías de Refactorización de Código

Por si llegas acá de forma directa, una refactorización es una forma de cambiar
el código, que no altera su funcionamiento, pero mejora alguno de sus aspectos,
como la legibilidad.

*   **[Don't Repeat Yourself [DRY]](refactorizaciones/ref-dry.md)**: El principio *Don't Repeat Yourself*
    (DRY), cómo evitar duplicación de código e integrar componentes
    reutilizables.
*   **[Extraer Función](refactorizaciones/ref-extract-function.md)**: Técnicas y criterios de
    diseño para extraer funciones y reducir el tamaño y complejidad de rutinas
    individuales.
*   **[Números mágicos](refactorizaciones/ref-magic-numbers.md)**: Identificación y reemplazo
    de números mágicos por constantes descriptivas (`#define` y enumerados).
*   **[Cambios de nombres](refactorizaciones/ref-naming.md)**: Buenas prácticas en la nomenclatura
    de variables, funciones, alias de tipos y estructuras para mejorar la
    legibilidad.
*   **[Simplificación de condicionales](refactorizaciones/ref-simplify-conditionals.md)**: Criterios y álgebra
    de Boole aplicada para simplificar expresiones condicionales anidadas o
    complejas.
*   **[Estructuras de control](refactorizaciones/ref-simular.md)**: Simulación del pasaje de
    parámetros por referencia en C utilizando direcciones de memoria física y
    punteros.
*   **[Único retorno](refactorizaciones/ref-unico-retorno.md)**: Criterios pedagógicos del
    uso de múltiples retornos frente al retorno único, y el patrón de retorno
    anticipado (*early return*).
*   **[Optimización de variables](refactorizaciones/ref-variables.md)**: Gestión correcta del ciclo de
    vida, inicialización y ámbito de variables para prevenir estados
    inconsistentes.


