# Interrupciones con Hardboiled

Esta guía continúa [Hardboiled I/O](hardboiled_io.md) con el timer y las interrupciones de la placa RV32I emulada por Hardboiled. Se apoya en las lecciones [4 — timer](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/data/tutorial/04-timer/leccion.md), [5 — interrupciones](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/data/tutorial/05-interrupciones/leccion.md) y [6 — botones](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/data/tutorial/06-botones/leccion.md). La [referencia del SDK](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/src/hardboiled/runtime/include/hardboiled.h) y el [manual](https://github.com/INGCOM-UNRN-P1/hardboiled/blob/main/MANUAL.md) documentan los detalles.

Los programas de esta guía se compilaron y se probaron con `hardboiled test`.

## Preparar y comprobar

```bash
hardboiled tutorial start 4     # crea leccion-04-timer/ (main.c, casos.toml, leccion.md)
hardboiled run leccion-04-timer/main.c
hardboiled tutorial check 4
```

Lo mismo vale para `start 5`, `start 6` y `check 5`, `check 6`. `run` abre la TUI detenida al comienzo de `main`; `check` compila el `main.c` de la lección y corre su `casos.toml`.

## Registros y funciones usados

| Registro | Desplazamiento | Función |
|---|---:|---|
| `TIMER_CTRL` | `+0x020` | Bit 0 habilita el timer; bit 1 hace que pida IRQ. |
| `TIMER_RELOAD` | `+0x024` | Período en ciclos. |
| `TIMER_STATUS` | `+0x02C` | Bit 0 indica que venció; escribir 1 lo limpia. |
| `BUTTONS_STATE` | `+0x030` | Sólo lectura; botones apretados ahora. |
| `BUTTONS_IRQ_EN` | `+0x034` | Máscara de botones que piden la IRQ. |
| `BUTTONS_PENDING` | `+0x03C` | Flancos detectados; escribir 1 limpia. |

Líneas de IRQ: `IRQ_TIMER0` (0), `IRQ_UART0` (1) e `IRQ_BUTTONS` (2). Funciones de `hardboiled.h`: `timer_start(ciclos, con_irq)`, `timer_expired()`, `timer_clear()`, `timer_stop()`, `attach_irq(linea, isr)`, `interrupts_enable()`, `interrupts_disable()`, `wait_for_interrupt()`, `button_irq_enable(mascara)`, `buttons_pending()`, `buttons_clear(mascara)`, `button_read(i)` y `hb_cycles()`.

## 1. Timer por sondeo (lección 4)

El timer cuenta ciclos de CPU. Cada `RELOAD` ciclos vence y marca `TIMER_STATUS`. Sin interrupciones, el programa pregunta repetidamente si ya venció (*sondeo*, o espera activa). Hay que bajar la marca con `timer_clear()`; si no, `timer_expired()` sigue en 1 y el lazo no espera.

Cinco parpadeos del LED 0 (10 cambios), imprimiendo `*` en cada uno:

```c
#include "hardboiled.h"

#define PERIODO 50000u
#define CAMBIOS 10

int main(void)
{
    int cambios = 0;

    timer_start(PERIODO, 0);
    while (cambios < CAMBIOS) {
        while (!timer_expired()) { }
        timer_clear();
        led_toggle(0);
        uart_putc('*');
        cambios++;
    }
    timer_stop();
    led_off(0);
    uart_putc('\n');
    return cambios;
}
```

El `0` de `timer_start` indica que el timer no pide interrupción. Este programa termina, así que `casos.toml` compara la salida y el código de retorno:

```toml
[[case]]
name = "cinco parpadeos"
expect_uart = "**********\n"
expect_leds = 0
expect_exit = 10
```

En la TUI, la tecla `h` muestra que casi todas las instrucciones se gastan en la espera activa. Las interrupciones evitan ese gasto.

## 2. Timer por interrupción (lección 5)

Con la IRQ habilitada, cuando el timer vence la CPU guarda su contexto, ejecuta una función (la *rutina de servicio*, ISR) y retoma donde estaba. Para que funcione hacen falta tres habilitaciones independientes:

1. `attach_irq(IRQ_TIMER0, isr)` registra la ISR y habilita la línea en el controlador de interrupciones.
2. `timer_start(periodo, 1)` hace que el timer pida su IRQ.
3. `interrupts_enable()` habilita las interrupciones globalmente.

Si `main()` llama a `wait_for_interrupt()` y falta alguna, Hardboiled informa un *deadlock* (`hardboiled explain wfi-deadlock`).

### `volatile`

Una variable que escribe la ISR y lee `main()` debe declararse `volatile`. Sin el calificador, el compilador puede asumir que nadie más la modifica y no volver a leerla de memoria dentro del lazo de `main()`, con lo que la espera podría no terminar. La ISR no recibe parámetros ni devuelve valor: comunica su resultado por variables globales.

```c
#include "hardboiled.h"

#define PERIODO 20000u
#define TICKS 8

static volatile int ticks;

void on_tick(void)
{
    ticks++;
}

int main(void)
{
    attach_irq(IRQ_TIMER0, on_tick);
    timer_start(PERIODO, 1);
    interrupts_enable();

    while (ticks < TICKS) {
        wait_for_interrupt();
        seg_show_dec((uint32_t)ticks);
    }

    timer_stop();
    interrupts_disable();
    uart_puts("ticks: ");
    uart_putc((char)('0' + ticks));
    uart_putc('\n');
    return ticks;
}
```

`wait_for_interrupt()` duerme la CPU hasta la próxima IRQ habilitada, por lo que `main()` no gasta instrucciones esperando. La ISR debe ser corta y sin esperas.

```toml
[[case]]
name = "ocho ticks"
expect_uart = "ticks: 8\n"
expect_display = "8"
expect_exit = 8
```

:::{warning}
Este lazo tiene una carrera: si la IRQ llega después de evaluar `ticks < TICKS` y antes de ejecutar `wfi` (la instrucción que `wait_for_interrupt()` emite para dormir la CPU), la ISR corre antes de dormir y `main()` espera hasta el tick siguiente. Aquí es inofensivo porque el timer es periódico. Con eventos únicos, como un botón, conviene que el estado se vuelva a revisar después de cada despertar, como en la sección 3.
:::

## 3. Botones con IRQ (lección 6)

Los cuatro botones comparten la línea `IRQ_BUTTONS`. La ISR averigua cuáles fueron apretados con `buttons_pending()` (un bit por botón) y los limpia con `buttons_clear()`; si no se limpian, la IRQ sigue pedida. `button_irq_enable(mascara)` elige qué botones piden la IRQ.

Pueden llegar varios flancos juntos, así que hay que mirar todos los bits y no sólo el primero.

```c
#include "hardboiled.h"

static volatile uint32_t pulsaciones[3];
static volatile int terminar;

static void uart_put_dec(uint32_t valor)
{
    char digitos[10];
    int n = 0;

    do {
        digitos[n++] = (char)('0' + valor % 10u);
        valor /= 10u;
    } while (valor != 0u);
    while (n > 0) {
        uart_putc(digitos[--n]);
    }
}

void on_boton(void)
{
    uint32_t flancos = buttons_pending();
    buttons_clear(flancos);

    for (unsigned int i = 0; i < 3; i++) {
        if (flancos & (1u << i)) {
            pulsaciones[i]++;
        }
    }
    if (flancos & (1u << 3)) {
        terminar = 1;
    }
}

int main(void)
{
    attach_irq(IRQ_BUTTONS, on_boton);
    button_irq_enable(0xFu);
    interrupts_enable();

    while (!terminar) {
        wait_for_interrupt();
        led_set(pulsaciones[0] + pulsaciones[1] + pulsaciones[2]);
    }

    interrupts_disable();
    uint32_t total = pulsaciones[0] + pulsaciones[1] + pulsaciones[2];
    for (unsigned int i = 0; i < 3; i++) {
        uart_puts(i == 0 ? "b0=" : i == 1 ? " b1=" : " b2=");
        uart_put_dec(pulsaciones[i]);
    }
    uart_putc('\n');
    return (int)total;
}
```

Los casos de la lección aprietan botones en ciclos concretos con `at`; el botón 3 termina el programa:

```toml
[[case]]
name = "de a uno"
at = [
    { cycle = 10_000, press = 0 },
    { cycle = 40_000, press = 1 },
    { cycle = 70_000, press = 0 },
    { cycle = 100_000, press = 2 },
    { cycle = 130_000, press = 3 },
]
expect_uart = "b0=2 b1=1 b2=1\n"
expect_leds = 4
expect_exit = 4

[[case]]
name = "varios a la vez"
at = [{ cycle = 10_000, press = [0, 1, 2] }, { cycle = 40_000, press = 0 }, { cycle = 80_000, press = 3 }]
expect_uart = "b0=2 b1=1 b2=1\n"
expect_exit = 4
```

## 4. Rebote de contactos

Un pulsador real no pasa limpio de 0 a 1: el contacto oscila unos instantes. Hardboiled lo reproduce con `bounce_cycles` en la entrada del periférico dentro de `board.toml`. Cada cambio llega al nivel nuevo, vuelve al anterior, llega otra vez y recién después se estabiliza; la ISR ve varios flancos por una sola pulsación.

```bash
hardboiled board init     # copia la placa por defecto a ./board.toml
```

```toml
[[peripherals]]
name = "buttons"
type = "gpio_irq"
offset = "0x30"
width_bits = 4
irq_line = 2
bounce_cycles = 2000
```

`hardboiled validate board.toml` valida el archivo, y `hardboiled test`, `run` y `build` usan el `board.toml` del directorio actual (o el indicado con `--board`).

Un contador ingenuo muestra el problema:

```c
#include "hardboiled.h"

static volatile int cuenta;

void on_boton(void)
{
    buttons_clear(buttons_pending());
    cuenta++;
}

int main(void)
{
    attach_irq(IRQ_BUTTONS, on_boton);
    button_irq_enable(1u);
    interrupts_enable();

    for (;;) {
        wait_for_interrupt();
        led_set((uint32_t)cuenta);
    }
}
```

Con `bounce_cycles = 2000`, una sola pulsación simulada (apretar y soltar, ambos con rebote) dejó los LEDs en `0b00000101`, es decir 5 cuentas, y no en `0b00000001`. Sin `bounce_cycles`, cuenta 1.

### Antirrebote por software

Estrategia: la ISR sólo registra el instante del último flanco; `main()` espera una ventana mayor que el rebote sin nuevos flancos y recién entonces lee el nivel con `button_read()`. Si el nivel estable es 1, hubo una pulsación. Los rebotes al soltar generan flancos de subida, pero el nivel estable es 0 y se ignoran.

```c
#include "hardboiled.h"

#define VENTANA_CICLOS 5000u

static volatile uint32_t ultimo_flanco;
static volatile int sospecha;

void on_boton(void)
{
    uint32_t flancos = buttons_pending();
    buttons_clear(flancos);

    if (flancos & 1u) {
        ultimo_flanco = (uint32_t)hb_cycles();
        sospecha = 1;
    }
}

int main(void)
{
    int encendido = 0;

    attach_irq(IRQ_BUTTONS, on_boton);
    button_irq_enable(1u);
    interrupts_enable();
    uart_puts("listo\n");

    for (;;) {
        wait_for_interrupt();

        while (sospecha) {
            sospecha = 0;
            while ((uint32_t)hb_cycles() - ultimo_flanco < VENTANA_CICLOS) { }
        }

        if (button_read(0)) {
            encendido = !encendido;
            led_set(encendido ? 0x8u : 0x0u);
            if (encendido) {
                uart_puts("presionado\n");
            }
        }
    }
}
```

La ventana (`5000` ciclos) debe superar a `bounce_cycles` (`2000`). Se usan sólo los 32 bits bajos de `hb_cycles()` para que la lectura de la variable compartida sea de una sola palabra; la resta sin signo sigue siendo correcta cuando el contador da la vuelta.

## 5. Evaluar firmware que no termina

El programa anterior nunca llama a `return`, y `expect_exit` no sirve. Con `until_ms` (o `until_cycle`) el caso corre hasta ese momento y se juzga ahí; que no haya terminado no cuenta como falla. Los `[[case.check]]` son controles tomados en un instante dado: `leds`, `display`, `gpio_high`, `gpio_low` y `uart_contains`. `[[case.at]]` programa pulsaciones (`press`) en un instante `ms` (o `cycle`). La ejecución es determinista: dos corridas dan el mismo resultado.

Archivo `casos.toml` para el antirrebote:

```toml
[[case]]
name = "una pulsación enciende el LED 3"
until_ms = 200

[[case.at]]
ms = 50
press = [0]

[[case.check]]
ms = 40
leds = 0b0000
uart_contains = ["listo"]

[[case.check]]
ms = 120
leds = 0b1000
uart_contains = ["presionado"]

[[case]]
name = "dos pulsaciones lo apagan"
until_ms = 200

[[case.at]]
ms = 50
press = [0]

[[case.at]]
ms = 120
press = [0]

[[case.check]]
ms = 90
leds = 0b1000

[[case.check]]
ms = 180
leds = 0b0000
```

Se ejecuta con la placa que tiene el rebote:

```bash
hardboiled test main.c --suite casos.toml --board board.toml
```

Resultado esperado:

```text
ok    una pulsación enciende el LED 3 (hasta el ciclo 200,000, 2 controles, ...)
ok    dos pulsaciones lo apagan (hasta el ciclo 200,000, 2 controles, ...)

2/2 casos correctos
```

Con la placa por defecto el reloj es de 1 MHz (`clock_hz = 1_000_000`), de modo que 1 ms equivale a 1000 ciclos. Cada `press` es un pulso completo (apretar y soltar) con rebote en ambos flancos.

Un temporizador por interrupción también se evalúa así. Este firmware alterna el LED 0 en cada tick de 10 ms:

```c
#include "hardboiled.h"

static volatile int ticks;

void on_tick(void)
{
    timer_clear();
    ticks++;
}

int main(void)
{
    attach_irq(IRQ_TIMER0, on_tick);
    timer_start(10000u, 1);
    interrupts_enable();

    for (;;) {
        wait_for_interrupt();
        led_set((ticks & 1) ? 0x1u : 0x0u);
    }
}
```

```toml
[[case]]
name = "parpadea cada 10 ms"
until_ms = 50

[[case.check]]
ms = 5
leds = 0b0

[[case.check]]
ms = 15
leds = 0b1

[[case.check]]
ms = 25
leds = 0b0
```

Para un caso simple no hace falta el TOML: `--press BOTÓN@MOMENTO` aprieta un botón y `--hasta MOMENTO` corre hasta ahí (ciclos o `5ms`):

```bash
hardboiled test main.c --press 0@50ms --hasta 200ms
```

## Ejercicios

1. Modificá la sección 1 para que el período sea 25 000 ciclos y comprobá cuánto cambia el tiempo total en la TUI.
2. En la sección 2, quitá `volatile` de `ticks`, compilá y ejecutá; observá el resultado y explicá qué ocurre.
3. En la sección 2, quitá `interrupts_enable()` y ejecutá con `hardboiled run`; leé el diagnóstico con `hardboiled explain wfi-deadlock`.
4. Reducí `VENTANA_CICLOS` por debajo de `bounce_cycles` y mirá qué casos de `casos.toml` fallan.
5. Agregá un `[[case]]` con `until_ms` que pulse el botón 0 tres veces espaciadas y verificá con `uart_contains`.
