# Pródigo · Investigaciones — primera prueba con inventario real

Beta de investigación accesible desde el dashboard. Se publica únicamente la interfaz; no se publican datos de investigaciones. No requiere migraciones, cambios de RLS ni configuración adicional de Supabase.

## Acceso web

https://frankhode.github.io/prodigo-dashboard/lab/relations/

Abrir en Chrome o Safari. Conectar el inventario e intercambiar Wiki y Pizarras desde la misma pestaña para conservar los cambios en memoria. Exportar antes de cerrar o recargar.

## Alternativa local (desarrollo)
1. Descargar el ZIP de esta rama y descomprimirlo.
2. Abrir una terminal dentro de la carpeta descomprimida.
3. Ejecutar `python3 -m http.server 3000 --bind 127.0.0.1` (en Windows, usar `py -m http.server 3000 --bind 127.0.0.1` si corresponde).
4. Abrir http://localhost:3000/lab/relations/ en el navegador. Usar localhost y puerto 3000, que figuran en la lista de orígenes admitidos por la función de acceso del inventario.
5. Pulsar «Conectar inventario real» e ingresar con una cuenta habitual de Pródigo. No pegar credenciales en archivos, URLs ni en el chat.

Se puede probar la demo ficticia sin conexión. Para detener el servidor, Ctrl+C en la terminal.

## Qué probar
- Abrir Biblioteca / Wiki y crear un texto TX provisional.
- Vincular objetos reales por código o metadatos. Volver a Pizarras y explorar relaciones.
- Crear una mesa, incorporar objetos y textos, arrastrar nodos, establecer vínculos.
- Crear una línea de tiempo e incorporar nodos con fechas exactas, aproximadas o intervalos.
- Ver la fotografía principal del inventario, con acceso autenticado y carga diferida.
- Exportar JSON antes de salir. Al volver a ingresar con la misma cuenta, importar ese JSON para recuperar textos, pizarras y enlaces. No contiene las fichas originales ni las imágenes, que se vuelven a consultar al ingresar.

## Límites de esta prueba
- Inventario y almacenamiento de imágenes: solo consultas GET autenticadas. Únicamente la autenticación usa POST. No se llaman RPC de escritura.
- Sesión y datos reales en memoria, sin persistir tokens, fichas o fotos en localStorage. Los cambios experimentales se conservan únicamente mediante exportación explícita. Tratar los JSON como documentos internos; contienen los textos de prueba, códigos relacionados y el identificador de cuenta.
- El modo ficticio conserva su almacenamiento local anterior, separado del modo conectado.
- No se publican textos ni se asignan códigos TX definitivos. No se importan todavía relaciones de los catalogadores existentes ni se escribe desde estos hacia el laboratorio.
- Los textos y las relaciones se comparten entre las vistas de la misma sesión, no entre usuarios. El editor es de texto simple.
- La lista blanca efectiva de orígenes y permisos puede diferir de lo que está documentado en el repositorio; la conexión debe verificarse con una cuenta autorizada.
