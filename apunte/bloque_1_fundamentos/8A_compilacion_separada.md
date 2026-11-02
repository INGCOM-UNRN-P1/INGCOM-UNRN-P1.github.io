---
title: Compilación separada y bibliotecas
short_title: 'Bibliotecas'
subtitle: 'Unidades de traducción, cabeceras, enlazado y bibliotecas estáticas propias'
---

> **Prerrequisitos**: [fases de compilación](5_compilacion.md), [Makefiles](8_makefiles.md) y [tipos de datos abstractos](../bloque_3_algoritmos_estructuras/2_tad.md).
>
> **Objetivos**: 1. Dividir un programa en módulos compilados por separado. 2. Diseñar cabeceras que expongan solo la interfaz. 3. Construir y enlazar una biblioteca estática propia.
>
> **Comprobación de salida**: separá un programa de un archivo en un módulo con su `.h`, su `.c` y un `main.c`, y compilalo como biblioteca.

(capitulo-compilacion-separada)=
# Compilación separada y bibliotecas

:::{warning} Capítulo en construcción
Este capítulo es un esqueleto: el punteo marca lo que hay que desarrollar para
cubrir la unidad 9 del [programa](../../catedra/3_programa.md) (compilación
separada, cabeceras, bibliotecas y arquitectura del TPI).
:::

## Introducción

- [ ] Por qué separar: equipos, recompilación incremental y ocultamiento de información.
- [ ] Unidad de traducción: un `.c` con todo lo que incluye.

## Declaraciones y definiciones entre módulos

- [ ] Declarar frente a definir; la regla de una definición.
- [ ] `extern` para variables y funciones; `static` para lo privado del módulo.
- [ ] Errores de enlazado típicos: «undefined reference» y «multiple definition».

## Cabeceras

- [ ] Qué va en un `.h` (interfaz) y qué en el `.c` (implementación).
- [ ] Guardas de inclusión (`#ifndef`/`#define`/`#endif`).
- [ ] Incluir lo que se usa: dependencias explícitas entre módulos.
- [ ] Tipos opacos en la cabecera ([tipos opacos](../bloque_4_avanzados/3_opacos.md)).

## Compilar y enlazar por partes

- [ ] `gcc -c modulo.c` y `gcc main.o modulo.o -o programa`.
- [ ] Qué hace el enlazador con los símbolos de cada objeto (`nm`).

## Bibliotecas estáticas

- [ ] Crear: `ar rcs libmodulo.a modulo.o`.
- [ ] Usar: `-I` para las cabeceras, `-L` y `-l` para la biblioteca.
- [ ] Organización de carpetas (`include/`, `src/`, `lib/`) y su `Makefile`.
- [ ] Mención: bibliotecas dinámicas (`.so`) y en qué se diferencian.

## Arquitectura de un proyecto

- [ ] Partir el TPI en módulos con responsabilidades claras.
- [ ] Diagrama de dependencias entre módulos; evitar ciclos.

## Ejercicios de Autoevaluación

- [ ] Convertir un TAD en una biblioteca estática con sus pruebas.
- [ ] Diagnosticar y corregir un error de enlazado.

## Glosario

- [ ] Unidad de traducción, enlazador, símbolo, `extern`, biblioteca estática, guarda de inclusión.

## Síntesis y Resumen

- [ ] Del archivo único al proyecto en módulos: pasos y comandos.
