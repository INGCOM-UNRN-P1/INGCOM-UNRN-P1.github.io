---
title: "Manual de Referencia: jonesy"
subtitle: "IDE de Terminal en Rust para Programación en C"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-jonesy)=
# jonesy — IDE de Terminal para C

:::{note} Resumen Técnico (Release `2027-A.0`)

**Rol en el ecosistema:** IDE de terminal escrito en Rust (`ratatui` + `crossterm`), distribuido como un único binario nativo para Linux, macOS y Windows. Funciona desde terminales de **80×24** columnas/filas y reúne edición, compilación con diagnósticos en español, depuración GDB/MI con vista de memoria, pruebas unitarias y modo examen.

**Manual oficial completo:** <https://ingcom-unrn-p1.github.io/jonesy/>

:::
<!-- {note} Resumen Técnico -->

## 1. Cuándo Elegirlo

Usá `jonesy` cuando necesitás un entorno completo para escribir, compilar, depurar y entregar en C sin depender de una interfaz gráfica pesada:

- **Laboratorios y equipos con pocos recursos:** arranca en milisegundos (~3 MB de binario) y se adapta automáticamente a pantallas desde 80×24.
- **Sesiones remotas por SSH:** opera íntegramente en terminal con mouse, pestañas y soporte OSC 52 para portapapeles.
- **Exámenes presenciales o simulacros:** incluye modo examen (`--exam`) con consigna de solo lectura, cronómetro y telemetría forense encadenada.
- **Integración directa con el ecosistema:** viene incluido en la base de [`entorno`](entorno.md) en Windows y disponible dentro de la VM de [`construct`](construct.md) (`construct jonesy`).

## 2. Instalación y Verificación

Descargá el paquete de tu plataforma y `SHA256SUMS` desde los releases de `INGCOM-UNRN-P1/jonesy`, o instalalo con Cargo:

```{code-block} bash
# Opción 1: binario precompilado (ejemplo Linux x86-64 glibc)
grep '  jonesy-.*-linux-x86_64.tar.gz$' SHA256SUMS | sha256sum --check
tar -xzf jonesy-*-linux-x86_64.tar.gz
install -m 755 jonesy-*/jonesy ~/.local/bin/

# Opción 2: desde el repositorio con Cargo (Rust >= 1.88)
cargo install --locked --git https://github.com/INGCOM-UNRN-P1/jonesy jonesy-bin
```
<!-- {code-block} bash -->

Verificá que el compilador, el depurador, la terminal y las herramientas de cátedra respondan correctamente:

```{code-block} bash
jonesy doctor            # Diagnóstico completo (gcc, gdb, valgrind, git, terminal, plugins)
jonesy doctor --rapido   # Saltea las pruebas de humo
```
<!-- {code-block} bash -->

## 3. Flujo Diario y Atajos Esenciales

Abrí el proyecto con `jonesy`, `jonesy ~/tp3` o `jonesy lista.c lista.h`. Detecta automáticamente proyectos de **`plantilla-TP`** (Makefiles en raíz, `libs/*`, `ejercicios/*`, `library.json` y `tp.sh`) y ejercicios del banco **`deckard`** (`ejercicio.yaml`, `enunciado.md`, `tests/`, mostrando pistas de a una con `p` sin abrir `solucion.c`).

| Acción | Atajo | Detalle |
| :--- | :--- | :--- |
| **Compilar proyecto o módulo** | `F6` | Compila con `make` o `gcc`; ante fallas, `daedalus` traduce el primer error al español en su línea. `Alt+B` activa compilar al guardar. |
| **Revisar sólo el archivo activo** | `Alt+K` | Ejecuta `gcc -fsyntax-only` sobre el `.c`/`.h` actual sin enlazar ni correr `make`. |
| **Ejecutar en terminal interna** | `Ctrl+F5` | Corre en PTY real (`deck`), detecta lazos infinitos (`Shift+F5` detiene) y explica señales de caída. |
| **Correr pruebas (`p1_test` / SARIF)** | `Ctrl+F6` | Ejecuta `make test` (`treadstone`) o suites con salida SARIF y marca cada falla en su línea. `Shift+F6` corre sólo la prueba bajo el cursor. |
| **Depurar con GDB/MI** | `F5` / `F10` / `F11` | Continuar, paso sobre y entrar en función (`Ctrl+B` alterna breakpoint, `Shift+F5` detiene). |
| **Vista de memoria en vivo** | `Alt+M` | Dibuja stack, heap, punteros colgantes y fugas en cada paso usando `bishop` sobre la sesión activa de GDB. |
| **Documentación rápida (`quick-doc`)** | `F4` | Muestra firma, parámetros y reglas de 82 funciones de libc/POSIX offline y de `doc/api.json` generado por `make doc` con `corbel`. |
| **Paneles y herramientas** | `Alt+Y` · `Alt+R` · `Alt+H` | `Alt+Y` panel Proyecto (`make`/`tp.sh`), `Alt+R` hallazgos por tema, `Alt+H` acciones (`gaff fix`, `corbel`, `tetsuo`, `hal`, `motoko`). |
| **Paleta y explicación** | `Ctrl+K` / `F1` | `Ctrl+K` abre la paleta de comandos; `F1` sobre un diagnóstico explica la regla con enlace al apunte. |

Al guardar un archivo, corren automáticamente los plugins declarativos instalados (**`ripley`**, **`gaff`**, **`kaneda`** y **`spunkmeyer`**) mostrando diagnósticos en línea y en el panel de Problemas (`Alt+P`).

## 4. Modo Examen y Auditoría

```{code-block} bash
jonesy --exam                              # Modo examen (o JONESY_EXAM_MODE=1)
jonesy --simulacro                         # Práctica en condiciones de examen
jonesy verificar .jonesy/telemetry.log     # Valida la cadena SHA-256 de eventos
jonesy replay .jonesy/telemetry.log        # Reproductor interactivo de auditoría
```
<!-- {code-block} bash -->

En modo examen la consigna es de solo lectura, el cronómetro persiste en `.jonesy/examen.json` con avisos a los 30, 15 y 5 minutos, hay autoguardado atómico cada 30 s, sólo se cargan plugins autorizados por SHA-256 y `F12` genera el paquete `.tar` verificado con su `.sha256`.

:::{seealso} Documentación Oficial
Para guías paso a paso, configuración en `.jonesy.toml`, lista completa de atajos y grabaciones de cada caso de uso, consultá el manual oficial de `jonesy`: <https://ingcom-unrn-p1.github.io/jonesy/>.
:::
<!-- {seealso} Documentación Oficial -->
