// comentarios-fence-myst: plugin de MyST (mystmd) que elimina del árbol MDAST los comentarios
// que marcan el cierre de un fence (p. ej. <!-- {code-block} c -->, <!-- {dibu} -->,
// <!-- {admonition} ... --> o <!-- c -->) para que no se rendericen ni aparezcan en el
// índice de búsqueda o exportaciones.

const RE_COMENTARIO_FENCE = /^\s*(?:\{[a-zA-Z0-9_-]+\}|[a-z0-9_+#.-]+\s*$)/i;

export function esComentarioDeFence(nodo) {
  return (
    nodo &&
    nodo.type === "comment" &&
    typeof nodo.value === "string" &&
    RE_COMENTARIO_FENCE.test(nodo.value)
  );
}

export function limpiarComentariosFence(arbol) {
  let eliminados = 0;
  (function recorrer(nodo) {
    if (!Array.isArray(nodo?.children)) return;
    nodo.children = nodo.children.filter((hijo) => {
      if (esComentarioDeFence(hijo)) {
        eliminados++;
        return false;
      }
      recorrer(hijo);
      return true;
    });
  })(arbol);
  return eliminados;
}

const transformacion = {
  name: "ocultar-comentarios-fence",
  doc: "Elimina los comentarios HTML/MyST que marcan el final de un fence.",
  stage: "document",
  plugin: () => (arbol) => {
    limpiarComentariosFence(arbol);
  },
};

const plugin = {
  name: "comentarios-fence-myst",
  transforms: [transformacion],
};

export default plugin;
