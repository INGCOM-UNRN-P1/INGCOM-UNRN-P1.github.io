---
title: Código Idiomático en C
short_title: 'C Idiomático'
description: 'Convenciones, patrones y anti-patrones del C idiomático. Cómo escribir C que los programadores experimentados reconocen como natural y correcto.'
---

(idiomatico-capitulo)=
# Código Idiomático en C

> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).
>
> **Prerrequisitos**: control de flujo, funciones, punteros, memoria dinámica y
> warnings de GCC. Compilá los ejemplos con `-Wall -Wextra -std=c11 -pedantic`.
>
> **Objetivo**: reconocer una convención de C que reduce ambigüedad y justificar
> su uso mediante legibilidad, seguridad o mantenimiento.
>
> **Comprobación de salida**: refactorizá un fragmento no idiomático y explicá qué riesgo o ambigüedad eliminaste.

## Introducción

(que-es-el-codigo-idiomatico)=
### ¿Qué es el código idiomático?

El **código idiomático** (del inglés *idiomatic code*) es aquel que sigue las
convenciones, patrones y prácticas establecidas de un lenguaje de programación
particular. No se trata simplemente de código que funciona, sino de código que
refleja la forma en que los programadores experimentados escriben naturalmente
en ese lenguaje, aprovechando sus características únicas y respetando sus
convenciones culturales.

Un programador competente en C debería poder reconocer inmediatamente las
intenciones detrás de un fragmento de código idiomático sin necesidad de
analizarlo en profundidad. El código idiomático es a la programación lo que las
expresiones idiomáticas son al lenguaje natural: formas establecidas y
reconocibles de expresar ideas comunes.

(por-que-es-importante-el-codigo-idiomatico)=
### ¿Por qué es importante el código idiomático?

1. **Legibilidad mejorada**: Los patrones idiomáticos son inmediatamente
   reconocibles por otros programadores familiarizados con el lenguaje.

2. **Reducción de errores**: Las construcciones idiomáticas han sido probadas
   extensamente por la comunidad y suelen evitar trampas comunes.

3. **Mantenibilidad**: El código que sigue convenciones establecidas es más
   fácil de mantener y modificar.

4. **Integración en equipos**: Facilita la colaboración al usar un lenguaje
   común que todos comprenden.

5. **Aprovechamiento del lenguaje**: Los idiomas explotan las características
   específicas de C de manera efectiva.

(caracteristicas-del-codigo-idiomatico-en-c)=
### Características del código idiomático en C

#### 1. Patrones de iteración estándar

**Idiomático:**
:::{code-block}c
:linenos:
for (size_t i = 0; i < n; i++)
{
    // Procesar elemento i
}

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
size_t i = 0;
while (i < n)
{
    // Procesar elemento i
    i = i + 1;
}

:::
<!-- {code-block}c -->

(idiomatico-recorrido-inverso)=
##### Recorrido hacia atrás

Recorrer un arreglo desde el último elemento hasta el primero parece la versión
espejada del lazo anterior, pero con un índice `size_t` la simetría engaña. El
ejemplo es una función que busca la **última** aparición de un valor, adaptada
de {cite:t}`priver_iterating_2026` ([artículo original](https://www.davidpriver.com/Iterating-backwards-in-C.html)):

:::{code-block}c
:linenos:
bool buscar_ultimo(size_t n, const int *valores, int buscado,
                   size_t *posicion);

:::
<!-- {code-block}c -->

**Incorrecto: invertir el lazo hacia adelante.**
:::{code-block}c
:linenos:
for (size_t i = n - 1; i >= 0; i--)
{
    // Buscar en valores[i]
}

:::
<!-- {code-block}c -->

La condición `i >= 0` es **siempre verdadera** para un tipo sin signo; GCC lo
advierte con `-Wextra`: `comparison of unsigned expression in '>= 0' is always
true [-Wtype-limits]`. Cuando `i` llega a 0, `i--` lo lleva a `SIZE_MAX` y el
lazo sigue, leyendo fuera del arreglo. Si `n` vale 0, el problema aparece antes:
`n - 1` ya es `SIZE_MAX` en la inicialización.

**Incorrecto: pasar a un índice con signo.**
:::{code-block}c
:linenos:
for (ssize_t i = n - 1; i >= 0; i--)
{
    // Buscar en valores[i]
}

:::
<!-- {code-block}c -->

Funciona en la práctica, pero trae problemas propios:

- El índice con signo se mezcla con `size_t` en las expresiones, y las
  conversiones aritméticas usuales lo convierten a sin signo: una comparación
  como `i < n` deja de significar lo que parece cuando `i` es negativo.
- `ssize_t` es de POSIX, no de ISO C: en Windows no existe y hay que definirlo.
- Con un índice `int` de 32 bits, un `n` grande no entra y se trunca.
- Cada vez que aparece, hay que revisar con cuidado la inicialización y la
  condición.

**Idiomático: postdecremento en la condición.**
:::{code-block}c
:linenos:
bool buscar_ultimo(size_t n, const int *valores, int buscado,
                   size_t *posicion)
{
    // Invariante: los elementos de [i, n) ya se revisaron y no son buscado.
    for (size_t i = n; i-- > 0;)
    {
        if (valores[i] == buscado)
        {
            *posicion = i;
            return true;
        }
    }
    return false;
}

:::
<!-- {code-block}c -->

La clave es el **postdecremento**: `i--` decrementa `i`, pero la expresión vale
lo que `i` valía *antes*. La condición pregunta entonces si quedaba algún
elemento por revisar, y el cuerpo ya ve el índice decrementado. Como `i`
empieza en `n`, dentro del cuerpo vale como máximo `n - 1`; cuando la condición
encuentra `i` en 0, el lazo termina. Al salir, `i` queda en `SIZE_MAX`, pero ese
valor no se usa, y el desborde de un entero **sin signo** está definido en C
(C11 §6.2.5 p9): no es comportamiento indefinido. Con `n` en 0, la primera
evaluación ya es falsa y el cuerpo no se ejecuta nunca.

:::{dibu}
:label: fig-recorrido-inverso
:caption: Recorrido hacia atrás con `for (size_t i = n; i-- > 0;)` buscando un valor que no está: el cuerpo ve los índices 3, 2, 1 y 0, y el lazo termina cuando la condición encuentra `i` en 0.

- type: array
  title: "valores, con n = 4: la primera vuelta revisa valores[3]"
  values: [4, 7, 4, 9]
  pointers: "i:3"
- type: trace_table
  title: "Traza de buscar_ultimo(4, valores, 5, &posicion)"
  columns: ["vuelta", "i antes", "i-- > 0", "i después", "valores[i]"]
  rows:
    - [1, 4, "verdadero", 3, 9]
    - [2, 3, "verdadero", 2, 4]
    - [3, 2, "verdadero", 1, 7]
    - [4, 1, "verdadero", 0, 4]
    - ["fin", 0, "falso", "SIZE_MAX (no se usa)", "—"]
:::
<!-- {dibu} -->

Comparado con las dos versiones incorrectas, este lazo no necesita un índice con
signo y se reconoce de un vistazo: si el recorrido hacia atrás está escrito así,
es correcto. El artículo original escribe la condición como `i--` a secas; acá
la comparamos explícitamente contra `0`, como pide {ref}`0x1005h`.

:::{admonition} Relación con las reglas de estilo
:class: tip

Igual que la copia de cadenas, este modismo **modifica el índice dentro de la
condición**, lo que contradice {ref}`0x1012h` (asignaciones embebidas en el
control) y el espíritu de {ref}`0x3003h` (no mezclar modificación y
comparación). Es una **excepción reconocida** porque es la forma más corta
de escribir el recorrido sin errores y, además, la que cualquier programador de
C identifica en el acto.

En los trabajos de la cátedra, donde se evalúan las reglas, usá la versión
conforme: el `for` recorre de `n` a `1` con una sola cota ({ref}`0x100Dh`) y
el índice del elemento se calcula aparte.

```{code-block} c
:linenos:
bool buscar_ultimo(size_t n, const int *valores, int buscado,
                   size_t *posicion)
{
    // Invariante: los elementos de [i, n) ya se revisaron y no son buscado.
    for (size_t i = n; i > 0; i--)
    {
        size_t actual = i - 1;
        if (valores[actual] == buscado)
        {
            *posicion = actual;
            return true;
        }
    }
    return false;
}

```
<!-- {code-block} c -->

**Recomendación pedagógica**: reconocé el modismo cuando lo leas y preferí la
versión conforme al escribir. Las dos evitan el índice con signo y funcionan
con `n` en 0.

:::
<!-- {admonition} Relación con las reglas de estilo -->

#### 2. Manejo de memoria con validación inmediata

**Idiomático:**
:::{code-block}c
:linenos:
int *arr = malloc(n * sizeof(int));
if (arr == NULL)
{
    return ERROR_MEMORIA;
}

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
int *arr;
arr = malloc(n * sizeof(int));
// ... otras operaciones ...
if (arr == NULL)
{ // Validación tardía
    return ERROR_MEMORIA;
}

:::
<!-- {code-block}c -->

#### 3. Uso de punteros para recorrer arreglos (cuando es apropiado)

**Idiomático para copia de cadenas:**
:::{code-block}c
:linenos:
while (*destino++ = *origen++)
    ;

:::
<!-- {code-block}c -->

**Menos idiomático:**
:::{code-block}c
:linenos:
int i = 0;
while (origen[i] != '\0')
{
    destino[i] = origen[i];
    i++;
}
destino[i] = '\0';

:::
<!-- {code-block}c -->

:::{admonition} Relación con las reglas de estilo
:class: tip

Este patrón idiomático **parece contradecir** las reglas {ref}`0x0001h`
(claridad) y {ref}`0x3003h` (operaciones múltiples), pero
es una **excepción reconocida** en C por ser un modismo tan común que los
programadores experimentados lo reconocen instantáneamente.

**Sin embargo**, para estudiantes principiantes, es preferible usar la versión
más explícita o directamente `strcpy()` de `<string.h>`. El patrón idiomático
compacto es aceptable cuando:
1. Se trabaja en código de bajo nivel
2. El equipo tiene experiencia suficiente
3. No hay funciones de biblioteca disponibles

**Recomendación pedagógica**: Entender el patrón, pero priorizar claridad usando
índices o funciones estándar hasta ganar experiencia.

:::
<!-- {admonition} Relación con las reglas de estilo -->

(ejercicios-de-autoevaluacion-concepto-e-iteracion)=
### Ejercicios de Autoevaluación (Concepto e Iteración)

:::{exercise}
:label: ej-idio-iteracion-size
Explicá por qué es más idiomático y seguro usar `size_t` en lugar de `int` para
los índices y límites de un lazo de iteración sobre arreglos en C.

:::
<!-- {exercise} -->

:::{solution} ej-idio-iteracion-size
:class: dropdown
El tipo `size_t` es un tipo entero sin signo definido por el estándar para
representar el tamaño de cualquier objeto en memoria.
1. **Límites físicos**: El tamaño máximo de un arreglo puede exceder el límite
   positivo de un entero con signo (`int`), produciendo un desbordamiento si se
   usa `int` para indexar arreglos grandes.
2. **Semántica**: Un tamaño o índice de arreglo nunca puede ser negativo.
   Utilizar `size_t` previene errores lógicos de índices negativos y documenta
   el propósito de la variable directamente a través de su tipo.

:::
<!-- {solution} ej-idio-iteracion-size -->

:::{exercise}
:label: ej-idio-recorrido-inverso
El siguiente lazo intenta imprimir un arreglo de atrás para adelante. Explicá qué
ocurre cuando `n` vale 3 y cuando vale 0, y corregilo de las dos formas vistas
en {ref}`idiomatico-recorrido-inverso`: la idiomática y la conforme a las
reglas de la cátedra.

```{code-block} c
:linenos:
for (size_t i = n - 1; i >= 0; i--)
{
    printf("%d\n", valores[i]);
}

```
<!-- {code-block} c -->

:::
<!-- {exercise} -->

:::{solution} ej-idio-recorrido-inverso
:class: dropdown
Como `i` es `size_t`, la condición `i >= 0` nunca es falsa. Con `n` en 3 se
imprimen `valores[2]`, `valores[1]` y `valores[0]`; después `i--` lleva `i` a
`SIZE_MAX` y el lazo sigue leyendo fuera del arreglo, hasta que el programa
falla o imprime basura. Con `n` en 0, `n - 1` ya vale `SIZE_MAX` en la
inicialización: el primer acceso ya está fuera del arreglo.

Las dos correcciones funcionan para cualquier `n`, incluido 0:

```{code-block} c
:linenos:
// Idiomática: el postdecremento en la condición.
for (size_t i = n; i-- > 0;)
{
    printf("%d\n", valores[i]);
}

// Conforme a las reglas: una sola cota y el índice calculado aparte.
for (size_t i = n; i > 0; i--)
{
    size_t actual = i - 1;
    printf("%d\n", valores[actual]);
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-recorrido-inverso -->

:::{exercise}
:label: ej-idio-malloc-inmediato
Escribí un bloque de código idiomático en C para solicitar memoria para un
arreglo de `n` elementos de tipo `double` y validarlo inmediatamente en
concordancia con las buenas prácticas del curso.

:::
<!-- {exercise} -->

:::{solution} ej-idio-malloc-inmediato
:class: dropdown
El patrón idiomático realiza la validación justo en la siguiente línea a la
asignación, impidiendo cualquier uso del puntero si la reserva falla:
```{code-block} c
:linenos:
#include <stdlib.h>
double *valores = malloc(n * sizeof(*valores));
if (valores == NULL)
{
    // Manejo de error inmediato (por ejemplo, abortar o retornar error)
    return;
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-malloc-inmediato -->

:::{exercise}
:label: ej-idio-string-compact

Analizá el lazo de copia de cadenas `while (*destino++ = *origen++);` explicando
el orden exacto de evaluación de sus operadores y por qué se prefiere evitar su
uso en etapas de aprendizaje.

:::
<!-- {exercise} -->

:::{solution} ej-idio-string-compact
:class: dropdown

La expresión funciona de la siguiente manera:
1. Se desreferencia `origen` y se copia su carácter en la dirección apuntada por
   `destino`.
2. Como efecto secundario de la post-incrementación `++`, ambos punteros avanzan
   al siguiente carácter de memoria.
3. El resultado de la asignación completa (el carácter copiado) se evalúa como
   la condición del lazo `while`. Cuando se copia el carácter nulo `'\0'` (cuyo
   valor entero es 0), la condición se evalúa como falsa y el lazo termina.
Se prefiere evitar en el aprendizaje porque condensa múltiples operaciones con
efectos secundarios en una sola línea (violando la regla {ref}`0x3003h` del
curso), dificultando la depuración y la comprensión del flujo de datos para
estudiantes novatos.

:::
<!-- {solution} ej-idio-string-compact -->

---

#### 4. Inicialización de estructuras

**Idiomático:**
:::{code-block}c
:linenos:
persona_t persona = {.nombre = "Juan", .edad = 30, .activo = true};

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
persona_t persona;
persona.nombre = "Juan";
persona.edad = 30;
persona.activo = true;

:::
<!-- {code-block}c -->

:::{admonition} Relación con las reglas de estilo
:class: tip

Este patrón **cumple perfectamente** con:
- {ref}`0x7001h <0x7001h>`: Inicializar variables a valor conocido
- {ref}`0x3004h <0x3004h>`: Definición estricta de tipos con `typedef` (`_t` para estructuras, `_e` para enums)

La inicialización con sintaxis designada (`.campo = valor`) es tanto idiomática
como obligatoria según nuestras reglas de estilo. Es claramente superior a la
asignación campo por campo porque:
1. Garantiza que todos los campos no especificados se inicialicen en cero
2. Es más compacta y legible
3. Permite cambiar el orden de los campos sin afectar la inicialización

:::
<!-- {admonition} Relación con las reglas de estilo -->

#### 5. Retorno anticipado (early return)

**Idiomático:**
:::{code-block}c
:linenos:
int procesar_datos(const int *datos, size_t n)
{
    if (datos == NULL)
    {
        return -1;
    }
    if (n == 0)
    {
        return 0;
    }
    // Lógica principal sin anidamiento profundo
    return resultado;
}

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
int procesar_datos(const int *datos, size_t n)
{
    int resultado = -1;
    if (datos != NULL)
    {
        if (n > 0)
        {
            // Lógica anidada
            resultado = /* ... */;
        }
        else
        {
            resultado = 0;
        }
    }
    return resultado;
}

:::
<!-- {code-block}c -->

:::{admonition} Relación con las reglas de estilo
:class: tip

El retorno anticipado **es totalmente compatible** con:
- {ref}`0x2001h <0x2001h>`: Evitar anidamiento profundo
- {ref}`0x3008h <0x3008h>`: Validación de precondiciones

Este patrón es una de las técnicas más importantes para mantener código legible.
Al validar las condiciones de error primero y salir temprano, el "camino feliz"
(happy path) queda sin anidar, mejorando drásticamente la claridad.

**Ventajas:**
1. Reduce el nivel de indentación
2. Hace explícitas las precondiciones
3. Separa la validación de la lógica principal
4. Facilita la lectura secuencial del código

:::
<!-- {admonition} Relación con las reglas de estilo -->

#### 6. Uso de operador ternario para asignaciones simples

**Idiomático:**
:::{code-block}c
:linenos:
int maximo = (a > b) ? a : b;

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
int maximo;
if (a > b)
{
    maximo = a;
}
else
{
    maximo = b;
}

:::
<!-- {code-block}c -->

:::{admonition} Relación con las reglas de estilo
:class: tip

El operador ternario **está estrictamente prohibido por la regla**
{ref}`0x1007h`
en esta cátedra. Su uso en los laboratorios está penalizado, debiendo
preferirse la estructura de control `if-else` tradicional.

**Cuándo usar el operador ternario:**
- Asignaciones condicionales simples de una sola línea
- Cuando ambas ramas son expresiones cortas
- Para inicializar constantes o variables

**Cuándo NO usarlo:**
- Operadores ternarios anidados (dificulta la lectura)
- Expresiones complejas en las ramas
- Cuando se necesita ejecutar múltiples sentencias

**Ejemplo apropiado:**
```{code-block} c
:linenos:
const char *mensaje = (usuario_conectado) ? "Bienvenido" : "Inicia sesión";

```
<!-- {code-block} c -->

**Ejemplo inapropiado (anidado):**
```{code-block} c
:linenos:
// NO hacer esto - viola la claridad
int resultado = (x > 0) ? ((y > 0) ? 1 : 2) : ((y > 0) ? 3 : 4);

```
<!-- {code-block} c -->

:::
<!-- {admonition} Relación con las reglas de estilo -->

(ejercicios-de-autoevaluacion-inicializacion-y-estructuras-de-control)=
### Ejercicios de Autoevaluación (Inicialización y Estructuras de Control)

:::{exercise}
:label: ej-idio-init-designada

Dada la estructura `typedef struct { char *c; int i; } datos_t;`, compará la
inicialización clásica campo por campo frente al uso de inicializadores
designados de C99, indicando por qué esta última previene la lectura de basura
en memoria.

:::
<!-- {exercise} -->

:::{solution} ej-idio-init-designada
:class: dropdown

- **Asignación campo por campo**:
  ```c
  datos_t d;
  d.c = "texto";
  // d.i queda sin inicializar, conteniendo basura residual del stack.
  ```
- **Inicializadores designados (C99)**:
  ```c
  datos_t d = {.c = "texto"};
  // El estándar garantiza que cualquier miembro no explícitamente inicializado
  se establece en cero(d.i = 0).
  ```
El uso de inicializadores designados previene lecturas accidentales de basura de
forma automática e implícita en la declaración.

:::
<!-- {solution} ej-idio-init-designada -->

:::{exercise}
:label: ej-idio-early-return
Refactorizá la siguiente función no idiomática aplicando el patrón de retorno
anticipado (*early return*) para eliminar el anidamiento profundo:
```{code-block} c
:linenos:
int procesar_sensor(sensor_t *s)
{
    int resultado = -1;
    if (s != NULL)
    {
        if (s->activo)
        {
            resultado = leer_valores(s);
        }
    }
    return resultado;
}

```
<!-- {code-block} c -->

:::
<!-- {exercise} -->

:::{solution} ej-idio-early-return
:class: dropdown
Aplicando el retorno anticipado para validar primero las precondiciones, el
"camino feliz" queda libre de indentación:
```{code-block} c
:linenos:
int procesar_sensor(sensor_t *s)
{
    if (s == NULL)
    {
        return -1; // Validación de puntero nulo
    }
    if (!s->activo)
    {
        return -1; // Validación de estado
    }
    return leer_valores(s); // Lógica principal
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-early-return -->

:::{exercise}
:label: ej-idio-ternario-prohibicion

Explicá por qué el uso del operador ternario `condicion ? a : b` está
restringido en el curso por la regla de estilo {ref}`0x1007h`, y escribí la
refactorización tradicional de la expresión `int x = (a > b) ? a : b;`.

:::
<!-- {exercise} -->

:::{solution} ej-idio-ternario-prohibicion
:class: dropdown

La regla {ref}`0x1007h` prohíbe o restringe el operador ternario en el curso
porque su sintaxis compacta tiende a incentivar la escritura de expresiones
altamente anidadas y difíciles de leer, reduciendo la claridad visual del flujo
de control para los estudiantes.
La refactorización explícita recomendada es:
```{code-block} c
:linenos:
int x;
if (a > b)
{
    x = a;
}
else
{
    x = b;
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-ternario-prohibicion -->

---

#### 7. Convenciones de tipos opacos

**Idiomático:**
:::{code-block}c
:linenos:
typedef struct lista lista_t; // Declaración adelantada
struct lista
{
    nodo_t *primero;
    size_t cantidad;
};
lista_t *lista_crear(void);
void lista_destruir(lista_t *lista);

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
struct lista
{
    nodo_t *primero;
    size_t cantidad;
};
// Uso directo de struct en todas partes
struct lista *crear_lista(void);

:::
<!-- {code-block}c -->

#### 8. Macros para constantes y expresiones simples

**Idiomático:**
:::{code-block}c
:linenos:
#define MAX_BUFFER 1024
#define MIN(a, b) ((a) < (b) ? (a) : (b))

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
const int MAX_BUFFER = 1024; // En C89/90 no es idiomático para constantes
globales int min(int a, int b)
{
    return a < b ? a : b;
} // Overhead de función para
operación trivial

:::
<!-- {code-block}c -->

#### 9. Validación de punteros antes de uso

**Idiomático:**
:::{code-block}c
:linenos:
void procesar(const dato_t *dato)
{
    if (dato == NULL)
    {
        return;
    }
    // Procesar dato
}

:::
<!-- {code-block}c -->

**No idiomático:**
:::{code-block}c
:linenos:
void procesar(const dato_t *dato)
{
    // Asumir que dato nunca es NULL
    printf("%d\n", dato->valor); // Peligroso
}

:::
<!-- {code-block}c -->

:::{admonition} Relación con las reglas de estilo
:class: tip

La validación de punteros **es obligatoria** según {ref}`0x3008h <0x3008h>`
(validación de precondiciones) y {ref}`0x301Eh <0x301Eh>` (manejo de NULL).

**Dos enfoques válidos:**

**1. Enfoque defensivo (preferido para funciones públicas):**
```{code-block} c
:linenos:
bool agregar_elemento(lista_t *lista, int valor)
{
    if (lista == NULL)
    {
        return false; // Validación explícita
    }
    // ... lógica
    return true;
}

```
<!-- {code-block} c -->

**2. Enfoque por contrato (aceptable para funciones privadas):**
```{code-block} c
:linenos:
// PRECONDICIÓN: lista != NULL (documentado)
static void insertar_nodo(lista_t *lista, nodo_t *nodo)
{
    assert(lista != NULL); // Solo en debug
    // ... lógica sin validación en producción
}

```
<!-- {code-block} c -->

En este curso, **preferimos el enfoque defensivo** para todas las funciones,
especialmente durante el aprendizaje.

:::
<!-- {admonition} Relación con las reglas de estilo -->

(ejercicios-de-autoevaluacion-tipos-opacos-y-validacion)=
### Ejercicios de Autoevaluación (Tipos Opacos y Validación)

:::{exercise}
:label: ej-idio-tipo-opaco-ventaja

Explicá de qué manera el uso de tipos opacos (por ejemplo, declarar `typedef
struct lista lista_t;` en el archivo de cabecera `.h` y la estructura real en el
`.c`) contribuye a la encapsulación de datos en proyectos de C de gran escala.

:::
<!-- {exercise} -->

:::{solution} ej-idio-tipo-opaco-ventaja
:class: dropdown

El uso de tipos opacos impide que el código cliente (el que importa el `.h`)
acceda directamente a los miembros internos de la estructura (como
`lista->primero`), ya que el compilador desconoce el tamaño y los campos de la
estructura en ese ámbito. Esto obliga al cliente a interactuar con la estructura
únicamente a través de la interfaz pública de funciones expuestas, logrando
encapsulación total y permitiendo al desarrollador modificar la implementación
interna (por ejemplo, pasar de una lista enlazada a un array dinámico) sin
romper la compatibilidad con el código cliente.

:::
<!-- {solution} ej-idio-tipo-opaco-ventaja -->

:::{exercise}
:label: ej-idio-validar-null
Escribí una función defensiva en C llamada `eliminar_elemento` que tome un
puntero a una estructura `lista_t` y un entero, aplicando la validación de
punteros requerida por las reglas de estilo de la cátedra para el manejo de
`NULL`.

:::
<!-- {exercise} -->

:::{solution} ej-idio-validar-null
:class: dropdown
```{code-block} c
:linenos:
#include <stdbool.h>
#include <stddef.h>
bool eliminar_elemento(lista_t *lista, int valor)
{
    // Validación defensiva obligatoria (Regla 0x3008h)
    if (lista == NULL)
    {
        return false;
    }
    // Lógica de eliminación
    // ...
    return true;
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-validar-null -->

:::{exercise}
:label: ej-idio-macro-vs-funcion

Explicá de forma conceptual la diferencia entre definir una constante mediante
una macro `#define LIMITE 100` frente a declararla como una variable constante
global `const int Limite = 100;` en C estándar.

:::
<!-- {exercise} -->

:::{solution} ej-idio-macro-vs-funcion
:class: dropdown

1. **Macros (`#define`)**: Son procesadas por el preprocesador antes de la
   compilación, realizando una sustitución de texto literal en el código fuente.
   Carecen de tipo de dato y no ocupan espacio en la memoria en tiempo de
   ejecución.
2. **Constantes (`const int`)**: Son variables reales de solo lectura evaluadas
   por el compilador. Tienen un tipo de dato estricto (lo que permite
   validaciones de tipo en el compilador) y ocupan espacio en memoria, teniendo
   una dirección física a la cual se puede apuntar. En C estándar (C89/C99), las
   macros se prefieren para dimensionar arreglos estáticos ya que las constantes
   `const` no se evalúan como constantes en tiempo de compilación.

:::
<!-- {solution} ej-idio-macro-vs-funcion -->

---

(idiomas-especificos-de-c)=
### Idiomas específicos de C

Algunos patrones son especialmente característicos de C y reconocidos
universalmente:

#### Patrón de constructor/destructor

:::{code-block}c
:linenos:
// Crear
tipo_t *tipo_crear(void)
{
    tipo_t *obj = malloc(sizeof(tipo_t));
    if (obj == NULL)
    {
        return NULL;
    }
    // Inicialización
    return obj;
}
// Destruir
void tipo_destruir(tipo_t *obj)
{
    if (obj == NULL)
    {
        return;
    }
    // Liberar recursos internos
    free(obj);
}

:::
<!-- {code-block}c -->

#### Patrón de handle opaco

:::{code-block}c
:linenos:
// En el .h (interfaz pública)
typedef struct archivo_ctx archivo_ctx_t;
archivo_ctx_t *archivo_abrir(const char *ruta);
void archivo_cerrar(archivo_ctx_t *ctx);
// En el .c (implementación privada)
struct archivo_ctx
{
    FILE *fp;
    size_t bytes_leidos;
    // Detalles de implementación ocultos
};

:::
<!-- {code-block}c -->

#### Patrón de función con parámetro de salida

:::{code-block}c
:linenos:
bool operacion_compleja(const dato_t *entrada, resultado_t *salida)
{
    if (entrada == NULL || salida == NULL)
    {
        return false;
    }
    // Realizar operación
    *salida = resultado;
    return true; // Éxito
}

:::
<!-- {code-block}c -->

#### Patrón de callback con contexto

:::{code-block}c
:linenos:
typedef void (*callback_t)(void *datos, void *contexto);
void iterar(lista_t *lista, callback_t callback, void *contexto)
{
    for (nodo_t *nodo = lista->primero; nodo != NULL; nodo = nodo->siguiente)
    {
        callback(&nodo->dato, contexto);
    }
}

:::
<!-- {code-block}c -->

(evolucion-del-codigo-idiomatico-en-c)=
### Evolución del código idiomático en C

El concepto de código idiomático en C ha evolucionado con las diferentes
versiones del estándar:

- **C89/C90**: Declaraciones de variables al inicio de bloques, sin comentarios
  `//`
- **C99**: Variables declaradas cerca de su uso, `for (int i = 0; ...)`,
  comentarios `//`
- **C11**: `_Static_assert`, `_Generic`, mejoras en concurrencia
- **C23**: Mejoras en seguridad de tipos, literales binarios, atributos

En este curso, nos enfocamos en patrones idiomáticos de **C99** en adelante, que
es el estándar más ampliamente soportado y usado en la industria actual.

(anti-patrones-codigo-no-idiomatico)=
### Anti-patrones: código no idiomático

Es igualmente importante reconocer construcciones que **no son idiomáticas** en
C:

#### Anti-patrón 1: Reimplementar funciones estándar

:::{code-block}c
:linenos:
// No idiomático
int mi_strlen(const char *s)
{
    int len = 0;
    while (s[len])
        len++;
    return len;
}
// Idiomático: usar strlen() de <string.h>
size_t longitud = strlen(cadena);

:::
<!-- {code-block}c -->

#### Anti-patrón 2: Comparar con `true`/`false` explícitamente

:::{code-block}c
:linenos:
// No idiomático
if (condicion == true)
{
    ...
}
// Idiomático
if (condicion)
{
    ...
}

:::
<!-- {code-block}c -->

#### Anti-patrón 3: Comparar punteros con NULL usando `==`

:::{code-block}c
:linenos:
// Menos idiomático
if (ptr != NULL)
{
    ...
}
// Idiomático (pero ambos son aceptables)
if (ptr)
{
    ...
}

:::
<!-- {code-block}c -->

::::{admonition} Relación con las reglas de estilo
:class: warning

**Esta es una área de debate en la comunidad de C** y este curso adopta una
postura específica:

**Postura de este curso:** Preferimos la comparación explícita `ptr != NULL` por
las siguientes razones:

1. **Claridad sobre brevedad**: Hace explícito que estamos verificando un
   puntero, no un booleano
2. **Consistencia con otros lenguajes**: Facilita la transición entre C y otros
   lenguajes
3. **Documentación implícita**: El código es más autodocumentado para
   principiantes
4. **Prevención de errores**: Evita confusión entre `if (ptr)` y `if (*ptr)`

**Comparación:**
:::{code-block}c
:linenos:
// PREFERIDO en este curso (explícito)
if (ptr != NULL)
{
    printf("%d\n", *ptr);
}
// ACEPTABLE pero menos claro para principiantes
if (ptr)
{
    printf("%d\n", *ptr);
}
// Para booleanos, usar directamente:
if (esta_activo)
{
    ...
} // Correcto para bool
// NO mezclar estilos:
if (!ptr)
{
    ...
} // Aceptable
if (ptr == NULL)
{
    ...
} // Aceptable
// Pero elegir uno y ser consistente

:::
<!-- {code-block}c -->

**Excepción:** En código muy idiomático y denso, la forma breve `if (ptr)` es
aceptable si el contexto es claro.

Ver {ref}`0x3008h <0x3008h>` para más sobre validación de punteros.

::::
<!-- {admonition} Relación con las reglas de estilo -->

Nota: Esta es una cuestión de preferencia. Algunos equipos prefieren la forma
explícita para mayor claridad.

#### Anti-patrón 4: Uso excesivo de `goto`

:::{code-block}c
:linenos:
// No idiomático (salvo para limpieza de recursos)
void funcion(void)
{
    int x = 0;
inicio:
    x++;
    if (x < 10)
        goto inicio;
}
// Idiomático
void funcion(void)
{
    for (int x = 0; x < 10; x++)
    {
        // ...
    }
}

:::
<!-- {code-block}c -->

::::{admonition} Relación con las reglas de estilo
:class: tip

**El uso de `goto` está estrictamente prohibido por la regla** {ref}`0x1006h`
en todas las prácticas de la materia.

**Uso PROHIBIDO de `goto`:**
- Reemplazar estructuras de control (`for`, `while`)
- Saltar hacia atrás en el código (crear lazos)
- Saltar entre funciones
- Ofuscar el flujo de control

**Uso PERMITIDO e IDIOMÁTICO de `goto`:**

El único uso idiomático de `goto` en C moderno es para **limpieza de recursos en
caso de error**:

:::{code-block}c
:linenos:
int procesar_archivo(const char *ruta)
{
    FILE *archivo = NULL;
    char *buffer = NULL;
    int resultado = -1;
    archivo = fopen(ruta, "r");
    if (archivo == NULL)
    {
        goto error;
    }
    buffer = malloc(1024);
    if (buffer == NULL)
    {
        goto error;
    }
    // ... lógica principal ...
    resultado = 0; // Éxito
error:
    free(buffer);
    if (archivo != NULL)
    {
        fclose(archivo);
    }
    return resultado;
}

:::
<!-- {code-block}c -->

**Ventajas de este patrón:**
1. Evita duplicación de código de limpieza
2. Garantiza que todos los recursos se liberen
3. Simula RAII de C++ en C puro
4. Es ampliamente usado en código de sistema (ej: Linux kernel)

**Alternativa sin `goto` (válida pero más verbosa):**
Funciones auxiliares o estructuras de control anidadas, pero el código de
limpieza se duplica.

Ver {ref}`0x1006h` para el análisis completo.

::::
<!-- {admonition} Relación con las reglas de estilo -->

Excepción: `goto` para limpieza de recursos en caso de error es un patrón
idiomático en C (ver Regla 0x1006h).

(contexto-cultural-del-codigo-idiomatico)=
### Contexto cultural del código idiomático

El código idiomático en C está profundamente influenciado por:

1. **El libro K&R** (*The C Programming Language* por Kernighan y Ritchie):
   Define muchos de los patrones considerados canónicos.

2. **Proyectos de referencia**: El kernel de Linux, GNU Coreutils, y otros
   proyectos establecen estándares de facto.

3. **Guías de estilo influyentes**:
   - Linux Kernel Coding Style
   - GNU Coding Standards
   - MISRA C (para sistemas embebidos críticos)

4. **La comunidad**: Convenciones que emergen de la práctica común y son
   reforzadas por code reviews.

(aplicacion-en-este-curso)=
### Aplicación en este curso

Las reglas de estilo de este documento están diseñadas para guiarte hacia la
escritura de **código idiomático en C**. Cada regla no es arbitraria, sino que
refleja prácticas establecidas que hacen que tu código sea:

- Reconocible para otros programadores de C
- Más robusto y menos propenso a errores
- Más fácil de mantener y extender
- Profesionalmente aceptable en la industria

A medida que avances en el curso, comenzarás a internalizar estos patrones y
escribirlos naturalmente, como un hablante nativo usa expresiones idiomáticas
sin pensarlo conscientemente.

(reconciliando-codigo-idiomatico-con-reglas-de-estilo)=
### Reconciliando código idiomático con reglas de estilo

Es importante entender que **el código idiomático y las reglas de estilo no
siempre coinciden perfectamente**, especialmente cuando se trata de código
pedagógico versus código de producción. Esta sección clarifica cómo navegar
estas tensiones:

#### Principio rector: Claridad sobre brevedad (en etapa de aprendizaje)

En el mundo profesional, se asume un nivel de experiencia donde ciertos patrones
densos son inmediatamente comprensibles. En un contexto educativo, **priorizamos
la claridad explícita**.

**Ejemplo:**
:::{code-block}c
:linenos:
// Idiomático profesional (denso pero correcto)
while (*d++ = *s++)
    ;
// Estilo pedagógico preferido en este curso
while (*origen != '\0')
{
    *destino = *origen;
    destino++;
    origen++;
}
*destino = '\0';
// O mejor aún, usar biblioteca estándar
strcpy(destino, origen);

:::
<!-- {code-block}c -->

#### Reglas de estilo como "entrenamiento con rueditas"

Las reglas de estilo estrictas funcionan como **rueditas de bicicleta**:

1. **Al principio**: Te obligan a mantener el equilibrio (claridad, buenas
   prácticas)
2. **Con práctica**: Internalizas los principios subyacentes
3. **Eventualmente**: Podés "quitar las rueditas" y escribir código más
   idiomático sin sacrificar claridad

**Progresión esperada:**

:::{code-block}c
:linenos:
// Nivel principiante (muy explícito)
int suma = 0;
for (size_t i = 0; i < longitud_arreglo; i++)
{
    int elemento_actual = arreglo[i];
    suma = suma + elemento_actual;
}
// Nivel intermedio (más conciso pero claro)
int suma = 0;
for (size_t i = 0; i < n; i++)
{
    suma += arreglo[i];
}
// Nivel avanzado (idiomático con punteros)
int suma = 0;
for (int *p = arreglo; p < arreglo + n; p++)
{
    suma += *p;
}

:::
<!-- {code-block}c -->

Todos son correctos, pero el nivel de idiomaticidad apropiado depende de tu
experiencia y el contexto.

#### Tabla de reconciliación: Idiomas vs Reglas

| Patrón Idiomático | Regla de Estilo Relacionada | Postura del Curso | Cuándo Usar |
|-------------------|------------------------------|-------------------|-------------|
| `while (*d++ = *s++)` | {ref}`0x0001h` (claridad) | **Preferir claridad** | Código muy idiomático de bajo nivel |
| Sufijos de tipo (`_t` y `_e`) | {ref}`0x3004h` | **Totalmente alineado** | Siempre |
| Early return | {ref}`0x2001h`, {ref}`0x3008h` | **Totalmente alineado** | Siempre |
| Operador ternario simple | {ref}`0x1007h` | **Totalmente alineado** | Asignaciones simples |
| Ternario anidado | {ref}`0x1007h` | **Prohibido** | Nunca |
| `if (ptr)` | {ref}`0x3008h` | **Preferir explícito** | Código muy idiomático |
| `if (ptr != NULL)` | {ref}`0x3008h` | **Recomendado** | Siempre, especialmente al aprender |
| `goto` para limpieza | {ref}`0x1006h` | **Permitido específicamente** | Manejo de errores con recursos |
| `goto` para lazos | {ref}`0x1006h` | **Prohibido** | Nunca |
| Macros vs funciones | {ref}`0x2007h` | **Caso por caso** | Constantes: macro; Lógica: función |
| Nombres cortos (`i`, `j`) | {ref}`0x0101h` | **Permitido con restricciones** | Lazos simples, ámbito reducido |
| Punteros vs índices | {ref}`0x0001h` | **Preferir índices** | Índices por defecto; punteros cuando clarifica |

#### Contextos donde divergen idiomaticidad y reglas pedagógicas

**1. Código de sistema vs código de aplicación**

:::{code-block}c
:linenos:
// Código de sistema (Linux kernel style - muy idiomático)
if (unlikely(!ptr))
    goto out_free;
// Código pedagógico (más explícito)
if (ptr == NULL)
{
    goto out_free;
}

:::
<!-- {code-block}c -->

**2. Optimización vs claridad**

:::{code-block}c
:linenos:
// Idiomático optimizado (registro loop)
register int i;
for (i = 0; i < n; i++)
{ /* ... */
}
// Pedagógico (deja optimización al compilador)
for (int i = 0; i < n; i++)
{ /* ... */
}

:::
<!-- {code-block}c -->

Compiladores modernos optimizan mejor que programadores humanos en el 99% de los
casos.

**3. Expresividad de dominio vs generalidad**

:::{code-block}c
:linenos:
// Idiomático para grafos (nombres de dominio)
for (v = g->V; v; v = v->next)
{ /* ... */
}
// Pedagógico (más explícito)
for (vertice_t *vertice = grafo->vertices; vertice != NULL;
     vertice = vertice->siguiente)
{
    /* ... */
}

:::
<!-- {code-block}c -->

#### Cuándo "romper" las reglas

A medida que avances, habrá situaciones donde el código idiomático justifica
apartarse de las reglas estrictas:

✅ **Romper regla OK:**
- Estás implementando una interfaz estándar (ej: `qsort` callback)
- El patrón idiomático es universalmente reconocido
- La alternativa sería significativamente más compleja
- Trabajás en código de bajo nivel donde el control preciso es crítico

❌ **NO romper regla:**
- "Porque es más corto"
- "Vi que así lo hacen en Stack Overflow"
- Sin entender completamente las implicaciones
- En código que otros principiantes van a leer

#### Metarregla: El juicio informado

La verdadera maestría en C viene de desarrollar **juicio informado**: saber
cuándo aplicar reglas estrictamente y cuándo el contexto justifica un patrón más
idiomático pero menos explícito.

**Preguntá antes de decidir:**
1. ¿El código será más **claro** con el patrón idiomático?
2. ¿Mi audiencia (equipo) **reconoce** inmediatamente este idioma?
3. ¿La **ventaja** (brevedad, rendimiento, expresividad) justifica el costo?
4. ¿Puedo **explicar** por qué este patrón es superior aquí?

Si respondés "sí" a las cuatro, probablemente sea apropiado usar el patrón
idiomático incluso si parece violar una regla de estilo pedagógica.

#### Progresión recomendada en el curso

**Fase 1 - Fundamentos (Primeros TPs):**
- Adherencia estricta a **todas** las reglas
- Código explícito sobre código conciso
- Sin excepciones

**Fase 2 - Consolidación (TPs intermedios):**
- Introducir patrones idiomáticos estándar (early return, ternario simple)
- Mantener claridad como prioridad
- Excepciones justificadas y documentadas

**Fase 3 - Refinamiento (TPs finales, proyecto):**
- Código naturalmente idiomático
- Balance entre claridad y convenciones de C
- Juicio informado sobre cuándo optimizar para brevedad vs claridad

**Fase 4 - Más allá del curso:**
- Adaptación al estilo del equipo/proyecto
- Contribución a proyectos open source con sus guías de estilo
- Desarrollo de tu propio estilo informado por estas bases

(resumen-la-sintesis)=
### Resumen: La síntesis

El **código idiomático** y las **reglas de estilo** no son oponentes, sino
**herramientas complementarias**:

- **Las reglas** te dan un marco sólido y previenen errores comunes
- **Los idiomas** te dan fluidez y reconocimiento en la comunidad de C
- **La síntesis** es escribir código que sea idiomático *dentro* de los límites
  de claridad y seguridad establecidos por las reglas

En caso de conflicto, durante el aprendizaje: **claridad > brevedad**,
**explícito > implícito**, **seguro > conciso**.

Con experiencia, muchos patrones idiomáticos *se vuelven* claros porque los has
internalizado. Ese es el objetivo del curso: que llegues a ese punto de forma
estructurada y segura.

(ejercicios-de-autoevaluacion-patrones-y-anti-patrones)=
### Ejercicios de Autoevaluación (Patrones y Anti-patrones)

:::{exercise}
:label: ej-idio-patron-cleanup-goto
Escribí una función que abra un archivo y reserve memoria en el heap, utilizando
de forma idiomática el patrón `goto error` para liberar los recursos asignados
sin duplicar el código de limpieza en caso de fallos.

:::
<!-- {exercise} -->

:::{solution} ej-idio-patron-cleanup-goto
:class: dropdown
Este es el único uso de `goto` permitido y catalogado como idiomático para
sistemas en C:
```{code-block} c
:linenos:
#include <stdio.h>
#include <stdlib.h>
int procesar_datos_archivo(const char *ruta)
{
    FILE *archivo = NULL;
    int *buffer = NULL;
    int estado = -1;
    archivo = fopen(ruta, "r");
    if (archivo == NULL)
    {
        goto cleanup; // Falla la apertura del archivo
    }
    buffer = malloc(100 * sizeof(int));
    if (buffer == NULL)
    {
        goto cleanup; // Falla la asignación de memoria
    }
    // Lógica de procesamiento
    // ...
    estado = 0; // Éxito
cleanup:
    // Código de liberación centralizado
    free(buffer);
    if (archivo != NULL)
    {
        fclose(archivo);
    }
    return estado;
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-patron-cleanup-goto -->

:::{exercise}
:label: ej-idio-antipatron-bool
Refactorizá el siguiente bloque de código para remover las comparaciones
redundantes no idiomáticas:
```{code-block} c
:linenos:
if (esta_activo == true)
{
    if (ptr == NULL == false)
    {
        printf("Válido\n");
    }
}

```
<!-- {code-block} c -->
<!-- c -->

:::
<!-- {exercise} -->

:::{solution} ej-idio-antipatron-bool
:class: dropdown
En C, los booleanos e inicializaciones lógicas se evalúan directamente.
Refactorización idiomática en base a las reglas de la cátedra:
```{code-block} c
:linenos:
if (esta_activo)
{
    if (ptr != NULL)
    {
        printf("Válido\n");
    }
}

```
<!-- {code-block} c -->
<!-- c -->

:::
<!-- {solution} ej-idio-antipatron-bool -->

:::{exercise}
:label: ej-idio-construct-destruct

Diseñá las funciones de constructor y destructor para un tipo de dato
`conexion_t` en el heap, asegurando una liberación defensiva que ponga a `NULL`
el puntero del invocador en el destructor.

:::
<!-- {exercise} -->

:::{solution} ej-idio-construct-destruct
:class: dropdown

```{code-block} c
:linenos:
#include <stdlib.h>
typedef struct
{
    int puerto;
} conexion_t;
conexion_t *conexion_crear(int puerto)
{
    conexion_t *c = malloc(sizeof(conexion_t));
    if (c == NULL)
        return NULL;
    c->puerto = puerto;
    return c;
}
// Destructor defensivo con doble puntero para anular la referencia
void conexion_destruir(conexion_t **c)
{
    if (c == NULL || *c == NULL)
    {
        return;
    }
    free(*c);
    *c = NULL; // El puntero del invocador ahora es NULL
}

```
<!-- {code-block} c -->

:::
<!-- {solution} ej-idio-construct-destruct -->

(glosario_idioms)=
## Glosario

:::{glossary}

código idiomático
: Conjunto de patrones y convenciones culturales aceptados y compartidos por la
comunidad de un lenguaje de programación para expresar algoritmos comunes de
forma legible y natural.

tagged union
: Estructura de datos que combina una unión (`union`) para compartir el espacio
de memoria junto con un enumerador (`enum`) que actúa como etiqueta para indicar
de forma segura cuál de los miembros de la unión se encuentra activo.

:::
<!-- {glossary} -->
