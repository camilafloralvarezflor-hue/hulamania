# 📋 Instrucciones — Panel de Administración de Hulamania

## ¿Qué es el panel admin?

El panel de administración te permite **cambiar los precios** y crear, editar y eliminar posts del blog de Hulamania **sin tocar ningún archivo de código**. Todo se hace desde una interfaz visual.

---

## 🔐 Paso 1 — Crear tu token de acceso (una sola vez, tarda 3 minutos)

Para entrar al panel necesitás crear un **token de acceso personal** en GitHub. Es como una contraseña especial para el panel admin. Solo lo hacés una vez.

### Cómo crear el token:

1. Abrí **[github.com](https://github.com)** e iniciá sesión con tu cuenta (`camilafloralvarezflor-hue`)
2. Hacé clic en tu **foto de perfil** (arriba a la derecha) → **Settings**
3. En el menú de la izquierda, bajá hasta el final → **Developer settings**
4. Hacé clic en **Personal access tokens** → **Fine-grained tokens**
5. Hacé clic en **"Generate new token"**
6. Completá los campos:
   - **Token name:** `Hulamania CMS`
   - **Expiration:** elegí `1 year` (o `No expiration`)
   - **Repository access:** seleccioná **"Only select repositories"** → elegí `hulamania`
7. En **Permissions**, expandí **"Repository permissions"** y configurá:
   - **Contents:** `Read and write`
   - **Metadata:** `Read-only` (se activa sola)
8. Hacé clic en **"Generate token"** (botón verde al final)
9. **¡IMPORTANTE!** Copiá el token que aparece — empieza con `github_pat_...` — y guardalo en un lugar seguro (solo se muestra una vez)

### Cómo usar el token para entrar al panel:

1. Abrí **`https://hulamania.com/admin`**
2. Hacé clic en **"Sign In Using Access Token"**
3. Pegá el token que copiaste
4. Hacé clic en **"Sign In"**
5. ¡Listo! Ya estás dentro del panel.

> **¿Se venció el token?** Si el token expira, repetí los pasos de arriba para crear uno nuevo.

---

## 🔑 Panel de precios con contraseña (el más fácil)

Para cambiar precios **sin cuenta de GitHub ni token**: solo con una contraseña.

**Dirección:** `https://<tu-proyecto>.vercel.app/admin-precios/` (la dirección de Vercel del proyecto, no hulamania.com)

1. Abrí la dirección y escribí la contraseña → **Entrar**
2. Cambiá los precios (solo números, sin `$` ni puntos: `28000`)
3. Podés sumar o quitar baños, cortes y tamaños
4. Tocá **Guardar cambios**. En 1-2 minutos se ven en hulamania.com

### Configuración (una sola vez, la hace quien administra el sitio)

En **Vercel → proyecto hulamania → Settings → Environment Variables** tienen que estar:

| Name | Value |
|---|---|
| `ADMIN_PASSWORD` | la contraseña del panel |
| `GITHUB_TOKEN` | un token de GitHub (`github_pat_...`) con acceso solo al repo `hulamania` y permiso **Contents: Read and write** |

Después de cargarlas o cambiarlas: **Deployments → el último → ⋯ → Redeploy**.

- **Cambiar la contraseña:** editá `ADMIN_PASSWORD` en Vercel y hacé Redeploy.
- **Si dice "GitHub rechazó el token":** el token venció. Creá uno nuevo y reemplazá `GITHUB_TOKEN`.

---

## 💲 Cómo cambiar los precios desde /admin (con token de GitHub)

1. Entrá al panel: `https://hulamania.com/admin`
2. En el menú de la izquierda hacé clic en **"Configuración del sitio"** → **"Precios"**
3. Vas a ver:
   - **Aclaración:** el texto chiquito que aparece arriba de los precios
   - **Qué incluyen todos los servicios:** la lista con tildes de cada tarjeta
   - **Tamaños de perro:** una tarjeta por tamaño (Chico, Mediano…). Adentro de cada una están los **Baños** y los **Cortes** con su precio
4. Cambiá los precios que necesites. Escribí **solo números**, sin `$` ni puntos: para $28.000 poné `28000`. La página agrega sola el "desde $" y los puntos
5. Para **sumar un tamaño nuevo** (por ejemplo, Grande), tocá **"Add"** debajo de "Tamaños de perro" y completalo
6. Tocá **"Save"** y después **"Publish"**

En 1-2 minutos los precios nuevos aparecen en la página, y también se actualiza la franja de arriba ("Baños desde $…"), que toma sola el baño más barato.

> Además, un proceso automático actualiza el texto que leen Google y las IA (ChatGPT, Gemini, etc.) con los precios nuevos. No tenés que hacer nada.

---

## ✍️ Cómo crear un nuevo post

1. Entrá al panel: `https://hulamania.com/admin`
2. Hacé clic en **"Blog de Novedades"** en el menú de la izquierda
3. Hacé clic en el botón **"New Novedad"** (arriba a la derecha)
4. Completá los campos:
   - **Título** — el título principal del post
   - **Fecha** — el día de publicación
   - **Resumen** — 2-3 oraciones que aparecen en la lista del blog
   - **Imagen destacada** — opcional, podés subir una foto
   - **Contenido** — el cuerpo del post (podés usar los botones de formato: negrita, listas, títulos, etc.)
5. Cuando termines, hacé clic en **"Save"** (arriba a la derecha)
6. Hacé clic en **"Publish"** para publicarlo en el sitio

> El post va a aparecer en `https://hulamania.com/blog/` en unos minutos (GitHub tarda 1-2 minutos en actualizar el sitio).

---

## ✏️ Cómo editar un post existente

1. Entrá al panel y hacé clic en **"Blog de Novedades"**
2. Hacé clic en el post que querés editar
3. Hacé los cambios que necesitás
4. Hacé clic en **"Save"** → **"Publish"**

---

## 🗑️ Cómo eliminar un post

1. Entrá al panel y hacé clic en **"Blog de Novedades"**
2. Hacé clic en el post que querés eliminar
3. Hacé clic en los tres puntitos (⋯) o en el botón "Delete"
4. Confirmá la eliminación

---

## 🖼️ Cómo subir imágenes

- En el campo **"Imagen destacada"** hacé clic en "Choose an image"
- Podés subir una imagen nueva desde tu computadora o seleccionar una que ya hayas subido antes
- Las imágenes se guardan automáticamente en la carpeta `uploads/blog/` del sitio

---

## 🌐 Cómo se ve el blog

- **Lista de posts:** `https://hulamania.com/blog/`
- **Post individual:** `https://hulamania.com/blog/?post=nombre-del-post`

El link al blog también aparece en el menú de navegación del sitio principal.

---

## ❓ Qué hacer si perdés acceso

Si no podés entrar al panel (`https://hulamania.com/admin`):

1. **Verificá que estés logueada en GitHub** en el navegador (`github.com`)
2. **Probá en modo incógnito** para descartar problemas de caché
3. **Borrá las cookies** del sitio y volvé a intentar el login
4. Si el problema persiste, entrá directamente a GitHub (`github.com/camilafloralvarezflor-hue/hulamania`), navegá a la carpeta `posts/` y podés crear o editar los archivos `.md` manualmente desde ahí

---

## 📁 Estructura del blog (para referencia)

```
posts/
  2026-05-09-bienvenidos-al-blog.md   ← primer post de ejemplo
  2026-06-01-consejos-de-cuidado.md   ← así se ven los posts creados
  ...

blog/
  index.html   ← página del blog (no tocar)

admin/
  index.html   ← panel de administración (no tocar)
  config.yml   ← configuración del CMS (no tocar)

data/
  precios.json ← los precios (se editan desde cualquiera de los dos paneles)

admin-precios/ ← panel de precios con contraseña
api/precios.js ← lo que guarda los precios (corre en Vercel)
```

---

## 🛟 Tecnología utilizada

- **Sveltia CMS** — panel visual para el blog (reemplazo moderno de Decap/Netlify CMS)
- **GitHub Pages** — hosting del sitio
- **Cloudflare** — dominio y DNS
- Los posts se guardan como archivos Markdown en el repositorio de GitHub

---

*¿Dudas? Consultá con quien configuró el sitio.*
