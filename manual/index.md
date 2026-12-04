---
title: "Herramientas del Estudiante"
short_title: "Herramientas"
subtitle: "Documentación de las herramientas de desarrollo, compilación asistida, verificación de estilo y diagnóstico para el estudiante de Programación 1"
---

(manual-ecosistema-indice)=
# Herramientas del Estudiante

El ecosistema de herramientas de la cátedra provee al estudiante un conjunto de utilidades
diseñadas para asistir en la escritura, depuración, formateo y verificación de programas en C.

## Capas del Entorno Estudiantil

### 1. Desarrollo y Verificación

Herramientas de uso cotidiano durante la resolución de ejercicios y trabajos prácticos:

* **[Ripley](2_desarrollo/ripley.md)**: Microkernel orquestador de análisis y verificación previa a la entrega de TPs.
* **[Daedalus](2_desarrollo/daedalus.md)**: Compilación pedagógica y traducción didáctica de advertencias GCC y Clang.
* **[Gaff](2_desarrollo/gaff.md)**: Linter de estilo y convenciones arquitectónicas de la cátedra (catálogo 0xXXXXh).
* **[Spunkmeyer](2_desarrollo/spunkmeyer.md)**: Detector estático de antipatrones didácticos en C.
* **[Bishop](2_desarrollo/bishop.md)**: Trazador y visualizador de memoria (Stack y Heap) paso a paso.
* **[Kaneda](2_desarrollo/kaneda.md)**: Auditor estático de seguridad y funciones prohibidas.
* **[Nostromo](2_desarrollo/nostromo.md)**: Sandbox de ejecución aislada y acotada con Bubblewrap.
* **[Entorno](2_desarrollo/entorno.md)**: Suite portátil y configuración de terminal (WezTerm/MSYS2/WSL/Linux).
* **[Jonesy](2_desarrollo/jonesy.md)**: IDE de terminal en Rust con compilación, depuración y memoria en vivo.
* **[Construct](2_desarrollo/construct.md)**: IDE pedagógico y VM Debian acelerada con el perfil completo de estudiante.
* **[Librerías C](2_desarrollo/librerias_c.md)**: Bibliotecas C de la cátedra (`treadstone`, `mini_valgrind`, `bitmaps` y `sonido`).

### 2. Diagnóstico y Depuración

Herramientas para la investigación forense de fallos en tiempo de ejecución:

* **[Hal](3_diagnostico/hal.md)**: Decodificador forense de caídas, aborts y `Segmentation Fault` (análisis de core dumps y Valgrind).
* **[Tetsuo](3_diagnostico/tetsuo.md)**: Intérprete pedagógico de AddressSanitizer (ASan) y UndefinedBehaviorSanitizer (UBSan).

:::{note} Herramientas de Cátedra y Perfil Docente
Las herramientas correspondientes al ciclo docente (autoría curricular, generación de variantes con `deckard`/`idkfa`, evaluación masiva y detección de plagio con `dredd`/`weyl`, telemetría de aula y satélites de análisis estático avanzado) se encuentran consolidadas en el [Manual de Herramientas Docentes](https://github.com/INGCOM-UNRN/manual-herramientas).
:::
