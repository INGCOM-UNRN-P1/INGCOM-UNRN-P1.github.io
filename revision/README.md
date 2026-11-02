# Informes de Editorialización y Planes de Remediación del Apunte

> **Fecha de corte:** 02/11/2026 (Segunda iteración tras remediación integral)
> **Marco normativo:** [meta/README.md](../meta/README.md), [_guia_editorial.md](../meta/_guia_editorial.md) y [guia_apuntes.md](../meta/guia_apuntes.md).
> **Encuadre académico:** *Programación estructurada y gestión de recursos en lenguaje C: De los fundamentos algorítmicos al modelo de ejecución* (Programa Analítico 2028).
> **Branch de trabajo:** `next_generation`.

Este directorio reúne los informes de auditoría editorial, métricas de calidad documental y planes de remediación estructurados por bloque temático y por sección auxiliar.

---

## Estructura de Informes

* **[00_informe_editorial_general.md](00_informe_editorial_general.md)**: Informe ejecutivo consolidado del catálogo completo (**127.883 líneas** en 282 archivos Markdown; 43 capítulos canónicos navegables). Diagnóstico transversal de madurez pedagógica, resultados de la purga de 18 borradores huérfanos y plan de mejoras priorizado en 4 fases.
* **[01_bloque_1_fundamentos.md](01_bloque_1_fundamentos.md)**: Auditoría detallada capítulo por capítulo del **Bloque 1: Fundamentos** (11 capítulos; 10.262 líneas), cubriendo Unidades 1 a 5 y 9 (100% de aperturas reglamentarias y contrastes en `2_gradual` y `3_control_flujo`).
* **[02_bloque_2_memoria.md](02_bloque_2_memoria.md)**: Auditoría detallada capítulo por capítulo del **Bloque 2: Memoria** (11 capítulos; 17.014 líneas), cubriendo Unidades 3, 4, 6, 7 y 8 (contrastes en punteros, cadenas seguras y flujos de archivo; serialización de enums integrada).
* **[03_bloque_3_algoritmos_estructuras.md](03_bloque_3_algoritmos_estructuras.md)**: Auditoría detallada capítulo por capítulo del **Bloque 3: Algoritmos y Estructuras** (9 capítulos canónicos; 11.128 líneas; 11 borradores huérfanos eliminados), con integración formal de *ownership* en `2_tad.md`, contigüidad en `1_matrices.md` y glosario en `3_tad_pilas_colas.md`.
* **[04_bloque_4_avanzados.md](04_bloque_4_avanzados.md)**: Auditoría detallada capítulo por capítulo del **Bloque 4: Avanzados** (12 capítulos canónicos; 14.220 líneas; 7 borradores eliminados), con integración de uniones y bitfields en `13E_padding_abi.md`, autoevaluaciones y glosarios en `4_binarios_archivos.md` y `6_bitmaps.md`.
* **[05_secciones_auxiliares.md](05_secciones_auxiliares.md)**: Auditoría de secciones complementarias (239 archivos; 75.259 líneas): unificación a «Programación Estructurada» en `catedra/`, guías de laboratorio (`guias/`), manuales de herramientas (`manual/`), hojas de referencia rápida (`referencia/`) y el catálogo de 176 reglas de estilo (`reglas/`).
