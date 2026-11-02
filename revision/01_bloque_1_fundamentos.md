# Informe de Editorialización — Bloque 1: Fundamentos

> **Ruta:** `apunte/bloque_1_fundamentos/`
> **Unidades cubiertas:** Unidad 1 (Fundamentos y Lógica), Unidad 2 (Control de Flujo y Funciones), Unidad 3 (Testing), Unidad 5 (Compilación y Makefiles).
> **Fecha de corte:** 02/11/2026 (Segunda iteración tras remediación)
> **Branch de trabajo:** `next_generation`.

---

## 1. Diagnóstico del Bloque

El Bloque 1 comprende **11 capítulos** con **10.262 líneas de código y texto didáctico**. Es la puerta de entrada a la materia y establece el modelo mental inicial de ejecución estructurada y disciplina de compilación.

Tras la Fase I de remediación:
- El **100% de los capítulos (11/11)** posee apertura reglamentaria completa: `Público: Estudiantes de Programación Estructurada (ciclo 2028)`, `Prerrequisitos`, `Objetivos` y `Comprobación de salida`.
- Se corrigió la apertura de `4_funciones.md` incorporando objetivos observables de descomposición funcional y comprensión de marco de pila.
- Se incorporaron pares contrastados ❌ / ✅ de buenas prácticas en `2_gradual.md` (validación de retorno y operador `&` en `scanf`) y en `3_control_flujo.md` (asignación accidental `=` frente a igualdad `==`).

---

## 2. Matriz de Estado por Capítulo

| Capítulo | Líneas | Apertura Completa | Pares ❌ / ✅ | Autoevaluación Resuelta | Glosario Canónico | Nivel de Madurez |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_base.md` | 741 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (4 ejercicios) | ✅ Sí | **Nivel 2+** |
| `2_gradual.md` | 1.206 | ✅ Sí | ✅ Sí (`scanf`) | ✅ Sí (12 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `3A_estructuras_discretas.md` | 425 | ✅ Sí | ✅ Sí (Boole/Bits) | ✅ Sí (3 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `3_control_flujo.md` | 1.334 | ✅ Sí | ✅ Sí (`=` vs `==`) | ✅ Sí (8 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `4_funciones.md` | 1.109 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (8 ejercicios) | ✅ Sí | **Nivel 2+** |
| `5_compilacion.md` | 1.208 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (10 ejercicios) | ✅ Sí | **Nivel 2+** |
| `6_testing_basico.md` | 1.118 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (9 ejercicios) | ✅ Sí | **Nivel 2+** |
| `7_contratos_intro.md` | 913 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (7 ejercicios) | ✅ Sí | **Nivel 2+** |
| `8A_compilacion_separada.md` | 382 | ✅ Sí | ✅ Sí (Cabeceras) | ✅ Sí (3 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `8_makefiles.md` | 1.393 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (11 ejercicios) | ✅ Sí | **Nivel 2+** |
| `9_depuracion.md` | 433 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (3 ejercicios) | ✅ Sí | **Nivel 2+** |
| **TOTAL BLOQUE 1** | **10.262** | **11/11 (100%)** | **4/11 (36%)** | **11/11 (100%)** | **11/11 (100%)** | **4 Conformes / 7 Avanzados** |

---

## 3. Plan de Remediación y Mejoras del Bloque 1

| Prioridad | Capítulo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `4_funciones.md` | Incorporar par contrastado visual ❌ (intento de modificar un parámetro pasado por valor esperando que cambie en el llamador) frente a ✅ (paso de puntero para mutación observable). | S |
| **Media** | `5_compilacion.md` | Insertar par contrastado entre compilar sin flags defensivos frente al estándar de cátedra `-Wall -Wextra -std=c11 -pedantic -Werror`. | S |
| **Media** | `6_testing_basico.md` | Incorporar contraste entre aserciones crudas mudas (`assert(x)`) frente a aserciones con mensaje descriptivo y verificación de precondiciones. | S |
| **Baja** | `8_makefiles.md` | Agregar par contrastado de orden de dependencias en reglas de compilación incremental (`target: prerequisites`). | S |
| **Baja** | `9_depuracion.md` | Incorporar tabla visual de comandos equivalentes entre terminal e interfaz de inspección `gdb`. | S |
