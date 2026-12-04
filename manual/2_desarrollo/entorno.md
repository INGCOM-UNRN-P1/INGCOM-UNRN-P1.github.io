---
title: "Manual de Referencia: entorno"
subtitle: "Estación de Trabajo Portátil y Toolchain Unificado de C y Python"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-entorno)=
# entorno — Estación de Trabajo Portátil y Toolchain Unificado

:::{note} Resumen Técnico del Satélite (Release `2027-A.0`)

**Rol en el ecosistema:** Aprovisionamiento, estandarización y gestión del entorno de desarrollo portátil para C y Python en Windows (MSYS2 UCRT64), WSL2, Linux y macOS. Repositorio oficial: `https://github.com/INGCOM-UNRN/entorno`. Garantiza herramientas homogéneas sin requerir permisos de administrador ni modificar la configuración global del equipo.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-entorno-proposito)=
## 1. Propósito y Filosofía del Entorno

El entorno oficial elimina la variabilidad entre máquinas ("en mi máquina compila") con tres garantías:

1. **Aislamiento total:** no altera variables de entorno globales ni el registro del sistema. Configuración, historial, credenciales y cachés quedan dentro del árbol del entorno.
2. **Sin permisos de administrador:** funciona sin `sudo` ni elevación UAC, tanto en computadoras personales como en laboratorios o unidades USB.
3. **Despliegue modular con verificación SHA-256:** en Windows instala primero una **base** liviana desde una imagen precompilada verificada contra `SHA256SUMS`, y separa compiladores y VS Code en módulos opcionales.

---

(manual-entorno-arquitectura)=
## 2. Arquitectura y Estructura del Entorno Portable

En Windows la raíz dinámica se resuelve en `PORTABLE_ROOT`; en Linux/macOS/WSL2 la instalación reside en `~/p1/entorno` (`P1_ENTORNO`) con espacio de trabajo en `~/p1/dev`.

::::{mermaid}
graph TD
    ROOT["PORTABLE_ROOT / P1_ENTORNO"]
    BIN["bin/ (Scripts de cátedra, uv, gh, jonesy, ripley)"]
    WEZ["wezterm/ (Terminal WezTerm Portable)"]
    MINGIT["mingit/ (MinGit para Windows)"]
    PY["python/ (Python standalone vía uv)"]
    MSYS["msys64/ (Userland Unix y Compiladores)"]
    USR["msys64/usr/bin/ (Bash, Coreutils, pacman)"]
    UCRT["msys64/ucrt64/ (Módulo compiladores: GCC, GDB, Make)"]
    VSC["vscode/ (Módulo opcional VS Code + data/)"]
    HERR["herramientas/ (smoke.ps1, clean-shared-host.ps1, fix-antivirus.ps1)"]
    HOME["home/ (HOME aislado)"]
    LOCAL["local/ (Cabeceras y librerías C de usuario)"]

    ROOT --> BIN
    ROOT --> WEZ
    ROOT --> MINGIT
    ROOT --> PY
    ROOT --> MSYS
    ROOT --> VSC
    ROOT --> HERR
    ROOT --> HOME
    ROOT --> LOCAL
    MSYS --> USR
    MSYS --> UCRT
::::
<!-- {mermaid} -->

### Árbol de Directorios en Windows

| Directorio | Fase | Propósito y Contenido |
| :--- | :--- | :--- |
| `bin/` | Base | Utilidades de cátedra (`ayuda`, `doctor`, `soporte`, `configure-git.sh`, `nuevo-proyecto`, `clonar`, `verificar`, `entregar`, `backup`, `restaurar`, `smoke.sh`), `uv.exe`, `gh`, `jonesy` y `ripley.pyz`. |
| `wezterm/` | Base | Terminal WezTerm portable con tema preconfigurado y tipografía monoespaciada. |
| `mingit/` | Base | Distribución MinGit (Git for Windows) aislada dentro del entorno. |
| `python/` | Base | Python standalone gestionado con `uv` y dependencias base de la cátedra. |
| `msys64/usr/bin/` | Base | Capa userland POSIX: Bash, coreutils (`grep`, `sed`, `awk`, `tar`) y `pacman`. |
| `msys64/ucrt64/` | Módulo `compiladores` | Toolchain nativo de 64 bits (UCRT64): MinGW-w64 GCC, GDB, `make`, CMake, Ninja y analizadores. |
| `vscode/` | Módulo `vscode` | Visual Studio Code portable con extensiones y configuración en `vscode/data/` (sin tocar `%APPDATA%`). |
| `herramientas/` | Base | Scripts de mantenimiento: `smoke.ps1`, `clean-shared-host.ps1`, `fix-antivirus.ps1`, `customize-terminal.ps1`, `package-env.ps1`. |
| `home/` | Base | Carpeta `$HOME` aislada: `.bashrc`, claves SSH locales e historial. |
| `local/` | Base | Prefijo local para cabeceras y bibliotecas C del usuario (`local/include`, `local/lib`). |

---

(manual-entorno-instalacion)=
## 3. Instalación en Windows, Linux, macOS y WSL2

### 3.1 Windows: Flujo en Dos Fases

Abrí PowerShell dentro de una carpeta vacía sin espacios ni acentos (por ejemplo `C:\dev\entorno`) y ejecutá la instalación de la **base**:

```{code-block} powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; irm https://raw.githubusercontent.com/INGCOM-UNRN/entorno/main/install.ps1 | iex
```
<!-- {code-block} powershell -->

1. **Fase 1 (Base):** descarga la imagen precompilada del último release (WezTerm + MSYS2 bash, `mingit/`, Python standalone vía `uv` en `python/`, `gh`, [`jonesy`](jonesy.md) y `ripley`).
2. **Fase 2 (Módulos opcionales):** el instalador ofrece sumar `compiladores` y `vscode`. También podés instalarlos más adelante ejecutando los lanzadores en la raíz:
   - `instalar-compiladores.bat` — instala el toolchain GCC/GDB/Make/CMake en `msys64/ucrt64/`.
   - `instalar-vscode.bat` — instala VS Code portable en `vscode/`.

Después abrí la terminal del entorno con `launch.bat`.

### 3.2 Linux, macOS y WSL2

Instalación desatendida sin `sudo` en `~/p1/entorno` con espacio de trabajo en `~/p1/dev`:

```{code-block} bash
curl -fsSL https://raw.githubusercontent.com/INGCOM-UNRN/entorno/main/install.sh | bash
```
<!-- {code-block} bash -->

Ofrece dos modalidades:
1. **Espacio de trabajo separado (recomendado):** mantiene `$HOME` apuntando a `~/p1/dev` sin tocar tu shell personal. Se ingresa con `~/p1/entrar`.
2. **Modo integrado:** agrega el bloque `# >>> p1-entorno >>>` a `~/.bashrc` o `~/.zshrc`.

Para usar el entorno desde un clon sin instalarlo, podés activar una sesión temporal en Linux con `source linux/activate.sh` (y cerrarla con `deactivate`).

---

(manual-entorno-modalidades)=
## 4. Paridad Funcional: Windows Nativo vs. Linux/WSL2 vs. `construct`

| Capacidad Técnica | Windows Nativo (MSYS2 UCRT64) | Linux Nativo / WSL2 | VM con [`construct`](construct.md) |
| :--- | :--- | :--- | :--- |
| **Compilación GCC C11/C17** | Total (módulo `compiladores`). | Total. | Total (dentro de la VM Debian). |
| **IDE de terminal [`jonesy`](jonesy.md)** | Incluido en la **base**. | Instalable (`jonesy`). | Incluido (`construct jonesy`). |
| **Depuración con GDB** | Compatible (consola, `jonesy`, VS Code). | Compatible. | Compatible (`construct ui` y `jonesy`). |
| **Sandbox (`nostromo` / Bubblewrap)** | No disponible (ejecución directa con tiempo límite). | Total. | Total (`construct run --aislado`). |
| **Detección de fugas de memoria** | Sin Valgrind nativo: usá [`mini_valgrind`](librerias_c.md#manual-librerias-c-mini-valgrind). | Total (`valgrind`, `hal`). | Total (`valgrind`, `bishop`, `hal`). |
| **Sanitizers (ASan / UBSan)** | Incompleto en MinGW GCC. | Total (`-fsanitize=address,undefined`). | Total (`construct run --tetsuo`). |

:::{tip} Qué Elegir Según tu Equipo
En Windows podés comenzar con la base + `instalar-compiladores.bat`, trabajar con [`jonesy`](jonesy.md) desde la terminal y verificar fugas con [`mini_valgrind`](librerias_c.md#manual-librerias-c-mini-valgrind). Si necesitás Valgrind, ASan/UBSan o el sandbox `nostromo` con paridad exacta respecto del corrector, usá **WSL2** o la máquina virtual completa con **[`construct`](construct.md)** (funciona de forma idéntica en Windows, macOS y Linux sin instalar compiladores en el host).
:::
<!-- {tip} Qué Elegir Según tu Equipo -->

---

(manual-entorno-variables)=
## 5. Variables de Entorno del Ecosistema

| Variable | Descripción y Contenido Típico | Ámbito |
| :--- | :--- | :--- |
| `P1_ENTORNO` | Ruta absoluta a la instalación base (`~/p1/entorno`). | Unix / WSL |
| `P1_DEV` | Directorio de proyectos del estudiante (`~/p1/dev/proyectos`). | Unix / WSL |
| `PORTABLE_ROOT` | Raíz dinámica de la carpeta portable en Windows. | Windows |
| `PORTABLE_PREFIX` | Prefijo local de cabeceras y librerías (`$PORTABLE_ROOT/local` o `/ucrt64`). | Todos |
| `MSYSTEM` | `UCRT64` para seleccionar el toolchain MinGW UCRT de 64 bits. | Windows |
| `MSYS2_PATH_TYPE` | `inherit`, para preservar `bin/`, `python/` y `mingit/` en Bash. | Windows |
| `CC` / `CXX` | Compiladores activos (`gcc` y `g++`). | Todos |
| `CPATH` / `LIBRARY_PATH` | Rutas adicionales de cabeceras (`.h`) y bibliotecas estáticas (`.a`). | Todos |

---

(manual-entorno-comandos)=
## 6. Comandos CLI y Mantenimiento

### 6.1 Diagnóstico, Ayuda y Soporte

```{code-block} bash
ayuda             # Lista completa de comandos disponibles en el entorno
doctor            # Diagnóstico rápido de binarios, rutas y marcadores
doctor --fix      # Auto-reparación de esqueletos, variables y marcadores
soporte           # Reúne información técnica para pedir ayuda a la cátedra
diagnose-env.sh   # Informe técnico detallado del entorno
smoke.sh          # Smoke test completo desde Bash (C11, Python/uv, CMake, Git)
```
<!-- {code-block} bash -->

En Windows también podés ejecutar el *smoke test* desde PowerShell con `.\herramientas\smoke.ps1`.

### 6.2 Flujo Diario de Trabajos Prácticos y Respaldos

```{code-block} bash
configure-git.sh                  # Configura identidad de Git y sesión con GitHub (gh)
nuevo-proyecto tp01               # Crea un proyecto C listo para compilar y depurar
nuevo-proyecto --tipo tp tp02     # Plantilla modular de TP (libs/, ejercicios/, tp.sh)
nuevo-proyecto --tipo lib milib   # Plantilla de biblioteca estática reutilizable
clonar https://github.com/INGCOM-UNRN-P1/tp1-usuario
verificar                         # Corre las pruebas provistas por la cátedra
entregar                          # Audita con ripley (--strict) y arma la entrega
backup                            # Respalda configuración y proyectos del entorno
restaurar                         # Restaura un respaldo previo
```
<!-- {code-block} bash -->

### 6.3 Limpieza en Computadoras Compartidas y Desinstalación

- **Computadoras compartidas (Windows):** ejecutá `.\herramientas\clean-shared-host.ps1` al terminar la clase para borrar credenciales, sesión de GitHub e historial.
- **Desinstalación completa:**
  - En Windows: `.\desinstalar.ps1`
  - En Linux / macOS / WSL2: `./desinstalar.sh` (o `~/p1/entorno/desinstalar.sh`)

---

(manual-entorno-equivalencias)=
## 7. Tabla de Equivalencias Rápidas

| Tarea | Windows Nativo | Linux / macOS / WSL2 | Verificación |
| :--- | :--- | :--- | :--- |
| **Abrir terminal** | `launch.bat` o `launch.ps1` | `~/p1/entrar` | `echo $MSYSTEM` (`UCRT64` en Windows) |
| **Abrir IDE de terminal** | `jonesy` | `jonesy` | `jonesy doctor` |
| **Abrir VS Code** | `launch-vscode.bat` | `code ~/p1/dev` | `gcc --version` en terminal integrada |
| **Agregar compiladores** | `instalar-compiladores.bat` | Gestor del sistema (`apt`/`dnf`/`brew`) | `gcc --version && gdb --version` |
| **Smoke test** | `.\herramientas\smoke.ps1` o `smoke.sh` | `smoke.sh` | Código de salida `0` |
| **Diagnóstico** | `doctor` / `soporte` | `doctor` / `soporte` | Checks en `[PASS]` |
| **Limpieza de sesión** | `.\herramientas\clean-shared-host.ps1` | `~/p1/entorno/desinstalar.sh` | Credenciales e historial eliminados |
