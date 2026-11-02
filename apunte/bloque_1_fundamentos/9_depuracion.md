---
title: Depuración instrumental con gdb
short_title: 'Depuración con gdb'
subtitle: 'Puntos de interrupción, paso a paso, marcos de pila y trazabilidad de estado'
---

> **Prerrequisitos**: funciones, compilación con `-g` y el [modelo de memoria y pila](../bloque_2_memoria/1_modelo_memoria.md).
>
> **Objetivos**: 1. Detener un programa en un punto elegido e inspeccionar su estado. 2. Seguir la creación y destrucción de marcos de pila. 3. Encontrar la línea y la causa de una violación de segmento.
>
> **Comprobación de salida**: dado un programa que falla, ubicá con `gdb` la línea del fallo y el valor que lo provoca.

(capitulo-depuracion-gdb)=
# Depuración instrumental con gdb

:::{warning} Capítulo en construcción
Este capítulo es un esqueleto: el punteo marca lo que hay que desarrollar para
cubrir el contenido mínimo «técnicas de depuración de código» y las actividades
de las unidades 2, 3 y 10 del [programa](../../catedra/3_programa.md).
:::

## Introducción

- [ ] Por qué depurar con una herramienta y no con `printf`: observar sin modificar el programa.
- [ ] Trazabilidad de estado: qué valor tiene cada variable en cada punto y cómo llegó ahí.
- [ ] El ciclo de trabajo: reproducir, aislar, observar, formular una hipótesis, corregir y verificar.

## Preparar el programa

- [ ] Compilar con información de depuración: `gcc -g -O0 -Wall -Wextra`.
- [ ] Por qué `-O0`: variables «optimizadas» y líneas que se saltean con `-O2`.
- [ ] Arrancar: `gdb ./programa`, `run`, argumentos (`run a b`) y entrada redirigida (`run < entrada.txt`).

## Detener y avanzar

- [ ] Puntos de interrupción: `break funcion`, `break archivo.c:linea`, `info breakpoints`, `delete`.
- [ ] Puntos condicionales: `break 20 if i == 5`.
- [ ] Avanzar: `next` (paso sobre), `step` (entrar), `finish` (salir de la función), `continue`, `until`.
- [ ] Ejercicio guiado: seguir un lazo y anotar el invariante en cada vuelta.

## Inspeccionar el estado

- [ ] `print` y sus formatos (`p/x`, `p/t`, `p *p`, `p arr[0]@n`), `display` y `info locals`/`info args`.
- [ ] Vigilar cambios: `watch variable` y `rwatch`.
- [ ] Inspección de memoria cruda: `x/8xb &variable`, relación con la representación binaria.
- [ ] Registros: `info registers`, `p $rsp`, `p $rip` (introducción a la inspección de registros).

## La pila de llamadas

- [ ] `backtrace` (`bt`), `frame N`, `up`/`down`: cada marco con sus locales y parámetros.
- [ ] Ver la creación y destrucción de marcos durante llamadas sucesivas (relación con el [modelo de memoria](../bloque_2_memoria/1_modelo_memoria.md)).
- [ ] Recursión: crecimiento de la pila, profundidad máxima y *stack overflow* (unidad 10, [recursividad](../bloque_3_algoritmos_estructuras/7_recursividad_intro.md)).

## Diagnóstico de fallas

- [ ] Violación de segmento: correr hasta el `SIGSEGV`, `bt` y la línea del fallo.
- [ ] Punteros nulos y no inicializados: provocar el fallo a propósito y verificarlo con la traza (unidad 3, [punteros](../bloque_2_memoria/2_punteros.md)).
- [ ] Archivos *core*: `ulimit -c unlimited` y `gdb ./programa core`.
- [ ] Complementos de la cátedra: `hal` para explicar el fallo ([manual](../../manual/3_diagnostico/hal.md)) y `bishop` para ver la memoria paso a paso ([manual](../../manual/2_desarrollo/bishop.md)).

## Depuración desde el editor

- [ ] Las mismas operaciones desde un IDE (F5, F10, F11) y su equivalencia con los comandos de `gdb`.

## Ejercicios de Autoevaluación

- [ ] Encontrar el error de un lazo que se pasa por uno (*off-by-one*) solo con `gdb`.
- [ ] Explicar con `bt` por qué una función recibe un valor inesperado.
- [ ] Medir la profundidad máxima de una recursión antes del *stack overflow*.

## Glosario

- [ ] *Breakpoint*, *watchpoint*, marco de pila, *backtrace*, *core dump*, símbolo de depuración.

## Síntesis y Resumen

- [ ] Tabla de comandos esenciales y cuándo usar cada uno.
