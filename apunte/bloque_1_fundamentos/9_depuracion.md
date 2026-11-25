---
title: Depuración instrumental con gdb
short_title: 'Depuración con gdb'
subtitle: 'Puntos de interrupción, paso a paso, marcos de pila y trazabilidad de estado'
---

> **Público**: Estudiantes de Programación Estructurada (ciclo 2028).
>
> **Prerrequisitos**: funciones, compilación con `-g` y el [modelo de memoria y pila](../bloque_2_memoria/1_modelo_memoria.md).
>
> **Objetivos**:
> 1. Controlar la ejecución de un programa en C fijando puntos de interrupción convencionales y condicionales.
> 2. Inspeccionar la pila de llamadas, marcos activos, variables locales y memoria cruda con `gdb`.
> 3. Diagnosticar la causa raíz y la línea exacta de una violación de segmento (*segmentation fault*) o un desbordamiento de pila (*stack overflow*).
>
> **Comprobación de salida**: ante un programa que termina abruptamente con `SIGSEGV`, cargá el ejecutable en `gdb`, reproducí la falla, obtené la traza con `backtrace` e identificá la variable que contenía una dirección de memoria inválida.

(capitulo-depuracion-gdb)=
# Depuración instrumental con gdb

```c
#include <stdio.h>

void calcular_promedio(const int *valores, int cantidad) {
    int suma = 0;
    // Defecto deliberado: lazo off-by-one (<= en lugar de <)
    for (int i = 0; i <= cantidad; i++) {
        suma += valores[i]; // Lee fuera de los límites en la última iteración
    }
    printf("Promedio: %.2f\n", (double)suma / cantidad);
}

int main(void) {
    int datos[3] = {10, 20, 30};
    calcular_promedio(datos, 3);
    return 0;
}
```

Al compilar con `gcc -g -O0 -Wall -Wextra -std=c11 programa.c -o programa` e iniciar la sesión con `gdb ./programa`, podés fijar un punto de detención y seguir el valor del índice:

```text
(gdb) break calcular_promedio
Breakpoint 1 at 0x1149: file programa.c, line 4.
(gdb) run
Breakpoint 1, calcular_promedio (valores=0x7fffffffd990, cantidad=3) at programa.c:4
(gdb) print cantidad
$1 = 3
```

---

## Introducción

La **depuración** (*debugging*) es el proceso metódico de aislar, comprender y corregir comportamientos anómalos en el software. Cuando un programa no produce los resultados esperados o termina abruptamente con una violación de segmento, los desarrolladores novatos suelen apelar a llenar el código fuente con llamadas a `printf`. Esta técnica, conocida coloquialmente como «depuración por impresiones», presenta graves desventajas técnicas:

1. **Efecto de sonda (*probe effect*)**: Modifica la estructura del binario, altera el uso de registros de la CPU y cambia los tiempos de ejecución. En sistemas concurrentes o problemas sutiles de sincronización, agregar un `printf` puede enmascarar o hacer desaparecer el defecto temporalmente (el denominado *Heisenbug*).
2. **Polución de código**: Exige recompilar repetidamente, contamina la salida estándar y genera el riesgo de dejar impresiones residuales en versiones finales de producción.
3. **Incapacidad post-mortem**: Si el programa aborta abruptamente o se cuelga en un bucle infinito, los búferes de `printf` pueden no llegar a vaciarse en la terminal (*buffer flush*), mostrando información engañosa sobre el punto exacto de la falla.

Frente a esto, la **depuración instrumental** con una herramienta especializada como **GDB** (*GNU Debugger*) permite inspeccionar la memoria y pausar la CPU de forma controlada sin alterar una sola línea del código fuente.

### Trazabilidad de estado

El beneficio fundamental de GDB es la **trazabilidad**: la capacidad de responder qué valor tiene cada variable en cada instante, qué instrucción en lenguaje de máquina se está ejecutando y qué secuencia histórica de llamadas a función condujo al estado presente.

### El ciclo metódico de depuración

Depurar con rigor científico exige seguir un protocolo iterativo:

$$\text{Reproducir} \longrightarrow \text{Aislar} \longrightarrow \text{Observar} \longrightarrow \text{Hipótesis} \longrightarrow \text{Corregir} \longrightarrow \text{Verificar}$$

1. **Reproducir**: Determinar la entrada mínima exacta que desencadena el fallo de forma determinista.
2. **Aislar**: Reducir el ámbito del problema al módulo o función sospechosa.
3. **Observar**: Detener el programa antes del fallo e inspeccionar el estado de los punteros, índices y variables.
4. **Formular una hipótesis causal**: Identificar qué precondición o invariante de diseño fue violado.
5. **Corregir**: Modificar el código fuente abordando la causa raíz, no el síntoma superficial.
6. **Verificar**: Recompilar y comprobar que el caso de falla ahora funciona y que ninguna prueba de regresión se rompió.

---

## Preparar el programa

Para que GDB pueda asociar las direcciones de memoria binarias y las instrucciones de máquina con los nombres de variables y números de línea de tu código en C, el ejecutable debe contener **símbolos de depuración**.

### Banderas de compilación para depuración

El compilador GCC debe invocarse con banderas específicas:

```bash
gcc -g -O0 -Wall -Wextra -std=c11 mi_programa.c -o mi_programa
```

* `-g`: Genera información de depuración en formato estándar **DWARF**. Agrega al binario una tabla que relaciona cada instrucción en ensamblador con su archivo fuente y línea correspondiente, conservando los nombres de identificadores, tipos y estructuras.
* `-O0`: Desactiva completamente las optimizaciones del compilador.
* `-Wall -Wextra`: Activa las advertencias estándar de código para prevenir errores groseros antes de ejecutar.

#### ¿Por qué compilar estrictamente con `-O0` al depurar?

Cuando el compilador optimiza código (`-O2` o `-O3`), reorganiza instrucciones para aprovechar la canalización (*pipeline*) del procesador, elimina variables que considera redundantes manteniéndolas solo en registros efímeros y fusiona bucles. Si intentás depurar un ejecutable optimizado con GDB, experimentarás dos problemas desconcertantes:

* Al pedir el valor de una variable, GDB responderá `<optimized out>`.
* Al avanzar paso a paso, el cursor saltará caóticamente entre líneas no consecutivas o ignorará sentencias completas.

### Arrancar la sesión en GDB

Para iniciar GDB sobre tu ejecutable:

```bash
gdb ./mi_programa
```

Una vez dentro del indicador interactivo `(gdb)`:

* `run` (o `r`): Inicia la ejecución del programa.
* **Pasar argumentos por línea de comandos**: Se especifican directamente tras `run`:
  ```text
  (gdb) run archivo_entrada.txt 42
  ```
* **Redirección de entrada y salida estándar**:
  ```text
  (gdb) run < datos.in > salida.log
  ```
* `quit` (o `q`): Finaliza la sesión de depuración.

---

## Detener y avanzar

GDB permite pausar el programa en puntos estratégicos para inspeccionar el estado del proceso en reposo.

### Puntos de interrupción (*breakpoints*)

Un *breakpoint* instruye al procesador para que detenga la ejecución inmediatamente antes de ejecutar la línea o función indicada:

* `break <funcion>` (o `b <funcion>`): Pausa al ingresar a la función.
  ```text
  (gdb) break calcular_promedio
  ```
* `break <archivo>:<linea>`: Pausa en una línea específica.
  ```text
  (gdb) break main.c:25
  ```
* `info breakpoints` (o `info b`): Lista todos los puntos de interrupción activos con sus números de identificación y cantidad de veces alcanzados.
* `delete <numero>` (o `d <numero>`): Elimina el breakpoint con ese identificador.
* `disable <numero>` y `enable <numero>`: Desactiva o reactiva un breakpoint temporalmente sin borrarlo.

### Puntos condicionales (*conditional breakpoints*)

En bucles que ejecutan miles de iteraciones, detenerse manualmente en cada vuelta resulta inviable. Un punto de interrupción condicional detiene el programa solo cuando se cumple una expresión lógica booleana:

```text
(gdb) break main.c:15 if i == 999
(gdb) break procesar_nodo if nodo == NULL
```

### Comandos de avance paso a paso

Una vez detenido el programa en un punto de interrupción, disponés de comandos fundamentales para controlar la ejecución:

* `next` (o `n`): **Paso sobre** (*step over*). Ejecuta la línea actual completa. Si la línea contiene una llamada a función, ejecuta la función entera y se detiene en la línea siguiente.
* `step` (o `s`): **Paso dentro** (*step into*). Si la línea actual contiene una llamada a función, ingresa al cuerpo de la función y se detiene en su primera instrucción.
* `finish`: **Paso fuera** (*step out*). Ejecuta el resto de la función actual hasta retornar al llamador y muestra el valor devuelto.
* `continue` (o `c`): Reanuda la ejecución continua hasta encontrar el próximo breakpoint o la finalización del programa.
* `until <linea>`: Reanuda la ejecución hasta alcanzar la línea indicada, muy útil para salir rápidamente de bucles cerrados.

Todos estos comandos sólo tienen sentido en ciertos estados del programa: por ejemplo, `next` requiere que esté detenido. El diagrama resume las transiciones:

:::{plantuml} ../uml/gdb_estados.puml
:label: fig-gdb-estados
:align: center
:width: 80%
:caption: Estados por los que pasa un programa durante una sesión de GDB y los comandos que producen cada transición.
:::
<!-- {plantuml} ../uml/gdb_estados.puml -->


---

## Inspeccionar el estado

Con el programa detenido, podés inspeccionar exhaustivamente la memoria y las variables activas.

### Visualización de variables con `print`

El comando `print` (abreviado `p`) evalúa cualquier expresión válida en C en el contexto actual:

```text
(gdb) print contador
$1 = 42
(gdb) print &contador
$2 = (int *) 0x7fffffffd984
```

GDB permite especificar modificadores de formato con la barra inclinada `/`:

* `p/x variable`: Muestra el valor en base hexadecimal.
* `p/t variable`: Muestra el valor en base binaria (*two's complement*).
* `p/d variable`: Muestra el valor en decimal con signo.
* `p/c variable`: Muestra el valor interpretado como carácter ASCII.

#### Desreferencia e inspección de arreglos dinámicos

Para inspeccionar lo apuntado por un puntero o un bloque contiguo de memoria en el heap:

* `p *ptr`: Desreferencia el puntero e imprime el elemento o estructura referenciada.
* `p *ptr@N`: Sintaxis especial de GDB para imprimir un arreglo dinámico de $N$ elementos consecutivos a partir de la dirección apuntada:
  ```text
  (gdb) print *buffer@5
  $3 = {12, 45, 78, 90, 105}
  ```

### Supervisión continua con `display`

Si querés observar el cambio de una variable en cada paso sin tipear `print` repetidamente:

```text
(gdb) display i
(gdb) display arreglo[i]
```

En cada avance (`next` o `step`), GDB imprimirá automáticamente los valores registrados. Con `info display` se consulta la lista activa y con `undisplay <num>` se remueve una entrada.

### Puntos de observación (*watchpoints*)

Un *watchpoint* utiliza registros de depuración de hardware del microprocesador para monitorear una dirección de memoria y detener el programa en el instante exacto en que dicha memoria es alterada:

* `watch variable`: Detiene el programa cuando el valor de `variable` cambia.
* `rwatch variable`: Detiene el programa cuando `variable` es leída.

```text
(gdb) watch saldo_cuenta
Hardware watchpoint 2: saldo_cuenta
(gdb) continue
Hardware watchpoint 2: saldo_cuenta
Old value = 1000
New value = 850
procesar_pago (monto=150) at finanzas.c:18
```

### Inspección de memoria cruda con `x`

El comando `x` (*examine*) permite explorar bytes arbitrarios de memoria física/virtual independientemente del tipado estático:

$$\text{x} / [N][\text{formato}][\text{tamaño}] \quad \text{dirección}$$

Donde tamaño puede ser `b` (byte, 1B), `h` (halfword, 2B), `w` (word, 4B) o `g` (giant, 8B):

```text
(gdb) x/8xb &mi_estructura
0x7fffffffd990: 0x01 0x00 0x00 0x00 0x48 0x6f 0x6c 0x61
```

Inspecciona 8 bytes formateados en hexadecimal a partir de la dirección dada.

### Inspección de registros de la CPU

Para comprender el modelo de ejecución a bajo nivel, podés consultar el estado de los registros del procesador:

* `info registers`: Muestra los registros generales de la arquitectura (por ejemplo, en x86-64: `rax`, `rbx`, `rsp`, `rbp`, `rip`, etc.).
* `p $rsp`: Imprime el puntero de pila actual (*stack pointer*).
* `p $rip`: Imprime el puntero de instrucción actual (*instruction pointer* o program counter).

---

## La pila de llamadas

Cada vez que tu programa en C invoca a una función, el procesador asigna un bloque en la región de la pila (*stack*) denominado **marco de pila** (*stack frame*). El marco almacena los argumentos pasados, la dirección de retorno a la que se debe volver al finalizar y las variables locales de la función.

### Navegación de marcos con `backtrace`

Cuando el programa se detiene (sea por un breakpoint o por una excepción fatal), el comando `backtrace` (o `bt`) reconstruye la cadena histórica completa de funciones anidadas:

```text
(gdb) bt
#0  dividir (a=10, b=0) at matematicas.c:4
#1  0x0000555555555182 in procesar_datos () at logica.c:12
#2  0x00005555555551c4 in main () at principal.c:8
```

La línea `#0` representa el marco actual en ejecución. Podés cambiar el foco de inspección a cualquier marco superior del llamador:

* `frame 1` (o `f 1`): Mueve el contexto de GDB al marco `#1` (`procesar_datos`).
* `info locals`: Muestra las variables locales correspondientes al marco seleccionado.
* `info args`: Muestra los argumentos recibidos por la función del marco seleccionado.
* `up` y `down`: Suben o bajan un nivel en la jerarquía de la pila.

Cada línea de `bt` corresponde a un marco de la pila. Dibujada, la salida anterior queda así:

:::{dibu}
:label: fig-gdb-backtrace
:caption: La pila de llamadas que lista `bt`: el marco `#0` (`dividir`) está en el tope y `main` en la base. `frame 1` mueve el foco a `procesar_datos`.
:width: 70%

type: call_stack
title: "Marcos que reconstruye bt al detenerse en dividir"
showTypes: true
frames:
  - function: main
    vars: ["resultado = ?"]
  - function: procesar_datos
    returnTo: main
    vars: ["total = 10"]
  - function: dividir
    returnTo: procesar_datos
    params:
      - {name: a, value: 10, type: int}
      - {name: b, value: 0, type: int}
:::
<!-- {dibu} fig-gdb-backtrace -->


### Diagnóstico de recursión infinita y desbordamiento de pila (*stack overflow*)

En funciones recursivas, la omisión del caso base o una condición de corte defectuosa produce llamadas indefinidas hasta agotar el límite de memoria asignado a la pila por el sistema operativo:

```c
// ❌ Recursión infinita sin caso base
int factorial(int n) {
    return n * factorial(n - 1);
}
```

Al ejecutar este código en GDB:

```text
Program received signal SIGSEGV, Segmentation fault.
0x0000555555555139 in factorial (n=-261882) at rec.c:3
(gdb) bt
#0  factorial (n=-261882) at rec.c:3
#1  factorial (n=-261881) at rec.c:3
#2  factorial (n=-261880) at rec.c:3
...
#261880 factorial (n=-2) at rec.c:3
#261881 factorial (n=-1) at rec.c:3
#261882 factorial (n=0) at rec.c:3
#261883 in main () at rec.c:8
```

El análisis del `bt` revela de inmediato la causa raíz: la función continuó llamándose con valores negativos decrecientes al no detenerse en cero, acumulando cientos de miles de marcos hasta producir una violación de segmento por agotamiento de pila.

---

## Diagnóstico de fallas

### Violación de segmento (*SIGSEGV*)

Una señal `SIGSEGV` se produce cuando el hardware de paginación de la CPU (MMU) detecta que el proceso intenta acceder a una dirección de memoria virtual no asignada o con permisos incompatibles (por ejemplo, escribir en una página de solo lectura).

```c
#include <stdio.h>

void escribir_mensaje(char *destino) {
    destino[0] = 'H'; // Falla si destino es NULL o memoria de solo lectura
}

int main(void) {
    char *ptr = NULL;
    escribir_mensaje(ptr);
    return 0;
}
```

Al correr bajo GDB:

```text
Program received signal SIGSEGV, Segmentation fault.
0x000055555555514b in escribir_mensaje (destino=0x0) at test.c:4
4       destino[0] = 'H';
(gdb) bt
#0  0x000055555555514b in escribir_mensaje (destino=0x0) at test.c:4
#1  0x0000555555555171 in main () at test.c:9
(gdb) print destino
$1 = 0x0
```

GDB señala con precisión quirúrgica:
1. La línea de código exacta del fallo (`test.c:4`).
2. La instrucción causante (`destino[0] = 'H'`).
3. El valor del puntero anómalo (`destino = 0x0`, es decir, `NULL`).

### Archivos de volcado de memoria (*core dump*)

En entornos de ejecución desatendidos o servidores donde el programa se cae en producción, el sistema operativo puede generar un archivo **core dump**: una instantánea de la memoria física y los registros del proceso en el microsegundo del colapso.

Para habilitar la generación de volcados en Linux:

```bash
ulimit -c unlimited
```

Cuando el programa falle, el sistema generará un archivo `core` (o `core.<pid>`). Podés realizar un diagnóstico post-mortem completo abriendo GDB sin necesidad de reejecutar el programa:

```bash
gdb ./mi_programa core
```

GDB reconstruirá el estado exacto de la falla, permitiéndote ejecutar `bt` e inspeccionar variables locales tal como estaban al momento del error.

### Herramientas complementarias de la cátedra

Para facilitar el análisis en el laboratorio, el ecosistema de la materia incluye satélites didácticos:

* **`hal`** ([manual](../../manual/3_diagnostico/hal.md)): Analizador estático y pedagógico que interpreta el volcado de GDB y traduce la violación de memoria a explicaciones claras en español («Estás desreferenciando un puntero nulo en la línea 4»).
* **`bishop`** ([manual](../../manual/2_desarrollo/bishop.md)): Genera diagramas interactivos de la memoria stack y heap en cada paso de GDB, visualizando gráficamente punteros a nodos de listas, árboles y marcos de llamada.

---

## Depuración desde el editor

Si utilizás un entorno integrado (IDE) o la interfaz de terminal de la cátedra (**`jonesy`**), las acciones del depurador están asignadas a atajos de teclado estándar que mapean internamente a los comandos de GDB:

| Atajo estándar | Comando GDB equivalente | Acción |
| :---: | :---: | :--- |
| **F5** | `run` / `continue` | Iniciar la ejecución o continuar hasta el próximo breakpoint |
| **F9** | `break` | Alternar (*toggle*) punto de interrupción en la línea del cursor |
| **F10** | `next` | Paso sobre la línea actual (*step over*) |
| **F11** | `step` | Paso dentro de la llamada a función (*step into*) |
| **Shift + F11** | `finish` | Ejecutar hasta retornar de la función actual (*step out*) |
| **Shift + F5** | `kill` / `quit` | Detener inmediatamente la sesión de depuración |

---

## Ejercicios de Autoevaluación

### Ejercicio 1: Localización de error off-by-one en arreglo

El siguiente programa debe sumar los primeros 5 enteros de un arreglo, pero calcula un valor incorrecto o basura.

```c
#include <stdio.h>

int main(void) {
    int v[5] = {1, 2, 3, 4, 5};
    int total = 0;
    for (int i = 0; i <= 5; i++) {
        total += v[i];
    }
    printf("Total: %d\n", total);
    return 0;
}
```

1. Compilá con `-g -O0` e inicialo en `gdb`.
2. Fijá un breakpoint condicional dentro del bucle para detenerse cuando `i == 5`.
3. Inspeccioná el valor de `v[i]`. ¿Qué elemento está leyendo el programa?

#### Solución comentada

```text
(gdb) break 6 if i == 5
Breakpoint 1 at 0x1155: file main.c, line 6.
(gdb) run
Breakpoint 1, main () at main.c:6
6           total += v[i];
(gdb) print i
$1 = 5
(gdb) print v[i]
$2 = 32767   <-- Valor espurio fuera de los límites del arreglo [0..4]
```

La condición del bucle `i <= 5` ejecuta 6 iteraciones en lugar de 5. En C, los índices válidos para `v[5]` van de `0` a `4`. En `i = 5` se produce una lectura fuera de límites (*out-of-bounds read*), sumando basura de la pila al total.

---

### Ejercicio 2: Diagnóstico de propagación de argumentos anómalos con `bt`

Dada una jerarquía de llamadas complejas donde una función profunda recibe un puntero nulo:

```c
#include <stdio.h>

void nivel_tres(int *ptr) {
    *ptr = 100; // SIGSEGV
}

void nivel_dos(int *p) {
    nivel_tres(p);
}

void nivel_uno(int clave) {
    int *dato = NULL;
    if (clave > 0) {
        int x = 50;
        dato = &x;
    }
    nivel_dos(dato);
}

int main(void) {
    nivel_uno(-1);
    return 0;
}
```

Usá `gdb` para determinar en qué marco y bajo qué condición se originó el valor `NULL`.

#### Solución comentada

Al ejecutar en GDB:

```text
Program received signal SIGSEGV, Segmentation fault.
0x0000555555555141 in nivel_tres (ptr=0x0) at test.c:4
4       *ptr = 100;
(gdb) bt
#0  0x0000555555555141 in nivel_tres (ptr=0x0) at test.c:4
#1  0x000055555555515d in nivel_dos (p=0x0) at test.c:8
#2  0x000055555555518b in nivel_uno (clave=-1) at test.c:17
#3  0x00005555555551a6 in main () at test.c:21
(gdb) frame 2
#2  0x000055555555518b in nivel_uno (clave=-1) at test.c:17
17      nivel_dos(dato);
(gdb) info locals
dato = 0x0
(gdb) print clave
$1 = -1
```

Cambiando al marco `#2` con `frame 2`, descubrimos que `nivel_uno` recibió `clave = -1`, por lo que la condición `if (clave > 0)` no se cumplió y `dato` permaneció como `NULL`, siendo propagado hacia abajo hasta colapsar en `nivel_tres`.

---

### Ejercicio 3: Medición empírica de profundidad de pila

Escribí un programa con una función recursiva que reciba un contador entero e incremente su profundidad indefinidamente hasta colapsar. En GDB, averiguá cuántos marcos de pila llegó a instanciar el proceso antes de agotar la memoria.

#### Solución comentada

```c
#include <stdio.h>

void desbordar_pila(int profundidad) {
    char buffer[1024]; // Marco de 1 KB aproximadamente en la pila
    buffer[0] = (char)profundidad;
    // Uso observable del búfer para evitar advertencias de optimización o variables sin usar
    if (profundidad == 1) {
        printf("Dirección base de pila aproximada: %p\n", (void *)buffer);
    }
    desbordar_pila(profundidad + 1);
}

int main(void) {
    desbordar_pila(1);
    return 0;
}
```

Bajo GDB:

```text
Program received signal SIGSEGV, Segmentation fault.
0x0000555555555153 in desbordar_pila (profundidad=7902) at stack.c:5
5       desbordar_pila(profundidad + 1);
(gdb) print profundidad
$1 = 7902
```

El límite por omisión de la pila en Linux suele ser de 8 MB (`ulimit -s` = 8192 KB). Con marcos locales de ~1 KB, el proceso agotó la memoria virtual disponible al alcanzar aproximadamente 7900 llamadas recursivas anidadas.

---

## Glosario

* **Punto de interrupción (*breakpoint*)**: Dirección de memoria o línea de código donde el depurador suspende la ejecución del programa para devolver el control al usuario.
* **Punto de observación (*watchpoint*)**: Mecanismo de monitoreo soportado por hardware que detiene la CPU cuando se escribe o se lee en una posición de memoria específica.
* **Marco de pila (*stack frame*)**: Región contigua en la pila de memoria que contiene las variables locales, argumentos y dirección de retorno correspondientes a una invocación de función particular.
* **Traza de pila (*backtrace*)**: Lista ordenada de los marcos de pila activos en un momento determinado, desde la función actual en ejecución hasta el punto de entrada `main`.
* **Volcado de memoria (*core dump*)**: Archivo generado por el sistema operativo al abortar un proceso anormalmente, conteniendo el estado completo del espacio de direcciones de memoria y los registros del procesador.
* **DWARF**: Formato estándar de metadatos de depuración incrustado en binarios ELF utilizado por GCC y GDB para asociar código de máquina con código fuente.

---

## Síntesis y Resumen

| Tarea de depuración | Comando GDB principal | Banderas o modificadores útiles |
| :--- | :--- | :--- |
| **Iniciar o reanudar ejecución** | `run` (`r`) / `continue` (`c`) | `run arg1 arg2 < entrada.txt` |
| **Fijar interrupción en función** | `break <nombre>` (`b`) | `break main` |
| **Fijar interrupción en línea** | `break <archivo>:<linea>` | `break logica.c:42` |
| **Interrupción condicional** | `break <linea> if <cond>` | `break 18 if total == 0` |
| **Avanzar una línea (paso sobre)** | `next` (`n`) | No ingresa en llamadas a funciones |
| **Avanzar una línea (paso dentro)**| `step` (`s`) | Ingresa en el cuerpo de la función invocada |
| **Salir de la función actual** | `finish` | Ejecuta hasta el retorno y muestra resultado |
| **Ver valor de una variable** | `print <var>` (`p`) | `p/x` (hex), `p/t` (binario), `p *ptr@N` |
| **Monitorear variable en cada paso**| `display <var>` | `undisplay <num>` para desactivar |
| **Detener ante modificación de memoria**| `watch <var>` | `rwatch` para monitorear lecturas |
| **Inspeccionar memoria cruda** | `x/<cant><formato><tam> <dir>`| `x/16xb &buffer` |
| **Inspeccionar pila de llamadas** | `backtrace` (`bt`) | `bt full` (incluye variables locales) |
| **Cambiar de marco de pila** | `frame <num>` (`f`) | `info locals`, `info args` |
| **Inspeccionar registros de la CPU**| `info registers` | `p $rsp`, `p $rip` |
