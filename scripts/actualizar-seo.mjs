#!/usr/bin/env node
/* =============================================================
   Actualiza el texto que leen Google y las IA con los precios de
   data/precios.json (el archivo que edita el panel /admin).

   Reescribe:
     - index.html → bloque <!-- AUTO:precios --> y datos estructurados (JSON-LD)
     - llms.txt   → bloque <!-- AUTO:precios -->

   Uso:  node scripts/actualizar-seo.mjs           (escribe los cambios)
         node scripts/actualizar-seo.mjs --check   (falla si algo está desactualizado)
   Lo corre solo el workflow .github/workflows/actualizar-seo.yml.
   ============================================================= */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (f) => readFileSync(join(raiz, f), 'utf8');
const check = process.argv.includes('--check');

const datos = JSON.parse(leer('data/precios.json'));
const planes = (datos.planes || []).map((p) => ({
  ...p,
  banos: (p.banos || []).filter((b) => b.tipo && Number(b.precio) > 0),
  cortes: (p.cortes || []).filter((c) => c.tipo && Number(c.precio) > 0),
}));
if (!planes.length) throw new Error('data/precios.json no tiene ningún tamaño cargado');

const pesos = (n) => `$${Number(n).toLocaleString('es-AR')}`;
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const todos = planes.flatMap((p) => [...p.banos, ...p.cortes]).map((x) => Number(x.precio));
const min = Math.min(...todos);
const max = Math.max(...todos);

function reemplazarBloque(texto, nombre, contenido, indent = '') {
  const re = new RegExp(`(<!-- AUTO:${nombre}[^>]*-->)[\\s\\S]*?(${indent}<!-- /AUTO:${nombre} -->)`);
  if (!re.test(texto)) throw new Error(`No encontré el bloque AUTO:${nombre}`);
  return texto.replace(re, (_, abre, cierra) => `${abre}\n${contenido}\n${cierra}`);
}

/* ── index.html: bloque en HTML plano ── */
const i8 = '        ';
let html = [];
html.push(`${i8}<p>${esc(datos.aclaracion || 'Los precios dependen del estado del pelaje y del comportamiento de la mascota.')}</p>`);
for (const p of planes) {
  html.push(`${i8}<h3>Perro ${esc(p.tag.toLowerCase())}${p.peso ? ` (${esc(p.peso)})` : ''}</h3>`);
  html.push(`${i8}<ul>`);
  for (const b of p.banos) html.push(`${i8}  <li>Baño ${esc(b.tipo.toLowerCase())}: desde ${pesos(b.precio)}</li>`);
  for (const c of p.cortes) html.push(`${i8}  <li>Corte ${esc(c.tipo.toLowerCase())}: desde ${pesos(c.precio)}</li>`);
  html.push(`${i8}</ul>`);
}
if ((datos.incluido || []).length) {
  html.push(`${i8}<p>Todos los servicios incluyen: ${datos.incluido.map((x) => esc(x.toLowerCase())).join(', ')}.</p>`);
}

let index = leer('index.html');
index = reemplazarBloque(index, 'precios', html.join('\n'), i8);

/* ── index.html: datos estructurados (JSON-LD) ── */
const reLd = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
const ld = JSON.parse(index.match(reLd)[2]);
const negocio = ld['@graph'].find((n) => n['@type'] === 'LocalBusiness');
negocio.priceRange = `${pesos(min)} – ${pesos(max)} ARS`;
negocio.hasOfferCatalog = {
  '@type': 'OfferCatalog',
  name: 'Servicios de peluquería canina',
  itemListElement: planes.flatMap((p) =>
    [...p.banos.map((b) => ['Baño', b]), ...p.cortes.map((c) => ['Corte', c])].map(([clase, x]) => ({
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: `${clase} ${x.tipo.toLowerCase()} · perro ${p.tag.toLowerCase()}${p.peso ? ` (${p.peso})` : ''}`,
      },
      priceSpecification: { '@type': 'PriceSpecification', minPrice: String(x.precio), priceCurrency: 'ARS' },
    })),
  ),
};
const faq = ld['@graph'].find((n) => n['@type'] === 'FAQPage');
const preguntaPrecio = faq && faq.mainEntity.find((q) => /cuesta/i.test(q.name));
if (preguntaPrecio) {
  const partes = planes
    .filter((p) => p.banos.length)
    .map((p) => `para un perro ${p.tag.toLowerCase()}${p.peso ? ` (${p.peso})` : ''} desde ${pesos(Math.min(...p.banos.map((b) => Number(b.precio))))}`);
  preguntaPrecio.acceptedAnswer.text =
    `El baño ${partes.join('; ')}. ` +
    'El precio final depende del estado del pelaje y del comportamiento de la mascota.';
}
index = index.replace(reLd, (_, a, __, c) => `${a}\n${JSON.stringify(ld, null, 2)}\n${c}`);

/* ── llms.txt ── */
let md = [];
for (const p of planes) {
  md.push(`Perro ${p.tag.toLowerCase()}${p.peso ? ` (${p.peso})` : ''}:`);
  for (const b of p.banos) md.push(`- Baño ${b.tipo.toLowerCase()}: desde ${pesos(b.precio)}`);
  for (const c of p.cortes) md.push(`- Corte ${c.tipo.toLowerCase()}: desde ${pesos(c.precio)}`);
  md.push('');
}
md.push(datos.aclaracion ? `${datos.aclaracion}.`.replace(/\.\.$/, '.') : 'El precio final depende del estado del pelaje y del comportamiento de la mascota.');
if ((datos.incluido || []).length) md.push(`Todos los servicios incluyen: ${datos.incluido.map((x) => x.toLowerCase()).join(', ')}.`);
let llms = reemplazarBloque(leer('llms.txt'), 'precios', md.join('\n'));

/* ── escribir o verificar ── */
let cambios = 0;
for (const [archivo, nuevo] of [['index.html', index], ['llms.txt', llms]]) {
  if (leer(archivo) === nuevo) continue;
  cambios++;
  if (check) console.error(`Desactualizado: ${archivo}`);
  else writeFileSync(join(raiz, archivo), nuevo);
}
console.log(cambios ? `${check ? 'Desactualizados' : 'Actualizados'}: ${cambios} archivo(s)` : 'Todo al día');
if (check && cambios) process.exit(1);
