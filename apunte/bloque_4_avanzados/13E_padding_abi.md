---
title: 'Alineamiento, padding y empaquetado'
short_title: 'Padding y empaquetado'
subtitle: 'Layout de un struct, alineamiento, empaquetado (packing) y dependencia del ABI'
---

> **Público**: Estudiantes de Programación Estructurada.
>
> **Prerrequisitos**: [estructuras y tipos compuestos](../bloque_2_memoria/7_estructuras.md) y macro `offsetof`.
>
> **Objetivos**:
> 1. Calcular analíticamente y predecir el layout en memoria de un `struct` en arquitecturas de 32 y 64 bits.
> 2. Reordenar los campos de una estructura para minimizar el relleno (*padding*) y optimizar el consumo espacial.
> 3. Evaluar los riesgos de rendimiento y comportamiento indefinido derivados del empaquetado forzado (*packing*).
>
> **Comprobación de salida**: dado un `struct` con campos desordenados, calculá analíticamente su `sizeof` y los `offsetof` de cada miembro, reordenalos de mayor a menor alineamiento y demostrá mediante un programa en C el porcentaje exacto de memoria ahorrado.

(capitulo-padding-empaquetado)=
# Alineamiento, padding y empaquetado

```c
#include <stdio.h>
#include <stddef.h>
#include <stdint.h>

// Estructura desordenada: genera padding intermedio y final
struct RegistroDesordenado {
    char a;       // 1 byte
    // 7 bytes de padding intermedio
    uint64_t b;   // 8 bytes
    char c;       // 1 byte
    // 7 bytes de padding final
}; // Total: 24 bytes

// Estructura reordenada de mayor a menor alineamiento
struct RegistroOptimizado {
    uint64_t b;   // 8 bytes
    char a;       // 1 byte
    char c;       // 1 byte
    // 6 bytes de padding final
}; // Total: 16 bytes

int main(void) {
    printf("Tamaño desordenado: %zu bytes\n", sizeof(struct RegistroDesordenado));
    printf("Tamaño optimizado:   %zu bytes\n", sizeof(struct RegistroOptimizado));
    printf("Offset campo 'b' en desordenado: %zu\n", offsetof(struct RegistroDesordenado, b));
    return 0;
}
```

Al compilar con `gcc -std=c11 -Wall -Wextra main.c -o main` y ejecutar `./main`, la salida observada es:

```text
Tamaño desordenado: 24 bytes
Tamaño optimizado:   16 bytes
Offset campo 'b' en desordenado: 8
```

---

## Introducción y principios de alineamiento

En los cursos introductorios de programación se asume con frecuencia que el tamaño en memoria de una estructura compuesta equivale a la suma matemática directa del tamaño de cada uno de sus campos individuales:

$$\text{sizeof}(\text{struct}) \stackrel{?}{=} \sum_{i} \text{sizeof}(\text{campo}_i)$$

En el lenguaje C real y en la arquitectura de las computadoras modernas, **esta igualdad es casi siempre falsa**.

El estándar de C (ISO/IEC 9899 §6.7.2.1) establece taxativamente dos garantías:
1. Los miembros de una estructura se almacenan en memoria en el **orden secuencial estricto** en que fueron declarados.
2. La dirección de memoria del primer miembro de la estructura coincide con la dirección del propio `struct` (es decir, el offset del primer campo es siempre `0`).

Sin embargo, el estándar **no garantiza** que los campos se encuentren contiguos sin espacios intermedios. El compilador tiene la potestad de insertar bytes de relleno invisibles —denominados **padding**— tanto entre campos contiguos como al final de la estructura, para satisfacer los requerimientos de **alineamiento del hardware**.

---

## Alineamiento

Un procesador digital no lee la memoria byte por byte de forma aislada. La interfaz física entre la CPU y la memoria principal (el bus de datos del controlador de memoria y la jerarquía de memorias caché L1/L2/L3) opera transfiriendo bloques de datos de tamaño fijo: palabras de 32 bits (4 bytes), 64 bits (8 bytes) o líneas de caché enteras (típicamente 64 bytes).

### Requerimientos de hardware

Se dice que un dato de tamaño $n$ se encuentra **alineado naturalmente** si su dirección física de memoria en bytes es un múltiplo entero exacto de su propio tamaño o de su alineamiento requerido:

$$\text{Dirección} \pmod n = 0$$

* Si un entero de 4 bytes (`uint32_t`) se ubica en la dirección `0x1004`, el acceso está alineado ($0x1004 \pmod 4 = 0$). El procesador lo recupera en un único ciclo de bus.
* Si el mismo entero se ubicara en la dirección desalineada `0x1001`, la palabra de 4 bytes cruza la frontera de dos bloques del bus de memoria. El microprocesador debe ejecutar dos lecturas de memoria consecutivas, aplicar operaciones de enmascaramiento y desplazamiento de bits a nivel microarquitectónico y ensamblar el valor en el registro de destino, reduciendo drásticamente el rendimiento.
* En arquitecturas más estrictas (como microcontroladores ARM Cortex-M0 o procesadores SPARC y RISC-V sin emulación de accesos desalineados), un acceso desalineado produce una trampa de hardware que el sistema operativo traduce como una señal `SIGBUS` (*bus error*), abortando el programa de inmediato.

### Alineamiento en C11: `alignof` y `_Alignas`

A partir de **C11**, el lenguaje formalizó el manejo de alineamiento mediante el operador `_Alignof` y el especificador `_Alignas`, disponibles con sintaxis idiomática a través de la cabecera estándar `<stdalign.h>`:

* `alignof(tipo)`: Devuelve el requerimiento de alineamiento en bytes del tipo de dato indicado.
* `alignas(N)`: Exige al compilador que alinee una variable o miembro a una frontera de $N$ bytes (siendo $N$ una potencia de dos).

#### Alineamiento natural por tipo primitivo en arquitecturas x86-64 (Linux / SysV ABI)

| Tipo en C | Tamaño en bytes (`sizeof`) | Alineamiento requerido (`alignof`) | Restricción de dirección de memoria |
| :--- | :---: | :---: | :--- |
| `char`, `int8_t`, `uint8_t` | 1 | 1 | Cualquier dirección |
| `short`, `int16_t` | 2 | 2 | Múltiplo de 2 (último bit binario en 0) |
| `int`, `int32_t`, `float` | 4 | 4 | Múltiplo de 4 (últimos 2 bits en 00) |
| `long`, `int64_t`, `double` | 8 | 8 | Múltiplo de 8 (últimos 3 bits en 000) |
| Punteros (`void *`, `char *`) | 8 | 8 | Múltiplo de 8 |
| `long double` | 16 | 16 | Múltiplo de 16 |

---

## Padding

El compilador aplica dos clases de relleno para preservar el alineamiento natural de cada campo:

### 1. Padding intermedio

Cuando se declara un campo cuyo requerimiento de alineamiento $A$ es mayor que la posición actual en bytes dentro de la estructura, el compilador saltea bytes sin utilizar hasta alcanzar el siguiente múltiplo de $A$:

```c
struct EjemploIntermedio {
    char c;     // Offset 0 (tamaño 1). Próximo offset disponible: 1.
    // 3 bytes de padding intermedio insertados aquí
    int i;      // Requiere alineamiento a 4 bytes. Se ubica en offset 4.
};
```

### 2. Padding final y tamaño total de la estructura

La regla fundamental de cierre impone que:

$$\text{sizeof}(\text{struct}) \equiv 0 \pmod{\max_i(\text{alignof}(\text{campo}_i))}$$

El tamaño total de una estructura es **siempre un múltiplo entero del mayor alineamiento de cualquiera de sus miembros**.

#### ¿Por qué es obligatorio el padding final?

Considerá qué ocurriría al declarar un arreglo contiguo de estructuras:

```c
struct EjemploIntermedio lista[2];
```

Por definición del estándar C, los elementos de un arreglo están indexados de forma contigua en memoria:

$$\text{Dirección}(\text{lista}[1]) = \text{Dirección}(\text{lista}[0]) + \text{sizeof}(\text{struct EjemploIntermedio})$$

Si la estructura terminara en el byte 8 (`c` + 3 bytes padding + `i` = 8 bytes), el siguiente elemento `lista[1]` comenzaría en el offset 8, manteniendo el campo `lista[1].i` alineado en $8 + 4 = 12$ (múltiplo de 4). Si el compilador no agregara padding final cuando corresponde, los miembros del segundo elemento del arreglo quedarían desalineados.

### Medición de offsets con `offsetof`

La macro estándar `offsetof(tipo_struct, miembro)` definida en `<stddef.h>` devuelve la cantidad exacta de bytes que separan el inicio de la estructura del miembro especificado:

```c
#include <stdio.h>
#include <stddef.h>

struct Paquete {
    char id;        // offset 0
    short codigo;   // offset 2 (1 byte de padding tras 'id')
    int valor;      // offset 4
};

int main(void) {
    printf("Offset id:     %zu\n", offsetof(struct Paquete, id));
    printf("Offset codigo: %zu\n", offsetof(struct Paquete, codigo));
    printf("Offset valor:  %zu\n", offsetof(struct Paquete, valor));
    printf("Sizeof struct: %zu\n", sizeof(struct Paquete)); // 8 bytes
    return 0;
}
```

### Técnica de optimización: reordenamiento por alineamiento decreciente

Para reducir o eliminar el padding intermedio, la regla de oro consiste en ordenar los campos de la estructura **de mayor a menor requerimiento de alineamiento** (por ejemplo: primero punteros y `uint64_t`, luego `uint32_t`, luego `uint16_t` y finalmente `char` o arreglos de bytes):

```c
// ❌ Desordenado: 32 bytes en x86-64 (15 bytes útiles + 17 bytes de padding)
struct SensorDesperdicio {
    char tipo;          // 1 byte  + 7 padding
    double lectura;     // 8 bytes
    char activo;        // 1 byte  + 3 padding
    int identificador;  // 4 bytes
    char alerta;        // 1 byte  + 7 padding
};

// ✅ Optimizado: 16 bytes en x86-64 (15 bytes útiles + 1 byte de padding)
struct SensorEficiente {
    double lectura;     // 8 bytes (offset 0)
    int identificador;  // 4 bytes (offset 8)
    char tipo;          // 1 byte  (offset 12)
    char activo;        // 1 byte  (offset 13)
    char alerta;        // 1 byte  (offset 14)
    // 1 byte de padding final para redondear a múltiplo de 8 -> total 16 bytes!
};
```

La disposición que calcula gcc para cada versión muestra dónde va cada byte de relleno:

:::{dibu}
:label: fig-padding-reordenamiento
:caption: Disposición en x86-64 de las dos versiones del sensor: los mismos 15 bytes útiles ocupan 32 bytes en el orden original y 16 al ordenar por alineamiento decreciente.

- type: struct
  title: "Campos en el orden declarado: 17 bytes de relleno"
  name: struct SensorDesperdicio
  fields: ["char tipo", "double lectura", "char activo", "int identificador", "char alerta"]
- type: struct
  title: "Campos por alineamiento decreciente: 1 byte de relleno"
  name: struct SensorEficiente
  fields: ["double lectura", "int identificador", "char tipo", "char activo", "char alerta"]
:::
<!-- {dibu} fig-padding-reordenamiento -->

¡Simplemente reordenando miembros, la estructura pasó de 32 bytes a 16 bytes, reduciendo el consumo de memoria en un 50%! En una colección de 10 millones de lecturas de sensores, esta refactorización ahorra 160 MB de memoria RAM y mejora drásticamente el rendimiento de la memoria caché.

---

## Empaquetado (packing)

En situaciones específicas (como procesar cabeceras de protocolos de red binarios o leer estructuras fijas desde archivos en disco), es necesario eliminar todo el padding para que los campos del `struct` coincidan exactamente con la disposición física de los datos externos.

### Directivas de empaquetado del compilador

El estándar ISO C no define una palabra clave universal para empaquetar, pero los compiladores industriales proporcionan extensiones maduras:

1. **Atributo `packed` de GCC y Clang**:
   ```c
   struct __attribute__((packed)) CabeceraRed {
       uint8_t version;
       uint32_t ip_origen;
       uint16_t puerto;
   }; // sizeof = 1 + 4 + 2 = 7 bytes exactos, sin padding
   ```
2. **Directiva `#pragma pack` (MSVC / GCC / Clang)**:
   ```c
   #pragma pack(push, 1)
   struct CabeceraArchivo {
       uint8_t tipo;
       uint32_t tamano;
   };
   #pragma pack(pop)
   ```

### Costos y riesgos críticos del empaquetado

El uso del empaquetado forzado conlleva riesgos significativos:

1. **Penalización severa de rendimiento**: En procesadores modernos, acceder a campos empaquetados desalineados puede requerir instrucciones de ensamblador adicionales.
2. **Excepciones de hardware (*crash*)**: En arquitecturas embebidas estrictas, desreferenciar un campo empaquetado provoca un fallo inmediato.
3. **Punteros a miembros empaquetados**: Obtener la dirección de memoria de un miembro empaquetado desalineado genera comportamiento indefinido:
   ```c
   struct __attribute__((packed)) Datos {
       char c;
       int valor;
   };

   struct Datos d;
   // ❌ Peligro: 'p' recibe una dirección desalineada (offset 1)
   // GCC emite: warning: taking address of packed member of 'struct Datos' may result in an unaligned pointer value
   int *p = &d.valor;
   *p = 42; // Comportamiento indefinido en arquitecturas estrictas
   ```

### Campos de bits (*bitfields*) como alternativa

Cuando se requiere empaquetar banderas booleanas de un bit o números de rango reducido dentro de una palabra, el estándar C ofrece **campos de bits**:

```c
struct EstadoDispositivo {
    unsigned int encendido  : 1; // 1 bit (0 o 1)
    unsigned int modo_bajo  : 1; // 1 bit
    unsigned int canal      : 4; // 4 bits (valores de 0 a 15)
    unsigned int error_code : 6; // 6 bits (valores de 0 a 63)
}; // El compilador empaqueta los 12 bits dentro de una sola palabra entera (4 bytes)
```

### Uniones (`union`) y variantes etiquetadas (*tagged unions*)

Una unión en C (`union`) es un tipo compuesto donde **todos sus miembros comparten la misma región de memoria inicial**. A diferencia de un `struct` (cuyo tamaño es la suma de los tamaños de sus miembros más el *padding*), el tamaño de un `union` es igual al tamaño de su miembro más grande, redondeado al múltiplo de su requisito de alineamiento más restrictivo:

```c
union RegistroHardware {
    uint32_t palabra_completa; // 4 bytes (offset 0)
    uint16_t mitades[2];       // 4 bytes (offset 0 y 2)
    uint8_t  bytes[4];         // 4 bytes (offset 0, 1, 2 y 3)
};
```

#### Variantes etiquetadas (*Tagged Unions*)

En sistemas de software idiomáticos en C, las uniones se utilizan predominantemente para construir tipos suma algebraicos mediante una estructura que encapsula un discriminador (`enum`) junto con la unión de las variantes:

```c
typedef enum {
    VALOR_ENTERO,
    VALOR_FLOTANTE,
    VALOR_CADENA
} TipoValor;

typedef struct {
    TipoValor tipo; // Discriminador o etiqueta
    union {
        int64_t     entero;
        double      flotante;
        const char *cadena;
    } contenido;
} DatoPolimorfico;

void procesar_dato(const DatoPolimorfico *d) {
    switch (d->tipo) {
        case VALOR_ENTERO:
            printf("Entero: %ld\n", d->contenido.entero);
            break;
        case VALOR_FLOTANTE:
            printf("Flotante: %lf\n", d->contenido.flotante);
            break;
        case VALOR_CADENA:
            printf("Cadena: %s\n", d->contenido.cadena);
            break;
    }
}
```

> **Advertencia de portabilidad**: En C11 estándar, leer un miembro de la unión distinto al último escrito (*type-punning*) está permitido por la especificación para inspección de representación de bits, pero sus resultados dependen del *endianness* y la representación binaria subyacente de la plataforma. Para serialización o intercambio entre máquinas heterogéneas, la unión debe desarmarse campo a campo con tipos de ancho fijo.

---

## ABI y portabilidad

La **ABI** (*Application Binary Interface*) es la especificación que determina la representación de bajo nivel de los programas para una arquitectura y sistema operativo determinados. La ABI define el tamaño exacto de cada tipo primitivo, el alineamiento exigido, el orden de paso de argumentos en registros de la CPU y la convención de llamadas.

### El modelo de datos y la ilusión de portabilidad

| Tipo en C | Linux / macOS x86-64 (LP64) | Windows x86-64 (LLP64) | Sistemas 32 bits (ILP32) |
| :--- | :---: | :---: | :---: |
| `int` | 4 bytes | 4 bytes | 4 bytes |
| `long` | **8 bytes** | **4 bytes** | **4 bytes** |
| Punteros | 8 bytes | 8 bytes | 4 bytes |

Considerá la siguiente estructura:

```c
struct MensajeTransaccional {
    long id;
    void *payload;
};
```

* En **Linux x86-64**: `sizeof(long)` es 8 y el puntero es 8. Tamaño total: **16 bytes**.
* En **Windows x86-64**: `sizeof(long)` es 4 y el puntero es 8. Con 4 bytes de padding intermedio, el tamaño total es **16 bytes**, pero el offset de `payload` cambia si hay campos subsecuentes.
* En **Linux x86 (32 bits)**: Ambos son de 4 bytes. Tamaño total: **8 bytes**.

### Regla de oro: prohibición del volcado crudo de structs

> **Principio de seguridad y portabilidad:**
> **NUNCA** guardes en disco ni envíes por la red una estructura mediante un volcado crudo de memoria:
> ```c
> // ❌ Antipatrón crítico: no portable y peligroso
> fwrite(&mi_registro, sizeof(mi_registro), 1, archivo);
> ```
> Si el archivo es leído por un binario compilado con otro compilador, otro nivel de optimización o en otro sistema operativo, el padding diferirá y los datos se interpretarán como basura corrupta.

**La solución correcta**: Serializar campo por campo utilizando tipos de ancho explícito de `<stdint.h>` (`int32_t`, `uint64_t`), codificando siempre en un orden de bytes unívoco (*endianness*, típicamente *network byte order* / big-endian o little-endian estándar).

---

## Ejercicios de Autoevaluación

### Ejercicio 1: Deducción analítica de layout de structs

Dadas las siguientes definiciones en un sistema Linux x86-64:

```c
struct TipoA {
    char x;
    short y;
    int z;
};

struct TipoB {
    int a;
    char b;
    double c;
};

struct TipoC {
    char p;
    char q;
    char r;
};
```

1. Calculá a mano el offset de cada campo, el padding intermedio, el padding final y el `sizeof` total de cada estructura.
2. Escribí un programa en C con `offsetof` y `sizeof` para corroborar tus cálculos.

#### Solución comentada

* **`struct TipoA`**:
  * `x`: offset 0 (1B).
  * 1 byte de padding intermedio para alinear `y` (`short` requiere múltiplo de 2).
  * `y`: offset 2 (2B).
  * `z`: offset 4 (4B, ya alineado a múltiplo de 4).
  * Mayor alineamiento: 4 (`int`). Tamaño acumulado: 8. Como 8 es múltiplo de 4, padding final = 0.
  * **`sizeof(struct TipoA) = 8 bytes`**.
* **`struct TipoB`**:
  * `a`: offset 0 (4B).
  * `b`: offset 4 (1B).
  * 3 bytes de padding intermedio para alinear `c` (`double` requiere múltiplo de 8).
  * `c`: offset 8 (8B).
  * Mayor alineamiento: 8 (`double`). Tamaño acumulado: 16. Padding final = 0.
  * **`sizeof(struct TipoB) = 16 bytes`**.
* **`struct TipoC`**:
  * `p`: offset 0 (1B).
  * `q`: offset 1 (1B).
  * `r`: offset 2 (1B).
  * Mayor alineamiento: 1. Tamaño acumulado: 3. Padding final = 0.
  * **`sizeof(struct TipoC) = 3 bytes`**.

---

### Ejercicio 2: Medición del impacto de memoria en arreglos masivos

Escribí un programa que aloje en memoria dinámica dos arreglos de 1.000.000 de elementos:
* Arreglo 1: `struct SensorDesperdicio` (definido previamente, 32 bytes).
* Arreglo 2: `struct SensorEficiente` (reordenado, 16 bytes).

Calculá la diferencia de consumo de memoria RAM en megabytes.

#### Solución comentada

```{code-block} c
:class: dropdown
#include <stdio.h>
#include <stdlib.h>

struct SensorDesperdicio {
    char tipo;
    double lectura;
    char activo;
    int identificador;
    char alerta;
};

struct SensorEficiente {
    double lectura;
    int identificador;
    char tipo;
    char activo;
    char alerta;
};

#define CANTIDAD 1000000UL

int main(void) {
    size_t mem_desperdicio = CANTIDAD * sizeof(struct SensorDesperdicio);
    size_t mem_eficiente   = CANTIDAD * sizeof(struct SensorEficiente);

    printf("Memoria consumida (Desperdicio): %.2f MB\n", (double)mem_desperdicio / (1024.0 * 1024.0));
    printf("Memoria consumida (Eficiente):   %.2f MB\n", (double)mem_eficiente / (1024.0 * 1024.0));
    printf("Ahorro neto:                     %.2f MB (%.1f%%)\n",
           (double)(mem_desperdicio - mem_eficiente) / (1024.0 * 1024.0),
           100.0 * (1.0 - (double)mem_eficiente / (double)mem_desperdicio));

    return 0;
}
```

Salida producida:
```text
Memoria consumida (Desperdicio): 30.52 MB
Memoria consumida (Eficiente):   15.26 MB
Ahorro neto:                     15.26 MB (50.0%)
```

---

## Glosario

* **Alineamiento (*alignment*)**: Restricción impuesta por la microarquitectura de la CPU que exige que la dirección de memoria de un dato de tamaño $n$ sea divisible por $n$.
* **Relleno (*padding*)**: Bytes sin significado lógico insertados por el compilador entre miembros de una estructura o al final de la misma para cumplir los requisitos de alineamiento.
* **Empaquetado (*packing*)**: Instrucción al compilador para suprimir el padding en una estructura, forzando una disposición física contigua al costo de potenciales penalizaciones de rendimiento o fallos de bus.
* **ABI (*Application Binary Interface*)**: Convención a nivel binario que estandariza la representación de datos, registros, pasos de parámetros y convenciones de enlace para un sistema operativo y arquitectura específicos.
* **`offsetof`**: Macro estándar de C que determina en tiempo de compilación el desplazamiento en bytes de un miembro específico respecto al origen de su estructura.
* **`alignof`**: Operador estándar (C11) que reporta el alineamiento requerido por un tipo de dato.

---

## Síntesis y Resumen

| Situación de diseño | Decisión técnica recomendada | Justificación causal |
| :--- | :--- | :--- |
| **Diseño general de structs** | Reordenar miembros de mayor a menor alineamiento | Elimina padding intermedio y reduce el footprint de memoria sin costo de CPU. |
| **Cabeceras de red o archivos binarios**| Empaquetar con `packed` o serializar campo por campo | La disposición de los bytes debe coincidir con el protocolo externo exacto. |
| **Persistencia a largo plazo** | Nunca volcar `struct` con `fwrite`; serializar campos fijos | El padding y el tamaño de los tipos varían entre compiladores, sistemas y arquitecturas. |
| **Acceso a miembros empaquetados** | Copiar el valor a una variable local antes de desreferenciar | Evita emitir accesos desalineados que degradan rendimiento o causan `SIGBUS`. |
