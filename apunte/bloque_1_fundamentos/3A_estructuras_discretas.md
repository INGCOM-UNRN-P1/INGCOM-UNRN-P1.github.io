---
title: Lógica booleana y estructuras discretas en C
short_title: 'Estructuras discretas'
subtitle: 'Álgebra de Boole, operadores lógicos y de bits, y conjuntos representados con bits'
---

> **Prerrequisitos**: tipos enteros, operadores de C y [lógica proposicional](../../guias/proposicional.md).
>
> **Objetivos**: 1. Traducir una expresión lógica a C y simplificarla. 2. Representar un conjunto pequeño con los bits de un entero. 3. Emular compuertas lógicas con operadores de bits.
>
> **Comprobación de salida**: simplificá con las leyes de De Morgan una condición de un `if` y verificá con una tabla de verdad que es equivalente.

(capitulo-estructuras-discretas)=
# Lógica booleana y estructuras discretas en C

:::{warning} Capítulo en construcción
Este capítulo es un esqueleto: el punteo marca lo que hay que desarrollar para
cubrir el contenido mínimo «estructuras discretas» y el tema «operadores
(estructuras discretas booleanas)» de la unidad 1 del
[programa](../../catedra/3_programa.md). Las operaciones de bits en detalle están
en [operaciones a nivel de bits](../bloque_4_avanzados/5_binarios_bitwise.md).
:::

## Introducción

- [ ] Qué son las estructuras discretas y por qué aparecen en la programación: valores finitos, contables, sin continuidad.
- [ ] Verdad en C: `0` es falso, cualquier otro valor es verdadero; `_Bool` y `<stdbool.h>`.

## Álgebra de Boole

- [ ] Operaciones: conjunción, disyunción y negación; tablas de verdad.
- [ ] Leyes: conmutativa, asociativa, distributiva, identidad, complemento, De Morgan.
- [ ] Simplificación de condiciones de `if` y `while` con esas leyes.

## Operadores lógicos de C

- [ ] `&&`, `||`, `!` y la evaluación en cortocircuito: qué parte de la expresión no se evalúa.
- [ ] Guardas con cortocircuito (`p != NULL && p->x > 0`).
- [ ] Errores comunes: `&` en lugar de `&&`, `=` en lugar de `==`.

## De la lógica a los bits

- [ ] Operadores de bits como álgebra de Boole aplicada a cada posición: `&`, `|`, `^`, `~`.
- [ ] Emulación de compuertas (AND, OR, XOR, NAND, NOR) y de un semisumador.
- [ ] Máscaras y desplazamientos (`<<`, `>>`): encender, apagar, alternar y consultar un bit.

## Conjuntos representados con bits

- [ ] Un entero sin signo como conjunto de hasta 32 o 64 elementos.
- [ ] Pertenencia, unión, intersección, diferencia y complemento con operadores de bits.
- [ ] Cardinalidad (contar bits encendidos) y recorrido de los elementos.

## Relaciones y funciones finitas (ampliación)

- [ ] Tablas de búsqueda como funciones de dominio finito.
- [ ] Matrices de adyacencia de booleanos como relaciones.

## Ejercicios de Autoevaluación

- [ ] Simplificar condiciones compuestas y comprobarlas con una tabla de verdad generada por un programa.
- [ ] Implementar un conjunto de días de la semana con un `unsigned char`.

## Glosario

- [ ] Proposición, tabla de verdad, cortocircuito, máscara, conjunto característico.

## Síntesis y Resumen

- [ ] Correspondencia entre operadores lógicos, operadores de bits y operaciones de conjuntos.
