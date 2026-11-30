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

Cada aplicación abre en una pestaña nueva para conservar su dirección y sus datos locales. La tienda pública enlaza a la demo de GitHub Pages; el panel de administración se configura con el botón de ajustes. Para XAMPP, indicar la dirección real del panel, por ejemplo `http://localhost/tu-carpeta/index.php?page=list`, desde la computadora que lo ejecuta.

## Publicar en GitHub Pages

En **Settings → Pages → Build and deployment**, seleccionar:

- **Source:** Deploy from a branch.
- **Branch:** `main`.
- **Folder:** `/ (root)`.

Guardar y esperar el despliegue de Pages. Los cambios posteriores en `main` se publican automáticamente.

El sitio es estático y no necesita compilación, paquetes, servidor ni credenciales. `.nojekyll` permite servir directamente los archivos. Se usan rutas relativas compatibles con la subcarpeta `/prodigo-dashboard/`.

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
