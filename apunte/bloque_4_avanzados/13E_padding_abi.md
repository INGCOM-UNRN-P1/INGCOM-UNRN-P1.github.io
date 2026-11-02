---
title: 'Alineamiento, padding y empaquetado'
short_title: 'Padding y empaquetado'
subtitle: 'Layout de un struct, alineamiento, empaquetado (packing) y dependencia del ABI'
---

> **Prerrequisitos**: [estructuras y tipos compuestos](../bloque_2_memoria/7_estructuras.md) y `offsetof`.
>
> **Objetivos**: 1. Predecir el tamaño y el layout de un `struct`. 2. Reducir el padding reordenando campos. 3. Decidir cuándo empaquetar y qué cuesta.
>
> **Comprobación de salida**: dado un `struct`, calculá `sizeof` y los `offsetof` de cada campo y proponé un orden con menos relleno.

(capitulo-padding-empaquetado)=
# Alineamiento, padding y empaquetado

:::{warning} Capítulo en construcción
Este capítulo es un esqueleto: el punteo marca lo que hay que desarrollar para
cubrir «alineamiento y empaquetado» de la unidad 6 y el objetivo «optimizando el
alineamiento y el empaquetado espacial en memoria» del
[programa](../../catedra/3_programa.md).
:::

El estándar garantiza el orden de miembros, no un layout universal. El ABI
concreto decide alineación, padding intermedio y padding final. Usá
`sizeof`, `offsetof` y, cuando esté disponible, `alignof` para inspeccionar una
implementación; no serialices una estructura suponiendo que otro compilador
usará el mismo layout.

## Alineamiento

- [ ] Qué exige el hardware: accesos alineados, costo o fallo de los desalineados.
- [ ] `alignof` y `_Alignas` (C11); alineamiento de cada tipo primitivo en x86-64.

## Padding

- [ ] Relleno intermedio y relleno final; por qué el tamaño es múltiplo del alineamiento mayor.
- [ ] Medición con `sizeof` y `offsetof`; visualización byte por byte (por ejemplo con `bishop layout`).
- [ ] Reordenar campos de mayor a menor alineamiento para reducir el relleno.

## Empaquetado (packing)

- [ ] `__attribute__((packed))` (GCC/Clang) y `#pragma pack`: qué cambian y qué no son estándar.
- [ ] Costos: accesos desalineados, punteros a campos empaquetados, portabilidad.
- [ ] Cuándo se justifica: formatos de archivo y protocolos (ver [bitmaps](6_bitmaps.md) y [archivos binarios](4_binarios_archivos.md)).
- [ ] Campos de bits como alternativa para empaquetar banderas.

## ABI y portabilidad

- [ ] El mismo `struct` en otra plataforma (Windows x86-64, 32 bits, ARM).
- [ ] Serializar campo por campo en lugar de volcar el `struct` (relación con la unidad 8).

## Ejercicios de Autoevaluación

- [ ] Calcular a mano y verificar con `offsetof` el layout de tres structs.
- [ ] Medir el ahorro de memoria de reordenar campos en un arreglo de un millón de registros.

## Glosario

- [ ] Alineamiento, padding, empaquetado, ABI, `offsetof`.
