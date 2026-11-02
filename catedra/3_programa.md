---
title: Programación Estructurada
short_title: 3 - Programa
subtitle: Programa analítico · Ingeniería en Computación · UNRN Sede Andina
---

# Programa Analítico de Programación Estructurada

## Información General

**Sede:** Andina  
**Localidad:** San Carlos de Bariloche  
**Escuela de Docencia:** Escuela de Producción, Tecnología y Medio Ambiente  
**Carrera:** Ingeniería en Computación  
**Ciclo lectivo:** 2028  
**Régimen de cursada:** Híbrido síncrono  

**Correlativas según plan de estudios:**  
- Para cursar: Fundamentos de la Ingeniería en Computación (cursada aprobada)  
- Para aprobar: Fundamentos de la Ingeniería en Computación (materia aprobada)

**Carga horaria semanal:** 6 horas  
**Carga horaria total:** 96 horas  
- Teóricas: 48 h  
- Prácticas: 48 h  
- Estudio extra clase recomendado: 6 h semanales  

**Días y horarios de cursado:** dos encuentros por semana de 3 h cada uno.  
**Tutorías y consultas:** por email al docente o en el espacio compartido.

**Profesor a cargo:** Martín René Vilugrón  
**Equipo de docencia:** Mauro Alejandro Fermín, Daniel Eduardo Teira, Diego Díaz

---

## Fundamentación

La asignatura **Programación Estructurada** constituye un espacio formativo
medular para el desarrollo del razonamiento algorítmico riguroso y la
construcción de software con énfasis en la correctitud, la modularidad y la
calidad. En este nivel, la programación trasciende la mera codificación
sintáctica para consolidarse como una disciplina de modelado formal de
soluciones, anclada en el paradigma estructurado y en el análisis de algoritmos.

La adopción del lenguaje C proporciona el marco técnico necesario para articular
conceptos algorítmicos abstractos con el modelo de ejecución subyacente de la
arquitectura. A través de este entorno, se profundiza en la modularización
procedimental y recursiva —haciendo explícito el comportamiento del marco de
pila (*stack frame*)—, en la definición de tipos heterogéneos de datos y en la
manipulación precisa de memoria mediante indirección y aritmética de punteros.
Asimismo, la administración controlada de la memoria dinámica en el *heap* y el
tratamiento de la persistencia mediante flujos de entrada/salida secuencial y de
acceso aleatorio instruyen al estudiante en la gestión responsable y segura de
los recursos del sistema.

Para garantizar la robustez del software desarrollado, la asignatura integra de
manera transversal la calidad de código, la trazabilidad de estados y las
técnicas instrumentales de depuración e inspección estática y dinámica. De este
modo, Programación Estructurada dota al estudiante de una base conceptual y
técnica sólida para diagnosticar comportamientos en tiempo de ejecución, razonar
sobre la complejidad espacial y temporal de sus soluciones y afrontar el diseño
de sistemas de software de creciente escala y complejidad.

### Que el alumno logre

- Diseñar arquitecturas modulares mediante procedimientos y funciones, dominando
  el pasaje de parámetros y la gestión del marco de pila (*stack frame*) en la
  ejecución de algoritmos recursivos.
- Modelar tipos de datos estructurados heterogéneos (`struct`) y arreglos
  multidimensionales, optimizando el alineamiento y el empaquetado espacial en
  memoria.
- Manipular direcciones de memoria mediante indirección y aritmética de
  punteros. Administrar explícitamente el *heap* (alocación y liberación),
  asegurando la integridad de los recursos y mitigando fugas de memoria
  (*memory leaks*) o violaciones de segmento.
- Desarrollar mecanismos de almacenamiento permanente operando sobre
  descriptores de archivos, ejecutando operaciones de entrada/salida (*streams*)
  de naturaleza secuencial y de acceso aleatorio a nivel de bytes.
- Aplicar técnicas instrumentales de *debugging* para la trazabilidad de estado,
  y determinar la eficiencia asintótica preliminar de los algoritmos
  desarrollados.

---

## Propósitos de la Asignatura

La cátedra se propone:

- **Articular** los fundamentos del paradigma de programación estructurada con
  el modelo de ejecución en bajo nivel, facilitando la comprensión del mapeo
  directo entre las estructuras de control abstractas y las operaciones de la
  máquina.
- **Instruir** en el diseño modular riguroso y en la modelización de estructuras
  de datos en memoria estática y dinámica, enfatizando el control estricto sobre
  el ciclo de vida de los recursos del sistema (*stack* y *heap*), la
  indirección mediante punteros y la organización interna de tipos compuestos y
  arreglos multidimensionales.
- **Capacitar** en la implementación de esquemas de almacenamiento persistente,
  brindando los fundamentos operativos para la gestión de flujos de
  entrada/salida de datos de forma secuencial y de acceso aleatorio.
- **Promover** metodologías sistemáticas de ingeniería y calidad de software,
  integrando el uso de herramientas instrumentales de depuración (*debugging*),
  análisis estático/dinámico y control de invariantes para el diagnóstico de
  fallos en tiempo de ejecución.
- **Fomentar** el razonamiento algorítmico formal, dotando al estudiante de
  criterios analíticos para examinar la correctitud lógica, la recursividad y la
  estimación asintótica preliminar de la eficiencia temporal y espacial de las
  soluciones implementadas.

---

## Contenidos Mínimos (según plan de estudios)

Programación estructurada en lenguaje C. Profundización en funciones y
recursión. Tipos de datos de usuario: registros y arreglos multidimensionales.
Punteros y referencias. Calidad de Software. Gestión de memoria dinámica:
alocación y liberación de recursos. Persistencia: entrada/salida de información
por archivos secuenciales y de acceso aleatorio. Técnicas de depuración de
código. Nociones de análisis de algoritmos. Estructuras discretas.

---

## Propuesta Metodológica

La metodología de la asignatura combina el marco conceptual expositivo con una
dinámica intensiva de laboratorio técnico, concebida para articular la
formalización algorítmica con la verificación empírica sobre el modelo de
ejecución en bajo nivel.

- **Clases teóricas y de conceptualización.** Se orientan a la exposición
  dialogada de los fundamentos del paradigma estructurado, la descomposición
  modular, la mecánica del marco de pila (*stack frame*), el modelo de memoria y
  el análisis asintótico de algoritmos. Se analizan fragmentos de código
  canónicos e invariantes lógicas, promoviendo el razonamiento deductivo del
  estudiante para evaluar la correctitud temporal y espacial de las soluciones
  antes de su implementación.
- **Clases prácticas y laboratorios de implementación.** Se desarrollan bajo la
  modalidad de aula-taller, centrada en la resolución de problemas de ingeniería
  algorítmica en lenguaje C. Las actividades demandan modelar datos
  heterogéneos, estructurar flujos persistentes de entrada/salida y gestionar de
  forma segura el ciclo de vida de los recursos en memoria dinámica (*heap*). El
  trabajo de laboratorio integra de manera obligatoria metodologías sistemáticas
  de inspección: sesiones guiadas de depuración instrumental (*debugging*),
  análisis estático de código y verificación de fugas de memoria o accesos
  inválidos.
- **Entorno de trabajo, flujo de desarrollo y mediación pedagógica.** La
  entrega, el seguimiento y la devolución técnica de las prácticas se articulan
  mediante sistemas de control de versiones distribuido y repositorios en
  plataformas colaborativas de desarrollo de software. Este flujo promueve
  prácticas profesionales de trazabilidad, integración y revisión continua de
  código. Para complementar la presencialidad, se dispondrá de un entorno
  virtual de aprendizaje que canalizará las discusiones asincrónicas y
  centralizará el material didáctico, guías de ejercitación y recursos
  audiovisuales de apoyo.

### Modalidad virtual y accesibilidad

No requiere extensión áulica: las clases son transmitidas en vivo desde el aula
y también son grabadas para su uso asíncrono.

La grabación de las clases se hace con un micrófono dedicado y los materiales
digitales de la cátedra admiten el uso de herramientas especializadas de
accesibilidad. La cátedra está abierta a los ajustes necesarios a cada caso
específico, en la medida en que los recursos necesarios estén disponibles.

---

## Cronograma

| Semana | Práctica | Contenidos |
| :---: | :---: | --- |
| 1 | TP 1 | Puesta en marcha y entorno: compilación, toolchain en C, tipos primitivos, operadores (estructuras discretas) y control de flujo. |
| 2 | TP 2 | Modularidad y pila: funciones, contratos de interfaz, gestión del marco de pila (*stack frame*), pasaje por valor e introducción a técnicas de depuración (*debugging* instrumental y trazabilidad de estado). |
| 3 | TP 3 | Punteros e indirección: direccionamiento de memoria, operadores `&` y `*`, pasaje por referencia, aritmética básica de punteros y verificación de punteros nulos/inválidos. |
| 4 | TP 4 | Contigüidad espacial y cadenas: arreglos unidimensionales, decaimiento a punteros (*array-pointer decay*), cadenas de caracteres y aritmética de punteros avanzada. |
| 5 | TP 5 | Arreglos multidimensionales y calidad de software: matrices, direccionamiento bidimensional, análisis estático de código, estándares de codificación y aserciones. |
| 6 | Parcial I | Repaso y Evaluación Parcial I (revisión conceptual y prueba práctica en máquina). |
| 7 | TP 6 | Tipos definidos por usuario (`struct`): registros, uniones, enumeraciones, empaquetado (*packing*), alineamiento de memoria y composición de tipos heterogéneos. |
| 8 | TP 7 | Gestión de memoria dinámica: asignación y liberación en el *heap* (`malloc`, `calloc`, `realloc`, `free`), mitigación de *memory leaks* y violaciones de segmento. Detección instrumental de fugas. |
| 9 | TP 8 | Persistencia I (flujos secuenciales): descriptores de archivos, operaciones sobre *streams* a nivel de caracteres y líneas (`fopen`, `fclose`, búferes de E/S). |
| 10 | TP 9 | Persistencia II (acceso aleatorio y binario): serialización de `struct` a bajo nivel, manipulación de bloques de bytes (`fread`, `fwrite`) y posicionamiento aleatorio (`fseek`, `ftell`). |
| 11 | Parcial II | Repaso y Evaluación Parcial II (gestión de memoria, registros, punteros y persistencia en bajo nivel). Introducción al TPI. |
| 12 | TP 10 | Modularización avanzada y proyectos: compilación separada, cabeceras (`.h`), bibliotecas, ocultamiento de información y arquitectura del TPI. |
| 13 | TP 11 | Recursividad y marco de pila: algoritmos recursivos, condición de parada, consumo espacial en *stack frame*, recursión de cola y derivación inductiva. |
| 14 | TP 12 | Análisis de algoritmos: nociones de eficiencia asintótica preliminar (notación O), comparación de algoritmos canónicos de búsqueda y ordenamiento elemental. |
| 15 | Taller TPI | Taller de integración y calidad de software: auditoría de código del TPI, perfilado de memoria, control de fugas residuales y cierre técnico. |
| 16 | TPI y cierre final | Evaluación final: coloquio / defensa del Trabajo Práctico Integrador y exámenes recuperatorios. |

---

## Unidades

El [apunte](../apunte/indice.md) sigue estas unidades, agrupadas en un bloque por
instancia de evaluación.

### Unidad 1: Puesta en marcha, entorno de desarrollo y fundamentos del lenguaje C

**Contenidos.** Toolchain de compilación (preprocesador, compilador, ensamblador,
enlazador). Estructura canónica de un programa en C. Tipos de datos primitivos,
modificadores de tipo y representación binaria. Operadores lógicos, relacionales
y operaciones a nivel de bits (máscaras, desplazamientos, estructuras discretas
booleanas). Estructuras de control de flujo condicional e iterativo.

**Actividades prácticas.** Configuración del entorno de trabajo en terminal y
compilación dirigida por línea de comandos utilizando banderas de advertencia
estrictas (`-Wall`, `-Wextra`, `-pedantic`). Resolución de ejercicios de
codificación que aplican operadores a nivel de bits para manipulación de
registros lógicos y emulación de compuertas, combinados con estructuras de
control para implementar algoritmos numéricos deterministas.

### Unidad 2: Modularidad procedimental, funciones y gestión del marco de pila (*stack frame*)

**Contenidos.** Principio de descomposición modular. Funciones y procedimientos:
prototipos, contratos de interfaz, precondiciones y poscondiciones. Mecánica del
pasaje de parámetros por valor. Alcance (*scope*), visibilidad y tiempo de vida
de variables (automáticas vs. estáticas). Anatomía del segmento de memoria:
organización del marco de pila (*stack frame*), variables locales y dirección de
retorno. Introducción a la depuración instrumental con inspección de registros.

**Actividades prácticas.** Refactorización de código monolítico en componentes
modulares independientes bajo contratos funcionales formales. Prácticas de
laboratorio guiadas con depurador instrumental (`gdb`) para fijar puntos de
interrupción (*breakpoints*), ejecutar paso a paso e inspeccionar la creación,
evolución y destrucción de marcos de pila durante llamadas sucesivas a funciones.

### Unidad 3: Punteros, direccionamiento de memoria e indirección

**Contenidos.** Modelo de direccionamiento de la memoria. Operadores
fundamentales de indirección y dirección (`*` y `&`). Pasaje de parámetros por
referencia en C mediante punteros. Punteros nulos, punteros salvajes e
inicialización defensiva. Aritmética básica de punteros: desplazamientos,
incrementos y diferencias entre direcciones contiguas. Calificadores de tipo
aplicados a punteros (`const`).

**Actividades prácticas.** Implementación de funciones con múltiples valores de
retorno efectivos mediante punteros pasados como argumentos de salida. Escritura
de rutinas de intercambio (*swap*) y mutación de estado externo. Diagnóstico
deliberado de fallas de segmentación (*segmentation fault*) provocadas por
desreferencia de punteros nulos o no inicializados, verificando el fallo
mediante trazas de depuración.

### Unidad 4: Contigüidad espacial, decaimiento de arreglos y cadenas de caracteres

**Contenidos.** Arreglos unidimensionales en memoria: contigüidad espacial,
cálculo de direcciones base y desplazamientos. Equivalencia operacional entre
indexación y aritmética de punteros. Decaimiento de arreglos a punteros
(*array-pointer decay*) en pasaje a funciones. Cadenas de caracteres:
representación en bajo nivel con terminador nulo (`\0`), literales de cadena en
segmentos de solo lectura vs. arreglos mutables. Funciones canónicas de
manipulación de cadenas y riesgos de desbordamiento de búfer.

**Actividades prácticas.** Construcción de funciones de procesamiento y búsqueda
sobre arreglos unidimensionales empleando sintaxis exclusiva de punteros sin el
operador de subíndice `[]`. Implementación manual de rutinas seguras para
copiado, concatenación, longitud y comparación de cadenas de caracteres,
controlando explícitamente los límites de los búferes receptores para evitar
escrituras fuera de rango.

### Unidad 5: Arreglos y aseguramiento de la calidad de software

**Contenidos.** Matrices y arreglos multidimensionales: disposición en memoria
por filas (*row-major order*), cálculo de saltos de desplazamiento (*strides*) y
direccionamiento bidimensional mediante punteros. Calidad de software: análisis
estático de código, estándares de estilo y codificación limpia. Verificación
formal en tiempo de ejecución: aserciones lógicas (`assert.h`) e invariantes de
bucle.

**Actividades prácticas.** Desarrollo de algoritmos de álgebra matricial
(multiplicación, transposición y transformaciones geométricas) manipulando
bloques continuos de memoria y punteros con saltos ponderados por dimensión.
Instrumentación de aserciones defensivas para validación de precondiciones en
todas las interfaces de función e integración de herramientas de análisis
estático en el flujo de compilación para auditar la calidad del código.

### Unidad 6: Tipos de datos definidos por el usuario

**Contenidos.** Registros (`struct`), uniones y enumeraciones. Composición de
tipos heterogéneos. Alineamiento de memoria y empaquetado (*packing*).

:::{note}
El programa analítico de origen repite en esta unidad el texto de la Unidad 5;
los contenidos de arriba salen del cronograma (semana 7) y de los objetivos.
:::

### Unidad 7: Memoria dinámica

**Contenidos.** Arquitectura del segmento *heap*. Primitivas de reserva y
desasignación dinámica de memoria: `malloc`, `calloc`, `realloc` y `free`. Ciclo
de vida y propiedad de los recursos. Manejo defensivo: verificación obligatoria
del puntero de retorno contra `NULL`. Patologías críticas de memoria: fugas
(*memory leaks*), uso tras liberación (*use-after-free*), doble liberación
(*double-free*) y fragmentación. Instrumentación de perfiladores dinámicos
(*sanitizers*, herramientas de análisis dinámico de memoria).

**Actividades prácticas.** Implementación de estructuras dinámicas de tamaño
variable (arreglos auto-redimensionables de registros) con gestión explícita del
ciclo de vida de la memoria. Ejecución obligatoria de suites de análisis
dinámico sobre los binarios generados para identificar, aislar y corregir fugas
de memoria y accesos inválidos provocados por mala liberación de bloques en el
*heap*.

### Unidad 8: Persistencia I: archivos de texto

**Contenidos.** Concepto de flujo (*stream*) y tipos de búfer de E/S.
Descriptores y tipos de archivo de la biblioteca estándar (`FILE*`). Ciclo de
vida de un archivo: apertura (`fopen`), modos de acceso (`r`, `w`, `a`), cierre
(`fclose`) y vaciado de búferes (`fflush`). Detección de fin de archivo (`feof`)
y control de errores del canal (`ferror`). Operaciones orientadas a caracteres y
a líneas (`fgetc`, `fputc`, `fgets`, `fputs`).

**Actividades prácticas.** Construcción de filtros y utilitarios de línea de
comandos que leen, transforman y generan archivos de texto en forma secuencial y
por bloques de líneas. Programación rigurosa de control de fallas para gestionar
escenarios donde los recursos no existen, carecen de permisos de lectura o
presentan truncamientos abruptos durante el procesamiento del flujo.

### Unidad 8: Persistencia II: archivos binarios

**Contenidos.** Archivos en formato binario frente a formato de texto.
Operaciones de lectura y escritura de bloques contiguos de bytes (`fread`,
`fwrite`). Serialización y deserialización de estructuras heterogéneas
(`struct`) a disco. Posicionamiento arbitrario sobre el flujo: manipulación del
puntero de lectura/escritura (`fseek`, `ftell`, `rewind`). Modos binarios (`rb`,
`wb`, `r+b`).

**Actividades prácticas.** Implementación de un gestor de base de datos
elemental basado en un archivo binario de registros de longitud fija. Los
estudiantes codifican rutinas de alta, baja lógica, consulta y modificación
directa sobre el archivo sin volcarlo por completo a memoria RAM, utilizando
saltos relativos con `fseek` y cálculo de desplazamientos por bloque de bytes.

### Unidad 9: Modularización avanzada

**Contenidos.** Compilación separada, cabeceras (`.h`), bibliotecas,
ocultamiento de información y arquitectura de un proyecto.

:::{note}
El programa analítico de origen deja esta unidad sin texto; los contenidos de
arriba salen del cronograma (semana 12).
:::

### Unidad 10: Recursividad

**Contenidos.** Paradigma de resolución por recursión: caso base (condición de
parada) y caso inductivo. Recursión lineal, múltiple y recursión de cola (*tail
recursion*). Mecánica y consumo de recursos en la pila de llamadas (*call
stack*): acumulación de marcos de pila y riesgo de desbordamiento (*stack
overflow*). Comparación de costos espaciales y temporales entre soluciones
iterativas y recursivas.

**Actividades prácticas.** Codificación de algoritmos canónicos de divide y
vencerás sobre secuencias y números enteros. Inspección paso a paso en el
depurador instrumental (`gdb`) para visualizar el crecimiento volumétrico de la
pila de llamadas durante la fase de despliegue recursivo y su liberación durante
el retorno, calculando empíricamente la profundidad máxima tolerada antes del
colapso del segmento de memoria.

### Unidad 11: Nociones de análisis de algoritmos

**Contenidos.** Medición de desempeño algorítmico: tiempo de ejecución frente a
orden de crecimiento asintótico. Notación formal *O* grande: caracterización de
complejidades típicas ($O(1)$, $O(\log n)$, $O(n)$, $O(n \log n)$, $O(n^2)$).
Algoritmos canónicos de búsqueda (secuencial y binaria sobre datos ordenados).
Algoritmos canónicos de ordenamiento cuadrático (inserción, selección, burbuja).

**Actividades prácticas.** Implementación y *benchmarking* de algoritmos de
búsqueda y ordenamiento sobre conjuntos de datos sintéticos generados en memoria
dinámica de tamaño variable. Medición del tiempo real de CPU e instrumentación de
contadores de operaciones críticas (comparaciones e intercambios) para
confrontar los resultados empíricos con las cotas asintóticas teóricas deducidas
analíticamente.

---

## Bibliografía

- Vilugrón, M. R. (2026). *Programación estructurada y gestión de recursos en
  lenguaje C: De los fundamentos algorítmicos al modelo de ejecución*. Cátedra de
  Programación Estructurada, Escuela de Producción, Tecnología y Medio Ambiente,
  Universidad Nacional de Río Negro. <https://ingcom-unrn-p1.github.io/>

### Bibliografía complementaria

- Aho, A. V., Hopcroft, J. E., & Ullman, J. D. (1988). *Estructuras de datos y
  algoritmos*. Addison-Wesley Iberoamericana.
- Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022).
  *Introduction to algorithms* (4.ª ed.). MIT Press.
- Kernighan, B. W., & Ritchie, D. M. (1991). *El lenguaje de programación C*
  (2.ª ed.). Prentice Hall Hispanoamericana.
- King, K. N. (2008). *C programming: A modern approach* (2.ª ed.). W. W. Norton
  & Company.
- Seacord, R. C. (2020). *Effective C: An introduction to professional C
  programming*. No Starch Press.
- Sedgewick, R. (1998). *Algorithms in C, parts 1-4: Fundamentals, data
  structures, sorting, searching* (3.ª ed.). Addison-Wesley Professional.

---

## Evaluación

El régimen de evaluación contempla instancias formativas continuas y sumativas
de acreditación individual, estructuradas en:

1. **Evaluaciones parciales individuales (2):** pruebas prácticas sincrónicas en
   laboratorio sobre máquina, orientadas a la resolución de problemas
   algorítmicos en lenguaje C, bajo un entorno controlado sin acceso a redes de
   asistencia ni herramientas de generación automática.
2. **Trabajos prácticos de laboratorio (TP1 a TP12):** guías de ejercitación
   semanales obligatorias, entregadas mediante sistemas de control de versiones,
   destinadas al afianzamiento progresivo de los núcleos temáticos y a la
   evaluación formativa continua.
3. **Trabajo Práctico Integrador (TPI):** proyecto de desarrollo de software
   modular en lenguaje C que sintetiza el dominio de tipos heterogéneos, gestión
   explícita del *heap*, persistencia en bajo nivel y compilación separada. La
   acreditación del TPI exige la superación de análisis estático/dinámico
   automatizado y la aprobación de una **defensa técnica individual sincrónica**
   (coloquio en máquina con trazabilidad de memoria e implementación de
   modificaciones en vivo).
4. **Instancias de recuperación:** exámenes recuperatorios al cierre del período
   lectivo para quienes no alcancen la calificación mínima en los parciales o
   deban regularizar la asignatura.

### Promoción

La asignatura puede promocionarse sin examen final. El estudiante accede a la
promoción directa al cumplir la totalidad de las siguientes condiciones:

- Registrar una asistencia no inferior al **75 %** en las clases
  teórico-prácticas presenciales.
- Obtener una calificación igual o superior a **siete (7)** puntos en cada una
  de las dos evaluaciones parciales en su primera instancia (sin computar
  recuperatorios para la vía de promoción directa).
- Aprobar el **100 % de los trabajos prácticos de laboratorio (TP1 a TP12)** en
  tiempo y forma según el cronograma de cátedra.
- Aprobar el **Trabajo Práctico Integrador (TPI)** con una calificación igual o
  superior a **siete (7)** puntos, habiendo superado satisfactoriamente la
  defensa individual sincrónica en máquina y las pruebas automatizadas de
  integridad de memoria.

La calificación final de promoción se calcula mediante el promedio ponderado de
los hitos evaluativos:

$$
\text{Calificación final} = 0{,}35 \cdot \text{Parcial I} + 0{,}35 \cdot \text{Parcial II} + 0{,}30 \cdot \text{Defensa TPI}
$$

Si el estudiante no alcanza los 7 puntos en la defensa del TPI pero demuestra
autoría básica (nota entre 4 y 6), no promociona: retiene su condición de alumno
regular y deberá rendir el examen final ordinario en un turno posterior.

### Requisitos de acreditación (regularidad)

El estudiante obtiene la condición de **regular** si cumple los siguientes
requisitos:

- Registrar una asistencia no inferior al **75 %** a las clases presenciales
  teórico-prácticas.
- Obtener una calificación mínima de **cuatro (4)** puntos en cada una de las dos
  evaluaciones parciales (semana 6 y semana 11), o en sus respectivas instancias
  de recuperatorio (semana 16).
- Contar con al menos el **80 %** de los trabajos prácticos de laboratorio (TP1
  a TP12) aprobados en tiempo y forma.
- **Entrega formal del Trabajo Práctico Integrador (TPI):** remitir el
  repositorio del proyecto con la especificación funcional completa, compilación
  libre de advertencias (`-Wall -Wextra`) y verificación limpia ante pruebas de
  análisis dinámico (`-fsanitize=address,undefined` / suites automatizadas de
  cátedra).

*Régimen para estudiantes regulares:* el estudiante regular **no rinde la
defensa del TPI durante el cuatrimestre**. Esto se hará en un turno ordinario de
examen final; en dicho examen se podrá tomar algún tipo de evaluación
complementaria, escrita u oral, de ser necesario.

### Fechas tentativas de evaluaciones

El cronograma de evaluaciones se estructura por semanas lectivas respecto del
calendario académico cuatrimestral vigente:

- **Evaluación Parcial I:** semana 6.
- **Evaluación Parcial II:** semana 11.
- **Lanzamiento y especificación del TPI:** semana 11.
- **Taller de integración y primer turno de defensas del TPI:** semana 15.
- **Exámenes recuperatorios (Parcial I y II) y defensas finales del TPI:**
  semana 16.
- **Entregas de trabajos prácticos semanales:** frecuencia semanal continua, con
  fecha límite fijada al finalizar la clase práctica de la semana siguiente.

---

## Política sobre el uso de herramientas generativas e inteligencia artificial (LLMs)

La resolución autónoma de problemas algorítmicos y el control explícito sobre el
modelo de ejecución constituyen requisitos formativos indispensables de la
asignatura. La programación en bajo nivel demanda internalizar modelos mentales
que solo se consolidan mediante la práctica deliberada, la depuración
sistemática y el error propio; prescindir de este proceso anula la adquisición
de las competencias fijadas en el plan de estudios.

No obstante, la cátedra reconoce la relevancia contemporánea de estas
herramientas en el ejercicio profesional. Por ello, se admite su consulta como
soporte pedagógico complementario bajo un estricto principio de transparencia
(*disclosure*): todo uso de asistentes generativos debe declararse de forma
explícita, detallando el propósito y el alcance de la interacción (por ejemplo,
clarificación conceptual o análisis de errores). Esta trazabilidad permite al
equipo docente identificar bloqueos cognitivos y calibrar las intervenciones
didácticas.

Bajo ninguna circunstancia el *disclosure* convalida la delegación en la autoría
del código fuente, el cual debe ser producido íntegramente por el estudiante. El
uso no declarado, así como la delegación de soluciones en evaluaciones parciales
o en el Trabajo Práctico Integrador (TPI), se encuentra terminantemente
prohibido.

Los lineamientos operativos detallados, los protocolos de auditoría técnica
forense, los criterios de verificación sincrónica y las penalidades aplicables
se rigen de manera vinculante por el [Acuerdo de Cursada](2_pacto.md).
