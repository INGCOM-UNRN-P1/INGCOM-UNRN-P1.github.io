# Informe de Editorialización · Secciones Auxiliares: Cátedra, Guías, Manuales, Referencia y Reglas

> **Ubicaciones:** `apunte/catedra/`, `apunte/guias/`, `apunte/manual/`, `apunte/referencia/` y `apunte/reglas/`  
> **Criterios de auditoría:** [meta/README.md](../meta/README.md), [guia_manuales.md](../meta/guia_manuales.md), [guia_guias.md](../meta/guia_guias.md) y [_guia_editorial.md](../meta/_guia_editorial.md).

---

## 1. Cuadro Resumen de Secciones Auxiliares

| Sección / Directorio | Archivos | Criterio Editorial Aplicable | Madurez Global | Estado y Diagnóstico |
| :--- | :---: | :--- | :---: | :--- |
| **`catedra/`** | 4 | Información institucional y programa analítico | **Nivel 2** | Sincronizado con Programa 2028 en `3_programa.md`; pendiente actualizar denominación de materia en `1_catedra.md`, `2_pacto.md` y `4_finales.md`. |
| **`guias/`** | 18 | `meta/guia_guias.md` (tutoriales operativos) | **Nivel 2** | Tutoriales excelentes (Git, GCC, Entorno, Proposicional); requieren regularizar metadatos y verificar versiones. |
| **`manual/`** | 15+ | `meta/guia_manuales.md` (documentación de herramientas) | **Nivel 1** | Ampliado recientemente con referencias completas de satélites (`gaff`, `ripley`, `hal`, `bishop`, `yutani`, `mother`, `sulaco`). |
| **`referencia/`** | 9 | Hojas de truco (*cheat-sheets*) y sintaxis | **Nivel 2** | Guías de consulta rápida muy útiles; `ordenamiento.md` debe mantenerse sincronizado con `6B_busqueda_ordenamiento.md`. |
| **`reglas/`** | 176 fichas | `meta/_guia_editorial.md` (catálogo normativo) | **Nivel 1** | Estándar de máxima madurez. 176 reglas `0xXXXXh` estructuradas con código, severidad, causalidad, contraejemplo y solución. |

---

## 2. Auditoría Detallada por Sección

### A. Sección `catedra/`
* **Contenido:**
  - `1_catedra.md`: Presentación del equipo docente, horarios y canales de comunicación.
  - `2_pacto.md`: Compromiso pedagógico, reglas de convivencia y política de honestidad académica.
  - `3_programa.md`: Programa analítico oficial de **Programación Estructurada** (ciclo 2028).
  - `4_finales.md`: Modalidad de exámenes finales, presentación de TPI y defensa oral.
* **Diagnóstico editorial:**
  - `3_programa.md` refleja fielmente el programa nuevo tras la transcripción y completitud de las unidades 6 y 9 marcadas con notas explicativas.
  - **Brecha de denominación:** `1_catedra.md`, `2_pacto.md` y `4_finales.md` (junto al `readme.md` principal) continúan encabezando con el nombre histórico «Programación 1» en lugar de la denominación académica vigente **«Programación Estructurada»**.
* **Acción de Remediación:**
  - Unificar en todos los encabezados y textos institucionales el nombre «Cátedra de Programación Estructurada».
  - Resolver si se renumera formalmente la duplicación de «Unidad 8: Persistencia I y II» heredada del PDF original.

---

### B. Sección `guias/`
* **Contenido:** 18 guías técnicas sobre el entorno de laboratorio:
  - `git.md`, `github.md`, `git_avanzado.md`: Control de versiones y flujo de trabajo.
  - `gcc.md`, `clang.md`, `compilador.md`: Uso de la toolchain en Linux y Windows.
  - `entorno.md`, `vscode.md`: Configuración de terminal, fuentes y extensiones.
  - `proposicional.md`: Introducción matemática a la lógica proposicional.
  - `hardboiled_io.md`, `hardboiled_interrupciones.md`: Simulación RV32I.
  - `bash.md`, `markdown.md`, `doxygen.md`, `ia_aprendizaje.md`, `herramientas.md`.
* **Diagnóstico editorial (`guia_guias.md`):**
  - Todas las guías presentan excelente claridad expositiva y pasos reproducibles.
  - **Brecha:** Algunas guías carecen del bloque formal de apertura declarando el sistema operativo destino (Linux nativo, macOS, WSL2 o Windows con MSYS2/UCRT64), generando confusión ocasional en comandos de terminal que asumen `bash` en entornos PowerShell.
* **Acción de Remediación:**
  - Incorporar en cada guía el bloque `{note} Entorno requerido: Linux / macOS / WSL2` antes de los bloques de terminal.
  - Sincronizar las opciones de línea de comandos citadas con las versiones vigentes de las herramientas.

---

### C. Sección `manual/` (Manual de Herramientas de Cátedra)
* **Contenido:** Documentación operativa de las herramientas del ecosistema:
  - `manual/index.md`: Portal de inicio y mapa conceptual del ecosistema.
  - `manual/2_desarrollo/`: `gaff.md`, `ripley.md`, `bishop.md`, `construct.md`, `jonesy.md`, `mother.md`, `treadstone.md`.
  - `manual/3_diagnostico/`: `hal.md`, `daedalus.md`, `tetsuo.md`, `callahan.md`.
* **Diagnóstico editorial (`guia_manuales.md`):**
  - **Nivel de madurez sobresaliente (Nivel 1)**. Cada manual describe instalación vía `mother`, subcomandos, códigos de salida, formato JSON normalizado y casos de uso concretos de laboratorio.
  - Trazabilidad total de enlaces con los capítulos conceptuales del apunte.
* **Acción de Remediación:**
  - Mantener actualizada la tabla de versiones y tags a medida que se ejecuten las olas de release candidate (`ciclo-2027-1-rc1`).

---

### D. Sección `referencia/`
* **Contenido:** Material de consulta rápida en laboratorio:
  - `guide-gdb.md`: Resumen de comandos esenciales de GDB.
  - `guide-makefiles.md`: Sintaxis de reglas, variables automáticas y directivas.
  - `guide-printf.md`: Tabla completa de especificadores de formato de `printf`/`scanf`.
  - `guide-valgrind-asan.md`: Detección de fugas con Valgrind y AddressSanitizer.
  - `ordenamiento.md`: Pseudocódigo e invariantes de algoritmos de ordenamiento.
  - `guide-preprocesador.md`, `stdlib.md`, `indice.md`.
* **Diagnóstico editorial:**
  - Constituyen excelentes herramientas de cabecera de escritorio.
  - **Coherencia didáctica:** `referencia/ordenamiento.md` coincide en la notación y los invariantes con el nuevo capítulo `apunte/bloque_3_algoritmos_estructuras/6B_busqueda_ordenamiento.md`.
* **Acción de Remediación:**
  - Incorporar enlaces bidireccionales explícitos desde cada guía de referencia hacia su capítulo conceptual correspondiente en el apunte.

---

### E. Sección `reglas/` (Catálogo Canónico de Estilo y Antipatrones)
* **Contenido:** 176 fichas individuales de reglas `0xXXXXh` agrupadas por categoría:
  - `00_formato`: Sangría, longitud de línea, espaciado.
  - `01_nomenclatura`: Sufijos canónicos `_t` (structs) y `_e` (enums), variables en inglés.
  - `02_documentacion`: Docblocks Doxygen y contratos formales.
  - `10_control`: Prohibición de `goto`, sentencias `break`/`continue`, llaves obligatorias.
  - `20_funciones`: Funciones cortas, responsabilidad única, validación de parámetros.
  - `30_memoria`: Liberación simétrica de heap, prohibición de desreferencias nulas, aritmética segura.
  - `40_archivos`: Verificación de `fopen`, cierre garantizado con `fclose`.
  - `50_seguridad`: Ausencia de `gets`, límites en `scanf`, sanitización de buffers.
  - `60_proceso`, `70_robustez`, `80_verificacion`.
* **Diagnóstico editorial (`_guia_editorial.md`):**
  - **Nivel de madurez de referencia (Nivel 1 absoluto)**. Cada ficha responde rigurosamente las 5 preguntas canónicas:
    1. ¿Qué exige exactamente la norma?
    2. ¿Por qué existe? (causa raíz en compilador, CPU o estándar C11).
    3. ¿Cómo se ve una violación real? (contraejemplo ❌).
    4. ¿Cómo se corrige? (código idiomático ✅).
    5. ¿Cómo la detecto y verifico? (herramienta de cátedra, satélite y código de salida).
* **Acción de Remediación:**
  - Ninguna acción correctiva de contenido; el catálogo es la fuente de verdad de estilo del ecosistema.

---

## 3. Plan de Remediación de Secciones Auxiliares

| Prioridad | Sección / Archivo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `catedra/` (`1_catedra`, `2_pacto`, `4_finales`) | Estandarizar la denominación de la materia a «Programación Estructurada» reemplazando «Programación 1». | S |
| **Media** | `guias/` | Agregar el bloque de entorno de ejecución requerido (Linux / macOS / WSL) en las 18 guías. | S |
| **Media** | `referencia/` | Agregar enlaces cruzados bidireccionales hacia los capítulos conceptuales correspondientes. | S |
| **Baja** | `manual/` | Verificar sincronización de banderas y opciones con los releases de las herramientas. | S |
