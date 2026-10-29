---
title: "Manual de Referencia: librerias-c"
subtitle: "Bibliotecas Canónicas de Cátedra de Tipos Abstractos de Datos"
author: "Cátedra de Algoritmos y Programación"
date: "2026-10-29"
---

(manual-librerias-c)=
# librerias-c — Bibliotecas Canónicas de Cátedra de TDAs

:::{note} Resumen Técnico del Satélite

**Rol en el ecosistema:** Colección de implementaciones de referencia de Tipos
de Datos Abstractos (TDA) en C11. Cada estructura cuenta con encapsulamiento
opaco estricto, contratos formales en tiempo de ejecución (`tda/contracts.h`),
políticas explícitas de propiedad de memoria (*ownership*) y baterías de
pruebas unitarias automatizadas.

:::
<!-- {note} Resumen Técnico del Satélite -->

---

(manual-librerias-c-principios)=
## 1. Principios de Diseño y Arquitectura de TDAs

Las bibliotecas canónicas de la cátedra siguen estándares rigurosos de ingeniería de software en C:

1. **Encapsulamiento Opaco Absoluto**:
   Los archivos de cabecera (`.h`) exponen únicamente tipos incompletos (`typedef struct vector vector_t;`). La definición real de los campos del struct reside de forma exclusiva en el archivo fuente (`.c`). Si el código cliente intenta acceder a miembros internos directamente (`vector->datos`), el compilador aborta inmediatamente con un error de tipo incompleto.
2. **Genericidad Basada en Punteros Universales (`void *`)**:
   Los TDAs no restringen los elementos a tipos primitivos; almacenan punteros a cualquier dato asignado en heap por el usuario.
3. **Gestión Explícita de Propiedad de Memoria (*Ownership*)**:
   El TDA es dueño de sus nodos y bloques dinámicos de gestión interna. Los datos almacenados son propiedad del cliente. Para liberar datos sin introducir fugas ni violar el encapsulamiento, las primitivas de destrucción reciben punteros a funciones callback (`void (*destructor)(void *)`).
4. **Contratos Formales e Invariantes en Runtime**:
   Cada primitiva valida sus precondiciones, postcondiciones e invariantes estructurales antes y después de cada mutación.

---

(manual-librerias-c-catalogo)=
## 2. Catálogo Canónico de Tipos de Datos Abstractos

A continuación se detalla la especificación de interfaces, complejidades y contratos de las seis estructuras canónicas de la materia.

### 2.1 Vector Dinámico (`vector_t`)

Estructura de almacenamiento contiguo con capacidad auto-redimensionable mediante factor geométrico ($2 \times$ al llenarse, $1/2$ al descender a un cuarto de ocupación).

- **Complejidad Temporal:**
  - Acceso por índice: $O(1)$
  - Inserción al final: $O(1)$ amortizado
  - Inserción o eliminación en posición intermedia: $O(n)$

#### Interfaz Formal (`vector.h`)

```{code-block} c
:linenos:
#ifndef VECTOR_H
#define VECTOR_H

#include <stdbool.h>
#include <stddef.h>

typedef struct vector vector_t;

// Constructor y destructor
vector_t *vector_crear(size_t capacidad_inicial);
void vector_destruir(vector_t *vector, void (*destructor)(void *));

// Primitivas de mutación
bool vector_agregar(vector_t *vector, void *dato);
bool vector_insertar(vector_t *vector, size_t pos, void *dato);
void *vector_eliminar(vector_t *vector, size_t pos);
bool vector_redimensionar(vector_t *vector, size_t nueva_capacidad);

// Consultores y selectores
void *vector_obtener(const vector_t *vector, size_t pos);
bool vector_guardar(vector_t *vector, size_t pos, void *dato);
size_t vector_cantidad(const vector_t *vector);
size_t vector_capacidad(const vector_t *vector);
bool vector_esta_vacio(const vector_t *vector);

#endif /* VECTOR_H */
```
<!-- {code-block} c -->

---

### 2.2 Lista Simplemente Enlazada (`lista_t`)

Colección secuencial basada en nodos dinámicos conectados en un único sentido, con punteros auxiliares a primer y último elemento.

- **Complejidad Temporal:**
  - Inserción y eliminación en extremos: $O(1)$
  - Acceso o búsqueda por valor: $O(n)$
  - Inserción o eliminación arbitraria con iterador externo: $O(1)$

#### Interfaz Formal (`lista.h`)

```{code-block} c
:linenos:
#ifndef LISTA_H
#define LISTA_H

#include <stdbool.h>
#include <stddef.h>

typedef struct lista lista_t;
typedef struct lista_iter lista_iter_t;

// Primitivas de la lista
lista_t *lista_crear(void);
bool lista_esta_vacia(const lista_t *lista);
bool lista_insertar_primero(lista_t *lista, void *dato);
bool lista_insertar_ultimo(lista_t *lista, void *dato);
void *lista_borrar_primero(lista_t *lista);
void *lista_ver_primero(const lista_t *lista);
void *lista_ver_ultimo(const lista_t *lista);
size_t lista_largo(const lista_t *lista);
void lista_destruir(lista_t *lista, void (*destructor)(void *));

// Iterador interno con callback
void lista_iterar(lista_t *lista, bool (*visitar)(void *dato, void *extra), void *extra);

// Primitivas del iterador externo
lista_iter_t *lista_iter_crear(lista_t *lista);
bool lista_iter_avanzar(lista_iter_t *iter);
void *lista_iter_ver_actual(const lista_iter_t *iter);
bool lista_iter_al_final(const lista_iter_t *iter);
void lista_iter_destruir(lista_iter_t *iter);
bool lista_iter_insertar(lista_iter_t *iter, void *dato);
void *lista_iter_borrar(lista_iter_t *iter);

#endif /* LISTA_H */
```
<!-- {code-block} c -->

---

### 2.3 Pila (`pila_t`)

Estructura lineal de acceso restringido bajo la disciplina **LIFO** (*Last In, First Out*). El último dato apilado es el primero en desapilarse.

- **Complejidad Temporal:** $O(1)$ en todas las operaciones.

#### Interfaz Formal (`pila.h`)

```{code-block} c
:linenos:
#ifndef PILA_H
#define PILA_H

#include <stdbool.h>
#include <stddef.h>

typedef struct pila pila_t;

pila_t *pila_crear(void);
void pila_destruir(pila_t *pila, void (*destructor)(void *));
bool pila_esta_vacia(const pila_t *pila);
bool pila_apilar(pila_t *pila, void *valor);
void *pila_ver_tope(const pila_t *pila);
void *pila_desapilar(pila_t *pila);
size_t pila_cantidad(const pila_t *pila);

#endif /* PILA_H */
```
<!-- {code-block} c -->

---

### 2.4 Cola (`cola_t`)

Estructura lineal de acceso restringido bajo la disciplina **FIFO** (*First In, First Out*). El primer dato encolado es el primero en ser atendido.

- **Complejidad Temporal:** $O(1)$ en todas las operaciones.

#### Interfaz Formal (`cola.h`)

```{code-block} c
:linenos:
#ifndef COLA_H
#define COLA_H

#include <stdbool.h>
#include <stddef.h>

typedef struct cola cola_t;

cola_t *cola_crear(void);
void cola_destruir(cola_t *cola, void (*destructor)(void *));
bool cola_esta_vacia(const cola_t *cola);
bool cola_encolar(cola_t *cola, void *valor);
void *cola_ver_primero(const cola_t *cola);
void *cola_desencolar(cola_t *cola);
size_t cola_cantidad(const cola_t *cola);

#endif /* COLA_H */
```
<!-- {code-block} c -->

---

### 2.5 Tabla de Hash (`hash_t`)

Diccionario asociativo de pares clave-valor (`const char *` $\to$ `void *`) con dispersión abierta o cerrada (encadenamiento separado) y rehasheo automático.

- **Complejidad Temporal:**
  - Búsqueda, inserción y borrado promedio: $O(1)$
  - Rehasheo dinámico: $O(n)$

#### Interfaz Formal (`hash.h`)

```{code-block} c
:linenos:
#ifndef HASH_H
#define HASH_H

#include <stdbool.h>
#include <stddef.h>

typedef struct hash hash_t;
typedef struct hash_iter hash_iter_t;
typedef void (*hash_destruir_dato_t)(void *);

// Primitivas de la tabla hash
hash_t *hash_crear(hash_destruir_dato_t destruir_dato);
bool hash_guardar(hash_t *hash, const char *clave, void *dato);
void *hash_borrar(hash_t *hash, const char *clave);
void *hash_obtener(const hash_t *hash, const char *clave);
bool hash_pertenece(const hash_t *hash, const char *clave);
size_t hash_cantidad(const hash_t *hash);
void hash_destruir(hash_t *hash);

// Iterador externo
hash_iter_t *hash_iter_crear(const hash_t *hash);
bool hash_iter_avanzar(hash_iter_t *iter);
const char *hash_iter_ver_actual(const hash_iter_t *iter);
bool hash_iter_al_final(const hash_iter_t *iter);
void hash_iter_destruir(hash_iter_t *iter);

#endif /* HASH_H */
```
<!-- {code-block} c -->

---

### 2.6 Árbol Binario de Búsqueda (`abb_t`)

Estructura jerárquica no lineal donde para cada nodo, todas las claves del subárbol izquierdo son menores y las del derecho son mayores según una función de comparación total.

- **Complejidad Temporal:**
  - Búsqueda, inserción y borrado promedio: $O(\log n)$
  - Peor caso degenerado: $O(n)$

#### Interfaz Formal (`abb.h`)

```{code-block} c
:linenos:
#ifndef ABB_H
#define ABB_H

#include <stdbool.h>
#include <stddef.h>

typedef struct abb abb_t;
typedef struct abb_iter abb_iter_t;

typedef int (*abb_comparar_clave_t)(const char *, const char *);
typedef void (*abb_destruir_dato_t)(void *);

// Primitivas del árbol
abb_t *abb_crear(abb_comparar_clave_t cmp, abb_destruir_dato_t destruir_dato);
bool abb_guardar(abb_t *arbol, const char *clave, void *dato);
void *abb_borrar(abb_t *arbol, const char *clave);
void *abb_obtener(const abb_t *arbol, const char *clave);
bool abb_pertenece(const abb_t *arbol, const char *clave);
size_t abb_cantidad(const abb_t *arbol);
void abb_destruir(abb_t *arbol);

// Iterador interno In-Order con callback
void abb_in_order(abb_t *arbol, bool (*visitar)(const char *, void *, void *), void *extra);

// Iterador externo In-Order
abb_iter_t *abb_iter_in_crear(const abb_t *arbol);
bool abb_iter_in_avanzar(abb_iter_t *iter);
const char *abb_iter_in_ver_actual(const abb_iter_t *iter);
bool abb_iter_in_al_final(const abb_iter_t *iter);
void abb_iter_in_destruir(abb_iter_t *iter);

#endif /* ABB_H */
```
<!-- {code-block} c -->

---

(manual-librerias-c-contratos)=
## 3. Contratos Formale e Invariantes (`tda/contracts.h`)

Para evitar estados inconsistentes y diagnosticar errores lógicos durante la ejecución de pruebas, las bibliotecas emplean el framework canónico de contratos provisto por `treadstone` (`tda/contracts.h`).

### Macros Fundamentales de Contrato

| Macro | Momento de Evaluación | Diagnóstico ante Fallo |
| :--- | :--- | :--- |
| `TDA_REQUIERE(condicion)` | En la entrada de la primitiva (Precondición). | Imprime archivo, línea, expresión rota y aborta inmediatamente la ejecución (`abort()`). |
| `TDA_GARANTIZA(condicion)` | Antes del `return` (Postcondición). | Valida que la primitiva cumpla con su promesa operacional (ej. tamaño actualizado). |
| `TDA_INVARIANTE(instancia, funcion_validadora)` | Al entrar y salir de mutaciones. | Verifica la validez estructural global del TDA (ej. detección de ciclos en listas). |

#### Ejemplo de Implementación con Contratos

```{code-block} c
:linenos:
#include "tda/contracts.h"
#include "lista.h"

static bool lista_es_valida(const lista_t *l) {
    if (l == NULL) return false;
    if (l->largo == 0) return (l->primero == NULL && l->ultimo == NULL);
    // Valida que no existan ciclos infinitos en los punteros siguientes
    return !tda_tiene_ciclo(l->primero, offsetof(struct nodo, siguiente), 100000);
}

bool lista_insertar_primero(lista_t *lista, void *dato) {
    TDA_REQUIERE(lista != NULL);
    TDA_INVARIANTE(lista, lista_es_valida);

    struct nodo *nuevo = malloc(sizeof(*nuevo));
    if (nuevo == NULL) return false;

    nuevo->dato = dato;
    nuevo->siguiente = lista->primero;
    lista->primero = nuevo;
    if (lista->ultimo == NULL) lista->ultimo = nuevo;
    lista->largo++;

    TDA_GARANTIZA(lista->largo > 0);
    TDA_INVARIANTE(lista, lista_es_valida);
    return true;
}
```
<!-- {code-block} c -->

:::{note}
En modo desarrollo y pruebas unitarias, los contratos se compilan activos. Al compilar para producción con la bandera `-DNDEBUG`, todas las comprobaciones de contrato se expanden a `((void)0)`, resultando en cero sobrecosto de CPU en runtime.
:::
<!-- {note} -->

---

(manual-librerias-c-compilacion)=
## 4. Compilación e Inclusión en Trabajos Prácticos

Para incorporar las bibliotecas canónicas en la resolución de tus entregas universitarias, seguí la convención estándar de disposición de directorios y reglas de construcción.

### Estructura de Directorios del Proyecto

```text
mi_proyecto/
├── include/              # Cabeceras públicas (.h)
│   ├── tda/
│   │   ├── contracts.h
│   │   ├── vector.h
│   │   ├── lista.h
│   │   ├── pila.h
│   │   ├── cola.h
│   │   ├── hash.h
│   │   └── abb.h
│   └── solucion.h
├── libs/                 # Directorio donde se compilan las bibliotecas estáticas (.a)
│   └── libtda.a
├── src/                  # Código fuente de la entrega del alumno
│   ├── main.c
│   └── solucion.c
└── Makefile
```

---

### Configuración del `Makefile` de Cátedra

Utilizá las banderas canónicas del preprocesador y enlazador de GCC:
- **`-Iinclude`**: Informa al preprocesador dónde ubicar los encabezados (`#include "tda/vector.h"`).
- **`-Llibs`**: Informa al linker en qué directorio buscar archivos de biblioteca (`.a`).
- **`-ltda`**: Enlaza estáticamente la biblioteca empaquetada `libtda.a`.

````{code-block} makefile
:linenos:
CC = gcc
CFLAGS = -std=c11 -Wall -Wextra -Werror -pedantic -g -Iinclude
LDFLAGS = -Llibs -ltda

TARGET = tp_programa
TDA_OBJS = libs/vector.o libs/lista.o libs/pila.o libs/cola.o libs/hash.o libs/abb.o
LIB_TDA = libs/libtda.a

.PHONY: all clean librerias check

all: $(TARGET)

# 1. Regla para compilar objetos individuales de la biblioteca
libs/%.o: libs/src/%.c
	@mkdir -p libs
	$(CC) $(CFLAGS) -c $< -o $@

# 2. Empaquetado de la biblioteca estática con el archivador ar
$(LIB_TDA): $(TDA_OBJS)
	ar rcs $@ $^

librerias: $(LIB_TDA)

# 3. Compilación y enlazado del ejecutable principal del TP
$(TARGET): src/main.c src/solucion.c $(LIB_TDA)
	$(CC) $(CFLAGS) src/main.c src/solucion.c -o $@ $(LDFLAGS)

# 4. Verificación de calidad y ausencia de fugas de memoria
check: all
	ripley check . --strict
	valgrind --leak-check=full --track-origins=yes ./$(TARGET)

clean:
	rm -rf libs/*.o libs/*.a $(TARGET)
````
<!-- {code-block} makefile -->

### Comandos de Terminal para Construir y Probar

```{code-block} bash
# 1. Compilar únicamente las bibliotecas estáticas de TDAs
make librerias

# 2. Compilar el programa completo enlazado
make all

# 3. Ejecutar la solución bajo verificación estricta de memoria
make check
```
