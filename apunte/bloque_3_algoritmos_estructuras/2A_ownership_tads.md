---
title: 'Ownership, estructuras opacas y TADs'
short_title: 'Ownership y TADs'
subtitle: 'Puente entre memoria dinámica y abstracciones de datos'
---

(capitulo-ownership-tads)=
> **Prerrequisitos**: memoria dinámica, `struct`, doble indirección y
> `2_tad.md`.

# Ownership, estructuras opacas y TADs

Este es el destino de los patrones de creación/destrucción que aparecen en el
Bloque 2. En un TAD no basta con saber usar `malloc`: la interfaz debe declarar
quién posee cada recurso, cuándo se transfiere la propiedad y qué ocurre ante
un fallo parcial.

## Separación de responsabilidades

- Bloque 2: reserva, liberación y composición concreta de objetos.
- Bloque 3: interfaz pública, representación oculta, invariantes y varias
  implementaciones de una misma abstracción.

## Patrón mínimo

```c
typedef struct secuencia secuencia_t;

secuencia_t *secuencia_crear(void);
void secuencia_destruir(secuencia_t **secuencia);
```

El destructor recibe doble puntero cuando debe anular la variable del cliente.
Los callbacks de destrucción, comparación y visita se estudian junto con la
genericidad del TAD, no en el capítulo introductorio de `struct`.

% deckard export apunte: inicio (generado: no editar a mano)
:::{seealso} Ejercicios para practicar
- **[Tipos Abstractos de Datos (TAD)](https://ingcom-unrn-p1.github.io/enunciados/tema-tad)**: 6 ejercicios en el banco de enunciados.
  - [Evaluador de Expresiones en Notación Polaca Inversa (RPN)](https://ingcom-unrn-p1.github.io/enunciados/parser-evaluador-rpn) · B1 · ~10 min
  - [Ver Primero y Último](https://ingcom-unrn-p1.github.io/enunciados/ej-22-3-ver-primero-y-ultimo) · B2 · ~15 min
  - [Obtener Elemento en Posición](https://ingcom-unrn-p1.github.io/enunciados/ej-22-6-obtener-elemento-en-posicion) · B2 · ~15 min
  - [Contar Ocurrencias](https://ingcom-unrn-p1.github.io/enunciados/ej-22-7-contar-ocurrencias) · B2 · ~15 min
  - [Insertar en Posición](https://ingcom-unrn-p1.github.io/enunciados/ej-22-8-insertar-en-posicion) · B2 · ~15 min
- **[Árboles Binarios](https://ingcom-unrn-p1.github.io/enunciados/tema-arboles-binarios)**: 20 ejercicios en el banco de enunciados.
  - [Recorridos Inorder, Preorder y Postorder en Árbol Binario](https://ingcom-unrn-p1.github.io/enunciados/arbol-bin-01) · B1 · ~10 min
  - [Cálculo de Altura y Cantidad de Hojas de un Árbol Binario](https://ingcom-unrn-p1.github.io/enunciados/arbol-bin-02) · B1 · ~10 min
  - [Recorrido por Niveles BFS de Árbol Binario con Cola](https://ingcom-unrn-p1.github.io/enunciados/arbol-bin-03) · B1 · ~10 min
  - [Conteo Total de Nodos en Árbol Binario](https://ingcom-unrn-p1.github.io/enunciados/arbol-bin-04) · B1 · ~10 min
  - [Suma de Todos los Valores de los Nodos en Árbol Binario](https://ingcom-unrn-p1.github.io/enunciados/arbol-bin-05) · B1 · ~10 min
- **[Listas Enlazadas](https://ingcom-unrn-p1.github.io/enunciados/tema-listas-enlazadas)**: 20 ejercicios en el banco de enunciados.
  - [Inserción al Inicio y Recorrido de Lista Simplemente Enlazada](https://ingcom-unrn-p1.github.io/enunciados/lista-enl-01) · B1 · ~10 min
  - [Inversión In-Place de Lista Enlazada Simple](https://ingcom-unrn-p1.github.io/enunciados/lista-enl-02) · B1 · ~10 min
  - [Inserción al Final con Puntero de Cola Tail](https://ingcom-unrn-p1.github.io/enunciados/lista-enl-03) · B1 · ~10 min
  - [Inserción Ordenada en Lista Simplemente Enlazada](https://ingcom-unrn-p1.github.io/enunciados/lista-enl-04) · B1 · ~10 min
  - [Búsqueda y Eliminación de Nodo por Valor en Lista Simple](https://ingcom-unrn-p1.github.io/enunciados/lista-enl-05) · B1 · ~10 min
- **[Tries (Árboles de Prefijos)](https://ingcom-unrn-p1.github.io/enunciados/tema-trie-arboles-prefijo)**: 20 ejercicios en el banco de enunciados.
  - [Trie de Búsqueda de Prefijos y Palabras](https://ingcom-unrn-p1.github.io/enunciados/trie-pref-01) · B1 · ~10 min
  - [Inserción de Cadenas Alfanuméricas en Árbol Trie](https://ingcom-unrn-p1.github.io/enunciados/trie-pref-02) · B1 · ~10 min
  - [Búsqueda Exacta de Palabras en Árbol Trie](https://ingcom-unrn-p1.github.io/enunciados/trie-pref-03) · B1 · ~10 min
  - [Eliminación de Palabras y Poda de Nodos Huérfanos en Trie](https://ingcom-unrn-p1.github.io/enunciados/trie-pref-04) · B1 · ~10 min
  - [Autocompletado de Palabras dado un Prefijo Común](https://ingcom-unrn-p1.github.io/enunciados/trie-pref-05) · B1 · ~10 min
- **[Skip Lists Probabilísticas](https://ingcom-unrn-p1.github.io/enunciados/tema-skip-lists-probabilisticas)**: 20 ejercicios en el banco de enunciados.
  - [Estructura de Lista por Saltos Skip List Multinivel](https://ingcom-unrn-p1.github.io/enunciados/skip-list-01) · B1 · ~10 min
  - [Generación Probabilística de Nivel con Distribución Geométrica](https://ingcom-unrn-p1.github.io/enunciados/skip-list-02) · B1 · ~10 min
  - [Inserción Ordenada de Nodos en Múltiples Niveles de Punteros](https://ingcom-unrn-p1.github.io/enunciados/skip-list-03) · B1 · ~10 min
  - [Búsqueda Eficiente de Claves en Skip List en O(Log N)](https://ingcom-unrn-p1.github.io/enunciados/skip-list-04) · B1 · ~10 min
  - [Eliminación de Elementos y Reorganización de Enlaces en Skip List](https://ingcom-unrn-p1.github.io/enunciados/skip-list-05) · B1 · ~10 min

Cada ejercicio trae su paquete `.ripkg` con los casos de prueba: descargalo desde la página del
ejercicio y verificá tu solución con `ripley run <ejercicio>.ripkg`.
:::
% deckard export apunte: fin
