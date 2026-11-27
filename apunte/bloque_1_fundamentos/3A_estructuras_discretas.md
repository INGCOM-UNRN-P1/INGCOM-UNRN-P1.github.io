---
title: Lógica booleana y estructuras discretas en C
short_title: 'Estructuras discretas'
subtitle: 'Álgebra de Boole, operadores lógicos y de bits, y conjuntos representados con bits'
---

> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).
>
> **Prerrequisitos**: tipos enteros, operadores aritméticos de C y [lógica proposicional](../../guias/proposicional.md).
>
> **Objetivos**:
> 1. Traducir proposiciones lógicas a expresiones idiomáticas en C y simplificarlas mediante las leyes del álgebra de Boole.
> 2. Proteger desreferencias de memoria y divisiones mediante la evaluación en cortocircuito.
> 3. Representar conjuntos finitos y emular compuertas digitales utilizando operadores a nivel de bits.
>
> **Comprobación de salida**: simplificá mediante las leyes de De Morgan una condición compuesta de guarda y verificá con una tabla de verdad generada por un programa en C que ambas expresiones resultan idénticas para todas sus combinaciones.

(capitulo-estructuras-discretas)=
# Lógica booleana y estructuras discretas en C

```c
#include <stdio.h>
#include <stdbool.h>
#include <stdint.h>

// Ejemplo mínimo: comprobación de pertenencia en un conjunto de permisos con bits
#define PERM_LEER     (1U << 0) // Bit 0: 0001 (1)
#define PERM_ESCRIBIR (1U << 1) // Bit 1: 0010 (2)
#define PERM_EJECUTAR (1U << 2) // Bit 2: 0100 (4)

int main(void) {
    uint8_t mis_permisos = PERM_LEER | PERM_EJECUTAR; // 0101 (5)
    bool puede_escribir = (mis_permisos & PERM_ESCRIBIR) != 0;

    printf("¿Puede escribir?: %s\n", puede_escribir ? "Sí" : "No");
    return 0;
}
```

Al compilar con `gcc -Wall -Wextra -std=c11 main.c -o main` y ejecutar `./main`, la salida esperada es:

```text
¿Puede escribir?: No
```

---

## Introducción

En ciencias de la computación, las **estructuras discretas** son modelos matemáticos basados en conjuntos finitos o numerables, sin elementos continuos o infinitesimales. A diferencia del cálculo tradicional que opera con números reales y curvas suaves, el procesamiento digital trabaja con estados definidos: niveles de tensión altos o bajos, compuertas lógicas abiertas o cerradas, posiciones de memoria indexadas y enteros con precisión finita.

En el lenguaje C, el control de flujo y la representación interna de datos dependen íntegramente de la lógica discreta. Las sentencias de ramificación (`if`, `switch`) y los bucles (`while`, `for`) toman decisiones a partir de condiciones booleanas. Comprender las leyes formales que rigen estas condiciones te permite escribir código más legible, evitar redundancias y descartar ramas inalcanzables.

### El concepto de verdad en C

Históricamente, en C clásico (C89/C90) no existía un tipo primitivo para representar valores booleanos. La regla semántica del lenguaje es directa y determinante:

* **Falso**: se representa exactamente por el valor numérico `0` (o el puntero nulo `NULL`).
* **Verdadero**: se representa por **cualquier valor distinto de cero** (tanto positivos como negativos, como `1`, `-1` o `42`).

A partir del estándar **C99** e interoperable en **C11**, el lenguaje introdujo formalmente el tipo booleano nativo `_Bool` y la cabecera estándar `<stdbool.h>`, la cual define tres alias canónicos:

* `bool`: macro que expande al tipo primitivo `_Bool`.
* `true`: macro que expande a la constante entera `1`.
* `false`: macro que expande a la constante entera `0`.

El tipo `_Bool` posee una propiedad semántica fundamental: cualquier valor no nulo asignado a una variable `_Bool` se convierte automáticamente a `1`.

```c
#include <stdio.h>
#include <stdbool.h>

int main(void) {
    bool activo = -5; // Cualquier número != 0 se normaliza a 1 (true)
    printf("Valor de activo: %d\n", activo); // Imprime 1
    return 0;
}
```

---

## Álgebra de Boole

El álgebra de Boole es la estructura algebraica que modela formalmente las operaciones lógicas sobre el conjunto binario $\{0, 1\}$ (o $\{\text{falso}, \text{verdadero}\}$). Toda condición de guarda en tu código constituye una función booleana.

### Operaciones fundamentales y tablas de verdad

Existen tres operaciones esenciales:

1. **Conjunción (AND)**: denotada matemáticamente por $A \land B$. Es verdadera únicamente si tanto $A$ como $B$ son verdaderos.
2. **Disyunción (OR)**: denotada por $A \lor B$. Es verdadera si al menos uno de los operandos es verdadero.
3. **Negación (NOT)**: denotada por $\neg A$ o $\bar{A}$. Invierte el valor de verdad.

| $A$ | $B$ | Conjunción ($A \land B$) | Disyunción ($A \lor B$) | Negación ($\neg A$) |
| :---: | :---: | :---: | :---: | :---: |
| 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 |
| 1 | 0 | 0 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 |

### Leyes algebraicas fundamentales

Para simplificar condiciones y razonar sobre invariantes de control, aplicamos las siguientes propiedades algebraicas:

* **Conmutatividad**:
  $$A \land B = B \land A \quad\text{y}\quad A \lor B = B \lor A$$
* **Asociatividad**:
  $$(A \land B) \land C = A \land (B \land C) \quad\text{y}\quad (A \lor B) \lor C = A \lor (B \lor C)$$
* **Distributividad**:
  $$A \land (B \lor C) = (A \land B) \lor (A \land C)$$
  $$A \lor (B \land C) = (A \lor B) \land (A \lor C)$$
* **Identidad (Neutros)**:
  $$A \land 1 = A \quad\text{y}\quad A \lor 0 = A$$
* **Dominación (Absorción de nulos)**:
  $$A \land 0 = 0 \quad\text{y}\quad A \lor 1 = 1$$
* **Complemento**:
  $$A \land \neg A = 0 \quad\text{y}\quad A \lor \neg A = 1$$
* **Involución (Doble negación)**:
  $$\neg(\neg A) = A$$
* **Leyes de De Morgan**:
  $$\neg(A \land B) = \neg A \lor \neg B$$
  $$\neg(A \lor B) = \neg A \land \neg B$$

Una forma directa de convencerse de que una ley vale es comparar las columnas de su tabla de verdad. Las columnas intermedias muestran cada subexpresión:

:::{dibu}
:label: fig-de-morgan-tabla
:caption: Tabla de verdad que verifica la primera ley de De Morgan: las dos últimas columnas coinciden en las cuatro combinaciones.

type: truth_table
title: "Ley de De Morgan: ¬(A ∧ B) = ¬A ∨ ¬B"
outputs:
  - { name: "¬(A·B)", expr: "!(A·B)" }
  - { name: "¬A+¬B", expr: "!A + !B" }
steps: true
index: false
notation: neg
:::
<!-- {dibu} fig-de-morgan-tabla -->

### Simplificación de condiciones en `if` y `while`

Las leyes de De Morgan son críticas para refactorizar sentencias condicionales confusas o negadas en la práctica.

Considerá la siguiente validación de rango de edad y estado de registro:

```c
// ❌ Condición compleja con negación externa difícil de interpretar mentalmente
if (!(edad >= 18 && esta_registrado)) {
    denegar_acceso();
}
```

Aplicando la primera ley de De Morgan $\neg(A \land B) \equiv \neg A \lor \neg B$:

$$\neg(\text{edad} \ge 18 \land \text{esta\_registrado}) \equiv \neg(\text{edad} \ge 18) \lor \neg(\text{esta\_registrado})$$
$$\equiv (\text{edad} < 18) \lor (!\text{esta\_registrado})$$

```c
// ✅ Condición simplificada directamente legible
if (edad < 18 || !esta_registrado) {
    denegar_acceso();
}
```

Ambas versiones son formalmente equivalentes, pero la segunda expone las causas directas de rechazo de forma inmediata.

---

## Operadores lógicos de C

En el lenguaje C existen tres operadores lógicos aplicables sobre expresiones escalares:

* `&&` : Conjunción lógica (AND).
* `||` : Disyunción lógica (OR).
* `!`  : Negación lógica (NOT).

### Evaluación en cortocircuito (*short-circuit evaluation*)

Una regla crítica impuesta por el estándar C (ISO/IEC 9899 §6.5.13 y §6.5.14) es que los operadores `&&` y `||` garantizan un **punto de secuencia** (*sequence point*) entre la evaluación del operando izquierdo y el derecho, procesándose estrictamente de izquierda a derecha:

1. **En `A && B`**: Si la expresión $A$ evalúa a `0` (falso), la condición global es indefectiblemente falsa. El compilador **no evalúa** la expresión $B$.
2. **En `A || B`**: Si la expresión $A$ evalúa a un valor distinto de cero (verdadero), la condición global ya es verdadera. El compilador **no evalúa** la expresión $B$.

### Guardas con cortocircuito

El cortocircuito permite implementar **guardas de seguridad**, evitando fallos catastróficos como violaciones de segmento (*segmentation fault*) o divisiones por cero.

```c
// ✅ El puntero se valida antes de acceder a la estructura
if (nodo != NULL && nodo->valor > 0) {
    procesar(nodo);
}
```

Si `nodo == NULL`, la primera condición evalúa a falso y la segunda `nodo->valor > 0` jamás se ejecuta. Si el orden fuera inverso (`nodo->valor > 0 && nodo != NULL`), el programa desreferenciaría un puntero nulo antes de verificarlo, provocando una caída inmediata.

De forma análoga, para operaciones aritméticas:

```c
// ✅ Guarda contra división por cero
if (denominador != 0 && (numerador / denominador) > umbral) {
    aplicar_filtro();
}
```

### Errores comunes: operador bit a bit vs. lógico y asignación en condición

Existen dos errores de tipeo clásicos que introducen defectos lógicos silenciosos:

```c
// ❌ Error 1: Usar operador de bits '&' en lugar de lógico '&&'
// No hay garantía de cortocircuito; si ptr es NULL se evalúa ptr->val (SIGSEGV)
if (ptr != NULL & ptr->val == 10) { ... }

// ❌ Error 2: Confundir operador de igualdad '==' con asignación '='
// Asigna 0 a la variable 'intentos' y evalúa a falso siempre
if (intentos = 0) { ... }

// ✅ Sintaxis correcta
if (ptr != NULL && ptr->val == 10) { ... }
if (intentos == 0) { ... }
```

---

## De la lógica a los bits

Los números enteros almacenados en los registros del microprocesador están formados por palabras binarias (generalmente de 8, 16, 32 o 64 bits). Los **operadores a nivel de bits** aplican las operaciones del álgebra de Boole de manera independiente y en paralelo sobre cada una de las posiciones de bit correspondientes.

### Operadores a nivel de bits en C

* `&` : AND bit a bit.
* `|` : OR bit a bit.
* `^` : XOR (OR exclusivo: 1 si los bits son distintos, 0 si son iguales).
* `~` : NOT bit a bit (complemento a uno: invierte cada bit).
* `<<`: Desplazamiento a la izquierda (*shift left*).
* `>>`: Desplazamiento a la derecha (*shift right*).

### Emulación de compuertas y un semisumador digital

En la electrónica digital, un **semisumador** (*half adder*) es un circuito que suma dos dígitos binarios de un solo bit ($A$ y $B$) generando un bit de suma ($S$) y un bit de acarreo ($C$). La suma corresponde exactamente a la operación XOR, mientras que el acarreo responde a la operación AND:

$$S = A \oplus B \quad\text{y}\quad C = A \land B$$

:::{dibu}
:label: fig-semisumador-circuito
:caption: Circuito combinacional del semisumador: la salida de suma $S$ implementa $A \oplus B$ y el acarreo $C$ implementa $A \land B$.

- type: logic_circuit
  title: "Suma S = A ⊕ B"
  expr: "(A · !B) + (!A · B)"
- type: logic_circuit
  title: "Acarreo C = A · B"
  expr: "A · B"
:::
<!-- {dibu} fig-semisumador-circuito -->

Podemos emular este circuito combinacional directamente en C:

```c
#include <stdio.h>
#include <stdint.h>

void half_adder(uint8_t a, uint8_t b, uint8_t *sum, uint8_t *carry) {
    *sum = a ^ b;   // Suma sin acarreo (XOR)
    *carry = a & b; // Acarreo resultante (AND)
}

int main(void) {
    uint8_t a = 1, b = 1;
    uint8_t suma, acarreo;

    half_adder(a, b, &suma, &acarreo);
    printf("Suma: %u, Acarreo: %u\n", suma, acarreo); // Suma: 0, Acarreo: 1 (1 + 1 = 10_2)
    return 0;
}
```

### Máscaras y desplazamientos

Una **máscara de bits** es un patrón binario diseñado para seleccionar, modificar o aislar bits individuales dentro de una palabra. Combinada con los operadores de desplazamiento, permite manipular registros de hardware y protocolos de red con precisión absoluta:

```c
#include <stdint.h>

// Definimos la posición a inspeccionar (bit n, de 0 a 31)
#define BIT_POS 3

uint32_t registro = 0x00000000;

// 1. Encender (set) el bit n: OR con máscara (1 << n)
registro |= (1U << BIT_POS); // Bit 3 queda en 1

// 2. Consultar si el bit n está encendido: AND con máscara
if ((registro & (1U << BIT_POS)) != 0) {
    // El bit está activo
}

// 3. Alternar (toggle) el bit n: XOR con máscara
registro ^= (1U << BIT_POS); // Bit 3 vuelve a 0

// 4. Apagar (clear) el bit n: AND con el complemento de la máscara
registro &= ~(1U << BIT_POS); // Bit 3 forzado a 0
```

---

## Conjuntos representados con bits

En matemáticas discretas, un conjunto $S \subseteq U$ sobre un universo finito y ordenado $U = \{u_0, u_1, \dots, u_{n-1}\}$ puede identificarse de forma biyectiva mediante su **función característica**:

$$\chi_S(u_i) = \begin{cases} 1 & \text{si } u_i \in S \\ 0 & \text{si } u_i \notin S \end{cases}$$

Si el universo cuenta con a lo sumo 64 elementos, podemos mapear la función característica directamente sobre los bits de un entero `uint64_t`. Cada bit en la posición $i$ indica la presencia o ausencia del elemento $u_i$.

### Álgebra de conjuntos y operaciones bit a bit

Las operaciones clásicas sobre conjuntos se reducen a una sola instrucción de máquina de alta eficiencia:

* **Unión ($A \cup B$)**: se implementa mediante `A | B`.
* **Intersección ($A \cap B$)**: se implementa mediante `A & B`.
* **Diferencia ($A \setminus B$)**: se implementa mediante `A & ~B` (elementos presentes en $A$ que no están en $B$).
* **Complemento ($\bar{A}$)**: se implementa mediante `~A` (enmascarado al universo válido).
* **Pertenencia ($x \in A$)**: se evalúa como `(A & (1ULL << x)) != 0`, con $0 \le x < 64$ en variables de 64 bits o $0 \le x < 32$ en variables de 32 bits. Si el desplazamiento es mayor o igual al ancho del tipo de dato, el comportamiento es indefinido en C (C11 §6.5.7).

:::{dibu}
:label: fig-conjuntos-venn
:caption: Operaciones de conjuntos representables bit a bit: intersección (`A & B`), unión (`A | B`) y diferencia (`A & ~B`).

- type: venn
  title: "Intersección (A & B)"
  sets: ["A", "B"]
  highlight: "A & B"
- type: venn
  title: "Unión (A | B)"
  sets: ["A", "B"]
  highlight: "A | B"
- type: venn
  title: "Diferencia (A & ~B)"
  sets: ["A", "B"]
  highlight: "A & ~B"
:::
<!-- {dibu} fig-conjuntos-venn -->

### Cardinalidad y recorrido de elementos

La **cardinalidad** de un conjunto representado con bits corresponde a la cantidad de bits encendidos (*population count* o peso de Hamming). El algoritmo de Brian Kernighan permite contar los bits en tiempo proporcional a los bits activos, eliminando el bit menos significativo en cada ciclo mediante la expresión `s &= (s - 1)`:

```c
#include <stdio.h>
#include <stdint.h>

// Calcula la cardinalidad del conjunto en tiempo O(k), donde k es la cantidad de elementos
size_t set_cardinality(uint32_t set) {
    size_t count = 0;
    while (set != 0) {
        set &= (set - 1); // Apaga el bit en 1 más a la derecha
        count++;
    }
    return count;
}

// Recorrido de los elementos del conjunto
void set_print_elements(uint32_t set) {
    printf("{ ");
    for (uint32_t i = 0; i < 32; i++) {
        if ((set & (1U << i)) != 0) {
            printf("%u ", i);
        }
    }
    printf("}\n");
}
```

---

## Relaciones y funciones finitas (ampliación)

En estructuras discretas, una **función** $f: A \to B$ entre conjuntos finitos puede representarse computacionalmente sin recurrir a expresiones analíticas mediante una **tabla de búsqueda** (*lookup table*):

```c
#include <stdint.h>

// Función discreta: f(mes) = cantidad_de_dias (año no bisiesto)
static const uint8_t DIAS_POR_MES[13] = {
    0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31
};

uint8_t dias_del_mes(uint8_t mes) {
    if (mes < 1 || mes > 12) {
        return 0; // Fuera del dominio
    }
    return DIAS_POR_MES[mes]; // Consulta en O(1)
}
```

Una **relación binaria** $R \subseteq V \times V$ sobre un conjunto finito de vértices $V = \{0, 1, \dots, N-1\}$ (como en un grafo dirigido) se modela mediante una **matriz de adyacencia booleana**:

$$M[i][j] = \begin{cases} \text{true} & \text{si } (i, j) \in R \\ \text{false} & \text{en caso contrario} \end{cases}$$

```c
#include <stdbool.h>

#define MAX_NODOS 4

bool relacion[MAX_NODOS][MAX_NODOS] = {
    {false, true,  false, false}, // 0 se relaciona con 1
    {false, false, true,  false}, // 1 se relaciona con 2
    {false, false, false, true},  // 2 se relaciona con 3
    {false, false, false, false}  // 3 no tiene aristas salientes
};

// Verificar si la relación es reflexiva: para todo i, (i, i) in R
bool es_reflexiva(const bool mat[MAX_NODOS][MAX_NODOS]) {
    for (int i = 0; i < MAX_NODOS; i++) {
        if (!mat[i][i]) {
            return false;
        }
    }
    return true;
}
```

---

## Ejercicios de Autoevaluación

### Ejercicio 1: Simplificación y verificación automática

Dada la siguiente expresión condicional compleja:

```c
bool resultado = !(!a && (b || !c));
```

1. Simplificá la expresión analíticamente aplicando leyes de De Morgan e involución.
2. Escribí un programa en C que compare ambas expresiones para las 8 combinaciones posibles de `a`, `b` y `c` e imprima si son formalmente idénticas.

#### Solución comentada

Aplicando las leyes de De Morgan:
$$\neg(\neg a \land (b \lor \neg c)) \equiv \neg(\neg a) \lor \neg(b \lor \neg c)$$
$$\equiv a \lor (\neg b \land \neg(\neg c))$$
$$\equiv a \lor (\neg b \land c)$$

```c
#include <stdio.h>
#include <stdbool.h>

int main(void) {
    bool equivalentes = true;

    printf("a b c | Original | Simplificada\n");
    printf("------+----------+-------------\n");
    for (int a = 0; a <= 1; a++) {
        for (int b = 0; b <= 1; b++) {
            for (int c = 0; c <= 1; c++) {
                bool orig = !(!a && (b || !c));
                bool simp = a || (!b && c);
                printf("%d %d %d |    %d     |      %d\n", a, b, c, orig, simp);
                if (orig != simp) {
                    equivalentes = false;
                }
            }
        }
    }

    printf("\nResultado: %s\n", equivalentes ? "Idénticas (verificado)" : "Discrepancia detectada");
    return 0;
}
```

---

### Ejercicio 2: Conjunto de días de la semana con `uint8_t`

Implementá un sistema de agenda donde los días de la semana se almacenen en un único byte (`uint8_t`). Creá funciones para agregar días, consultar si un día está presente y obtener la unión de agendas.

#### Solución comentada

```c
#include <stdio.h>
#include <stdbool.h>
#include <stdint.h>

typedef enum {
    LUNES     = 0,
    MARTES    = 1,
    MIERCOLES = 2,
    JUEVES    = 3,
    VIERNES   = 4,
    SABADO    = 5,
    DOMINGO   = 6
} dia_semana_e;

typedef uint8_t agenda_dias_t;

agenda_dias_t agenda_crear_vacia(void) {
    return 0;
}

agenda_dias_t agenda_agregar(agenda_dias_t agenda, dia_semana_e dia) {
    if (dia > DOMINGO) {
        return agenda; // Validación de rango discreto
    }
    return agenda | (uint8_t)(1U << dia);
}

agenda_dias_t agenda_eliminar(agenda_dias_t agenda, dia_semana_e dia) {
    if (dia > DOMINGO) {
        return agenda;
    }
    return agenda & (uint8_t)(~(1U << dia));
}

bool agenda_contiene(agenda_dias_t agenda, dia_semana_e dia) {
    return (agenda & (1U << dia)) != 0;
}

agenda_dias_t agenda_unir(agenda_dias_t a, agenda_dias_t b) {
    return a | b;
}

int main(void) {
    agenda_dias_t cursada = agenda_crear_vacia();
    cursada = agenda_agregar(cursada, LUNES);
    cursada = agenda_agregar(cursada, MIERCOLES);

    printf("¿Hay cursada el Lunes?: %s\n", agenda_contiene(cursada, LUNES) ? "Sí" : "No");
    printf("¿Hay cursada el Viernes?: %s\n", agenda_contiene(cursada, VIERNES) ? "Sí" : "No");

    return 0;
}
```

---

## Glosario

* **Proposición**: enunciado declarativo que adopta de forma unívoca un valor de verdad (verdadero o falso).
* **Tabla de verdad**: representación tabular que lista exhaustivamente todos los posibles valores de entrada de una función lógica junto a su valor resultante.
* **Evaluación en cortocircuito**: mecanismo semántico por el cual el segundo operando de una expresión lógica (`&&` o `||`) solo se evalúa si el primero no determina el resultado final.
* **Máscara de bits**: constante entera utilizada junto a operadores a nivel de bits para aislar, fijar o alterar bits específicos de una variable.
* **Conjunto característico**: vector o palabra de bits donde la posición $k$ indica mediante un `1` o un `0` la pertenencia o ausencia del $k$-ésimo elemento del universo.
* **Semisumador (*half adder*)**: circuito combinacional básico que suma dos bits individuales produciendo una suma mediante XOR y un acarreo mediante AND.

---

## Síntesis y Resumen

La siguiente matriz unifica la correspondencia formal entre los tres niveles de abstracción estudiados:

| Concepto lógico | Álgebra de conjuntos | Operador lógico en C | Operador de bits en C |
| :--- | :--- | :---: | :---: |
| **Conjunción (AND)** | Intersección ($A \cap B$) | `&&` | `&` |
| **Disyunción (OR)** | Unión ($A \cup B$) | `\|\|` | `\|` |
| **Negación (NOT)** | Complemento ($\bar{A}$) | `!` | `~` |
| **Disyunción exclusiva** | Diferencia simétrica ($A \triangle B$) | `!=` (entre bools) | `^` |
| **Condición de guarda** | Inclusión o restricción | `p != NULL && p->x` | — |
| **Conjunto universo** | Universo $U$ | `true` | `~0U` (32 bits) / `UINT64_MAX` (64 bits) |
| **Conjunto vacío** | $\emptyset$ | `false` | `0U` |
