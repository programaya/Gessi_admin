# Gessi Admin

Base Angular para el panel de administración, con AdminLTE y tema claro/oscuro.

## Desarrollo

Ejecutá `npm ci` y luego `npm start`; abrí http://localhost:4200/. Para compilar, ejecutá `npm run build`.

## Inicio de sesión

La configuración de `src/app/autenticacion/firebase.config.ts` corresponde al proyecto Firebase compartido con Gessi. En Firebase Authentication, verificá que el proveedor Google esté habilitado y que los dominios de la aplicación estén autorizados. El panel solo admite la cuenta verificada `programaya@gmail.com`.

La restricción de la interfaz no protege por sí sola los datos ni las API: antes de conectar información privada, configurá las reglas de Firebase y la autorización del servidor para validar el token y permitir únicamente esa cuenta verificada. Sin la configuración de Firebase no se puede iniciar sesión.

## Organización del código

- `src/main.ts` inicia Angular; `app.config.ts` configura sus proveedores y `app.routes.ts` define las rutas y la comprobación de acceso.
- `autenticacion/` inicializa Firebase, administra la sesión de Google y presenta el acceso. El guard de la ruta comprueba que el correo sea el autorizado y esté verificado. Esta comprobación del cliente no sustituye las reglas de Firestore ni la autorización del servidor.
- `administracion/` contiene la estructura del panel, su navegación, el tema y la bienvenida. El tema se guarda en el navegador cuando el almacenamiento está disponible y, de lo contrario, se usa durante la sesión.
- `empresas/` separa la interfaz de las operaciones de Firestore. El servicio consulta directamente al servidor, crea documentos sin sobrescribir identificaciones existentes y compara los valores originales de los campos modificados dentro de una transacción para detectar cambios concurrentes.
- `colecciones.ts` selecciona `Empresas` en producción y `zTest-Empresas` en desarrollo. `angular.json` reemplaza el archivo de entorno durante las compilaciones de desarrollo.

El editor de empresas presenta los valores de texto, número y sí/no con controles adecuados y conserva sus tipos de Firestore. El nombre, al crear, determina la identificación normalizada. Los valores de otros tipos se conservan sin editar. Eliminar un documento no elimina sus subcolecciones ni los archivos relacionados en Storage.

## Mantenimiento de la documentación

Los módulos y operaciones documentan su responsabilidad y las decisiones necesarias para modificarlos con seguridad. Al cambiar comportamiento, contratos, configuración o limitaciones, actualizá los comentarios y esta guía junto con el código; evitá comentarios que repitan literalmente las instrucciones.
