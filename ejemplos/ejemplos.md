---
title: Ejemplos
short_title: ejemplos
subtitle: Ejemplos de las cuestiones vistas
---

## Archivos

### [`8_archivos/archivos.c`](8_archivos/archivos.c)

Este ejemplo muestra cómo abrir y leer un archivo carácter por carácter. Además,
demuestra el uso de `perror` y `errno` para un manejo robusto de archivos.

### [`8_archivos/archivos1.c`](8_archivos/archivos1.c)

Este ejemplo demuestra cómo abrir un archivo en modo escritura, interactuando
con el usuario para recibir datos. Incluye un manejo de errores para `fopen`,
mostrando cómo asegurar que el archivo se abra correctamente.

### [`8_archivos/archivos2.c`](8_archivos/archivos2.c)

Este ejemplo ilustra el comportamiento del sistema de archivos al intentar
escribir en un archivo de solo lectura. Demuestra cómo `errno` y `strerror`
pueden usarse para obtener información detallada sobre el estado de las
operaciones.

### [`8_archivos/archivos3.c`](8_archivos/archivos3.c)

Este ejemplo abre un archivo en modo escritura y escribe un mensaje en él.
Incluye manejo de errores tanto para la apertura como para la escritura en el
archivo.

## Argumentos

### [`9_argumentos/argumentos_base.c`](9_argumentos/argumentos_base.c)

Este es un ejemplo básico de cómo acceder a los argumentos de la línea de
comandos. Itera sobre `argv` y muestra cada argumento.

### [`9_argumentos/argumentos.c`](9_argumentos/argumentos.c)

Un ejemplo más avanzado de manejo de argumentos. Muestra cómo convertir un
argumento de cadena a un número usando `strtol`, e incluye validación de la
conversión. También demuestra una función `implacable` que procesa una cadena.

### [`9_argumentos/bandera.c`](9_argumentos/bandera.c)

Este ejemplo muestra cómo implementar una bandera simple, en este caso `--help`.
El programa revisa los argumentos y si encuentra `--help`, muestra un mensaje de
ayuda y termina.

### [`9_argumentos/environ.c`](9_argumentos/environ.c)

Este ejemplo enseña cómo acceder a las variables de entorno del sistema. Itera
sobre el arreglo `envp` y muestra todas las variables de entorno.

### [`9_argumentos/muestra.c`](9_argumentos/muestra.c)

Un ejemplo simple que muestra el número total de argumentos pasados al programa
y luego los lista.

## Varios

### [`verificacion.c`](verificacion.c)

Este ejemplo contiene una función para sumar la diagonal principal de una matriz
cuadrada. La función `sumar_diagonal_principal` toma una matriz y su dimensión
como entrada y devuelve la suma de los elementos de la diagonal.

## Arreglos

### [`9_argumentos/numeros.c`](9_argumentos/numeros.c)

Este ejemplo toma dos números como argumentos de línea de comandos, los
convierte a enteros usando `atoi`, los suma y muestra el resultado. Incluye
manejo de errores para la cantidad de argumentos.

### [`4_secuencias/alv.c`](4_secuencias/alv.c) y [`4_secuencias/alv_2.c`](4_secuencias/alv_2.c)

Estos ejemplos muestran el uso de "Arreglos de Longitud Variable" (Variable
Length Arrays o VLAs), una característica de C99. El tamaño del arreglo se
determina en tiempo de ejecución a partir de la entrada del usuario. Luego,
imprime el tamaño del arreglo en bytes.

### [`4_secuencias/arreglo_size.c`](4_secuencias/arreglo_size.c) y [`4_secuencias/cadenas.c`](4_secuencias/cadenas.c)

Estos ejemplos muestran una función que ordena una cadena de caracteres
alfabéticamente. La función `ordena_caracteres` toma un arreglo de caracteres y
lo ordena en el lugar. El `main` demuestra cómo usar la función y también
explora el comportamiento al pasar un literal de cadena a una función que lo
modifica. TODO: REVISAR

### [`4_secuencias/decay.c`](4_secuencias/decay.c)

Este ejemplo ilustra el concepto de "degradación de arreglos" (array decay).
Cuando un arreglo se pasa a una función, se "degrada" a un puntero al primer
elemento. Esto significa que `sizeof` dentro de la función devuelve el tamaño de
un puntero, no el tamaño total del arreglo.

### [`4_secuencias/degradacion.c`](4_secuencias/degradacion.c)

Otro ejemplo de degradación de arreglos. La función `generador` recibe un
arreglo de caracteres y al imprimir su `sizeof` se observa que es el tamaño de
un puntero. La función modifica el primer carácter del arreglo, demostrando que
el cambio se refleja en el `main`.

### [`4_secuencias/imprimidor.c`](4_secuencias/imprimidor.c)

Este ejemplo muestra una función `imprimidor` que imprime los caracteres de una
cadena junto con su índice, hasta que encuentra el carácter nulo.

### [`4_secuencias/limites.c`](4_secuencias/limites.c)

Este ejemplo explora el comportamiento de los arreglos cuando se accede a
índices fuera de sus límites definidos. El lazo `for` itera más allá del tamaño
del arreglo para mostrar la importancia de un manejo cuidadoso de los límites.
TODO: REVISAR

### [`4_secuencias/side.c`](4_secuencias/side.c)

Este ejemplo presenta una función `maximo` que, además de encontrar el valor
máximo en un arreglo, utiliza el primer elemento del mismo para almacenar dicho
máximo. El `main` muestra el estado del arreglo antes y después de la llamada
para ilustrar este interesante efecto secundario.

### [`4_secuencias/size_of.c`](4_secuencias/size_of.c)

Este ejemplo imprime el tamaño en bytes de varios tipos de datos fundamentales
en C: `char`, `int`, `float`, `double` y `long long`. Es útil para entender cómo
se almacena cada tipo en la memoria.

## Base

### [`1_base/for.c`](1_base/for.c)

Este archivo muestra cuatro ejemplos diferentes de lazos `for`: un lazo básico,
un lazo con múltiples variables de control, un lazo `for` sin cuerpo y un lazo
infinito con una condición de ruptura.

### [`5_compilacion/hola.c`](5_compilacion/hola.c)

El clásico "Hola Mundo" en C. Simplemente imprime "Hola mundo C." en la consola.

### [`5_compilacion/proyecto/main.c`](5_compilacion/proyecto/main.c)

Otro "Hola Mundo", pero este muestra el uso de las macros `EXIT_SUCCESS` y
`EXIT_FAILURE` para los valores de retorno de `main`.

## Benchmark

### [`benchmark.c`](benchmark.c)

Este es un programa de benchmark simple. Realiza un cálculo intensivo en un lazo
anidado para medir el rendimiento. Toma un número de la línea de comandos y lo
usa en los cálculos.

## Cadenas

### [`4_secuencias/cadenas.c`](4_secuencias/cadenas.c)

Este archivo contiene varios fragmentos de código que operan sobre cadenas y
arreglos. Cuenta las ocurrencias de un carácter en una cadena, modifica un
arreglo de enteros y demuestra el resultado de una asignación dentro de una
condición `if`.

## Compilación

### [`5_compilacion/hola.c`](5_compilacion/hola.c)

Una versión modificada de "Hola Mundo" donde la llamada a `printf` está
comentada. Se utiliza para mostrar cómo el compilador puede generar un
ejecutable que realiza operaciones internas sin producir salida visible.

### [`5_compilacion/maradona.c`](5_compilacion/maradona.c)

Un ejemplo de código ofuscado en C. Usa macros `#define` para reemplazar
palabras clave de C con la letra "e" repetida, mostrando las capacidades del
preprocesador de una forma creativa.

### [`5_compilacion/preproc.c`](5_compilacion/preproc.c)

Este archivo muestra la salida del preprocesador de C. Las directivas `#` al
principio indican el archivo original y el número de línea.

## Construcción

### [`5_compilacion/hola.c`](5_compilacion/hola.c)

Otro "Hola Mundo", probablemente utilizado en conjunto con un `Makefile` para
demostrar el proceso de construcción.

## Memoria Dinámica

### [`11_memoria/maloco.c`](11_memoria/maloco.c)

Este ejemplo muestra el uso de `calloc` y `realloc` para manejar memoria
dinámica. Se reserva memoria para un arreglo, se rellena con valores, se
imprime, y luego se redimensiona con `realloc` a un tamaño mayor y menor.

### [`11_memoria/reloco.c`](11_memoria/reloco.c)

Este ejemplo contiene varias demostraciones sobre el manejo de memoria. Incluye
un lazo que explora la escritura en la memoria, una función recursiva para
observar el comportamiento de la pila, y un bloque que demuestra el uso de
`malloc`, `memcpy` y `memset`. TODO: REVISAR

### [`11_memoria/void.c`](11_memoria/void.c)

Este ejemplo demuestra el uso de punteros `void` con `malloc` para una gestión
de memoria genérica. Ilustra cómo se puede reservar memoria, convertirla a un
tipo específico para su uso, y explora el comportamiento de `free` al ser
llamado con un puntero desplazado. TODO: REVISAR

## Punteros a Funciones

### [`7_punteros/puntero.c`](7_punteros/puntero.c)

Un ejemplo de punteros a funciones. Define un tipo `f_operacion_t` para un
puntero a una función que toma dos enteros y devuelve un entero. La función
`selectora` devuelve un puntero a `suma` o `resta` según el carácter de entrada.

### [`7_punteros/puntero2.c`](7_punteros/puntero2.c)

Un ejemplo más simple de puntero a función. Un puntero a función se asigna
directamente a la dirección de la función `resta` y luego se usa para llamar a
la función.

### [`7_punteros/qsort.c`](7_punteros/qsort.c)

Este ejemplo muestra cómo usar la función `qsort` de la biblioteca estándar para
ordenar un arreglo. Se definen dos funciones de comparación,
`compara_menor_mayor` y `compara_mayor_menor`, que se pasan a `qsort` para
controlar el orden.

### [`7_punteros/senales.c`](7_punteros/senales.c)

Este ejemplo demuestra el manejo de señales en C. La función `signal` se usa
para registrar un "manejador" (`handler`) para la señal `SIGUSR1`. El programa
entra en un lazo infinito y cuando recibe la señal `SIGUSR1`, se ejecuta el
manejador.

## Funciones

### [`3_funciones/estatico.c`](3_funciones/estatico.c)

Este ejemplo ilustra el uso de variables estáticas dentro de una función. La
variable `veces` se declara como `static`, por lo que conserva su valor entre
llamadas a la función `incremento`.

## Make

### [`5_compilacion/proyecto/main.c`](5_compilacion/proyecto/main.c)

Un "Hola Mundo" simple, probablemente parte de un ejemplo básico de `Makefile`.

### [`5_compilacion/funciones.c`](5_compilacion/funciones.c)

Una función `saludar` simple, diseñada para ser compilada por separado y
enlazada con un `main` como parte de un ejemplo de `Makefile` de complejidad
media.

### [`5_compilacion/proyecto/main.c`](5_compilacion/proyecto/main.c)

El `main` correspondiente a `make_mid/funciones.c`. Incluye `funciones.h` y
llama a la función `saludar`.

### [`5_compilacion/ejercicio.c`](5_compilacion/ejercicio.c)

Contiene la función `suma_lenta`, que suma dos números usando lazos `while` en
lugar del operador `+`. Es parte de un ejemplo de `Makefile` para un trabajo
práctico.

### [`5_compilacion/proyecto/main.c`](5_compilacion/proyecto/main.c)

El `main` para el ejemplo del trabajo práctico. Llama a `suma_lenta` con
diferentes valores para probar su funcionamiento.

### [`5_compilacion/prueba.c`](5_compilacion/prueba.c)

Otro `main` para el trabajo práctico, que llama a `suma_lenta` con un solo par
de valores.

## Matrices

### [`6_matrices/aritmetica.c`](6_matrices/aritmetica.c)

Este ejemplo muestra cómo acceder a los elementos de una matriz utilizando
aritmética de punteros en lugar de la sintaxis de corchetes `[][]`.

### [`6_matrices/matri.c`](6_matrices/matri.c)

Un ejemplo simple que inicializa una matriz de 3x3 con valores del 0 al 8 y
luego la imprime en la consola.

### [`6_matrices/matrix_1.c`](6_matrices/matrix_1.c)

Este ejemplo define una función `imprimir_matriz` que toma una matriz como
argumento. Para que funcione, el tamaño de la columna debe ser una constante de
preprocesador.

### [`6_matrices/matrix_2.c`](6_matrices/matrix_2.c)

Similar a `matrix_1.c`, pero la función `imprimir_matriz` toma el número de
columnas como un argumento, lo que es una característica de C99 (arreglos de
longitud variable). También muestra una forma alternativa de imprimir la matriz
tratándola como un solo arreglo unidimensional.

### [`6_matrices/sizes.c`](6_matrices/sizes.c)

Este ejemplo demuestra cómo calcular el número de filas, columnas y elementos
totales de una matriz utilizando el operador `sizeof`.

## Memoria

### [`11_memoria/nuke.c`](11_memoria/nuke.c)

Este programa demuestra el efecto de la asignación continua de memoria en un
lazo. En cada iteración, duplica la cantidad de memoria reservada con `malloc`,
mostrando cómo se puede consumir la memoria disponible del sistema.

### [`11_memoria/stack.c`](11_memoria/stack.c)

Este ejemplo explora el ciclo de vida de las variables en la pila (stack). La
`funcionA` muestra lo que sucede al devolver un puntero a una variable local.
Las otras funciones, `funcionB`, `funcionC` y `funcionD`, ilustran el estado de
las variables locales no inicializadas. TODO: REVISAR

### [`11_memoria/stack_2.c`](11_memoria/stack_2.c)

Este ejemplo explora el uso de variables locales en la pila. Las funciones
`func_1` y `func_2` utilizan variables locales en sus cálculos para mostrar cómo
el estado de la pila puede influir en los resultados. TODO: REVISAR

## Código Ofuscado

### [`2_gradual/donut.c`](2_gradual/donut.c)

Un ejemplo clásico de código ofuscado. Este programa, a pesar de su apariencia
confusa, genera una animación de un donut girando en 3D en la terminal.

### [`2_gradual/donut2.c`](2_gradual/donut2.c)

Otra versión del donut en C, aún más ofuscada y con algunas características
adicionales.

## Preprocesador

### [`5_compilacion/definir.c`](5_compilacion/definir.c)

Este ejemplo muestra el uso de las directivas de preprocesador `#define` y
`#ifndef`. Define una constante `MAXIMUS` y luego define `MAX` solo si no ha
sido definido antes.

### [`5_compilacion/loop.c`](5_compilacion/loop.c)

Un ejemplo simple de un lazo que suma los elementos de un arreglo. Se usa para
demostrar la diferencia en el código ensamblador generado con y sin
optimizaciones del compilador.

### [`5_compilacion/optimiza.c`](5_compilacion/optimiza.c)

Este ejemplo demuestra el concepto de código inalcanzable. La función `suma`
tiene una sentencia `printf` después de la declaración `return`, mostrando que
cualquier código después de un `return` en una función no será ejecutado.

### [`5_compilacion/proyecto/main.c`](5_compilacion/proyecto/main.c), [`5_compilacion/proyecto/matematicas.c`](5_compilacion/proyecto/matematicas.c) y [`5_compilacion/separado.c`](5_compilacion/separado.c)

Estos archivos demuestran la importancia de las guardas de inclusión en los
archivos de cabecera. Incluyen `guarda.h` (que tiene guardas) y `sin_guarda.h`
(que no las tiene) dos veces, lo que permite observar cómo las guardas previenen
errores de doble inclusión.

## Punteros

### [`7_punteros/give.c`](7_punteros/give.c) y [`7_punteros/give2.c`](7_punteros/give2.c)

Estos ejemplos muestran una técnica para "esconder" una cadena de texto dentro
de números enteros de 64 bits. Luego, al convertir la dirección de las variables
a un puntero a `char`, se puede imprimir la cadena.

### [`7_punteros/indirecto.c`](7_punteros/indirecto.c)

Este ejemplo demuestra el uso de punteros dobles para modificar punteros en una
función. La función `indirecto` toma dos punteros dobles y hace que el primero
apunte a lo que apunta el segundo.

### [`7_punteros/mazazo.c`](7_punteros/mazazo.c)

Este ejemplo explora el acceso a la memoria más allá de los límites reservados
con `malloc`. Se reserva un solo byte y luego se itera mucho más allá de ese
límite para observar el comportamiento del programa en esta situación. TODO:
REVISAR

### [`7_punteros/ptr.c`](7_punteros/ptr.c)

Un ejemplo simple de punteros. Muestra cómo declarar un puntero, asignarle la
dirección de una variable y cómo modificar el valor de la variable a través del
puntero.

### [`7_punteros/puntero.c`](7_punteros/puntero.c)

Este ejemplo muestra la declaración de un puntero constante a un entero
constante. Ni el puntero ni el valor al que apunta pueden ser modificados.
También ilustra la degradación de arreglos.

### [`7_punteros/swap_generico.c`](7_punteros/swap_generico.c)

Este ejemplo contiene una función `swap` genérica que puede intercambiar los
valores de dos variables de cualquier tipo. Usa `memcpy` y `malloc` para
realizar el intercambio. El `main` de este archivo parece no estar relacionado y
muestra el alcance de las variables. TODO: REVISAR

## Recursividad

### [`15_recursividad/ackermann.c`](15_recursividad/ackermann.c)

Implementación de la función de Ackermann, un ejemplo clásico de una función
recursiva que no es primitivamente recursiva. Crece muy rápidamente y es una
excelente manera de observar el comportamiento de la pila con recursividad
profunda.

### [`3_funciones/ejemplo.c`](3_funciones/ejemplo.c)

Una función recursiva simple que calcula la suma de los números desde `valor`
hasta 1. Imprime mensajes para mostrar el flujo de la recursividad.

### [`15_recursividad/factorial.c`](15_recursividad/factorial.c)

Una implementación recursiva de la función factorial.

### [`15_recursividad/fibonacci.c`](15_recursividad/fibonacci.c)

Una implementación recursiva para calcular un término de la secuencia de
Fibonacci. Es útil para analizar la complejidad y eficiencia de los algoritmos
recursivos.

### [`15_recursividad/suma.c`](15_recursividad/suma.c)

Contiene dos funciones recursivas: `factorial` y `suma`. El `main` solo usa
`factorial`. La función `suma` calcula la suma de los números desde `n` hasta 1
e imprime el flujo de la recursión.

## Ámbito (Scope)

### [`3_funciones/scopes.c`](3_funciones/scopes.c)

Este ejemplo muestra cómo las variables declaradas dentro de bloques `{}` tienen
un ámbito local a ese bloque. También ilustra el estado de una variable no
inicializada.

### [`3_funciones/scopes_2.c`](3_funciones/scopes_2.c)

Un ejemplo más complejo de ámbito de variables, que involucra variables
globales, locales y estáticas. Muestra cómo el compilador resuelve a qué
variable se refiere cada nombre según el ámbito.

### [`3_funciones/scoping.c`](3_funciones/scoping.c)

Este ejemplo ilustra el "ocultamiento de nombres" (name hiding). Dentro del lazo
`for`, se declara una nueva variable `a` que oculta la `a` del ámbito exterior.

## Estructuras

### [`14_estructuras/segura_struct.c`](14_estructuras/segura_struct.c)

Este ejemplo define una estructura `cadena_t` para manejar cadenas de forma más
segura, almacenando la capacidad junto con el puntero a los datos. También
muestra el uso de `enum` para definir tipos enumerados.

## Comportamiento Indefinido

### [`2_gradual/side_effects.c`](2_gradual/side_effects.c)

Este ejemplo demuestra el concepto de código inalcanzable. La función `suma`
tiene una sentencia `printf` después de la declaración `return`, mostrando que
cualquier código después de un `return` en una función no será ejecutado.

### [`2_gradual/stack2.c`](2_gradual/stack2.c)

Similar a `memoria/stack.c`, este ejemplo explora el resultado de devolver un
puntero a una variable local. La función `puntero_a_cadena` devuelve un puntero
a un arreglo en la pila, ilustrando el ciclo de vida de la memoria de la pila.
TODO: REVISAR
