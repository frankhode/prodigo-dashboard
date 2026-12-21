# Pródigo · Administración

Portal de acceso a los desarrollos de Pródigo.

**Dirección de publicación:** https://frankhode.github.io/prodigo-dashboard/

## Aplicaciones

| Área | Acceso |
| --- | --- |
| Inventario general | Registrar/editar/gestionar objetos y sus campos básicos |
| Máquinas de escribir | Catalogar las máquinas en detalle y sus documentos relacionados. |
| Fotografías | Catalogación de colecciones fotográficas |
| Colecciones fotográficas | Visualizador de fotografías publicadas |
| Portada del museo | Edición del inicio del sitio institucional |
| Historias | Estudio editorial de artículos |
| Tienda | Pendiente de implementación |

Incluye buscador, favoritos, navegación adaptable al teléfono y enlaces a las vistas públicas. El prototipo local anterior de máquinas está en «Otras versiones».

Cada aplicación disponible abre en una pestaña nueva para conservar su dirección y sus datos locales. El estudio editorial y el editor de portada se alojan en este repositorio, en `editor/` y `admin/`. La tienda queda pendiente, sin enlace de apertura ni dependencia de XAMPP. Se retiró el acceso a su demo de las vistas públicas del dashboard.

«Colecciones y patrimonio» reúne Inventario general, Máquinas de escribir y Fotografías. «Contenidos y tienda» reúne Portada del museo, Historias, Tienda y el visualizador Colecciones fotográficas.

## Publicar en GitHub Pages

En **Settings → Pages → Build and deployment**, seleccionar:

- **Source:** Deploy from a branch.
- **Branch:** `main`.
- **Folder:** `/ (root)`.

Guardar y esperar el despliegue de Pages. Los cambios posteriores en `main` se publican automáticamente.

El portal es estático y no necesita compilación ni servidor. El estudio editorial utiliza Supabase con las cuentas de Pródigo; las dependencias de desarrollo se usan únicamente para las pruebas. `.nojekyll` permite servir directamente los archivos. Se usan rutas relativas compatibles con la subcarpeta `/prodigo-dashboard/`.

## Acceso y preferencias

La portada de GitHub Pages es pública y no ofrece autenticación propia. Centraliza enlaces; cada aplicación conserva su autenticación y sus permisos. No copia fichas, imágenes ni datos privados. La etiqueta `noindex` solicita que los buscadores no indexen el portal; no restringe el acceso.

Favoritos y personalizaciones se guardan únicamente en este navegador y dispositivo. No se trasladan desde la versión alojada en otro dominio. No introducir contraseñas, tokens ni credenciales en las direcciones. Los enlaces aceptan HTTP y HTTPS sin credenciales.

### Personalizar el dashboard

Abrir el engranaje «Personalizar dashboard» y desplegar la aplicación deseada. Permite editar nombre, bajada, sección, etiqueta, enlace y estado (Disponible / Pendiente de implementación). Guardar cambios actualiza las tarjetas y la búsqueda. Una aplicación pendiente muestra su estado y no ofrece enlace para abrirla; puede conservar su dirección para una futura activación.

«Restablecer valores iniciales» prepara los valores del proyecto dentro del formulario; se aplican al guardar. Cerrar o pulsar Escape descarta las ediciones sin guardar. Los favoritos se conservan al personalizar o restablecer.

**Agregar aplicaciones:** pulsar «+ Agregar aplicación» en la configuración, completar el nombre y elegir sección, estado y enlace. La bajada y la etiqueta son editables. Las aplicaciones nuevas comienzan como pendientes y pueden guardarse sin dirección; cuando estén listas, cambiar el estado a «Disponible» e indicar su enlace. Aparecen en las tarjetas, el buscador, los favoritos y los contadores.

Las aplicaciones agregadas pueden quitarse desde su ficha de configuración. La eliminación se aplica únicamente al pulsar «Guardar cambios»; cerrar el formulario descarta esa eliminación. No afecta a la aplicación enlazada ni a sus datos. «Restablecer valores iniciales» restablece las tarjetas del proyecto y conserva las aplicaciones agregadas. Las altas se guardan en el mismo navegador, dentro de `customApps` en `prodigo-hub-apps-v2`.

La configuración se guarda en `prodigo-hub-apps-v2` como diferencias respecto de los valores del proyecto, de modo que las actualizaciones futuras puedan mejorar los valores no personalizados. Se incorporan los enlaces anteriores de `prodigo-hub-urls-v1`, excepto el enlace local de Tienda, que se retira al quedar pendiente. La migración de los accesos antiguos de portada e historias sigue funcionando.

## Mantenimiento

- `index.html`: estructura de la interfaz.
- `style.css`: diseño adaptable a escritorio y móvil.
- `app.js`: directorio de aplicaciones, búsqueda, favoritos y configuración.
- `icon.svg`: icono del portal.

Para agregar una aplicación en el dispositivo actual, usar el engranaje y «Agregar aplicación». Para incorporar una aplicación para todos los usuarios o cambiar los valores compartidos del proyecto, editar la lista `defaults` de `app.js`.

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

## Insertar imágenes

El estudio editorial, sus portadas y el editor de portada del museo comparten el selector **URL · Biblioteca Pródigo · Subir imagen**.

- **URL:** enlaza directamente una imagen HTTP/HTTPS y permite editar descripción y epígrafe.
- **Biblioteca Pródigo:** busca con miniaturas en las fotos principal y complementarias de inventario, las imágenes del catálogo compartido de máquinas, las colecciones fotográficas del catalogador y las imágenes utilizadas por otras publicaciones. Se buscan códigos, marcas, modelos, autores, números, notas y demás metadatos disponibles. Las fuentes se consultan por separado para no bloquear toda la biblioteca si una no está disponible.
- **Subir imagen:** admite JPG, PNG o WEBP de hasta 40 MB. Conserva proporciones y aplica los límites del inventario: lado mayor de hasta 1200 px y tamaño de hasta 150 KiB (153600 bytes), con reducción progresiva si es necesario. El recurso editorial se guarda como WEBP, que es el formato permitido por su bucket actual; el inventario usa JPEG. No se amplían imágenes pequeñas.

Las fotos privadas de Supabase se consultan con los permisos existentes del usuario. Las URLs firmadas se usan únicamente para mostrar miniaturas y vista previa. Al insertar desde la biblioteca se descarga la imagen elegida, se reduce y se crea una copia editorial estable: no se publica el enlace temporal ni se modifica el original. No se insertan automáticamente notas privadas como epígrafes. La biblioteca requiere ingresar con una cuenta de Pródigo.

En el estudio, los archivos reducidos se guardan en el bucket editorial existente. En el editor de portada se incrustan en el JSON, conservando su flujo de publicación actual. Las cargas se realizan al pulsar **Usar imagen**; cancelar no reemplaza la imagen anterior. Ante un error se conserva la selección y se puede reintentar. No requiere migraciones SQL ni cambios de permisos.


### Cubo de visualización

Acceso en `cubo/`, dentro de «Contenidos y tienda». Cada cubo tiene seis caras editables, giro táctil en las cuatro direcciones y guardado compartido por la sesión existente de Pródigo. Lee el inventario y la biblioteca de investigaciones sin modificar sus registros. Guarda las referencias a ítems y TX por UUID; las imágenes cargadas se reducen a un máximo aproximado de 150 KiB y se conservan en el JSON privado del cubo. La migración `supabase/migrations/20261221152320_visualizer_cubes.sql` agrega solo la tabla `visualizer_cubes`, con RLS para miembros y un ejemplo Underwood. Los cambios simultáneos se detectan por revisión.

