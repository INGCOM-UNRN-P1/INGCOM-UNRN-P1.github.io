# Informe de Editorialización General del Apunte Cátedra

> **Fecha de corte:** 02/11/2026 (Segunda iteración tras remediación Fase I–V)
> **Marco normativo:** [meta/README.md](../meta/README.md), [_guia_editorial.md](../meta/_guia_editorial.md) y [guia_apuntes.md](../meta/guia_apuntes.md).
> **Encuadre académico:** *Programación estructurada y gestión de recursos en lenguaje C: De los fundamentos algorítmicos al modelo de ejecución* (Programa Analítico 2028).
> **Branch de trabajo:** `next_generation`.

---

## 1. Resumen Ejecutivo y Diagnóstico Global

El apunte de cátedra constituye un corpus docente integral de **127.883 líneas** en 282 archivos Markdown dedicados a la enseñanza rigurosa de la programación estructurada, el modelo de memoria del proceso, la algoritmia y la verificación en C11.

Tras la ejecución sistemática de la primera fase de remediación (commits `ffddd92`, `01a328a`, `2c0d84f` y `1b956d8`):
1. **Erradicación del Nivel 3 (Borradores huérfanos):** Los 18 archivos residuales fuera del catálogo fueron purgados físicamente mediante `git rm`, rescatando e integrando sus contenidos valiosos (propiedad de memoria en `2_tad.md`, contigüidad y VLA en `1_matrices.md`, uniones y bitfields en `13E_padding_abi.md`, y serialización en `11_enums.md`).
2. **Estandarización universal de aperturas:** El **100% de los 43 capítulos canónicos** (43 de 43) cuenta ahora con el bloque reglamentario obligatorio (`Público`, `Prerrequisitos`, `Objetivos observables`, `Comprobación de salida`).
3. **Pares contrastados iniciales:** Se incorporaron bloques visuales ❌ / ✅ antes/después con análisis causal en los capítulos troncales de mayor propensión a fallos (`2_gradual.md`, `3_control_flujo.md`, `2_punteros.md`, `3_secuencias.md`, `4_archivos_texto.md`).
4. **Denominación unificada:** Se estandarizó la designación de la materia a «Programación Estructurada» en `readme.md`, `catedra/1_catedra.md` y `catedra/2_pacto.md`.
5. **Enlaces íntegros:** El verificador estricto (`verificar_enlaces_md.py`) reporta **0 enlaces rotos** en todo el repositorio.

---

## 2. Métricas Consolidadas del Catálogo Actualizado

| Bloque / Sección | Capítulos Canónicos | Nivel 1 (Conforme) | Nivel 2+ (Avanzado) | Nivel 3 (Borrador/Huérfano) | Líneas Totales | Estado en `myst.yml` |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Bloque 1: Fundamentos** | 11 | 4 (36%) | 7 (64%) | **0 (0%)** | 10.262 | 100% en catálogo |
| **Bloque 2: Memoria** | 11 | 3 (27%) | 8 (73%) | **0 (0%)** | 17.014 | 100% en catálogo |
| **Bloque 3: Algoritmos y Estructuras** | 9 | 2 (22%) | 7 (78%) | **0 (0%)** | 11.128 | 100% en catálogo |
| **Bloque 4: Avanzados** | 12 | 3 (25%) | 9 (75%) | **0 (0%)** | 14.220 | 100% en catálogo |
| **Subtotal Capítulos Canónicos** | **43** | **12 (28%)** | **31 (72%)** | **0 (0%)** | **52.624** | **100% navegables** |
| **Secciones Auxiliares** (`catedra`, `guias`, `manual`, `referencia`, `reglas`) | 239 | 58 (24%) | 181 (76%) | **0 (0%)** | 75.259 | Catálogo completo (176 reglas) |
| **TOTAL CONSOLIDADO** | **282** | **70 (25%)** | **212 (75%)** | **0 (0%)** | **127.883** | **0 errores de enlace** |

---

## 3. Estado de Madurez Editorial por Criterios (`meta/README.md`)

```mermaid
flowchart TD
    subgraph Auditoria [Auditoría Integral de Calidad C11]
        A["Frontmatter y Metadatos"] -->|100% Conforme| OK1["43/43 Capítulos"]
        B["Apertura Obligatoria y Público"] -->|100% Conforme| OK2["43/43 Capítulos"]
        C["Pares Contrastados ❌ / ✅"] -->|12 Conformes / 31 Parciales| MED1["Ampliación Sistemática"]
        D["Autoevaluaciones con Solución"] -->|95% Conforme| OK3["41/43 Capítulos"]
        E["Glosarios de Cierre"] -->|91% Conforme| OK4["39/43 Capítulos"]
        F["Trazabilidad de Enlaces"] -->|100% Válidos| OK5["0 Errores"]
    end
```

### A. Apertura Obligatoria y Contrato Inicial (`guia_apuntes.md §1`)
* **Estado:** **100% completado**. Los 43 capítulos canónicos cuentan con el cuarteto explícito `> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).`, `> **Prerrequisitos**:`, `> **Objetivos**:` y `> **Comprobación de salida**:`.
* **Capítulos electivos:** `11_hilos.md` y `12_sockets.md` cuentan con advertencia de alcance pedagógico indicando que su dominio operativo no integra la evaluación formal troncal.

### B. Contraste Pedagógico Antes / Después (`_guia_editorial.md §1`)
* **Estado:** **Parcialmente alcanzado (28% Nivel 1)**.
* **Logros:** Incorporados contrastes idiomáticos en `2_gradual`, `3_control_flujo`, `3A_estructuras_discretas`, `8A_compilacion_separada`, `2_punteros`, `3_secuencias`, `4_archivos_texto`, `5B_analisis_estatico`, `6B_busqueda_ordenamiento`, `13E_padding_abi`, `3_opacos` y `8_idiomatico`.
* **Brecha restante:** 31 capítulos restantes de Nivel 2+ poseen código canónico y seguro, pero carecen de la confrontación visual explícita en tarjetas `{grid}` con el antipatrón estudiantil correspondiente.

### C. Higiene y Consolidación Arquitectónica
* **Estado:** **100% resuelto**. Se eliminaron los 18 borradores redundantes. No existen archivos de 0 bytes ni colisiones de nombres. La estructura documental quedó alineada con el índice central `apunte/indice.md` y con la tabla de contenidos de `myst.yml`.

---

## 4. Estructura de Informes Detallados por Bloque

1. [01_bloque_1_fundamentos.md](01_bloque_1_fundamentos.md): Auditoría de los 11 capítulos de Fundamentos (Unidades 1 a 5).
2. [02_bloque_2_memoria.md](02_bloque_2_memoria.md): Auditoría de los 11 capítulos de Memoria, Punteros y Recursos (Unidades 3, 4, 6, 7 y 8).
3. [03_bloque_3_algoritmos_estructuras.md](03_bloque_3_algoritmos_estructuras.md): Auditoría de los 9 capítulos de Matrices, TADs, Algoritmos y Complejidad (Unidades 7, 9, 10 y 11).
4. [04_bloque_4_avanzados.md](04_bloque_4_avanzados.md): Auditoría de los 12 capítulos avanzados de Arquitectura, Binarios y Extensiones.
5. [05_secciones_auxiliares.md](05_secciones_auxiliares.md): Auditoría de `catedra/`, `guias/`, `manual/`, `referencia/` y las 176 reglas de estilo.

---

## 5. Plan de Remediación y Mejoras de Segunda Generación

```mermaid
flowchart LR
    P1["Fase A: Contrastes ❌/✅ en Bloque 1 y 2 (S)"] --> P2["Fase B: Contrastes ❌/✅ en Bloque 3 y 4 (M)"]
    P2 --> P3["Fase C: Glosarios Faltantes en API/Concurrencia (S)"]
    P3 --> P4["Fase D: Sincronización Deckard y Release Tag (S)"]
```

### Fase A: Generalización de Contrastes en Bloques 1 y 2 (Esfuerzo: S)
- Incorporar bloques `{grid}` de pares ❌ / ✅ en:
  - `4_funciones.md`: pasaje por valor vs modificación requerida mediante puntero.
  - `5_memoria_dinamica.md`: omisión de chequeo `malloc == NULL` y *use-after-free* vs inicialización defensiva.
  - `6_aritmetica.md`: aritmética de punteros fuera de límites del arreglo vs indexación segura.
  - `7_estructuras.md`: copia superficial de registros con punteros vs copia profunda.

### Fase B: Generalización de Contrastes en Bloques 3 y 4 (Esfuerzo: M)
- Incorporar bloques `{grid}` de pares ❌ / ✅ en:
  - `1_matrices.md`: matriz como bloque contiguo vs arreglo deshilachado con saltos de caché.
  - `2_tad.md`: violación de encapsulamiento accediendo a campos internos vs llamada a la interfaz pública.
  - `7_recursividad_intro.md`: Fibonacci exponencial $O(2^n)$ frente a versión lineal iterativa o acumuladora.
  - `2_punteros_funciones.md`: desreferencia de puntero a función nulo vs comprobación previa.

### Fase C: Completado de Glosarios Menores (Esfuerzo: S)
- Redactar bloques `{glossary}` canónicos en `9_api_diseno.md`, `10_api_ingenieria.md`, `11_hilos.md` y `12_sockets.md`.

### Fase D: Sincronización Bidireccional y Validación Final (Esfuerzo: S)
- Ejecutar `deckard export apunte` y certificar coherencia cruzada con el banco de enunciados.
- Verificación final de enlaces y etiquetado de release `v2028.1.0`.
