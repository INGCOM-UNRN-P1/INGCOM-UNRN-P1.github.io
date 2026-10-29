---
title: "Manual de Referencia: entorno"
subtitle: "Estación de Trabajo Portátil y Toolchain Unificado de C"
author: "Cátedra de Algoritmos y Programación"
date: "2026-10-29"
---

(manual-entorno)=
# entorno — Estación de Trabajo Portátil y Toolchain Unificado de C

:::{note} Resumen Técnico del Satélite

**Rol en el ecosistema:** Aprovisionamiento, estandarización y gestión del entorno de desarrollo portátil para C y Python en Windows (MSYS2 UCRT64), WSL2 y distribuciones Linux/macOS. Garantiza idénticas versiones de GCC, GDB, Make, WezTerm, VS Code y gestores de paquetes sin requerir permisos de administrador ni modificar el sistema anfitrión.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-entorno-proposito)=
## 1. Propósito y Filosofía del Entorno

El entorno oficial de desarrollo de la cátedra elimina la variabilidad de plataformas ("en mi máquina funciona") asegurando reproducibilidad determinista:

1. **Aislamiento Total**: No altera variables de entorno del sistema operativo ni modifica perfiles globales de usuario. Todo archivo de configuración, caché o clave reside dentro del árbol del entorno.
2. **Cero Dependencia de Privilegios**: Funciona sin permisos de administrador (`sudo` en Unix o elevación UAC en Windows), permitiendo su ejecución desde pendrives USB o cuentas restringidas de laboratorio.
3. **Toolchain Estandarizado**: Distribuye compiladores de 64 bits modernos (GCC con soporte C11/C17/C23), depuradores, analizadores estáticos y el motor de corrección de cátedra (`ripley`).

---

(manual-entorno-arquitectura)=
## 2. Arquitectura y Estructura del Entorno Portable

La estación de trabajo se organiza como un árbol autocontenido bajo la variable raíz dinámica `PORTABLE_ROOT` (en Windows) o `P1_ENTORNO` (en Unix/WSL):

::::{mermaid}
graph TD
    ROOT["PORTABLE_ROOT / P1_ENTORNO"]
    BIN["bin/ (Scripts y Lanzadores de Cátedra)"]
    MSYS["msys64/ (Userland Unix y Compiladores)"]
    UCRT["msys64/ucrt64/ (GCC UCRT64, GDB, Make, Python)"]
    USR["msys64/usr/bin/ (Bash, Coreutils, Git, pacman)"]
    VSC["vscode/ (VS Code Portable)"]
    VSC_DATA["vscode/data/ (Extensiones y Configuración Aislada)"]
    HOME["home/ (Directorio Personal Aislado)"]
    LOCAL["local/ (Bibliotecas de Usuario y Prefijo C)"]

    ROOT --> BIN
    ROOT --> MSYS
    ROOT --> VSC
    ROOT --> HOME
    ROOT --> LOCAL
    MSYS --> UCRT
    MSYS --> USR
    VSC --> VSC_DATA
::::
<!-- {mermaid} -->

### Árbol de Directorios del Entorno

| Directorio | Propósito y Contenido |
| :--- | :--- |
| `bin/` | Utilidades de cátedra en el `$PATH`: `nuevo-proyecto`, `verificar`, `entregar`, `ripley`, `doctor`, `smoke.sh`. |
| `msys64/ucrt64/` | Toolchain nativo de 64 bits para Windows: MinGW-w64 GCC, GDB, `mingw32-make`, CMake, Ninja, Python 3 y `uv`. |
| `msys64/usr/bin/` | Capa userland POSIX: Bash, coreutils (`grep`, `sed`, `awk`, `tar`), Git y cliente de GitHub (`gh`). |
| `vscode/` | Editor Visual Studio Code en modo portable con extensiones preinstaladas (C/C++, CMake, Python). |
| `vscode/data/` | Almacenamiento local de extensiones, configuraciones de usuario y estado de ventanas, sin tocar `%APPDATA%`. |
| `home/` | Carpeta `$HOME` aislada del estudiante: almacena `.bashrc`, claves SSH locales e historial de comandos. |
| `local/` | Prefijo de instalación para cabeceras y bibliotecas C compiladas por el usuario (`local/include`, `local/lib`). |

---

(manual-entorno-componentes)=
## 3. Componentes Integrados del Toolchain

El entorno integra software calibrado específicamente para la materia:

- **Compilador C/C++:** MinGW-w64 GCC optimizado para el Universal C Runtime (**UCRT**) de Windows. Provee cumplimiento estricto del estándar ISO C11 con tipos enteros de tamaño fijo (`stdint.h`) y compatibilidad ABI moderna.
- **Terminal con Aceleración GPU:** **WezTerm Portable**, preconfigurado con el tema Tokyo Night, soporte completo para secuencias ANSI, pestañas nativas y tipografía monoespaciada JetBrains Mono.
- **Entorno de Scripting y Paquetes:** Python 3 nativo UCRT64 acompañado por **`uv`**, el resolvedor e instalador ultrarrápido de paquetes y entornos virtuales.
- **Editor Preconfigurado:** **VS Code Portable**, configurado con terminal predeterminada en UCRT64 Bash y perfiles de depuración rápida con GDB (F5 funcional sin ajustes manuales).
- **Herramientas de Soporte:** `make`, `cmake`, `ninja`, `gdb`, `cppcheck`, `gaff`, `doxygen`, `git` y el motor oficial de auditoría `ripley`.

---

(manual-entorno-modalidades)=
## 4. Modalidades de Despliegue: Windows Nativo vs. WSL2 vs. Linux

El entorno admite ejecución tanto en Windows directo (MSYS2 UCRT64) como en Linux nativo o máquinas virtuales WSL2 (Windows Subsystem for Linux).

### Tabla de Paridad Funcional y Capacidades

| Capacidad Técnica | Windows Nativo (MSYS2 UCRT64) | Linux Nativo / WSL2 |
| :--- | :--- | :--- |
| **Compilación GCC C11/C17** | Totalmente compatible. | Totalmente compatible. |
| **Depuración interactiva con GDB** | Compatible (consola y VS Code F5). | Compatible (consola y VS Code F5). |
| **Aislamiento Sandbox (Bubblewrap)** | **No disponible:** Ejecución directa con timeout. | **Total:** Aislamiento de filesystem, PID y red (`nostromo`, `ripley`). |
| **Detección de Fugas con Valgrind** | **No disponible:** Omitido automáticamente. | **Total:** Diagnóstico de accesos inválidos y fugas de memoria (`hal valgrind`). |
| **Sanitizers (ASan y UBSan)** | Incompleto (MinGW GCC no incluye runtime completo de libasan). | **Total:** `-fsanitize=address,undefined` habilitado en GCC y Clang. |
| **Instalación y Despliegue** | Descompresión ZIP o `setup.ps1`. | `curl -fsSL .../install.sh \| bash`. |

:::{tip}
Para trabajos prácticos introductorios podés trabajar directamente en **Windows Nativo**. Cuando el trabajo práctico requiera verificación de memoria estricta con Valgrind o sanitizers dinámicos, utilizá **WSL2** siguiendo la modalidad Linux.
:::
<!-- {tip} -->

### Modos de Operación en Linux / macOS / WSL2

Al instalar mediante `install.sh` tenés dos modalidades disponibles:

1. **Espacio de Trabajo Separado (Recomendado):**
   Mantiene `$HOME` apuntando a `~/p1/dev` sin modificar tu shell personal. Entrás al entorno mediante el lanzador:
   ```{code-block} bash
   ~/p1/entrar
   ```
2. **Modo Integrado:**
   Inyecta el bloque `# >>> p1-entorno >>>` en tu archivo `~/.bashrc` o `~/.zshrc`. Todos los comandos quedan disponibles en cualquier terminal del sistema anfitrión.

---

(manual-entorno-variables)=
## 5. Variables de Entorno del Ecosistema

El entorno exporta variables específicas para que compiladores y herramientas satélites localicen recursos sin colisionar:

| Variable | Descripción y Contenido Típico | Ámbito |
| :--- | :--- | :--- |
| `P1_ENTORNO` | Ruta absoluta a la instalación base del entorno (ej. `~/p1/entorno`). | Unix / WSL |
| `P1_DEV` | Directorio de trabajo de proyectos del alumno (ej. `~/p1/dev/proyectos`). | Unix / WSL |
| `PORTABLE_ROOT` | Ruta raíz dinámica de la carpeta portable en Windows (calculada al arrancar). | Windows |
| `PORTABLE_PREFIX` | Ruta al prefijo local de cabeceras y librerías (`$PORTABLE_ROOT/local` o `/ucrt64`). | Todos |
| `MSYSTEM` | Establecido en `UCRT64` para seleccionar el toolchain MinGW UCRT de 64 bits. | Windows |
| `CHERE_INVOKING` | Fijado en `1` para preservar el directorio de trabajo actual al abrir Bash. | Windows |
| `CC` / `CXX` | Punteros al compilador activo (`gcc` y `g++`). | Todos |
| `CPATH` | Rutas adicionales para búsqueda de archivos de cabecera (`.h`). | Todos |
| `LIBRARY_PATH` | Rutas adicionales para enlazado estático de librerías (`.a`). | Todos |

---

(manual-entorno-comandos)=
## 6. Comandos CLI y Scripts de Gestión

### 6.1 Scripts de Bootstrap e Instalación

- **`setup.ps1` (Windows):** Script en PowerShell que descarga o actualiza componentes (MSYS2, VS Code, WezTerm, `ripley.pyz`), valida exclusiones de antivirus y genera los accesos directos.
- **`install.sh` (Unix / WSL2):** Instalador desatendido en una sola línea que no requiere `sudo`:
  ```{code-block} bash
  curl -fsSL https://raw.githubusercontent.com/INGCOM-UNRN-P1/entorno/main/install.sh | bash
  ```
- **`activate.sh` (Linux Nativo):** Sesión modular para entornos existentes:
  ```{code-block} bash
  source linux/activate.sh
  # Al finalizar tu sesión de estudio:
  deactivate
  ```

---

### 6.2 Comandos de Verificación de Salud (Smoke Test)

El script de *smoke test* automatiza la verificación integral del núcleo del sistema:

```{code-block} bash
# En la terminal de Bash (Windows WezTerm, Linux o WSL)
smoke.sh

# O desde PowerShell en Windows
.\smoke.ps1
```

Batería diagnóstica ejecutada por `smoke.sh`:
- **Prueba A:** Compilación y ejecución de un programa C11 con GCC, junto con el análisis de sintaxis mediante `gaff` o `cppcheck`.
- **Prueba B:** Detección de binarios `python3`, `pip` y `uv`, validando la creación de un entorno virtual aislado en `$HOME` e importación de paquetes.
- **Prueba C:** Generación y construcción de un proyecto C empleando CMake y Ninja.
- **Prueba E:** Instalación y desinstalación de una biblioteca C local verificando manifiestos en el prefijo portable.
- **Prueba F:** Verificación de configuración de identidad de autor en Git (`user.name` y `user.email`).

---

### 6.3 Diagnóstico y Auto-reparación con `doctor`

Para comprobar el estado operativo de los binarios y reparar archivos dañados:

```{code-block} bash
# Inspección diagnóstica rápida
doctor

# Modo de auto-reparación: regenera esqueletos, variables y marcadores faltantes
doctor --fix

# Generación de informe técnico detallado para soporte
diagnose-env.sh
```

---

### 6.4 Comandos de Cátedra para Trabajos Prácticos

El entorno incorpora utilidades en `$PATH` diseñadas para el flujo de estudio universitario:

```{code-block} bash
# 1. Crear un nuevo proyecto con estructura formal, Makefile y soporte de depuración F5
nuevo-proyecto tp01

# Plantilla modular completa de TP (con carpetas libs/, ejercicios/ y ./tp.sh)
nuevo-proyecto --tipo tp tp02

# Plantilla de biblioteca estática reutilizable
nuevo-proyecto --tipo lib milib

# 2. Clonar un repositorio de entrega asignado por GitHub Classroom
clonar https://github.com/INGCOM-UNRN-P1/tp1-usuario

# 3. Ejecutar los casos de prueba provistos por la cátedra
verificar

# 4. Validar el proyecto con el linter de cátedra y empaquetar la entrega final
entregar
```

:::{note}
El comando `entregar` ejecuta internamente `ripley check . --strict` si el proyecto posee un archivo `ripley.toml` o un paquete `.ripkg`. Si existen advertencias o errores de compilación, el empaquetado se interrumpe para evitar entregas defectuosas.
:::
<!-- {note} -->

---

(manual-entorno-equivalencias)=
## 7. Tabla de Equivalencias y Comandos de Verificación

Utilizá esta tabla de referencia rápida para resolver tareas habituales según tu sistema operativo:

| Tarea Operativa | Windows Nativo (WezTerm / PowerShell) | Linux Nativo / WSL2 | Comando de Verificación |
| :--- | :--- | :--- | :--- |
| **Iniciar terminal** | Doble clic en `launch.bat` o `launch.ps1` | `~/p1/entrar` o terminal del sistema | `echo $MSYSTEM` (debe ser `UCRT64` en Windows) |
| **Iniciar editor** | `launch-vscode.bat` o `launch-vscode.ps1` | `code ~/p1/dev` | Menú Terminal -> `gcc --version` |
| **Smoke test global** | `.\smoke.ps1` o `smoke.sh` en WezTerm | `smoke.sh` | `smoke.sh` retorna código `0` |
| **Diagnóstico rápido** | `doctor` | `doctor` | Todos los checks con marca `[PASS]` |
| **Auditoría de código** | `ripley check .` | `ripley check .` | Resumen de reglas en consola |
| **Depurar con GDB** | F5 en VS Code o `gdb ./programa` | F5 en VS Code o `gdb ./programa` | Punto de interrupción alcanzado |
| **Limpieza de sesión** | `clean-shared-host.ps1` | Borrar `~/p1/dev` o reinstalar | Historial y credenciales eliminadas |
