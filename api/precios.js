/* =============================================================
   API del panel de precios con contraseña (/admin-precios/)
   Corre en Vercel como función. Necesita estas variables en
   Vercel → Settings → Environment Variables:

     ADMIN_PASSWORD  la contraseña del panel
     GITHUB_TOKEN    token de GitHub con permiso "Contents: Read and write"
                     sobre el repo hulamania

   GET  /api/precios                      → precios actuales (públicos)
   POST /api/precios { password }         → solo verifica la contraseña
   POST /api/precios { password, precios, sha } → guarda data/precios.json
   ============================================================= */
const crypto = require('node:crypto');

const REPO = process.env.GITHUB_REPO || 'camilafloralvarezflor-hue/hulamania';
const BRANCH = process.env.GITHUB_BRANCH || 'main';
const API = process.env.GITHUB_API_URL || 'https://api.github.com';
const ARCHIVO = 'data/precios.json';

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

function passwordCorrecta(intento) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof intento !== 'string') return false;
  const a = crypto.createHash('sha256').update(intento).digest();
  const b = crypto.createHash('sha256').update(real).digest();
  return crypto.timingSafeEqual(a, b);
}

function github(path, opciones = {}) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'hulamania-panel-precios',
    ...(opciones.headers || {}),
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return fetch(`${API}/repos/${REPO}/${path}`, { ...opciones, headers });
}

async function leerPrecios() {
  const r = await github(`contents/${ARCHIVO}?ref=${BRANCH}`);
  if (!r.ok) throw new Error(`GitHub respondió ${r.status} al leer los precios`);
  const j = await r.json();
  return { sha: j.sha, precios: JSON.parse(Buffer.from(j.content, 'base64').toString('utf8')) };
}

/* Valida y limpia lo que llega del formulario: solo pasan los campos conocidos */
function limpiar(p) {
  const texto = (v, max, requerido = false) => {
    const t = typeof v === 'string' ? v.trim() : '';
    if (requerido && !t) throw new Error('Hay un campo obligatorio vacío');
    if (t.length > max) throw new Error(`Un texto supera los ${max} caracteres`);
    return t;
  };
  const precio = (v) => {
    const n = Number(v);
    if (!Number.isInteger(n) || n < 0 || n > 10000000) throw new Error('Los precios tienen que ser números enteros, sin $ ni puntos');
    return n;
  };
  const filas = (lista, nombre) => {
    if (!Array.isArray(lista) || lista.length > 12) throw new Error(`Revisá la lista de ${nombre}`);
    return lista.map((x) => ({ tipo: texto(x && x.tipo, 40, true), precio: precio(x && x.precio) }));
  };
  if (!p || typeof p !== 'object') throw new Error('Faltan los precios');
  if (!Array.isArray(p.planes) || p.planes.length < 1 || p.planes.length > 6) throw new Error('Tiene que haber entre 1 y 6 tamaños');
  if (!Array.isArray(p.incluido) || p.incluido.length > 20) throw new Error('Revisá la lista de "qué incluye"');
  return {
    aclaracion: texto(p.aclaracion, 200),
    incluido: p.incluido.map((x) => texto(x, 80)).filter(Boolean),
    planes: p.planes.map((pl) => ({
      tag: texto(pl && pl.tag, 30, true),
      peso: texto(pl && pl.peso, 40),
      destacado: Boolean(pl && pl.destacado),
      etiquetaDestacado: texto(pl && pl.etiquetaDestacado, 30),
      banos: filas(pl && pl.banos, 'baños'),
      cortes: filas(pl && pl.cortes, 'cortes'),
    })),
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      return res.status(200).json(await leerPrecios());
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

    if (!process.env.ADMIN_PASSWORD || !process.env.GITHUB_TOKEN) {
      return res.status(500).json({ error: 'El panel no está configurado: faltan ADMIN_PASSWORD o GITHUB_TOKEN en Vercel.' });
    }
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    if (!passwordCorrecta(body.password)) {
      await esperar(1500); // frena a quien pruebe contraseñas al azar
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }
    if (!body.precios) return res.status(200).json({ ok: true });

    let precios;
    try {
      precios = limpiar(body.precios);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }

    const contenido = Buffer.from(JSON.stringify(precios, null, 2) + '\n', 'utf8').toString('base64');
    const r = await github(`contents/${ARCHIVO}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'Actualizar precios desde el panel',
        content: contenido,
        sha: body.sha,
        branch: BRANCH,
      }),
    });
    if (r.status === 409 || r.status === 422) {
      return res.status(409).json({ error: 'Los precios cambiaron mientras editabas. Recargá la página y volvé a intentar.' });
    }
    if (r.status === 401 || r.status === 403 || r.status === 404) {
      return res.status(500).json({ error: 'GitHub rechazó el token. Revisá que GITHUB_TOKEN tenga permiso "Contents: Read and write" sobre hulamania y no esté vencido.' });
    }
    if (!r.ok) return res.status(502).json({ error: `GitHub respondió ${r.status}` });
    const j = await r.json();
    return res.status(200).json({ ok: true, sha: j.content && j.content.sha });
  } catch (e) {
    return res.status(500).json({ error: e.message || 'Error inesperado' });
  }
};
