# Informe de Editorialización — Bloque 2: Memoria

> **Ruta:** `apunte/bloque_2_memoria/`
> **Unidades cubiertas:** Unidad 3 (Punteros), Unidad 4 (Aritmética y Arreglos), Unidad 6 (Registros y Enums), Unidad 7 (Memoria Dinámica), Unidad 8 (Archivos de Texto).
> **Fecha de corte:** 02/11/2026 (Segunda iteración tras remediación)
> **Branch de trabajo:** `next_generation`.

---

## 1. Diagnóstico del Bloque

El Bloque 2 es el núcleo de mayor densidad técnica del programa docente, con **11 capítulos** y **17.014 líneas**. Trata la transición del modelo puramente matemático al modelo de ejecución real: direcciones lógicas virtuales, punteros, cadenas seguras, persistencia en flujos de texto y administración del montículo (*heap*).

Tras la remediación:
- El **100% de los capítulos (11/11)** posee apertura reglamentaria completa (`Público`, `Prerrequisitos`, `Objetivos observables`, `Comprobación de salida`).
- Se incorporaron pares contrastados ❌ / ✅ de máxima criticidad:
  - En `2_punteros.md`: punteros salvajes no inicializados y desreferencias ciegas frente a inicialización en `NULL` y chequeo de guarda.
  - En `3_secuencias.md`: el antipatrón de `strcpy` sin acotación frente a la copia segura con `snprintf` en C11.
  - En `4_archivos_texto.md`: la apertura ciega de `fopen` y fuga de descriptores frente a retorno temprano y verificación de `fclose`.
- En `11_enums.md`: se integró la teoría y código de serialización desacoplada y robusta rescatada del borrador `14A`.

---

## 2. Matriz de Estado por Capítulo

| Capítulo | Líneas | Apertura Completa | Pares ❌ / ✅ | Autoevaluación Resuelta | Glosario Canónico | Nivel de Madurez |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| `1_modelo_memoria.md` | 1.834 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (12 ejercicios) | ✅ Sí | **Nivel 2+** |
| `2_punteros.md` | 2.062 | ✅ Sí | ✅ Sí (Punteros) | ✅ Sí (15 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `3_secuencias.md` | 1.742 | ✅ Sí | ✅ Sí (`snprintf`) | ✅ Sí (14 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `4_archivos_texto.md` | 2.206 | ✅ Sí | ✅ Sí (`fopen`) | ✅ Sí (16 ejercicios) | ✅ Sí | **Nivel 1 (Conforme)** |
| `5_memoria_dinamica.md` | 1.942 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (14 ejercicios) | ✅ Sí | **Nivel 2+** |
| `6_aritmetica.md` | 1.621 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (10 ejercicios) | ✅ Sí | **Nivel 2+** |
| `7_estructuras.md` | 1.849 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (13 ejercicios) | ✅ Sí | **Nivel 2+** |
| `8_numeros.md` | 1.346 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (9 ejercicios) | ✅ Sí | **Nivel 2+** |
| `9_casts.md` | 988 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (7 ejercicios) | ✅ Sí | **Nivel 2+** |
| `10_alias_tipos.md` | 888 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (6 ejercicios) | ✅ Sí | **Nivel 2+** |
| `11_enums.md` | 536 | ✅ Sí | ⚠️ Pendiente | ✅ Sí (8 ejercicios) | ✅ Sí | **Nivel 2+** |
| **TOTAL BLOQUE 2** | **17.014** | **11/11 (100%)** | **3/11 (27%)** | **11/11 (100%)** | **11/11 (100%)** | **3 Conformes / 8 Avanzados** |

---

## 3. Plan de Remediación y Mejoras del Bloque 2

| Prioridad | Capítulo | Acción de Remediación Concreta | Esfuerzo |
| :---: | :--- | :--- | :---: |
| **Alta** | `5_memoria_dinamica.md` | Incorporar par contrastado ❌ (ignorar retorno de `malloc` y *double-free*) vs ✅ (guarda defensiva, liberación y anulación de puntero). | S |
| **Alta** | `7_estructuras.md` | Incorporar par contrastado ❌ (asignación directa de `struct` con punteros a heap compartidos —copia superficial—) vs ✅ (duplicación profunda o clonación explícita). | S |
| **Media** | `6_aritmetica.md` | Insertar par contrastado entre restar punteros de arreglos distintos (UB) frente a resta válida de punteros dentro del mismo objeto contiguo. | S |
| **Media** | `1_modelo_memoria.md` | Insertar par contrastado entre retornar un puntero a una variable local en el stack frame frente a devolver memoria dinámica o asignada por el llamador. | S |
| **Baja** | `9_casts.md` | Agregar contraste entre casteo ciego de punteros incompatible con aliasing estricto frente a reinterpretación controlada mediante uniones o `memcpy`. | S |
