---
title: Índice del Apunte
short_title: Índice
subtitle: Programación estructurada y gestión de recursos en lenguaje C. De los fundamentos algorítmicos al modelo de ejecución
---

# Índice Temático del Apunte

**Programación estructurada y gestión de recursos en lenguaje C: De los fundamentos algorítmicos al modelo de ejecución.** Cátedra de Programación Estructurada.

El hilo del apunte va de los fundamentos algorítmicos (secuencia, selección,
iteración y descomposición en funciones) al modelo de ejecución de un programa
en C: cómo viven sus datos en la pila y en el heap, quién es dueño de cada
recurso (memoria, archivos) y cuándo se libera.

> **Prerrequisitos**: Una computadora con Windows o GNU/Linux y disposición para compilar ejemplos en Linux/WSL2.
>
> **Objetivos**: 1. Ubicar el capítulo previo necesario para un tema nuevo. 2. Planificar una ruta de estudio por bloques y dependencias.
>
> **Comprobación de salida**: elegí un tema del Bloque 3 e identificá los capítulos que debés dominar antes de estudiarlo.

El apunte sigue el programa analítico de Programación Estructurada: sus once
unidades se agrupan en tres bloques, uno por cada instancia de evaluación (el
primer parcial, el segundo parcial y el Trabajo Práctico Integrador). Los temas
que el programa no incluye quedan en bloques con letras (A, B, C…), como
ampliación: no se evalúan, pero varios ayudan a entender los del programa.

## El entorno

Para Windows y Linux, la cátedra ha creado un conjunto de scripts que se encargan de la
creación del espacio de trabajo, que además, está separado de la configuración
de lo que esté en la cátedra. [INGCOM-UNRN-P1/entorno](https://github.com/INGCOM-UNRN-P1/entorno)

Este se encarga de descargar todas las herramientas necesarias para trabajar,
compilar, editar y ejecutar el código que desarrollaras.

Podés verificar la instalación con:

```bash
gcc --version
make --version
```

Los ejemplos se compilan, salvo indicación contraria, con:

```bash
gcc -Wall -Wextra -std=c11 -pedantic archivo.c -o programa
```

## Metodología de estudio

En cada capítulo seguí este ciclo: leé el objetivo, ejecutá el ejemplo mínimo,
modificá una sola condición para observar su efecto y recién entonces resolvé
los ejercicios. Conservá los warnings del compilador: son parte de la
retroalimentación, no texto para ignorar. Si un capítulo depende de otro,
volvé al concepto previo antes de memorizar una solución.

## Matriz de dependencias conceptuales

| Para estudiar | Antes dominá | Resultado esperado |
| --- | --- | --- |
| Bloque 1 (primer parcial) | lógica elemental y uso de terminal | programas modulares con punteros, arreglos, cadenas y matrices, verificados con aserciones |
| Bloque 2 (segundo parcial) | Bloque 1 | tipos propios, memoria dinámica sin fugas y archivos de texto y binarios |
| Bloque 3 (TPI) | bloques 1 y 2 | un proyecto en módulos con recursión y costo analizado |
| Bloques A–E (ampliación) | el bloque del programa del que parten | profundizar fuera de lo que se evalúa |

---

(apunte-bloque-1)=
## Bloque 1: Primer parcial (Unidades 1 a 5)

De la puesta en marcha del entorno a los arreglos multidimensionales: el lenguaje
C, la modularidad y el marco de pila, los punteros y la calidad de software. Se
evalúa en el primer parcial (semana 6).

### Unidad 1: Puesta en marcha, entorno y fundamentos del lenguaje C

*   **[Fundamentos de algoritmos](bloque_1_fundamentos/1_base.md)**: representación de la lógica, diagramas de flujo y variables.
*   **[Introducción a C y estado](bloque_1_fundamentos/2_gradual.md)**: estructura de un programa, tipos primitivos y estado.
*   **[Fases de compilación](bloque_1_fundamentos/5_compilacion.md)**: preprocesador, compilador, ensamblador y enlazador; banderas `-Wall -Wextra -pedantic`.
*   **[Números, tamaños y representación](bloque_2_memoria/8_numeros.md)**: representación binaria, límites, `sizeof` y modificadores de tipo.
*   **[Lógica booleana y estructuras discretas](bloque_1_fundamentos/3A_estructuras_discretas.md)** *(en construcción)*: álgebra de Boole, cortocircuito y conjuntos con bits.
*   **[Operaciones a nivel de bits](bloque_4_avanzados/5_binarios_bitwise.md)**: máscaras, desplazamientos y estructuras discretas booleanas.
*   **[Control de flujo](bloque_1_fundamentos/3_control_flujo.md)**: estructuras condicionales e iterativas.

### Unidad 2: Modularidad procedimental, funciones y marco de pila

*   **[Funciones y descomposición](bloque_1_fundamentos/4_funciones.md)**: prototipos, pasaje por valor, alcance y tiempo de vida (`static`).
*   **[Contratos de interfaz](bloque_1_fundamentos/7_contratos_intro.md)**: precondiciones y poscondiciones.
*   **[Modelo de memoria y pila](bloque_2_memoria/1_modelo_memoria.md)**: marco de pila (*stack frame*), variables locales y dirección de retorno.

*   **[Depuración instrumental con gdb](bloque_1_fundamentos/9_depuracion.md)** *(en construcción)*: puntos de interrupción, paso a paso, marcos de pila y diagnóstico de fallas.

### Unidad 3: Punteros, direccionamiento de memoria e indirección

*   **[Punteros](bloque_2_memoria/2_punteros.md)**: `&` y `*`, pasaje por referencia, punteros nulos y salvajes, `const`.

### Unidad 4: Contigüidad espacial, decaimiento de arreglos y cadenas

*   **[Arreglos y cadenas](bloque_2_memoria/3_secuencias.md)**: contigüidad, decaimiento a puntero, terminador `\0` y desbordamientos.
*   **[Aritmética de punteros](bloque_2_memoria/6_aritmetica.md)**: equivalencia entre indexación y aritmética, desplazamientos y doble indirección.

### Unidad 5: Arreglos multidimensionales y aseguramiento de la calidad de software

*   **[Matrices](bloque_3_algoritmos_estructuras/1_matrices.md)**: disposición por filas (*row-major*) y direccionamiento bidimensional.
*   **[Testing y aserciones](bloque_1_fundamentos/6_testing_basico.md)**: `assert.h`, patrón AAA y cobertura de ramas.
*   **[Diseño por contratos y aserciones](bloque_3_algoritmos_estructuras/5_contratos_formales.md)**: precondiciones defensivas e invariantes de bucle.
*   **[Análisis estático y estándares](bloque_3_algoritmos_estructuras/5B_analisis_estatico.md)** *(en construcción)*: advertencias, analizadores y su integración en la compilación.

Los estándares de estilo y el análisis estático están en
[Reglas de Estilo y Antipatrones](../reglas/indice.md).

---

(apunte-bloque-2)=
## Bloque 2: Segundo parcial (Unidades 6 a 8)

Tipos propios, memoria dinámica y persistencia: la gestión explícita de los
recursos. Se evalúa en el segundo parcial (semana 11).

### Unidad 6: Tipos de datos definidos por el usuario

*   **[Estructuras y tipos compuestos](bloque_2_memoria/7_estructuras.md)**: registros, uniones y alineamiento.
*   **[Alineamiento, padding y empaquetado](bloque_4_avanzados/13E_padding_abi.md)** *(en construcción)*: layout de un `struct`, *packing* y ABI.
*   **[Alias de tipos](bloque_2_memoria/10_alias_tipos.md)**: `typedef` y sus reglas de estilo.
*   **[Enumeraciones](bloque_2_memoria/11_enums.md)**: constantes nombradas y `switch` defensivo.

### Unidad 7: Memoria dinámica

*   **[Memoria dinámica](bloque_2_memoria/5_memoria_dinamica.md)**: `malloc`, `calloc`, `realloc` y `free`; propiedad, fugas, *use-after-free* y *sanitizers*.
*   **[Matrices dinámicas](bloque_3_algoritmos_estructuras/1A_matrices_dinamicas.md)**: estructuras de tamaño variable con ciclo de vida explícito.

### Unidad 8: Persistencia (archivos de texto y binarios)

*   **[Archivos de texto](bloque_2_memoria/4_archivos_texto.md)**: flujos, `FILE *`, modos, `fgets`/`fputs`, `feof` y `ferror`.
*   **[Archivos binarios](bloque_4_avanzados/4_binarios_archivos.md)**: `fread`/`fwrite`, serialización de `struct` y acceso aleatorio con `fseek`/`ftell`.

---

(apunte-bloque-3)=
## Bloque 3: Trabajo Práctico Integrador (Unidades 9 a 11)

Después del segundo parcial: la organización de un proyecto, la recursión y el
costo de los algoritmos. Se evalúa con el Trabajo Práctico Integrador y su
defensa (semanas 15 y 16).

### Unidad 9: Modularización avanzada

*   **[Makefiles](bloque_1_fundamentos/8_makefiles.md)**: compilación incremental y dependencias.
*   **[Compilación separada y bibliotecas](bloque_1_fundamentos/8A_compilacion_separada.md)** *(en construcción)*: unidades de traducción, cabeceras y bibliotecas estáticas propias.
*   **[Tipos de datos abstractos](bloque_3_algoritmos_estructuras/2_tad.md)**: interfaz (`.h`) e implementación (`.c`).
*   **[Tipos opacos y encapsulamiento](bloque_4_avanzados/3_opacos.md)**: ocultamiento de información con tipos incompletos.
*   **[Ownership y TADs](bloque_3_algoritmos_estructuras/2A_ownership_tads.md)**: quién reserva y quién libera en una interfaz.

### Unidad 10: Recursividad

*   **[Introducción a la recursividad](bloque_3_algoritmos_estructuras/7_recursividad_intro.md)**: caso base, caso inductivo y pila de llamadas.
*   **[Recursión de cola y divide y vencerás](bloque_4_avanzados/7_recursividad_avanzada.md)**: recursión múltiple y de cola, costo y desbordamiento de pila.

### Unidad 11: Nociones de análisis de algoritmos

*   **[Complejidad algorítmica](bloque_3_algoritmos_estructuras/6_complejidad.md)**: notación O y complejidades típicas.
*   **[Búsqueda, ordenamiento y medición empírica](bloque_3_algoritmos_estructuras/6B_busqueda_ordenamiento.md)** *(en construcción)*: algoritmos canónicos, contadores y *benchmarking*.

---

(apunte-bloques-ampliacion)=
## Bloques de ampliación (fuera del programa)

### Bloque A: Tipos y representación

*   **[Conversión de tipos (casts)](bloque_2_memoria/9_casts.md)**: promoción entera y conversiones implícitas y explícitas.
*   **[Localidad, AoS/SoA y representación](bloque_3_algoritmos_estructuras/6A_localidad_representacion.md)**: cómo la disposición de los datos cambia el rendimiento.

### Bloque B: Estructuras de datos lineales y pruebas

*   **[Pilas, colas y deques](bloque_3_algoritmos_estructuras/3_tad_pilas_colas.md)**: estructuras con acceso LIFO y FIFO.
*   **[Testing avanzado](bloque_3_algoritmos_estructuras/4_testing_avanzado.md)**: frameworks de pruebas y pruebas basadas en propiedades.

### Bloque C: Diseño de interfaces y C idiomático

*   **[Punteros a funciones](bloque_4_avanzados/2_punteros_funciones.md)**: callbacks y genericidad con `void *`.
*   **[C idiomático](bloque_4_avanzados/8_idiomatico.md)**: modismos del lenguaje y refactorización segura.
*   **[Diseño de APIs](bloque_4_avanzados/9_api_diseno.md)**: interfaces cohesivas y seguras.
*   **[Ingeniería de APIs](bloque_4_avanzados/10_api_ingenieria.md)**: versionado y compatibilidad.

### Bloque D: Aplicación integradora

*   **[Imágenes de mapa de bits](bloque_4_avanzados/6_bitmaps.md)**: lectura y escritura de BMP con archivos binarios, structs y bits.

### Bloque E: Programación de sistemas

*   **[Hilos](bloque_4_avanzados/11_hilos.md)**: `pthreads` y sincronización.
*   **[Sockets](bloque_4_avanzados/12_sockets.md)**: comunicación en red cliente-servidor.

Los capítulos marcados *(en construcción)* son esqueletos con el punteo de lo que
falta desarrollar para cubrir el programa.

Los archivos conservan su carpeta y su nombre históricos (`bloque_1_fundamentos/…`):
así no cambian las direcciones publicadas ni los enlaces desde el banco de
enunciados. El orden de lectura es el de este índice.
