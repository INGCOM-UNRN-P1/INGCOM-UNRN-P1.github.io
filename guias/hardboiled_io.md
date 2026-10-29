# Entrada y salida con Hardboiled

Esta guía practica tres periféricos de la placa RV32I emulada por Hardboiled: LEDs, switches y UART. Las consignas y los casos de prueba originales están en las lecciones [1 — LEDs](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/data/tutorial/01-leds/leccion.md), [2 — switches](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/data/tutorial/02-switches/leccion.md) y [3 — UART](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/data/tutorial/03-uart/leccion.md). La [referencia del SDK](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/runtime/include/hardboiled.h) y el [manual de Hardboiled](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/MANUAL.md) documentan la implementación y los comandos.

## Preparar y ejecutar

`hardboiled tutorial start N` copia los archivos iniciales de la lección —incluidos `leccion.md`, `main.c` y `casos.toml`— a un directorio de trabajo. Por ejemplo:

```bash
hardboiled tutorial start 1
```

`hardboiled run ...` compila un archivo fuente C si hace falta y abre la interfaz interactiva (TUI), detenida al comienzo de `main`. También se puede compilar sin abrir la TUI:

```bash
hardboiled build programa.c
hardboiled run leccion-01-leds/main.c
```

`hardboiled tutorial check N` compila el `main.c` de esa lección y ejecuta sus casos de prueba. Al terminar cada programa, comprobalo con el número correspondiente:

```bash
hardboiled tutorial check 1
hardboiled tutorial check 2
hardboiled tutorial check 3
```

En la TUI, `F5` o `c` continúa; `F6` o `p` pausa; `F9` o `b` alterna un breakpoint; `F10` o `n` avanza sobre una llamada; `F11` o `s` entra en ella; `Shift+F11` o `o` sale de la función; `F7` o `i` ejecuta una instrucción; `F8` o `u` retrocede; y `F4` o `g` corre hasta el cursor. `r` reinicia, `q` sale y `?` muestra la ayuda. Las teclas `0`–`7` accionan switches en la TUI; estas lecciones usan específicamente `0`–`3`, que corresponden a los cuatro switches de la placa.

## MMIO: periféricos como registros

Con entrada/salida mapeada en memoria (MMIO), ciertos accesos a direcciones de memoria se dirigen a periféricos, no a la RAM. El programa lee o escribe registros como si fueran ubicaciones de memoria; en C, el SDK los declara `volatile` para que cada acceso se conserve como una operación observable y el compilador no lo elimine ni reutilice un valor anterior. `volatile` no garantiza atomicidad ni sincronización con otros datos. `HB_MMIO_BASE` es `0x40000000`, y cada registro se identifica por un desplazamiento desde esa base.

| Registro | Desplazamiento | Dirección | Acceso y función |
|---|---:|---:|---|
| `LEDS` | `+0x000` | `0x40000000` | Lectura/escritura; 8 bits, bit 0 es el LED derecho y bit 7 el izquierdo. |
| `SWITCHES` | `+0x004` | `0x40000004` | Sólo lectura; estado de los 4 switches en los 4 bits bajos. |
| `UART_TX` | `+0x010` | `0x40000010` | Escritura; byte que se transmite por UART. |
| `UART_STATUS` | `+0x014` | `0x40000014` | Lectura; bit 0 indica que TX está listo y bit 1 que hay un byte recibido. |
| `UART_RX` | `+0x018` | `0x40000018` | Lectura; siguiente byte recibido. |
| `UART_CTRL` | `+0x01C` | `0x4000001C` | Escritura; bit 0 habilita la solicitud de IRQ mientras haya datos RX. |

El encabezado `hardboiled.h` proporciona nombres y funciones inline para esos registros: por ejemplo, `led_set`, `led_on`, `led_off`, `switch_get`, `switch_read`, `uart_puts`, `uart_putc` y `uart_gets`. Usá esas macros y funciones en vez de escribir direcciones a mano. El encabezado se genera a partir de `board.toml`; con una placa personalizada, sus valores pueden variar y el encabezado generado refleja esa configuración.

## 1. Controlar los LEDs

Cada bit del argumento de `led_set` representa un LED. Este programa enciende los LEDs 0, 2, 5 y 7 (`0xA5`) y apaga los demás:

```c
#include "hardboiled.h"

int main(void)
{
    led_set(0xA5u);
    return 0;
}
```

La función `led_on(i)` enciende un LED individual y `led_off(i)` lo apaga. Para ejecutar la copia de la lección y validar el resultado:

```bash
hardboiled run leccion-01-leds/main.c
hardboiled tutorial check 1
```

## 2. Leer los switches

`switch_get()` obtiene el estado conjunto de los switches y `switch_read(i)` lee uno. El ejemplo copia el estado a los LEDs 0–3, muestra su complemento en los LEDs 4–7 y devuelve la cantidad de switches activos:

```c
#include "hardboiled.h"

int main(void)
{
    uint32_t switches = switch_get() & 0x0Fu;
    uint32_t leds = switches | ((~switches & 0x0Fu) << 4);
    int activos = 0;

    led_set(leds);
    for (unsigned int i = 0; i < 4; i++) {
        activos += switch_read(i);
    }

    return activos;
}
```

En la TUI, cambiá los cuatro switches con `0`–`3`. La opción `--switches` permite fijar su estado al ejecutar; por ejemplo, `--switches 0b1010`. Comprobá la solución con:

```bash
hardboiled run leccion-02-switches/main.c --switches 0b1010
hardboiled tutorial check 2
```

## 3. Transmitir y recibir por UART

`uart_puts` transmite una cadena y `uart_putc` un carácter. `uart_gets(buffer, size)` espera una línea, no guarda el CR/LF, termina el texto con `'\0'` y devuelve la cantidad de caracteres leídos. Este programa pregunta el nombre y responde con un saludo:

```c
#include "hardboiled.h"

int main(void)
{
    char nombre[64];
    uart_puts("¿Cómo te llamás?\n");
    int longitud = uart_gets(nombre, 64);

    if (longitud == 0) {
        uart_puts("Hola, desconocido!\n");
    } else {
        uart_puts("Hola, ");
        uart_puts(nombre);
        uart_puts("!\n");
    }

    return longitud;
}
```

Escribí el nombre en la consola de la TUI. Para proporcionar una línea por entrada estándar en modo sin interfaz, usá:

```bash
printf 'Ada\n' | hardboiled run leccion-03-uart/main.c --headless --uart-input -
hardboiled tutorial check 3
```
