---
title: 'Calidad de software: análisis estático y estándares de codificación'
short_title: 'Análisis estático'
subtitle: 'Advertencias del compilador, analizadores, reglas de estilo y su lugar en el flujo de compilación'
---

> **Prerrequisitos**: compilación con banderas de advertencia, [aserciones](../bloque_1_fundamentos/6_testing_basico.md) y [contratos](5_contratos_formales.md).
>
> **Objetivos**: 1. Distinguir análisis estático de dinámico. 2. Interpretar y corregir los hallazgos de un analizador. 3. Integrar el análisis estático en la compilación de un proyecto.
>
> **Comprobación de salida**: tomá un programa con advertencias, clasificá cada hallazgo (error, riesgo, estilo) y justificá si se corrige o se acepta.

(capitulo-analisis-estatico)=
# Calidad de software: análisis estático y estándares de codificación

:::{warning} Capítulo en construcción
Este capítulo es un esqueleto: el punteo marca lo que hay que desarrollar para
cubrir el contenido mínimo «calidad de software» y el análisis estático de la
unidad 5 del [programa](../../catedra/3_programa.md). Las reglas de estilo de la
cátedra están en [Reglas de Estilo y Antipatrones](../../reglas/indice.md).
:::

## Introducción

- [ ] Qué es la calidad de software: correctitud, legibilidad, mantenibilidad y seguridad.
- [ ] Análisis estático (sin ejecutar) frente a dinámico (ejecutando: pruebas, *sanitizers*, depurador).
- [ ] Qué puede y qué no puede detectar cada uno: falsos positivos y falsos negativos.

## El compilador como primer analizador

- [ ] `-Wall -Wextra -pedantic -std=c11`: qué agrega cada bandera.
- [ ] Advertencias útiles: `-Wshadow`, `-Wconversion`, `-Wformat=2`, `-Wnull-dereference`.
- [ ] `-Werror` y cuándo conviene usarlo.
- [ ] El analizador de GCC: `-fanalyzer` (fugas, doble liberación, punteros nulos).

## Analizadores dedicados

- [ ] `cppcheck` y `clang-tidy`: instalación, uso básico y lectura de un informe.
- [ ] Las herramientas de la cátedra: `gaff` (estilo y reglas) y `ripley` (revisión integrada).
- [ ] Aceptar un hallazgo con justificación en lugar de silenciarlo.

## Estándares de estilo y codificación limpia

- [ ] Para qué sirve un estándar: consistencia y revisión.
- [ ] Nombres, funciones cortas, un nivel de abstracción por función, sin números mágicos.
- [ ] Relación con las [reglas de la cátedra](../../reglas/indice.md).

## Integración en el flujo de compilación

- [ ] Un objetivo `make lint` que corre los analizadores ([Makefiles](../bloque_1_fundamentos/8_makefiles.md)).
- [ ] Análisis en cada entrega: integración continua en el repositorio.

## Ejercicios de Autoevaluación

- [ ] Corregir un programa hasta compilar sin advertencias con `-Wall -Wextra -pedantic`.
- [ ] Interpretar tres hallazgos de `-fanalyzer` y explicar el defecto de cada uno.

## Glosario

- [ ] Análisis estático, análisis dinámico, falso positivo, *linter*, estándar de codificación.

## Síntesis y Resumen

- [ ] Qué herramienta usar para cada tipo de defecto.
