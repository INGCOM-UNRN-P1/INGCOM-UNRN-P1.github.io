---
title: 'Localidad, AoS/SoA y representación'
short_title: 'Localidad y representación'
subtitle: 'Trade-offs de memoria para algoritmos y estructuras'
---

(capitulo-localidad-representacion)=
> **Prerrequisitos**: `6_complejidad.md`, matrices, `struct` y medición básica.

# Localidad, AoS/SoA y representación

AoS y SoA no son contenidos necesarios para aprender la sintaxis de `struct`.
Aquí se estudian como decisiones de diseño junto con complejidad espacial,
localidad de caché, fragmentación y trade-offs tiempo–espacio.

- **AoS** favorece procesar una entidad completa.
- **SoA** favorece recorrer un atributo de muchas entidades.
- Ninguna representación es universalmente mejor: hay que justificarla por el
  patrón de acceso y medirla.

Las afirmaciones de rendimiento deben indicar compilador, arquitectura, tamaño
de entrada y método de medición.

% deckard export apunte: inicio (generado: no editar a mano)
:::{seealso} Ejercicios para practicar
- **[Cachés LRU y Memoización](https://ingcom-unrn-p1.github.io/enunciados/tema-lru-cache-memorizacion)**: 20 ejercicios en el banco de enunciados.
  - [Estructura LRU Cache con Política de Reemplazo Least Recently Used](https://ingcom-unrn-p1.github.io/enunciados/lru-cache-01) · B1 · ~10 min
  - [Inicialización de Caché LRU con Capacidad Fija y Nodos Centinela](https://ingcom-unrn-p1.github.io/enunciados/lru-cache-02) · B1 · ~10 min
  - [Operación Get con Actualización de Posición al Frente](https://ingcom-unrn-p1.github.io/enunciados/lru-cache-03) · B1 · ~10 min
  - [Operación Put con Inserción y Desalojo del Menos Usado](https://ingcom-unrn-p1.github.io/enunciados/lru-cache-04) · B1 · ~10 min
  - [Lista Doblemente Enlazada para Orden de Recencia en LRU](https://ingcom-unrn-p1.github.io/enunciados/lru-cache-05) · B1 · ~10 min

Cada ejercicio trae su paquete `.ripkg` con los casos de prueba: descargalo desde la página del
ejercicio y verificá tu solución con `ripley run <ejercicio>.ripkg`.
:::
% deckard export apunte: fin
