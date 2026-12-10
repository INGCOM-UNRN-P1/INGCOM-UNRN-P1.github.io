// deckard-myst: plugin de MyST (mystmd) para integrar el banco de ejercicios de deckard
// (catalogo.json) dentro de apuntes y guías sin duplicar enlaces estáticos en el Markdown.
//
//   # myst.yml
//   project:
//     plugins:
//       - plugins/deckard-myst.mjs
//
// Provee:
//   - Directiva {deckard} (alias {enunciados}): genera un admonition con los temas y
//     ejercicios del catálogo (resueltos automáticamente por ruta del capítulo o indicados
//     mediante argumento / :temas: / :ejercicios:).
//   - Rol {ejercicio} (alias {ej}): enlaza un ejercicio puntual por su ID.
//   - Rol {tema}: enlaza un eje temático por su ID.
//   - Transformación opcional `deckard-auto` (activada con DECKARD_MYST_AUTO=1): agrega
//     automáticamente el bloque de ejercicios al pie de cada capítulo mapeado en el catálogo.
//
// Variables de entorno:
//   DECKARD_CATALOGO    URL o ruta local a catalogo.json (por omisión el banco publicado).
//   DECKARD_BASE_URL    URL base del sitio de enunciados (por omisión se deriva del catálogo).
//   DECKARD_MYST_CACHE  ruta del archivo de caché local (por omisión _build/cache/deckard-catalogo.json).
//   DECKARD_MYST_TTL    validez de la caché en segundos (por omisión 3600; 0 fuerza recarga; -1 sin vencimiento).
//   DECKARD_MYST_AUTO   "1" o "true" para inyectar automáticamente en capítulos mapeados.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

export const VERSION = "0.1.0";
export const CATALOGO_DEFECTO =
  "https://ingcom-unrn-p1.github.io/enunciados/paquetes/catalogo.json";
export const BASE_URL_DEFECTO = "https://ingcom-unrn-p1.github.io/enunciados";

const cacheMemoria = new Map();

export function limpiarCacheMemoria() {
  cacheMemoria.clear();
}

// ── Configuración ────────────────────────────────────────────────────────────────────────

export function origenCatalogo(override) {
  return String(override || process.env.DECKARD_CATALOGO || CATALOGO_DEFECTO).trim();
}

export function rutaCache() {
  return path.resolve(
    process.env.DECKARD_MYST_CACHE || path.join("_build", "cache", "deckard-catalogo.json"),
  );
}

export function ttlSegundos() {
  const raw = process.env.DECKARD_MYST_TTL;
  if (raw === undefined || raw === "") return 3600;
  const n = Number(raw);
  return Number.isFinite(n) ? n : 3600;
}

export function derivarBaseUrl(origen) {
  if (process.env.DECKARD_BASE_URL) {
    return process.env.DECKARD_BASE_URL.replace(/\/+$/, "");
  }
  if (/^https?:\/\//i.test(origen)) {
    const sinPaquetes = origen.replace(/\/paquetes\/catalogo\.json(?:\?.*)?$/i, "");
    if (sinPaquetes !== origen) return sinPaquetes.replace(/\/+$/, "");
    return origen.replace(/\/[^/]*$/, "").replace(/\/+$/, "");
  }
  return BASE_URL_DEFECTO;
}

function esUrl(valor) {
  return /^https?:\/\//i.test(valor);
}

// ── Carga y caché del catálogo ───────────────────────────────────────────────────────────

function descargarJsonSync(url) {
  // Preferimos curl porque respeta HTTP_PROXY/HTTPS_PROXY y certificados del sistema.
  const resCurl = spawnSync("curl", ["-fsSL", "--max-time", "15", url], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  if (!resCurl.error && resCurl.status === 0) {
    return resCurl.stdout;
  }

  const script = `
    const url = process.argv[1];
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 15000);
    fetch(url, { signal: ctrl.signal, headers: { Accept: "application/json" } })
      .then(async (r) => {
        clearTimeout(t);
        if (!r.ok) {
          process.stderr.write("HTTP " + r.status + " " + r.statusText);
          process.exit(1);
        }
        process.stdout.write(await r.text());
      })
      .catch((e) => {
        clearTimeout(t);
        process.stderr.write(String(e && e.message ? e.message : e));
        process.exit(1);
      });
  `;
  const res = spawnSync(process.execPath, ["-e", script, url], {
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });
  if (res.status !== 0) {
    const errCurl = resCurl.stderr?.trim();
    const errNode = res.stderr?.trim();
    throw new Error(errCurl || errNode || `error descargando ${url}`);
  }
  return res.stdout;
}

function leerCacheDisco(archivo, permitirVencida) {
  if (!fs.existsSync(archivo)) return null;
  const ttl = ttlSegundos();
  if (!permitirVencida && ttl >= 0) {
    const edadSeg = (Date.now() - fs.statSync(archivo).mtimeMs) / 1000;
    if (ttl === 0 || edadSeg > ttl) return null;
  }
  return JSON.parse(fs.readFileSync(archivo, "utf8"));
}

function escribirCacheDisco(archivo, textoJson) {
  try {
    fs.mkdirSync(path.dirname(archivo), { recursive: true });
    fs.writeFileSync(archivo, textoJson, "utf8");
  } catch {
    // Si el directorio no es escribible, seguimos usando la caché en memoria.
  }
}

export function indexarCatalogo(datos, baseUrl = BASE_URL_DEFECTO) {
  const base = baseUrl.replace(/\/+$/, "");
  const ejerciciosPorId = new Map();
  for (const ej of datos?.ejercicios || []) {
    if (!ej?.id) continue;
    const url = ej.url || (ej.pagina ? `${base}/${String(ej.pagina).replace(/^\/+/, "")}` : `${base}/index.html`);
    ejerciciosPorId.set(ej.id, { ...ej, url });
  }

  const temasPorId = new Map();
  const temasPorRuta = new Map();
  for (const tema of datos?.temas || []) {
    if (!tema?.id) continue;
    const url =
      tema.url ||
      (tema.pagina ? `${base}/${String(tema.pagina).replace(/^\/+/, "")}` : `${base}/index.html?tema=${encodeURIComponent(tema.id)}#catalogo`);
    const normalizado = { ...tema, url };
    temasPorId.set(tema.id, normalizado);

    for (const ref of tema.apunte || []) {
      const ruta = normalizarRuta(ref?.ruta);
      if (!ruta) continue;
      if (!temasPorRuta.has(ruta)) temasPorRuta.set(ruta, []);
      temasPorRuta.get(ruta).push(normalizado);
    }
  }

  return {
    datos,
    baseUrl: base,
    ejerciciosPorId,
    temasPorId,
    temasPorRuta,
  };
}

export function cargarCatalogo(override, vfile) {
  const origen = origenCatalogo(override);
  if (cacheMemoria.has(origen)) return cacheMemoria.get(origen);

  const baseUrl = derivarBaseUrl(origen);
  let datos;

  if (!esUrl(origen)) {
    const rutaLocal = path.resolve(origen);
    datos = JSON.parse(fs.readFileSync(rutaLocal, "utf8"));
  } else {
    const archivoCache = rutaCache();
    datos = leerCacheDisco(archivoCache, false);
    if (!datos) {
      try {
        const texto = descargarJsonSync(origen);
        datos = JSON.parse(texto);
        escribirCacheDisco(archivoCache, texto);
      } catch (err) {
        datos = leerCacheDisco(archivoCache, true);
        if (datos) {
          reportar(
            vfile,
            `deckard-myst: no se pudo actualizar el catálogo (${err.message}); se usa la caché local.`,
          );
        } else {
          throw new Error(`deckard-myst: no se pudo cargar el catálogo desde ${origen}: ${err.message}`);
        }
      }
    }
  }

  const indice = indexarCatalogo(datos, baseUrl);
  cacheMemoria.set(origen, indice);
  return indice;
}

// ── Utilidades de resolución y filtrado ──────────────────────────────────────────────────

export function normalizarRuta(ruta) {
  if (!ruta) return "";
  return String(ruta).replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
}

export function resolverTemasDeRuta(indice, rutaArchivo) {
  if (!rutaArchivo) return [];
  const norm = normalizarRuta(rutaArchivo);
  if (indice.temasPorRuta.has(norm)) return indice.temasPorRuta.get(norm);

  // Cuando vfile.path es absoluto, buscamos coincidencia por sufijo "/<ruta>".
  const encontrados = [];
  for (const [clave, temas] of indice.temasPorRuta.entries()) {
    if (norm === clave || norm.endsWith(`/${clave}`)) {
      for (const t of temas) {
        if (!encontrados.includes(t)) encontrados.push(t);
      }
    }
  }
  return encontrados;
}

export function parsearLista(valor) {
  if (!valor) return [];
  return String(valor)
    .split(/[,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Parsea un filtro de Bloom: "2", "1-3", "3+", "B1-B2".
 * Devuelve una función predicado (bloom) => boolean, o null si está vacío.
 */
export function parsearFiltroBloom(expr) {
  if (!expr) return null;
  const limpio = String(expr).trim().toUpperCase().replace(/B/g, "");
  const mRango = limpio.match(/^(\d+)\s*-\s*(\d+)$/);
  if (mRango) {
    const min = Number(mRango[1]);
    const max = Number(mRango[2]);
    return (b) => Number.isFinite(b) && b >= min && b <= max;
  }
  const mMin = limpio.match(/^(\d+)\+$/);
  if (mMin) {
    const min = Number(mMin[1]);
    return (b) => Number.isFinite(b) && b >= min;
  }
  const mExacto = limpio.match(/^(\d+)$/);
  if (mExacto) {
    const exacto = Number(mExacto[1]);
    return (b) => Number(b) === exacto;
  }
  return null;
}

export function filtrarEjercicios(ejercicios, { bloom, limite } = {}) {
  const pred = parsearFiltroBloom(bloom);
  const filtrados = pred ? ejercicios.filter((ej) => pred(ej.bloom)) : ejercicios;
  const lim = limite === undefined || limite === null || limite === "" ? 5 : Number(limite);
  if (!Number.isFinite(lim) || lim <= 0) return filtrados;
  return filtrados.slice(0, lim);
}

function textoCantidad(n) {
  return n === 1 ? "1 ejercicio" : `${n} ejercicios`;
}

function metadatosEjercicio(ej) {
  const partes = [];
  if (ej.bloom) partes.push(`B${ej.bloom}`);
  if (ej.minutos_estimados) partes.push(`~${ej.minutos_estimados} min`);
  return partes.join(" · ");
}

function parsearReferenciaRol(texto) {
  const crudo = String(texto || "").trim();
  const m = crudo.match(/^(.+?)\s*<([^>]+)>$/);
  if (m) return { etiqueta: m[1].trim(), id: m[2].trim() };
  return { etiqueta: null, id: crudo };
}

function reportar(vfile, mensaje, position) {
  if (vfile && typeof vfile.message === "function") {
    vfile.message(mensaje, position);
  }
}

// ── Construcción de nodos MDAST ──────────────────────────────────────────────────────────

function nodoItemEjercicio(ej) {
  const meta = metadatosEjercicio(ej);
  const hijos = [
    {
      type: "link",
      url: ej.url,
      children: [{ type: "text", value: ej.titulo || ej.id }],
    },
  ];
  if (meta) {
    hijos.push({ type: "text", value: ` · ${meta}` });
  }
  return {
    type: "listItem",
    spread: false,
    children: [{ type: "paragraph", children: hijos }],
  };
}

function nodoItemTema(tema, indice, { bloom, limite }) {
  const todos = (tema.ejercicios || [])
    .map((id) => indice.ejerciciosPorId.get(id))
    .filter(Boolean);
  const seleccionados = filtrarEjercicios(todos, { bloom, limite });
  const total = todos.length;
  const filtroUrl = `${indice.baseUrl}/index.html?tema=${encodeURIComponent(tema.id)}#catalogo`;

  const cabecera = {
    type: "paragraph",
    children: [
      {
        type: "strong",
        children: [
          {
            type: "link",
            url: tema.url,
            children: [{ type: "text", value: tema.titulo || tema.id }],
          },
        ],
      },
      { type: "text", value: `: ${textoCantidad(total)} en el banco (` },
      {
        type: "link",
        url: filtroUrl,
        children: [{ type: "text", value: "filtrar en el catálogo" }],
      },
      { type: "text", value: ")." },
    ],
  };

  const hijos = [cabecera];
  if (seleccionados.length > 0) {
    hijos.push({
      type: "list",
      ordered: false,
      spread: false,
      children: seleccionados.map(nodoItemEjercicio),
    });
  }

  return {
    type: "listItem",
    spread: false,
    children: hijos,
  };
}

export function construirAdmonition(
  indice,
  { temas = [], ejercicios = [], bloom, limite = 5, titulo, clase, colapsable, sinRipley } = {},
) {
  const items = [];
  for (const tema of temas) {
    items.push(nodoItemTema(tema, indice, { bloom, limite }));
  }
  for (const ej of ejercicios) {
    items.push(nodoItemEjercicio(ej));
  }

  const children = [
    {
      type: "admonitionTitle",
      children: [{ type: "text", value: titulo || "Ejercicios para practicar" }],
    },
  ];

  if (items.length > 0) {
    children.push({
      type: "list",
      ordered: false,
      spread: false,
      children: items,
    });
  }

  if (!sinRipley) {
    children.push({
      type: "paragraph",
      children: [
        { type: "text", value: "Cada ejercicio incluye su paquete " },
        { type: "inlineCode", value: ".ripkg" },
        { type: "text", value: " con casos de prueba: descargalo desde el " },
        {
          type: "link",
          url: `${indice.baseUrl}/index.html`,
          children: [{ type: "text", value: "banco de enunciados" }],
        },
        { type: "text", value: " y verificá tu solución con " },
        { type: "inlineCode", value: "ripley run <ejercicio>.ripkg" },
        { type: "text", value: "." },
      ],
    });
  }

  const nodo = {
    type: "admonition",
    kind: clase || "seealso",
    data: { deckardBloque: true },
    children,
  };
  if (colapsable) nodo.class = "dropdown";
  return nodo;
}

// ── Directiva {deckard} / {enunciados} ───────────────────────────────────────────────────

const directiva = {
  name: "deckard",
  alias: ["enunciados"],
  doc: "Inserta ejercicios del catálogo de deckard (por ruta del capítulo, temas o IDs explícitos).",
  arg: { type: String, doc: "IDs de temas separados por coma (opcional; por omisión se infieren por ruta)." },
  options: {
    temas: { type: String, doc: "IDs de temas separados por coma." },
    ejercicios: { type: String, doc: "IDs de ejercicios puntuales separados por coma." },
    limite: { type: Number, doc: "Cantidad máxima de ejercicios por tema (por omisión 5; 0 muestra todos)." },
    bloom: { type: String, doc: "Filtro por nivel de Bloom (ej. 1, 1-3, 3+)." },
    titulo: { type: String, doc: "Título del bloque (por omisión 'Ejercicios para practicar')." },
    clase: { type: String, doc: "Tipo de admonition (por omisión 'seealso')." },
    colapsable: { type: Boolean, doc: "Si es verdadero, renderiza el bloque como dropdown." },
    catalogo: { type: String, doc: "URL o ruta local a catalogo.json para sobreescribir DECKARD_CATALOGO." },
    "sin-ripley": { type: Boolean, doc: "Oculta la nota de verificación con ripley." },
  },
  run(data, vfile) {
    const o = data.options || {};
    let indice;
    try {
      indice = cargarCatalogo(o.catalogo, vfile);
    } catch (e) {
      reportar(vfile, e.message, data.node?.position);
      return [
        {
          type: "admonition",
          kind: "warning",
          children: [
            { type: "admonitionTitle", children: [{ type: "text", value: "Catálogo de ejercicios no disponible" }] },
            { type: "paragraph", children: [{ type: "text", value: e.message }] },
          ],
        },
      ];
    }

    const idsTemas = [...parsearLista(data.arg), ...parsearLista(o.temas)];
    const idsEjercicios = parsearLista(o.ejercicios);

    let temas = [];
    if (idsTemas.length > 0) {
      for (const id of idsTemas) {
        const tema = indice.temasPorId.get(id);
        if (!tema) {
          reportar(vfile, `deckard-myst: tema desconocido "${id}" en el catálogo.`, data.node?.position);
        } else {
          temas.push(tema);
        }
      }
    } else if (idsEjercicios.length === 0) {
      temas = resolverTemasDeRuta(indice, vfile?.path);
      if (temas.length === 0) {
        reportar(
          vfile,
          `deckard-myst: no se encontraron temas asociados a "${vfile?.path || "(sin ruta)"}" en el catálogo.`,
          data.node?.position,
        );
        return [];
      }
    }

    const ejercicios = [];
    for (const id of idsEjercicios) {
      const ej = indice.ejerciciosPorId.get(id);
      if (!ej) {
        reportar(vfile, `deckard-myst: ejercicio desconocido "${id}" en el catálogo.`, data.node?.position);
      } else {
        ejercicios.push(ej);
      }
    }

    if (temas.length === 0 && ejercicios.length === 0) return [];

    return [
      construirAdmonition(indice, {
        temas,
        ejercicios,
        bloom: o.bloom,
        limite: o.limite,
        titulo: o.titulo,
        clase: o.clase,
        colapsable: o.colapsable,
        sinRipley: o["sin-ripley"],
      }),
    ];
  },
};

// ── Roles {ejercicio} y {tema} ───────────────────────────────────────────────────────────

const rolEjercicio = {
  name: "ejercicio",
  alias: ["ej"],
  doc: "Enlaza un ejercicio del catálogo de deckard por su ID (acepta 'Texto <id>').",
  body: { type: String, required: true },
  run(data, vfile) {
    const { etiqueta, id } = parsearReferenciaRol(data.body);
    let indice;
    try {
      indice = cargarCatalogo(undefined, vfile);
    } catch (e) {
      reportar(vfile, e.message, data.node?.position);
      return [{ type: "inlineCode", value: id }];
    }
    const ej = indice.ejerciciosPorId.get(id);
    if (!ej) {
      reportar(vfile, `deckard-myst: ejercicio desconocido "${id}" en el catálogo.`, data.node?.position);
      return [{ type: "inlineCode", value: id }];
    }
    const meta = metadatosEjercicio(ej);
    return [
      {
        type: "link",
        url: ej.url,
        title: meta ? `${ej.titulo} (${meta})` : ej.titulo,
        children: [{ type: "text", value: etiqueta || ej.titulo || ej.id }],
      },
    ];
  },
};

const rolTema = {
  name: "tema",
  doc: "Enlaza un eje temático del catálogo de deckard por su ID (acepta 'Texto <id>').",
  body: { type: String, required: true },
  run(data, vfile) {
    const { etiqueta, id } = parsearReferenciaRol(data.body);
    let indice;
    try {
      indice = cargarCatalogo(undefined, vfile);
    } catch (e) {
      reportar(vfile, e.message, data.node?.position);
      return [{ type: "inlineCode", value: id }];
    }
    const tema = indice.temasPorId.get(id);
    if (!tema) {
      reportar(vfile, `deckard-myst: tema desconocido "${id}" en el catálogo.`, data.node?.position);
      return [{ type: "inlineCode", value: id }];
    }
    const total = (tema.ejercicios || []).length;
    return [
      {
        type: "link",
        url: tema.url,
        title: `${tema.titulo} (${textoCantidad(total)})`,
        children: [{ type: "text", value: etiqueta || tema.titulo || tema.id }],
      },
    ];
  },
};

// ── Transformación automática opcional ───────────────────────────────────────────────────

function tieneBloqueDeckard(nodo) {
  if (!nodo || typeof nodo !== "object") return false;
  if (nodo.data?.deckardBloque) return true;
  if (Array.isArray(nodo.children)) {
    return nodo.children.some(tieneBloqueDeckard);
  }
  return false;
}

export function transformarArbol(arbol, vfile) {
  const auto = String(process.env.DECKARD_MYST_AUTO || "").trim().toLowerCase();
  if (auto !== "1" && auto !== "true") return 0;
  if (!vfile?.path || tieneBloqueDeckard(arbol)) return 0;

  let indice;
  try {
    indice = cargarCatalogo(undefined, vfile);
  } catch (e) {
    reportar(vfile, e.message);
    return 0;
  }

  const temas = resolverTemasDeRuta(indice, vfile.path);
  if (temas.length === 0) return 0;

  if (!Array.isArray(arbol.children)) arbol.children = [];
  arbol.children.push(construirAdmonition(indice, { temas }));
  return temas.length;
}

const transformacion = {
  name: "deckard-auto",
  doc: "Inyecta automáticamente ejercicios al pie de capítulos mapeados cuando DECKARD_MYST_AUTO=1.",
  stage: "document",
  plugin: () => (arbol, vfile) => {
    transformarArbol(arbol, vfile);
  },
};

const plugin = {
  name: `deckard ${VERSION}`,
  directives: [directiva],
  roles: [rolEjercicio, rolTema],
  transforms: [transformacion],
};

export default plugin;
