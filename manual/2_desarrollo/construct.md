---
title: "Manual de Referencia: construct"
subtitle: "IDE Pedagógico y Orquestador de Máquina Virtual de Cátedra"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-construct)=
# construct — IDE Pedagógico y Máquina Virtual Debian

:::{note} Resumen Técnico (Release `2027-A.0`)

**Rol en el ecosistema:** Orquestador de máquina virtual Debian acelerada por hardware (QEMU) e IDE pedagógico en terminal (`construct ui`). Ejecuta el perfil `estudiante` completo (`daedalus`, `ripley`, `nostromo`, `tetsuo`, `hal`, `bishop`, `treadstone`, `jonesy`) de forma idéntica en Windows, macOS y Linux sin instalar compiladores ni herramientas de la cátedra en el sistema anfitrión.

**Manual oficial completo:** <https://ingcom-unrn-p1.github.io/construct/>

:::
<!-- {note} Resumen Técnico -->

## 1. Cuándo Elegirlo

Usá `construct` cuando querés paridad total con el entorno Linux de corrección sin instalar GCC, GDB, Valgrind ni Bubblewrap en tu computadora:

- **Idéntico en los tres sistemas:** corre la imagen fija **`imagen-v0.1.0`** sobre QEMU con aceleración por hardware (**WHPX** en Windows, **HVF** en macOS y **KVM** en Linux) para arquitecturas **`x86_64`** y **`aarch64`** (Apple Silicon sin Rosetta).
- **Cero configuración del host:** tus archivos viven en tu máquina y `construct` los sincroniza con la VM, donde corren compilación, sanitizers, Valgrind, `nostromo` y `bishop`.
- **Dos formas de trabajar:** desde su propio IDE en terminal (`construct ui`), abriendo [`jonesy`](jonesy.md) dentro de la VM (`construct jonesy`), o usando la consola completa del entorno (`construct entrar`).

## 2. Instalación y Verificación

Requisitos en el host: virtualización acelerada activa, **QEMU**, **Git** y **`uv`** (Python ≥ 3.12).

| Sistema | Aceleración | Instalación de QEMU y Git |
| :--- | :--- | :--- |
| **Windows 10/11** | WHPX (`Enable-WindowsOptionalFeature -Online -FeatureName HypervisorPlatform`) | `winget install --id SoftwareFreedomConservancy.QEMU -e` · `winget install --id Git.Git -e` |
| **macOS 13+** | HVF | `xcode-select --install` · `brew install qemu` |
| **Linux** | KVM (`sudo usermod -aG kvm "$USER"`) | `qemu-system-x86` (o ARM), `qemu-img`/`qemu-utils` y `git` |

Una vez instalado `uv`, ejecutá en cualquiera de los tres sistemas:

```{code-block} bash
uv tool install git+https://github.com/INGCOM-UNRN-P1/construct
construct setup && construct doctor
```
<!-- {code-block} bash -->

`construct setup` crea las carpetas locales, verifica el host y descarga con validación SHA-256 la imagen `imagen-v0.1.0`. `construct doctor` confirma que el host y (con la VM encendida) `mother doctor` dentro de la VM estén en verde. Para actualizar más adelante: `uv tool upgrade construct`.

## 3. Comandos Esenciales

Desde la carpeta de tu trabajo práctico (la VM arranca automáticamente al primer comando):

| Comando | Qué hace |
| :--- | :--- |
| `construct ui` | Abre el IDE en terminal con 4 paneles: editor, memoria `bishop` + artefactos `.bmp`/`.wav`, hallazgos (`gaff` autofix + explicación) y consola/pruebas. |
| `construct jonesy [archivo]` | Abre [`jonesy`](jonesy.md) dentro de la VM conectado a tu terminal y sincroniza los cambios al salir. |
| `construct entrar [CMD]` | Abre una terminal del entorno de cátedra dentro de la VM (equivalente a `~/p1/entrar`, con `nuevo-proyecto`, `verificar`, `entregar`, `doctor`). Sin red; al hacer `exit` trae tus archivos modificados. |
| `construct build` | Compila con `daedalus` (`-std=c11 -Wall -Wextra -Werror -pedantic`) y errores en español. |
| `construct check` / `construct fix` | Audita con `ripley` (`gaff`, `spunkmeyer`, `kaneda`) o aplica arreglos automáticos de `gaff` en tus archivos. |
| `construct run [-- args]` | Ejecuta con telemetría (espera activa, archivos sin `fclose`, fugas); si falla con señal, explica con `hal`. |
| `construct run --tetsuo` | Ejecuta con AddressSanitizer y UBSan explicados por `tetsuo`. |
| `construct run --aislado` | Ejecuta dentro del sandbox de `nostromo`. |
| `construct test` | Compila y ejecuta las suites de [`treadstone`](librerias_c.md#manual-librerias-c-treadstone) (`tests/test_*.c`). |
| `construct sync [estado]` | Sincroniza tu carpeta con la VM (fusión de 3 vías) y trae artefactos a `.construct/artefactos/`. |
| `construct vm start\|stop\|status\|exec` | Controla el ciclo de vida de la VM o corre un comando puntual adentro (`construct vm exec -- CMD`). |

### Atajos Principales en `construct ui`

| Acción | Atajo | Alternativa |
| :--- | :--- | :--- |
| Ejecutar / continuar depuración · con `tetsuo` | `F5` · `Shift+F5` | `Ctrl+R` · paleta |
| Pruebas (`treadstone`) · Compilar (`daedalus`) · Auditar (`ripley`) | `F6` · `F7` · `F8` | `Ctrl+T` · `Ctrl+L` · `Ctrl+G` |
| Breakpoint · paso sobre · paso dentro | `F9` · `F10` · `F11` | `Ctrl+B` · `Ctrl+N` · `Ctrl+O` |
| Memoria `bishop` en la línea del cursor · Paleta de comandos | `F12` · `Ctrl+P` | paleta · — |
| Guardar + sincronizar + auditar · Autofix `gaff` · Explicar | `Ctrl+S` · `Ctrl+.` · `F1` | — · `Alt+Enter` · paleta |

:::{seealso} Documentación Oficial
Para detalles de `project.toml`, modo desarrollo (`construct dev gdb`), salida `--json` y matriz de plataformas, consultá el manual oficial de `construct`: <https://ingcom-unrn-p1.github.io/construct/>.
:::
<!-- {seealso} Documentación Oficial -->
