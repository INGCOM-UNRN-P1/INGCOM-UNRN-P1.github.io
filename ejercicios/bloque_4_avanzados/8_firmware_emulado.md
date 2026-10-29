---
title: Ejercicios de Firmware Bare-Metal sobre la Placa Emulada
short_title: Firmware Emulado
---

# Ejercicios de Firmware Bare-Metal sobre la Placa Emulada

## Prerrequisitos y Entorno Requerido

1. **Emulador:** `hardboiled`, que emula una placa RV32I con LEDs, switches, botones, UART y timer mapeados en memoria (MMIO). La guía [](../../guias/hardboiled_io.md) describe los registros y la guía [](../../guias/hardboiled_interrupciones.md) describe timers, interrupciones y botones.
2. **Corrección automática:** `hardboiled test` compila el firmware, lo ejecuta de forma determinista y termina con código `0` si todos los casos pasan y `1` si alguno falla. Esa convención permite usarlo como paso de CI sin mirar la pantalla.
3. **Placa por defecto:** reloj de 1 MHz, de modo que 1 ms equivale a 1000 ciclos. Un `press` es un pulso completo (apretar y soltar), y conviene separar 40 ms o más dos pulsaciones del mismo botón (con 20 ms la segunda se pierde).
4. **Estilo:** el firmware no usa `malloc`, `printf` ni la biblioteca estándar. Toda la entrada y salida pasa por `hardboiled.h`.

## Objetivos Pedagógicos

- Escribir firmware que no termina y evaluarlo en un instante dado, no al finalizar.
- Atender interrupciones con una rutina corta y variables `volatile` compartidas.
- Verificar el estado de los registros de E/S desde el propio firmware con `hardboiled_test.h`.

## Ejecución en CI (sulaco)

Ambos ejercicios se corrigen con la misma orden en un entorno sin pantalla. La salida y el código de retorno de `hardboiled test` son el veredicto.

```bash
hardboiled test main.c --suite casos.toml
echo $?   # 0 si todos los casos pasan, 1 si alguno falla
```

---

(ej_b4_c08_01)=
### Ejercicio 4.08.01 - Contador de pulsaciones por interrupción ⭐⭐⭐☆☆

El firmware de una placa nunca devuelve el control: queda dormido y reacciona a eventos. Por eso no se evalúa su código de salida sino el estado de la placa en instantes fijos, con `until_ms`, `[[case.at]]` y `[[case.check]]`.

::::{exercise} Contador de pulsaciones por interrupción
:label: ej-b4-c08-01

**Consigna:**

Escribir `main.c` para la placa por defecto con este comportamiento:

- Al arrancar, apaga los LEDs y transmite `listo\n` por la UART.
- Cada pulsación del botón 0 incrementa un contador de 8 bits y lo muestra en los LEDs. Al pasar de `255` vuelve a `0`.
- Una pulsación del botón 1 pone el contador en `0`, apaga los LEDs y transmite `cero\n`.
- Los botones 2 y 3 se ignoran.
- Si en el mismo instante llegan los botones 0 y 1, prevalece el reinicio.
- El programa duerme con `wait_for_interrupt()` y nunca llama a `return`.

**Especificación formal:**

Sea $c_t$ el contador y $p_0(t)$, $p_1(t)$ los flancos de los botones 0 y 1 en el instante $t$. Entonces:

$$
c_{t^+} =
\begin{cases}
0 & \text{si } p_1(t) \\
(c_t + 1) \bmod 256 & \text{si } \neg p_1(t) \wedge p_0(t) \\
c_t & \text{en otro caso}
\end{cases}
\qquad \mathtt{LEDS} = c_t
$$

#### Contrato de la Función

```{code-block} c
/**
 * @brief Rutina de servicio de la IRQ de botones.
 *
 * Lee los flancos pendientes, los limpia y actualiza el contador.
 *
 * @pre  La ISR está registrada con attach_irq(IRQ_BUTTONS, ...) y los botones 0 y 1
 *       tienen su interrupción habilitada.
 * @post cuenta queda en el rango [0, 255] y LEDS == cuenta.
 * @note Toda variable que comparten la ISR y main() es volatile.
 */
void on_boton(void);
```

#### Tabla de Vectores de Prueba

| Caso | Estímulo (placa por defecto) | Control | Resultado esperado |
| :--- | :--- | :---: | :--- |
| **Normal 1** | Sin pulsaciones. | 2 ms | LEDs `0b00000000`, UART contiene `listo`. |
| **Normal 2** | Botón 0 a 10, 60 y 110 ms. | 40, 90 y 150 ms | LEDs `0b00000001`, `0b00000010` y `0b00000011`. |
| **Borde** | Botón 0 a 10 y 60 ms, botón 1 a 110 ms. | 90 y 150 ms | LEDs `0b00000010` y luego `0b00000000`; UART contiene `cero`. |
| **Error controlado** | Botones 2 y 3 a la vez a 10 ms. | 40 ms | LEDs `0b00000000`: los botones ajenos no cambian el estado. |

La suite `casos.toml` implementa esa tabla. Se ejecuta con `hardboiled test main.c --suite casos.toml`.

```toml
[[case]]
name = "arranque"
until_ms = 5

[[case.check]]
ms = 2
leds = 0b00000000
uart_contains = ["listo"]

[[case]]
name = "tres pulsaciones suman 3"
until_ms = 200

[[case.at]]
ms = 10
press = [0]

[[case.at]]
ms = 60
press = [0]

[[case.at]]
ms = 110
press = [0]

[[case.check]]
ms = 40
leds = 0b00000001

[[case.check]]
ms = 90
leds = 0b00000010

[[case.check]]
ms = 150
leds = 0b00000011

[[case]]
name = "el botón 1 reinicia"
until_ms = 200

[[case.at]]
ms = 10
press = [0]

[[case.at]]
ms = 60
press = [0]

[[case.at]]
ms = 110
press = [1]

[[case.check]]
ms = 90
leds = 0b00000010

[[case.check]]
ms = 150
leds = 0b00000000
uart_contains = ["listo", "cero"]

[[case]]
name = "los botones 2 y 3 se ignoran"
until_ms = 50

[[case.at]]
ms = 10
press = [2, 3]

[[case.check]]
ms = 40
leds = 0b00000000
```

Para un caso suelto no hace falta el TOML. Con `--press BOTÓN@MOMENTO` y `--hasta MOMENTO` se obtiene una verificación rápida, que sólo comprueba que el firmware corre hasta ese instante sin trampas:

```bash
hardboiled test main.c --press 0@10ms --press 0@60ms --hasta 150ms
```

:::{hint} Casos Límite y Consideraciones
- Un firmware que no termina no puede evaluarse con `expect_exit`: usar `until_ms` y controles.
- Si la ISR no limpia los flancos con `buttons_clear`, la IRQ sigue pedida y el contador se incrementa sin parar.
- Quitar `volatile` a `cuenta` o `reinicios` permite que el compilador conserve el valor en un registro, y `main()` nunca ve el cambio.
- Sin `interrupts_enable()` la CPU se duerme para siempre. `hardboiled explain wfi-deadlock` describe el diagnóstico.
:::

:::{admonition} Plus Ultra
:class: tip
- **Saturación:** en lugar de volver a `0` tras `255`, el contador se detiene y transmite `lleno\n` una sola vez. Agregar casos con 256 pulsaciones generadas por `[[case.at]]`.
- **Rebote real:** probar con una placa cuyo `bounce_cycles` sea 2000 y comprobar que el firmware no cuenta dos veces una misma pulsación. Una ventana de supresión por `hb_cycles()` lo resuelve.
:::

::::

::::{solution} ej-b4-c08-01
:class: dropdown

```{code-block} c
:linenos:
#include <stdint.h>
#include "hardboiled.h"

#define BOTON_SUMAR 0u
#define BOTON_REINICIAR 1u

static volatile uint32_t cuenta;
static volatile uint32_t reinicios;

void on_boton(void)
{
    uint32_t flancos = buttons_pending();

    buttons_clear(flancos);
    if ((flancos & (1u << BOTON_REINICIAR)) != 0u) {
        cuenta = 0u;
        reinicios++;
    } else if ((flancos & (1u << BOTON_SUMAR)) != 0u) {
        cuenta = (cuenta + 1u) & 0xFFu;
    }
    led_set(cuenta);
}

int main(void)
{
    led_set(0u);
    uart_puts("listo\n");
    attach_irq(IRQ_BUTTONS, on_boton);
    button_irq_enable((1u << BOTON_SUMAR) | (1u << BOTON_REINICIAR));
    interrupts_enable();

    for (;;) {
        wait_for_interrupt();
        if (reinicios != 0u) {
            reinicios = 0u;
            uart_puts("cero\n");
        }
    }
}
```

**Justificación técnica:**
La ISR hace lo mínimo: lee los flancos, los limpia y actualiza el contador y los LEDs. El texto de la UART se transmite en `main()` para que la ISR sea corta y de duración acotada. Como la ISR comparte `cuenta` y `reinicios` con `main()`, ambas son `volatile` para que cada acceso se conserve. En RV32I, las lecturas y escrituras alineadas de 32 bits son atómicas; `volatile` no aporta esa atomicidad ni vuelve atómicas operaciones compuestas como `ticks++`. La máscara `0xFF` implementa el módulo 256 sin división. La rama `else if` hace que el botón 1 prevalezca cuando llegan ambos flancos juntos. Cada evento cuesta un número constante de instrucciones, $O(1)$, y el programa no usa memoria dinámica.

::::

---

(ej_b4_c08_02)=
### Ejercicio 4.08.02 - Driver de barra de LEDs y timer con pruebas en C ⭐⭐⭐⭐☆

Un driver también se prueba desde adentro: el mismo firmware ejecuta aserciones sobre los registros de E/S con `hardboiled_test.h` y informa el resultado por la UART. El código de salida alcanza para que el CI decida.

::::{exercise} Driver de barra de LEDs y timer con pruebas en C
:label: ej-b4-c08-02

**Consigna:**

Implementar en `main.c` tres funciones de un driver y, con `HB_TEST`, las pruebas que lo verifican:

- `vu_mostrar` enciende una barra de `nivel` LEDs contiguos desde el bit 0. El nivel `0` apaga todo y el nivel `8` enciende los ocho. Un nivel mayor que 8 devuelve `-1` y no modifica los LEDs.
- `periodico_iniciar` configura el timer 0 con recarga `periodo_ciclos`, interrupción habilitada y las interrupciones globales activas. Cada tick incrementa un contador interno `ticks`. Un período de `0` devuelve `-1` y no toca el timer.
- `periodico_detener` detiene el timer.

**Especificación formal:**

Para $n \in [0, 8]$, tras `vu_mostrar(n)` se cumple $\mathtt{LEDS} = 2^{n} - 1$. Para $n > 8$ el retorno es $-1$ y $\mathtt{LEDS}$ no cambia. Tras `periodico_iniciar(p)` con $p > 0$ se cumple $\mathtt{TIMER\_RELOAD} = p$, los bits `ENABLE` e `IRQ` de `TIMER_CTRL` valen 1 y `ticks` crece en 1 cada $p$ ciclos.

#### Contrato de la Función

```{code-block} c
/**
 * @brief Muestra una barra de nivel LEDs encendidos desde el bit 0.
 *
 * @param[in] nivel Cantidad de LEDs a encender, de 0 a 8.
 * @return int      0 si se mostró, -1 si nivel > 8 (los LEDs no cambian).
 *
 * @post LEDS == (1u << nivel) - 1u cuando el retorno es 0.
 */
int vu_mostrar(unsigned int nivel);

/**
 * @brief Inicia un timer periódico con interrupción.
 *
 * @param[in] periodo_ciclos Ciclos entre ticks. Debe ser mayor que 0.
 * @return int               0 si se inició, -1 si periodo_ciclos == 0 (el timer no cambia).
 *
 * @post TIMER_RELOAD == periodo_ciclos, TIMER_CTRL tiene ENABLE e IRQ en 1,
 *       la IRQ del timer está habilitada y las interrupciones están activas.
 */
int periodico_iniciar(uint32_t periodo_ciclos);

/**
 * @brief Detiene el timer periódico.
 *
 * @post El bit ENABLE de TIMER_CTRL vale 0.
 */
void periodico_detener(void);
```

#### Tabla de Vectores de Prueba

| Caso | Entrada | Estado esperado | Retorno | Aserción usada |
| :--- | :--- | :--- | :---: | :--- |
| **Normal 1** | `vu_mostrar(3)` | `LEDS == 0x07` | `0` | `HB_ASSERT_REG_EQ` |
| **Normal 2** | `periodico_iniciar(1000)` | `TIMER_RELOAD == 1000`, `ENABLE` e `IRQ` en 1, IRQ 0 habilitada | `0` | `HB_ASSERT_BITS_SET`, `HB_ASSERT_IRQ_ENABLED`, `HB_ASSERT_INTERRUPTS_ON` |
| **Normal 3** | `periodico_iniciar(500)` y espera | `ticks >= 3` en menos de 5000 ciclos | `0` | `HB_ESPERAR` |
| **Borde 1** | `vu_mostrar(0)` con LEDs en `0xFF` | `LEDS == 0x00` | `0` | `HB_ASSERT_REG_EQ` |
| **Borde 2** | `vu_mostrar(8)` | `LEDS == 0xFF` | `0` | `HB_ASSERT_REG_EQ` |
| **Borde 3** | `vu_mostrar(5)` | Tarda como máximo 200 ciclos | `0` | `HB_ASSERT_CYCLES_AT_MOST` |
| **Error 1** | `vu_mostrar(9)` con LEDs en `0x0F` | `LEDS == 0x0F` | `-1` | `HB_ASSERT_EQ`, `HB_ASSERT_REG_EQ` |
| **Error 2** | `periodico_iniciar(0)` | `ENABLE` en 0 | `-1` | `HB_ASSERT_BITS_CLEAR` |

La suite `casos.toml` exige que no haya fallas. Todas las pruebas terminan el programa con `return hb_test_fin();`, que devuelve `0` si no hubo fallas y `1` en caso contrario. Se ejecuta con `hardboiled test main.c --suite casos.toml`.

```toml
[[case]]
name = "las ocho pruebas del driver pasan"
expect_exit = 0
expect_uart = """[ ok  ] vu_nivel_intermedio
[ ok  ] vu_nivel_cero_apaga
[ ok  ] vu_nivel_maximo
[ ok  ] vu_nivel_invalido_no_toca_leds
[ ok  ] vu_es_rapido
[ ok  ] periodico_configura_timer
[ ok  ] periodico_cuenta_ticks
[ ok  ] periodico_rechaza_periodo_cero
8 pruebas, 0 fallas
"""
```

Cuando una aserción falla, la UART informa archivo, línea, expresión y valores obtenido y esperado, y el código de salida pasa a `1`. Por eso un driver incorrecto rompe el CI.

:::{hint} Casos Límite y Consideraciones
- Una aserción que falla ejecuta `return`: usarlas sólo dentro de funciones `HB_TEST`.
- `1u << 8` es válido para un `unsigned int` de 32 bits. El nivel 8 produce `0xFF` sin desplazar más allá del ancho del tipo.
- La variable `ticks` es `volatile` porque la ISR la modifica mientras `HB_ESPERAR` la lee.
- Cada prueba debe dejar el timer detenido para que no la afecte la siguiente.
:::

:::{admonition} Plus Ultra
:class: tip
- **Prueba de mutación:** reemplazar `(1u << nivel) - 1u` por `1u << nivel` en `vu_mostrar` y comprobar que `hardboiled test` termina con código `1`. Registrar cuál de las ocho pruebas detecta el error.
- **Exactitud del período:** agregar una prueba que mida con `hb_cycles()` el tiempo entre dos ticks y acepte una tolerancia de ±5 ciclos.
:::

::::

::::{solution} ej-b4-c08-02
:class: dropdown

```{code-block} c
:linenos:
#include <stdint.h>
#include "hardboiled.h"
#include "hardboiled_test.h"

#define VU_MAX_NIVEL 8u

static volatile uint32_t ticks;

static void on_tick(void)
{
    timer_clear();
    ticks++;
}

int vu_mostrar(unsigned int nivel)
{
    if (nivel > VU_MAX_NIVEL) {
        return -1;
    }
    led_set((1u << nivel) - 1u);
    return 0;
}

int periodico_iniciar(uint32_t periodo_ciclos)
{
    if (periodo_ciclos == 0u) {
        return -1;
    }
    ticks = 0u;
    attach_irq(IRQ_TIMER0, on_tick);
    timer_start(periodo_ciclos, 1);
    interrupts_enable();
    return 0;
}

void periodico_detener(void)
{
    timer_stop();
}

HB_TEST(vu_nivel_intermedio)
{
    HB_ASSERT_EQ(vu_mostrar(3u), 0);
    HB_ASSERT_REG_EQ(LEDS, 0x07u);
}

HB_TEST(vu_nivel_cero_apaga)
{
    led_set(0xFFu);
    HB_ASSERT_EQ(vu_mostrar(0u), 0);
    HB_ASSERT_REG_EQ(LEDS, 0x00u);
}

HB_TEST(vu_nivel_maximo)
{
    HB_ASSERT_EQ(vu_mostrar(8u), 0);
    HB_ASSERT_REG_EQ(LEDS, 0xFFu);
}

HB_TEST(vu_nivel_invalido_no_toca_leds)
{
    led_set(0x0Fu);
    HB_ASSERT_EQ(vu_mostrar(9u), -1);
    HB_ASSERT_REG_EQ(LEDS, 0x0Fu);
}

HB_TEST(vu_es_rapido)
{
    HB_ASSERT_CYCLES_AT_MOST(vu_mostrar(5u), 200u);
}

HB_TEST(periodico_configura_timer)
{
    HB_ASSERT_EQ(periodico_iniciar(1000u), 0);
    HB_ASSERT_REG_EQ(TIMER_RELOAD, 1000u);
    HB_ASSERT_BITS_SET(TIMER_CTRL, TIMER_CTRL_ENABLE | TIMER_CTRL_IRQ);
    HB_ASSERT_IRQ_ENABLED(IRQ_TIMER0);
    HB_ASSERT_INTERRUPTS_ON();
    periodico_detener();
}

HB_TEST(periodico_cuenta_ticks)
{
    HB_ASSERT_EQ(periodico_iniciar(500u), 0);
    HB_ESPERAR(ticks >= 3u, 5000u);
    periodico_detener();
    HB_ASSERT_BITS_CLEAR(TIMER_CTRL, TIMER_CTRL_ENABLE);
}

HB_TEST(periodico_rechaza_periodo_cero)
{
    HB_ASSERT_EQ(periodico_iniciar(0u), -1);
    HB_ASSERT_BITS_CLEAR(TIMER_CTRL, TIMER_CTRL_ENABLE);
}

int main(void)
{
    HB_RUN(vu_nivel_intermedio);
    HB_RUN(vu_nivel_cero_apaga);
    HB_RUN(vu_nivel_maximo);
    HB_RUN(vu_nivel_invalido_no_toca_leds);
    HB_RUN(vu_es_rapido);
    HB_RUN(periodico_configura_timer);
    HB_RUN(periodico_cuenta_ticks);
    HB_RUN(periodico_rechaza_periodo_cero);
    return hb_test_fin();
}
```

**Justificación técnica:**
Las validaciones de `nivel` y de `periodo_ciclos` van antes de tocar cualquier registro, de modo que un error no deja la placa a medias. El desplazamiento `1u << nivel` es seguro porque `nivel <= 8` y el tipo `unsigned int` tiene 32 bits, lo que evita comportamiento indefinido en C11. El driver no usa `exit()` ni `abort()`: comunica los errores con el valor de retorno. `HB_ESPERAR` fija una cota de ciclos, así que un timer mal configurado produce una falla y no un lazo infinito. Todo cuesta $O(1)$ instrucciones, salvo la espera de la prueba, que es proporcional a `ticks` multiplicado por el período.

::::
