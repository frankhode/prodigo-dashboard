# Pródigo · Administración

Portal de acceso a los desarrollos de Pródigo.

**Dirección de publicación:** https://frankhode.github.io/prodigo-dashboard/

## Aplicaciones

| Área | Acceso |
| --- | --- |
| Inventario | Registro patrimonial, fotografías y carga masiva |
| Máquinas de escribir | Catalogación y documentos relacionados |
| Fotografías | Catalogación de colecciones fotográficas |
| Colecciones fotográficas | Visualizador de fotografías publicadas |
| Portada del museo | Edición del inicio del sitio institucional |
| Historias | Estudio editorial de artículos |
| Tienda | Acceso configurable al panel PHP de XAMPP o a su alojamiento |

Incluye buscador, favoritos, navegación adaptable al teléfono y enlaces a las vistas públicas. El prototipo local anterior de máquinas está en «Otras versiones».

Cada aplicación abre en una pestaña nueva para conservar su dirección y sus datos locales. El estudio editorial y el editor de portada se alojan en este repositorio, en `editor/` y `admin/`. La tienda pública enlaza a la demo de GitHub Pages; el panel de administración se configura con el botón de ajustes. Para XAMPP, indicar la dirección real del panel, por ejemplo `http://localhost/tu-carpeta/index.php?page=list`, desde la computadora que lo ejecuta.

## Publicar en GitHub Pages

En **Settings → Pages → Build and deployment**, seleccionar:

- **Source:** Deploy from a branch.
- **Branch:** `main`.
- **Folder:** `/ (root)`.

Guardar y esperar el despliegue de Pages. Los cambios posteriores en `main` se publican automáticamente.

El portal es estático y no necesita compilación ni servidor. El estudio editorial utiliza Supabase con las cuentas de Pródigo; las dependencias de desarrollo se usan únicamente para las pruebas. `.nojekyll` permite servir directamente los archivos. Se usan rutas relativas compatibles con la subcarpeta `/prodigo-dashboard/`.

## Acceso y preferencias

La portada de GitHub Pages es pública y no ofrece autenticación propia. Centraliza enlaces; cada aplicación conserva su autenticación y sus permisos. No copia fichas, imágenes ni datos privados. La etiqueta `noindex` solicita que los buscadores no indexen el portal; no restringe el acceso.

Favoritos y direcciones personalizadas se guardan únicamente en este navegador y dispositivo. No se trasladan desde la versión alojada en otro dominio. No introducir contraseñas, tokens ni credenciales en las direcciones. Los enlaces aceptan HTTP y HTTPS sin credenciales.

## Mantenimiento

- `index.html`: estructura de la interfaz.
- `style.css`: diseño adaptable a escritorio y móvil.
- `app.js`: directorio de aplicaciones, búsqueda, favoritos y configuración.
- `icon.svg`: icono del portal.

Para agregar o actualizar una aplicación, editar la lista `apps` de `app.js`. Para cambiar una dirección solo en el dispositivo actual, usar el botón de configuración del portal.

Verificación de JavaScript: `node --check app.js`.

## Herramientas del sitio trasladadas al dashboard

- Estudio editorial: https://frankhode.github.io/prodigo-dashboard/editor/
- Portada del museo: https://frankhode.github.io/prodigo-dashboard/admin/

Los accesos anteriores de prodigo-site redirigen a estas direcciones. El dashboard actualiza automáticamente las preferencias que conservaban esas rutas; mantiene favoritos y destinos personalizados.

### Estudio editorial

El acceso utiliza los usuarios existentes de Pródigo y la misma base Supabase. Se conservan borradores, publicaciones, revisiones e imágenes. No se aplica ninguna migración de datos por este traslado.

Permite crear, guardar, publicar, retirar a borrador, archivar, restaurar y borrar. Guardar una edición mantiene la versión pública anterior hasta confirmar «Actualizar publicación». Las historias siguen publicándose en prodigo-site/historias/ y en la portada pública. Los enlaces públicos generados desde el dashboard apuntan explícitamente al sitio del museo.

Las copias locales conservan las claves `prodigo-editorial-recovery-<usuario>` y `prodigo-editor-gulliver-v1`; al mantenerse el origen frankhode.github.io siguen disponibles en el mismo navegador. La sesión continúa limitada a la pestaña. Las imágenes se suben al mismo bucket y no se borran al archivar o borrar publicaciones, para conservar recursos reutilizados.

La instalación inicial del servicio editorial está documentada en `supabase/migrations/202611300001_editorial.sql`. Solo se necesita si las tablas editoriales aún no están activadas. No volver a crear usuarios ni importar publicaciones para este traslado.

### Portada del museo

El editor carga el documento público de prodigo-site/data/home.json y muestra la vista previa en el sitio público, en una ventana incrustada que acepta los cambios del dashboard. La vista previa requiere `?preview=portada`, el origen autorizado y el mensaje de su ventana contenedora; las visitas normales ignoran los mensajes de edición.

Se conserva el borrador local `prodigo-admin-home-v1`, la carga de imágenes y la importación/exportación JSON. **Guardar borrador** guarda en este navegador. **Exportar JSON** genera home.json, que se publica actualizando data/home.json del repositorio prodigo-site. Este traslado conserva ese flujo; no incorpora escritura remota para la portada.

### Verificación

`npm ci && npm test`. Las pruebas cubren el ciclo editorial, permisos y revisiones en PostgreSQL embebido, los enlaces públicos, la recuperación del borrador de portada, el envío de la vista previa y la actualización de accesos guardados. No se necesita compilación para GitHub Pages.

Ambos repositorios siguen compartiendo el origen frankhode.github.io; la separación por repositorio organiza las herramientas y prepara un futuro dominio administrativo independiente.

### Composición Gulliver anterior

En «Otras versiones» se conserva `editor/gulliver.html`, el editor de composición que estaba incrustado en el artículo de demostración. Mantiene su clave de borrador `prodigo-gulliver-collage-v1`. La versión de prodigo-site/historias/gulliver.html queda solo para lectura.
