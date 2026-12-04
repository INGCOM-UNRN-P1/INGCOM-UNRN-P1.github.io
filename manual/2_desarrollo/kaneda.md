---
title: "Manual de Referencia: kaneda"
subtitle: "Kaneda — Auditor Estático de Seguridad en C y Detección de Funciones Inseguras Prohibidas"
author: "Cátedra de Algoritmos y Programación"
date: "2026-12-04"
---

(manual-kaneda)=
# Kaneda — Auditor Estático de Seguridad en C y Detección de Funciones Inseguras Prohibidas

:::{note} Resumen Técnico del Satélite

**Versión documentada:** `2027-A.0` (`2026-12-02`) · **Rol en el ecosistema:** Auditoría estática y pedagógica de vulnerabilidades en
C: detección terminante y prohibición de `gets()`, `strcpy()`, `strcat()`,
`sprintf()`, lecturas sin límite con `scanf("%s")`, vulnerabilidades de Format
String (`printf(var)`), inyección de comandos vía `system()`/`popen()` y
llamadas al sistema restringidas no autorizadas (`fork()`, sockets). Emite
exclusivamente códigos `KAN001`–`KAN007`.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-kaneda-proposito)=
## 1. Propósito y Filosofía Pedagógica

La herramienta **`kaneda`** es el auditor de seguridad oficial de la cátedra de
Programación 1. En C, la gestión de memoria manual y la ausencia de verificación
automática de límites en funciones históricas de la biblioteca estándar de C
(`libc`) representan la principal fuente de fallos catastróficos: desbordamientos
de búfer (*Buffer Overflow*), corrupción de punteros de instrucción en el stack y
ejecución de código arbitrario.

El diseño pedagógico de `kaneda` se rige por los siguientes principios:

1. **Evidencia Técnica Directa**: Todo diagnóstico señala la causa raíz en el
   código fuente mediante análisis sintáctico abstracto (AST) con Tree-Sitter C,
   vinculando cada hallazgo con el estándar Common Weakness Enumeration (CWE) y las
   reglas de cátedra.
2. **Acción Correctiva Concreta**: Cada advertencia viene acompañada de la
   prescripción técnica exacta (el reemplazo seguro por funciones acotadas como
   `fgets()`, `snprintf()` o especificadores de ancho).
3. **Autonomía del Estudiante**: Permite auditar localmente el código antes de la
   entrega para garantizar que ninguna función insegura o llamada no permitida
   llegue al corrector automático.
4. **Objetividad y Determinismo Docente**: Estandariza la corrección automática en
   `ripley` y `dredd`, bloqueando entregas que comprometan la seguridad de la
   ejecución o violen las restricciones de la consigna.

---

(manual-kaneda-instalacion)=
## 2. Instalación y Verificación del Entorno

::::{important}

Para garantizar el funcionamiento óptimo de `kaneda`, verificá contar con
Python 3.11 o superior y las bibliotecas nativas del sistema antes de proceder.

::::
<!-- {important} -->

### 2.1 Requisitos Previos del Sistema

Instalá los paquetes del sistema requeridos según tu entorno:

::::{tab-set}

:::{tab-item} Ubuntu / Debian

```{code-block} bash
:linenos:
sudo apt update && sudo apt install -y \
    build-essential \
    gcc \
    python3-pip \
    python3-venv

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Ubuntu / Debian -->

:::{tab-item} Arch Linux / Manjaro

```{code-block} bash
:linenos:
sudo pacman -S --needed \
    base-devel \
    gcc \
    python-pip \
    uv

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Arch Linux / Manjaro -->

:::{tab-item} Fedora / RHEL

```{code-block} bash
:linenos:
sudo dnf install -y \
    gcc \
    gcc-c++ \
    python3-pip

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Fedora / RHEL -->

:::{tab-item} macOS (Homebrew)

``` bash
brew install gcc python uv
```
<!-- bash -->

:::
<!-- {tab-item} macOS (Homebrew) -->

:::{tab-item} Windows (WSL2 / Entorno Portable)

```{code-block} bash
:linenos:
# En WSL2 (Ubuntu): utilizar los paquetes de Ubuntu/Debian arriba.
# En el Entorno Portable (MSYS2 UCRT64):
pacman -S --needed mingw-w64-ucrt-x86_64-gcc python3

```
<!-- {code-block} bash -->

:::
<!-- {tab-item} Windows (WSL2 / Entorno Portable) -->

::::
<!-- {tab-set} -->

---

### 2.2 Métodos de Instalación de `kaneda`

Instalá `kaneda` en tu entorno de usuario aislado:

::::{tab-set}

:::{tab-item} uv tool (Recomendado)

``` bash
# Instalación global aislada desde el repositorio oficial
uv tool install git+https://github.com/INGCOM-UNRN-P1/kaneda

# O instalación en modo editable si clonaste el repositorio local:
uv tool install . --editable
```
<!-- bash -->

:::
<!-- {tab-item} uv tool (Recomendado) -->

:::{tab-item} pip / venv

``` bash
# Entorno virtual dedicado
python3 -m venv .venv
source .venv/bin/activate

pip install git+https://github.com/INGCOM-UNRN-P1/kaneda
```
<!-- bash -->

:::
<!-- {tab-item} pip / venv -->

:::{tab-item} pipx

``` bash
pipx install git+https://github.com/INGCOM-UNRN-P1/kaneda
```
<!-- bash -->

:::
<!-- {tab-item} pipx -->

::::
<!-- {tab-set} -->

---

### 2.3 Autocompletado en la Shell

La CLI de `kaneda` provee autocompletado nativo para comandos, flags y rutas:

```{code-block} bash
kaneda --install-completion
```
<!-- {code-block} bash -->

---

### 2.4 Verificación del Entorno con `doctor`

Ejecutá el subcomando `doctor` para auditar el estado del analizador sintáctico y
las dependencias de ejecución:

```{code-block} bash
kaneda doctor
```
<!-- {code-block} bash -->

#### Componentes Verificados por `kaneda doctor`:
- **Python Runtime**: Requiere versión $\ge 3.11$.
- **Tree-Sitter C Grammar**: Valida que la gramática C de Tree-Sitter
  (`tree_sitter_c` y `tree_sitter`) esté compilada e interprete el AST sin
  fallas.
- **Compilador GCC**: Verifica la presencia de `gcc` en el `$PATH` del sistema
  para compilar o enlazar código auditado.

#### Matriz de Resolución de Diagnósticos:

| Componente | Estado | Causa Raíz | Acción Correctiva |
| :--- | :---: | :--- | :--- |
| **Tree-Sitter C Grammar** | `ERROR` | Paquete faltante o corrupto | Ejecutá `pip install tree-sitter tree-sitter-c` o reinstalá con `uv tool install --reinstall`. |
| **Python Runtime** | `ERROR` | Versión obsoleta ($< 3.11$) | Actualizá el intérprete Python de tu distribución a Python 3.11 o superior. |
| **Compilador GCC** | `ADVERTENCIA` | Binario `gcc` ausente en `$PATH` | Instalá `build-essential` (Ubuntu/Debian) o `base-devel` (Arch Linux). |

---

(manual-kaneda-comandos)=
## 3. Referencia Completa de Comandos CLI y Catálogo de Seguridad

`kaneda` implementa el contrato CLI común del ecosistema vía **`yutani`**: soporta `-h`/`--help` y `-v`/`--version` en toda la interfaz, y ante rutas inexistentes finaliza con código de salida `2`. A
continuación se detalla la sintaxis exhaustiva de cada subcomando:

| Subcomando | Sintaxis Canónica | Propósito Principal |
| :--- | :--- | :--- |
| **`audit`** | `kaneda audit <rutas...> [opciones]` | Audita archivos `.c`/`.h` o directorios recursivos buscando funciones vulnerables. |
| **`report`** | `kaneda report <rutas...> [-o salida.md]` | Genera directamente la sección Markdown estandarizada para Dredd (también retorna `1` si hay vulnerabilidades). |
| **`rules`** | `kaneda rules [--json \| -j]` | Lista el catálogo versionado de reglas de seguridad auditadas con sus CWE (`version_catalogo: "1.1.0"` en JSON). |
| **`explain`** | `kaneda explain <CODIGO>` | Explica en detalle el riesgo de una regla, con su CWE, enlace al apunte y ejemplos antes/después. |
| **`doctor`** | `kaneda doctor [--json]` | Audita el entorno de ejecución y gramáticas sintácticas. |

---

### 3.1 Subcomando `kaneda audit`

Es el comando de uso principal. Recibe una o más rutas de archivos o carpetas,
recorre recursivamente el código fuente y audita cada llamada a función sobre el
árbol sintáctico (AST).

``` bash
kaneda audit [ARCHIVOS_O_DIRECTORIOS...] [BANDERAS]
```

#### Opciones y Banderas Disponibles:
- `<rutas...>` (*argumento obligatorio*): Lista de archivos (`ejercicio.c`) o
  directorios (`src/`, `include/`) a auditar.
- `--json`: Emite el resultado completo de la auditoría en formato JSON
  estructurado por la salida estándar (`stdout`), incluyendo las colecciones
  `hallazgos` y `suprimidas` (cada una con su motivo de supresión).
- `--md`, `--output-md`, `-o <archivo>`: Genera una sección de reporte en
  formato Markdown conforme al contrato de Dredd (`dredd-section`), guardándola
  en el archivo indicado.
- `--strict` *(flag oculto, solo compatibilidad)*: No produce ningún efecto
  adicional; cualquier hallazgo no suprimido ya provoca que el comando finalice
  con código de salida `1`.

#### Ejemplo de Salida en Consola:
``` text
⚠️ Se detectaron 2 problemas de seguridad:

┌──────────────────┬────────┬───────────┬──────────────────────────────────┬────────────────────────────────────────────────────────┐
│ Ubicación        │ Código │ Severidad │ Detalle                          │ Sugerencia de Remediación                              │
├──────────────────┼────────┼───────────┼──────────────────────────────────┼────────────────────────────────────────────────────────┤
│ login.c:14       │ KAN001 │  CRITICO  │ Uso de la función 'gets()'       │ Reemplazá 'gets(buf)' por 'fgets(buf, sizeof(buf), stdin)'.│
│ buffer.c:28      │ KAN002 │   ALTO    │ Uso inseguro de 'strcpy()'       │ Usá 'strncpy(dst, src, sizeof(dst)-1)' o 'snprintf()'. │
└──────────────────┴────────┴───────────┴──────────────────────────────────┴────────────────────────────────────────────────────────┘
```

---

### 3.2 Subcomando `kaneda explain`

Permite consultar interactivamente la justificación técnica, el identificador
CWE, la regla de cátedra asociada y los ejemplos canónicos de remediación para
cualquier regla del catálogo:

``` bash
kaneda explain KAN002
```

Salida pedagógica generada por `explain`:
``` text
╭─────────────────────────────── KANEDA · KAN002 ────────────────────────────────╮
│ Copia insegura de cadenas con 'strcpy()' o 'strcat()' (ALTO)                   │
│                                                                                │
│ 'strcpy' y 'strcat' no limitan la cantidad de bytes copiados, provocando       │
│ corrupción de memoria si la cadena origen excede el búfer.                     │
│                                                                                │
│ Cómo corregirlo: Usá 'strncpy(dst, src, sizeof(dst) - 1);                      │
│ dst[sizeof(dst)-1] = '\0';' o 'snprintf()'.                                    │
│                                                                                │
│ ✗ Antes:                                                                       │
│ char destino[8];                                                               │
│ strcpy(destino, origen);                                                       │
│                                                                                │
│ ✓ Después:                                                                     │
│ char destino[8];                                                               │
│ snprintf(destino, sizeof(destino), "%s", origen);                              │
│                                                                                │
│ CWE-120: https://cwe.mitre.org/data/definitions/120.html                       │
│ Regla 0x5004h del apunte: https://ingcom-unrn-p1.github.io/x5004h            │
│                                                                                │
│ Si en una línea es correcto, suprimilo con un motivo:                          │
│ // kaneda:ignore KAN002 <motivo>                                               │
╰────────────────────────────────────────────────────────────────────────────────╯
```

---

### 3.3 Catálogo Exhaustivo de Reglas de Seguridad (`KAN001` - `KAN007`)

`kaneda` es la fuente de verdad definitiva en el ecosistema sobre funciones
inseguras en C. **Emití y consultá siempre los códigos `KAN001`–`KAN007`**:
`kaneda` **no** emite códigos `0x30XXh` (cada regla enlaza a la regla de cátedra
correspondiente del apunte cuando existe). Con `kaneda rules --json` (o `-j`)
exportás el catálogo versionado (`version_catalogo: "1.1.0"`):

| Código | Severidad | CWE | Regla Cátedra | Función / Patrón Auditado | Riesgo Técnico en Memoria |
| :---: | :---: | :---: | :---: | :--- | :--- |
| **`KAN001`** | **CRÍTICO** | CWE-242 | `0x5008h` | `gets(buf)` | Ausencia total de límite de lectura. Desborde inevitable del stack frame. |
| **`KAN002`** | **ALTO** | CWE-120 | `0x5004h` | `strcpy()`, `strcat()` | Copia ilimitada dependiente de `\0`. Corrupción de memoria adyacente. |
| **`KAN003`** | **ALTO** | CWE-787 | `0x5004h` | `sprintf()` | Escritura formateada sin acotar búfer receptor. |
| **`KAN004`** | **ALTO** | CWE-120 | `0x5006h` | `scanf("%s")`, `fscanf`, `sscanf` | Lectura de cadena sin ancho máximo. Desborda ante entradas extensas. |
| **`KAN005`** | **CRÍTICO** | CWE-134 | *Específica* | `printf(var)`, `fprintf(f, var)` | Format String: permite lectura y escritura arbitraria en memoria. |
| **`KAN006`** | **CRÍTICO** | CWE-78 | *Específica* | `system()`, `popen()` | Invocación al shell: vulnerable a inyección y rompe la portabilidad. |
| **`KAN007`** | **ALTO** | CWE-676 | *Específica* | `fork`, `exec*`, `kill`, `socket`, `ptrace` | Syscalls restringidas: procesos y red no autorizados en el TP. |

#### Detalle de Remediación por Regla:

##### KAN001: Prohibición de `gets()`
- **Causa raíz:** `gets()` lee desde `stdin` hasta hallar `\n` o `EOF`, sin
  conocer el tamaño del arreglo receptor. Fue desterrada del estándar C11.
- **Corrección obligatoria:**
  ```{code-block} c
  // ✗ Incorrecto:
  char nombre[50];
  gets(nombre);

  // ✓ Correcto:
  char nombre[50];
  if (fgets(nombre, sizeof(nombre), stdin) != NULL) {
      // nombre leído de forma segura
  }
  ```

##### KAN002: Copia insegura con `strcpy()` o `strcat()`
- **Causa raíz:** Copian bytes hasta encontrar el byte nulo en la cadena origen.
  Si el origen supera al destino, sobreescribe el heap o el stack.
- **Corrección obligatoria:**
  ```{code-block} c
  // ✗ Incorrecto:
  char destino[16];
  strcpy(destino, origen);

  // ✓ Correcto (snprintf garantiza terminador nulo):
  char destino[16];
  snprintf(destino, sizeof(destino), "%s", origen);

  // ✓ Alternativa con strncpy:
  strncpy(destino, origen, sizeof(destino) - 1);
  destino[sizeof(destino) - 1] = '\0';
  ```

##### KAN003: Formateo sin límite con `sprintf()`
- **Causa raíz:** No recibe la capacidad máxima del búfer receptor.
- **Corrección obligatoria:**
  ```{code-block} c
  // ✗ Incorrecto:
  char linea[32];
  sprintf(linea, "Usuario: %s (%d)", usuario, id);

  // ✓ Correcto:
  char linea[32];
  snprintf(linea, sizeof(linea), "Usuario: %s (%d)", usuario, id);
  ```

##### KAN004: Lectura sin ancho máximo en `scanf("%s")`
- **Causa raíz:** `%s` en `scanf`, `fscanf` o `sscanf` lee caracteres sin límite
  hasta encontrar un espacio en blanco.
- **Corrección obligatoria:** Especificar siempre un ancho máximo igual a
  $\text{tamaño del arreglo} - 1$ (dejando 1 byte reservado para `\0`):
  ```{code-block} c
  // ✗ Incorrecto:
  char palabra[100];
  scanf("%s", palabra);

  // ✓ Correcto (para búfer de 100 caracteres, ancho 99):
  char palabra[100];
  scanf("%99s", palabra);
  ```

##### KAN005: Vulnerabilidad de Cadena de Formato (Format String)
- **Causa raíz:** Si se pasa una variable directamente como primer argumento de
  `printf(buffer)` y dicho búfer contiene cadenas como `%x` o `%n`, `printf`
  interpretará esos especificadores leyendo o escribiendo en la memoria de la
  pila.
- **Corrección obligatoria:** Utilizar siempre una cadena de formato fija y
  literal:
  ```{code-block} c
  // ✗ Incorrecto y crítico:
  printf(mensaje);
  fprintf(stderr, buffer_error);

  // ✓ Correcto:
  printf("%s", mensaje);
  fprintf(stderr, "%s", buffer_error);
  ```

##### KAN006: Invocación a intérpretes de comandos con `system()` / `popen()`
- **Causa raíz:** Ejecutar llamadas como `system("clear")` o `system("pause")`
  invoca un shell subordinado (`/bin/sh` o `cmd.exe`), provocando riesgos de
  inyección y destruyendo la portabilidad multiplataforma.
- **Corrección obligatoria:** Resolver la lógica usando código C estándar sin
  llamar al sistema operativo para tareas auxiliares de interfaz.

##### KAN007: Llamadas a sistema restringidas fuera de consigna
- **Causa raíz:** Uso de primitivas de control de procesos (`fork`, `execve`,
  `kill`, `ptrace`) o comunicación de red (`socket`, `bind`, `connect`,
  `listen`) no autorizadas en las consignas de Programación 1.
- **Corrección obligatoria:** Limitar el código a las funciones de cómputo,
  memoria y E/S sobre archivos solicitadas por la cátedra.

---

### 3.4 Directiva de Supresión Justificada (`// kaneda:ignore`)

Si en un caso muy puntual y justificado el uso de una función es seguro (por
ejemplo, una copia manual donde la memoria fue previamente dimensionada
dinámicamente con `strlen(origen) + 1`), `kaneda` permite suprimir el aviso en
línea.

#### Reglas de Supresión:
1. **Sintaxis:**
   - En la misma línea:
     ```{code-block} c
     strcpy(dest, orig); // kaneda:ignore KAN002 dest reservado con strlen(orig) + 1
     ```
   - O en la línea inmediatamente anterior:
     ```{code-block} c
     // kaneda:ignore KAN002 dest reservado con strlen(orig) + 1
     strcpy(dest, orig);
     ```
2. **Motivo pedagógico obligatorio:** Todo `kaneda:ignore` debe incluir el motivo
   técnico que justifica la excepción. Las supresiones se informan en consola y
   en los reportes docentes para revisión por el equipo de cátedra.
3. Si se omite el código (`// kaneda:ignore <motivo>`), la supresión aplica a
   cualquier regla presente en esa línea.

---

### 3.5 Variables de Entorno y Configuración

`kaneda` respeta las convenciones estándar de terminales del ecosistema:

| Variable de Entorno | Valores Permitidos | Efecto en la Ejecución |
| :--- | :---: | :--- |
| **`NO_COLOR`** | `1`, `true` | Desactiva colores ANSI y formato Rich para terminales simples o tuberías. |
| **`CLICOLOR_FORCE`** | `1` | Fuerza la coloración ANSI incluso si `stdout` se redirige a un archivo. |
| **`PYTHONUNBUFFERED`** | `1` | Desactiva el buffering de salida estándar de Python en entornos de CI. |

---

### 3.6 Códigos de Salida Documentados

`kaneda` implementa el contrato de salida estándar de la cátedra para permitir
su integración en scripts, Makefiles y GitHub Actions:

| Código de Salida | Estado Semántico | Causa y Condición |
| :---: | :--- | :--- |
| **`0`** | **Éxito / Código Seguro** | Auditoría superada: 0 funciones vulnerables detectadas (o todas debidamente suprimidas con motivo). En `doctor`: dependencias operativas. |
| **`1`** | **Fallo de Seguridad** | En `audit` y `report`: se detectaron una o más vulnerabilidades activas (`KAN001`-`KAN007`) sin suprimir. En `doctor`: dependencia crítica ausente. |
| **`2`** | **Error de Argumentos** | Contrato CLI común (`yutani`): archivo o ruta inexistente, opción no reconocida, o código de regla inválido en `kaneda explain`. |

---

(manual-kaneda-tutorial)=
## 4. Tutorial Paso a Paso con Ejemplos Reales

Seguí este flujo guiado para auditar la seguridad de tu proyecto antes de cada
entrega.

### Paso 1: Verificación del Estado del Entorno
Antes de auditar, comprobá que tu instalación esté en óptimas condiciones:

```{code-block} bash
kaneda doctor
```
<!-- {code-block} bash -->

Salida esperada:
``` text
🏥 Diagnóstico del Entorno KANEDA (doctor)
┌───────────────────────┬──────────┬──────────────────────────────────────────┐
│ Componente            │  Estado  │ Detalle                                  │
├───────────────────────┼──────────┼──────────────────────────────────────────┤
│ Python Runtime        │  ✓ OK    │ Python 3.12.3                            │
│ Tree-Sitter C Grammar │  ✓ OK    │ Gramática C AST cargada exitosamente     │
│ Compilador GCC        │  ✓ OK    │ /usr/bin/gcc                             │
└───────────────────────┴──────────┴──────────────────────────────────────────┘
```

---

### Paso 2: Análisis de un Archivo Vulnerable

Considerá el siguiente archivo `src/alumno.c`:

```{code-block} c
:linenos:
#include <stdio.h>
#include <string.h>

void leer_datos(void) {
    char nombre[16];
    char buffer[64];

    printf("Ingresá tu nombre: ");
    gets(nombre);                       // Línea 9: KAN001

    printf("Ingresá tu clave: ");
    scanf("%s", buffer);                // Línea 12: KAN004

    char log[32];
    sprintf(log, "Usuario: %s", nombre); // Línea 15: KAN003

    printf(log);                        // Línea 17: KAN005
}
```
<!-- {code-block} c -->

Ejecutá la auditoría local:

```{code-block} bash
kaneda audit src/alumno.c
```
<!-- {code-block} bash -->

Salida en terminal (código de salida `1`):
``` text
⚠️ Se detectaron 4 problemas de seguridad:

┌─────────────────┬────────┬───────────┬──────────────────────────────────────────────────────┬────────────────────────────────────────────────────────┐
│ Ubicación       │ Código │ Severidad │ Detalle                                              │ Sugerencia de Remediación                              │
├─────────────────┼────────┼───────────┼──────────────────────────────────────────────────────┼────────────────────────────────────────────────────────┤
│ alumno.c:9      │ KAN001 │  CRITICO  │ Uso de la función prohibida 'gets()'                 │ Reemplazá 'gets(buf)' por 'fgets(buf, sizeof(buf),     │
│                 │        │           │                                                      │ stdin)'.                                               │
│ alumno.c:12     │ KAN004 │   ALTO    │ Lectura sin límite en 'scanf("%s")'                  │ Especificá el ancho máximo, por ejemplo:               │
│                 │        │           │                                                      │ 'scanf("%99s", buf)' para un arreglo de 100 chars.     │
│ alumno.c:15     │ KAN003 │   ALTO    │ Formateo inseguro con 'sprintf()'                    │ Reemplazá 'sprintf(buf, ...)' por 'snprintf(buf,       │
│                 │        │           │                                                      │ sizeof(buf), ...)'.                                    │
│ alumno.c:17     │ KAN005 │  CRITICO  │ Invocación 'printf(log)' sin cadena de formato fija  │ Usá siempre una cadena de formato literal constante:   │
│                 │        │           │                                                      │ 'printf("%s", str);'.                                  │
└─────────────────┴────────┴───────────┴──────────────────────────────────────────────────────┴────────────────────────────────────────────────────────┘
```

---

### Paso 3: Corrección Segura del Código

Editá `src/alumno.c` aplicando las prescripciones de remediación:

```{code-block} c
:linenos:
#include <stdio.h>
#include <string.h>

void leer_datos(void) {
    char nombre[16];
    char buffer[64];

    printf("Ingresá tu nombre: ");
    if (fgets(nombre, sizeof(nombre), stdin) != NULL) {
        // Remover posible salto de línea final
        nombre[strcspn(nombre, "\n")] = '\0';
    }

    printf("Ingresá tu clave: ");
    scanf("%63s", buffer);              // Ancho acotado: 64 - 1 = 63

    char log[32];
    snprintf(log, sizeof(log), "Usuario: %s", nombre);

    printf("%s\n", log);                // Formato literal seguro
}
```
<!-- {code-block} c -->

Volvé a auditar el archivo corregido:

```{code-block} bash
kaneda audit src/alumno.c
```
<!-- {code-block} bash -->

Salida en terminal (código de salida `0`):
``` text
╭────────────────────────────── KANEDA Security Check OK ──────────────────────────────╮
│ ✓ No se detectaron vulnerabilidades ni funciones prohibidas en los 1 archivos        │
│ analizados.                                                                          │
╰──────────────────────────────────────────────────────────────────────────────────────╯
```

---

(manual-kaneda-ejercicios)=
## 5. Ejercicios Prácticos y Desafíos

Practicá el uso de **`kaneda`** resolviendo los siguientes desafíos:

::::{exercise} Desafío 1: Auditoría Integral de Pre-Entrega
:label: kaneda-desafio-1
Escanear la totalidad de archivos de encabezado e implementación del proyecto
para certificar la ausencia de funciones inseguras.

**Instrucción de ejecución:**
``` bash
kaneda audit src/ include/
```
<!-- bash -->

::::
<!-- {exercise} Desafío 1: Auditoría Integral de Pre-Entrega -->

::::{solution} kaneda-desafio-1

``` bash
kaneda audit src/ include/
# Comprobá que retorne código 0:
echo "Estado: $?"
```
<!-- bash -->

::::
<!-- {solution} kaneda-desafio-1 -->

::::{exercise} Desafío 2: Consulta y Remedio de KAN004
:label: kaneda-desafio-2
Consultar la prescripción técnica de `KAN004` e inspeccionar cómo corregir una
lectura con `fscanf`.

**Instrucción de ejecución:**
``` bash
kaneda explain KAN004
```
<!-- bash -->

::::
<!-- {exercise} Desafío 2: Consulta y Remedio de KAN004 -->

::::{solution} kaneda-desafio-2

``` bash
kaneda explain KAN004
# Recordá que para un arreglo `char ciudad[30]`, el especificador debe ser `%29s`.
```
<!-- bash -->

::::
<!-- {solution} kaneda-desafio-2 -->

::::{exercise} Desafío 3: Generación de Reporte Markdown para Dredd
:label: kaneda-desafio-3
Exportar el informe de auditoría directamente en formato Markdown para su
inclusión en la documentación técnica de la entrega.

**Instrucción de ejecución:**
``` bash
kaneda audit src/ -o reporte_seguridad.md
```
<!-- bash -->

::::
<!-- {exercise} Desafío 3: Generación de Reporte Markdown para Dredd -->

::::{solution} kaneda-desafio-3

``` bash
kaneda audit src/ -o reporte_seguridad.md
cat reporte_seguridad.md
```
<!-- bash -->

::::
<!-- {solution} kaneda-desafio-3 -->

---

(manual-kaneda-makefile)=
## 6. Integración en el Flujo de Trabajo y Makefile

Incorporá la auditoría de seguridad como una meta obligatoria en el `Makefile`
de tu trabajo práctico. Agregá las siguientes reglas:

```{code-block} makefile
# ==============================================================================
# Auditoría de Seguridad con KANEDA
# ==============================================================================
AUDIT_DIRS ?= src include

audit:
	@echo "=== [KANEDA] Auditando funciones inseguras y vulnerabilidades C ==="
	kaneda audit $(AUDIT_DIRS)

# Regla integral de verificación previa al commit / entrega
check: audit
	@echo "✓ Auditoría de seguridad superada con éxito."

.PHONY: audit check
```
<!-- {code-block} makefile -->

Al ejecutar `make audit`, la compilación y evaluación se detendrán de inmediato
si existe alguna función prohibida en el árbol del proyecto.

---

(manual-kaneda-arquitectura)=
## 7. Arquitectura Interna y Mecanismo Técnico

La herramienta **`kaneda`** opera mediante un motor de análisis estático basado
en gramáticas formales y AST:

1. **Parser Tree-Sitter C Nativo**: No utiliza expresiones regulares ingenuas
   (regex), las cuales fallan ante comentarios, macros de varias líneas o
   literales de cadena. El parser genera el árbol de sintaxis abstracta (AST)
   completo del código fuente C.
2. **Enmascaramiento de Preprocesador**: Antes del parsing, `kaneda` enmascara
   automáticamente los bloques inactivos bajo `#if 0 ... #endif`. Esto evita
   reportar falsos positivos sobre código descartado intencionalmente por el
   estudiante.
3. **Consultas Tree-Sitter (`Query` / `QueryCursor`) y Deduplicación**: En lugar
   de recorrer el árbol con recursión profunda (susceptible a desbordar la pila
   de Python en expresiones muy anidadas), ejecuta consultas compiladas con
   `Query` y `QueryCursor` sobre nodos `call_expression`, inspeccionando el
   identificador del llamador y los tipos de argumentos, y deduplica hallazgos
   por línea para evitar reportes repetidos.
4. **Despacho Desacoplado**: Los resultados se convierten al modelo
   `ReporteSeguridad` (con `hallazgos` y `suprimidas` con motivo en JSON), listo
   para alimentar a los formateadores Rich, las salidas JSON o la integración
   como plugin de `ripley`.

---

(manual-kaneda-ecosistema)=
## 8. Integración y Conexión con el Ecosistema

:::{note}

**`kaneda`** es el satélite responsable exclusivo de las reglas de seguridad.
`gaff` señala aspectos de estilo y `spunkmeyer` analiza antipatrones, pero ambos
delegan el veredicto de seguridad estricta en el catálogo de `kaneda`.

:::
<!-- {note} -->

### Diagrama de Interoperabilidad

```{mermaid}
graph TD
    SRC["Código C del Alumno (.c / .h)"] --> KND["kaneda audit"]
    KND -->|Gramática AST| TS["Tree-Sitter C Engine"]
    TS -->|Inspección de Nodos| REGLAS{"Catálogo KAN001-KAN007"}
    REGLAS -->|Hallazgo Crítico| TERM["Salida Rich / Exit 1"]
    REGLAS -->|Plugin 'security'| RIP["ripley check (Linter Central)"]
    REGLAS -->|Sección Markdown| DRD["dredd (Corrección y Autograding)"]
```
<!-- {mermaid} -->

### Matriz de Intercambio de Datos

| Canal | Herramientas Conectadas | Datos Transferidos |
| :--- | :--- | :--- |
| **Entradas** | Sistema de archivos | Archivos fuente `.c` y encabezados `.h`. |
| **Salidas** | `ripley`, `dredd`, Terminal | Reporte interactivo Rich, secciones Markdown `dredd-section`, objetos JSON estructurados. |
| **Sincronización** | `gaff`, `spunkmeyer` | Catálogo unificado versionado vía `kaneda rules --json`. |

---

(manual-kaneda-seccion-plugins)=
## 9. Extensión, Desarrollo de Plugins y API Python

`kaneda` provee una API Python limpia para auditar código programáticamente:

```{code-block} python
from pathlib import Path
from kaneda.core.security import auditar_archivos

# Auditar una lista de rutas
reporte = auditar_archivos([Path("src/")])

if not reporte.ok:
    print(f"Vulnerabilidades encontradas: {len(reporte.vulnerabilidades)}")
    for v in reporte.vulnerabilidades:
        print(f"[{v.codigo}] {v.archivo.name}:{v.linea} -> {v.sugerencia}")
else:
    print("Código seguro.")
```
<!-- {code-block} python -->

Para más detalles sobre la orquestación de satélites y plugins en el ecosistema,
consultá el [Manual de Referencia de Ripley (orquestador y sistema de plugins)](ripley.md).
