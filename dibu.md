# Propuestas de mejora para `dibu`

Este documento detalla las mejoras necesarias en el motor de `dibu` para poder reemplazar los diagramas SVG del **Grupo 2** del apunte (estructuras con anotaciones pedagógicas, punteros entre Stack y Heap, estructuras compuestas y trazas de divide y vencerás) sin perder claridad ni rigor visual.

> **Estado (2026-11-30):** implementado en dibu y aplicado en el apunte. Los nombres finales:
> `note` y `state` en `scopes` (y ámbitos sin `code`); `header` y `circular` en `array` (las listas
> enlazadas ya tenían `header`); para Stack ↔ Heap, `object_heap` con `variant: c` (ya existía) más
> `address` en las variables; `values`, `merged` y `layout: split_merge` en `call_tree`; la unión es
> `struct` con `variant: union` (ya existía) y `summary` va en `struct` y `byte_layout`.

---

## 1. `scopes`: soporte de *shadowing* y anotaciones por variable

* **SVG afectado:** `apunte/bloque_1_fundamentos/4/shadowing.svg`
* **Limitación actual:** `scopes` muestra ámbitos anidados (`global`, `function`, `block`) con su lista de `vars`, pero no permite marcar qué variable externa queda oculta por una declaración interna ni adjuntar una nota corta de visibilidad.
* **Propuesta de esquema:**

```yaml
type: scopes
title: "Ocultamiento de variables (Shadowing)"
scopes:
  - name: "main()"
    kind: function
    vars:
      - { name: "i", value: "10", state: shadowed, note: "oculta dentro del for" }
  - name: "for (...)"
    kind: block
    vars:
      - { name: "i", value: "0", state: active, note: "toma precedencia" }
```

* **Comportamiento esperado:** renderizar la variable `shadowed` atenuada o tachada dentro del ámbito interno, con un badge opcional (`note`).

---

## 2. `stack` y `queue`: cabecera `struct` acoplada y variante circular

* **SVGs afectados:**
  * `apunte/bloque_3_algoritmos_estructuras/3/pila_arreglo.svg`
  * `apunte/bloque_3_algoritmos_estructuras/3/cola_circular.svg`
  * `apunte/bloque_3_algoritmos_estructuras/3/pila_lista_enlazada.svg`
  * `apunte/bloque_3_algoritmos_estructuras/3/cola_lista_enlazada.svg`
* **Limitación actual:**
  1. `array` y `queue` muestran los elementos, pero no el `struct` descriptor (`elementos`, `tope`, `capacidad` o `inicio`, `fin`, `cantidad`) apuntando al arreglo o lista.
  2. `queue` no tiene representación circular (`modulo N`), donde `fin` da la vuelta al inicio del arreglo.
* **Propuesta de esquema:**

```yaml
type: queue
title: "Cola circular sobre arreglo (capacidad 6)"
variant: circular
capacity: 6
head: 4
tail: 1
values: [56, 73, null, null, 15, 27]
struct:
  name: "cola_t"
  fields: ["datos", "frente = 4", "fin = 1", "cantidad = 4"]
```

* **Comportamiento esperado:**
  * En `variant: circular`, dibujar el arreglo en anillo (o lineal con flecha de retorno `N-1 → 0`) marcando `frente` y `fin`.
  * Si se incluye `struct`, dibujar la caja del descriptor a la izquierda con una flecha desde el campo puntero (`datos` / `elementos` / `tope`) hacia el arreglo o primer nodo.

---

## 3. Modelo de memoria Stack ↔ Heap con punteros e indirección

* **SVGs afectados:**
  * `apunte/bloque_2_memoria/2/concepto_puntero.svg`
  * `apunte/bloque_2_memoria/6/doble_indireccion.svg`
  * `apunte/bloque_2_memoria/6/realloc_movimiento.svg`
* **Limitación actual:** `array` admite `pointers` por índice dentro de un único arreglo y `object_heap` modela objetos genéricos, pero no existe un tipo que combine regiones **Stack** y **Heap**, direcciones de memoria explícitas y flechas de indirección simple/doble (`int **` → `int *` → bloque en Heap) o comparación antes/después (`realloc`).
* **Propuesta de esquema:**

```yaml
type: memory_graph   # o extensión de object_heap
title: "Doble indirección entre Stack y Heap"
regions:
  - name: "Stack (inicializar)"
    vars:
      - { id: p2, addr: "0x7ff0", label: "int **ptr", pointsTo: p1 }
  - name: "Stack (main)"
    vars:
      - { id: p1, addr: "0x7fe0", label: "int *v", pointsTo: blk }
  - name: "Heap"
    blocks:
      - { id: blk, addr: "0x55a0", label: "int[4]", values: [1, 2, 3, 4] }
```

* **Comportamiento esperado:** columnas o zonas separadas (`Stack` / `Heap`), direcciones opcionales en cada celda y flechas ortogonales limpias según `pointsTo` (incluyendo `NULL` y bloques liberados/invalidados para `realloc`).

---

## 4. `call_tree`: soporte de arreglos en nodos y fase de fusión (Divide y Vencerás)

* **SVGs afectados:**
  * `apunte/bloque_4_avanzados/7/divide_conquista_merge.svg` (y `bloque_3_algoritmos_estructuras/7/`)
  * `apunte/bloque_4_avanzados/7/traza_merge_sort.svg`
* **Limitación actual:** `call_tree` representa bien llamadas escalares (`F(4)`), pero no permite renderizar mini-arreglos en cada nodo ni la fase ascendente de combinación (*merge*).
* **Propuesta de esquema:**

```yaml
type: call_tree
title: "Merge Sort: división y fusión"
layout: split_merge
root:
  values: [38, 27, 43, 3]
  merged: [3, 27, 38, 43]
  children:
    - values: [38, 27]
      merged: [27, 38]
    - values: [43, 3]
      merged: [3, 43]
```

* **Comportamiento esperado:** dibujar cada nodo como un pequeño arreglo horizontal y, cuando `layout: split_merge` esté activo, mostrar la fase de división hacia abajo y la de fusión ordenada hacia arriba (o en dos árboles espejados).

---

## 5. `struct` / `byte_layout`: anotaciones comparativas y uniones

* **SVGs afectados:**
  * `apunte/bloque_2_memoria/7/aos_vs_soa.svg`
  * `apunte/bloque_2_memoria/7/union_vs_struct.svg`
* **Limitación actual:**
  1. No existe un tipo `union` que muestre campos superpuestos compartiendo el mismo desplazamiento (`offset 0`).
  2. Al comparar dos disposiciones (`AoS` vs `SoA`), no hay forma de agruparlas con una etiqueta de resumen (`sizeof`, bytes de padding o patrón de acceso).
* **Propuesta de esquema:**
  * Agregar `type: union` (misma sintaxis que `struct`, pero apilando los campos sobre el mismo rango de bytes `[0 .. max_size)`).
  * Agregar `summary: "..."` opcional en `struct` y `byte_layout` para mostrar métricas al pie del bloque.
