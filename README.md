# Hospeda

Aplicación web en español para un hotel en Perú. React, Node 24, SQLite, hora de Lima y montos guardados en céntimos. El servidor sirve la aplicación y la API en el mismo puerto.

## Probar localmente

Con Node.js 24 actualizado y npm instalados, desde esta carpeta ejecuta

```sh
npm ci
npm start
```

Abre http://127.0.0.1:3000. El puerto se cambia con PORT. Por defecto se crea demo.sqlite con 24 habitaciones y datos ficticios. La demostración escucha exclusivamente en 127.0.0.1, tiene acceso de administrador sin contraseña y deshabilita el envío a SUNAT. No ingreses datos reales ni publiques la demo a través de un proxy.

1. Selecciona una habitación disponible en Recepción y registra una entrada. Para reservar a futuro, usa Nueva reserva. Las reservas futuras se consultan en Reservas.
2. Abre la habitación ocupada y pulsa Gestionar estadía. Si el huésped se queda más noches, usa Ampliar estadía y revisa la nueva salida, total y saldo. Se conserva la tarifa original y se comprueba que la ampliación respete las demás reservas. Añade un consumo y registra el cobro con la caja abierta.
3. Con el saldo en cero, registra la salida y prepara un comprobante. En Facturación puedes consultarlo e imprimirlo. La habitación queda en limpieza hasta marcarla disponible.
4. Revisa existencias en Inventario, movimientos en Caja y el resumen mensual en Reportes.

## Acceso con contraseña

Usa DEMO=0 y una base nueva para el hotel. Un administrador se crea al inicializar la base. Las siguientes ejecuciones conservan su contraseña. La sesión dura 12 horas y se pierde al reiniciar, cerrar sesión o desactivar la cuenta. El administrador puede crear usuarios, gestionar accesos, bloquear huéspedes, configurar el hotel y administrar habitaciones y productos. Recepción puede gestionar estadías, huéspedes, caja, ventas y comprobantes, y consultar reportes.

Por defecto el servidor escucha en 127.0.0.1. Con DEMO=0 puedes usar HOST para seleccionar otra interfaz privada. Para acceso desde otros equipos, configura HTTPS y restringe el acceso al personal autorizado. Después de actualizar el sistema, vuelve a cargar la página en todos los equipos.

Configura el entorno del proceso mediante un gestor de secretos o un archivo privado fuera de la carpeta pública, con permisos de lectura restringidos. Ejemplo de nombres y valores de referencia para un archivo de entorno

```ini
DEMO=0
DB=hotel-beta.sqlite
ADMIN_EMAIL=correo-del-administrador
ADMIN_PASSWORD=reemplazar-por-clave-larga-y-unica
SECURE_COOKIE=1
SUNAT_MODE=beta
RUC=
RAZON_SOCIAL=
UBIGEO=
DEPARTAMENTO=
PROVINCIA=
DISTRITO=
DOMICILIO=
SOL_USER=
SOL_PASS=
PFX_PATH=/ruta/privada/certificado.pfx
PFX_PASSWORD=
INICIO_F001=1
INICIO_B001=1
```

Arranca con `npm run build` y `node --env-file=/ruta/privada/hotel.env server.mjs`. SECURE_COOKIE=1 requiere HTTPS. Usa 0 solo en desarrollo local por HTTP. No compartas claves por chat ni las subas al repositorio. Protege los datos personales, las copias y el acceso al servidor. Usa un único proceso por base y copias coherentes con SQLite WAL.

## Turnos y recuperación

Si cambia el turno, el efectivo que se va a cerrar o el importe ya pagado, la operación desactualizada se rechaza y se recargan los datos. Revisa la cuenta o vuelve a contar antes de confirmar. Si se pierde la conexión durante un cobro, consulta los movimientos antes de repetirlo.

Para respaldar la base, indica explícitamente el archivo en uso y una carpeta privada fuera de `public`. Por ejemplo, en Windows puedes ejecutar

```powershell
npm run backup -- hotel-beta.sqlite "D:\Respaldos\Hospeda"
```

Cada ejecución genera una carpeta única con el entorno, fecha UTC y un archivo `hotel.sqlite`. El comando abre el origen en modo lectura, copia con la API de SQLite y verifica la integridad y las claves externas. Se puede ejecutar con el hotel abierto. Conserva una copia protegida fuera del equipo. El comando es manual y las copias contienen datos personales sin cifrar. Las credenciales del entorno y el certificado se respaldan por separado.

Para ensayar la recuperación, duplica el archivo verificado bajo un nombre nuevo en una carpeta vacía, conserva el respaldo intacto y apunta DB al duplicado. Usa el mismo modo y un puerto local distinto. Mantén el ensayo aislado de SUNAT y verifica las últimas estadías, caja y comprobantes. Antes de reanudar la operación real, detén la instancia anterior y concilia los cobros y correlativos posteriores a la copia.

## SUNAT

El adaptador directo usa XML UBL 2.1, XMLDSig RSA-SHA256, certificado PKCS#12 con clave privada RSA, ZIP, SOAP sendBill y lectura del ZIP de respuesta CDR. SOL_USER es el usuario sin el RUC, que se antepone automáticamente. El servicio beta apunta a e-beta.sunat.gob.pe y el de producción a e-factura.sunat.gob.pe. Los datos fiscales configurados en el servidor son independientes del nombre comercial en Configuración.

- Prueba en beta con datos de ensayo y credenciales válidas para ese servicio. Comprueba la habilitación del emisor y del certificado, formato UBL, impuestos aplicables al alojamiento, validaciones vigentes, respuesta, QR e impresión antes de producción. No se ha realizado una prueba real con SUNAT.
- El botón Preparar asigna número y guarda la operación. Enviar a SUNAT solicita confirmación, firma y transmite. Los documentos firmados permiten descargar XML y, si llegó, CDR. La respuesta con código 0 se muestra como aceptada. Una aceptación beta carece de validez fiscal.
- Ante un envío incierto se guarda el estado Revisar. Consulta primero el estado oficial para evitar duplicados. Las incidencias de credenciales reconocidas permiten reenviar el mismo XML. Los rechazos y estados inciertos requieren conciliación manual.
- Antes de activar SUNAT_MODE=production, usa otra DB, configura las series F001 y B001 con su primer número libre en INICIO_F001 e INICIO_B001, y comprueba que estas series correspondan al establecimiento. Los valores de inicio solo se usan para el primer documento. No cambies de emisor en una base ya utilizada.

## Alcance y verificaciones

Esta primera versión cubre estadías por noche en una habitación, una caja compartida por turno, una boleta o factura al contado por estadía finalizada, precios en soles con IGV incluido del 18 % y operaciones internas gravadas. La salida cobra las noches contratadas. Los medios de pago registran cobros ya efectuados, sin procesarlos en un banco. No contempla tarifas por horas, exoneraciones, anticipos con tratamiento fiscal separado, notas de crédito o débito, bajas, resumen diario, automatización de reenvíos ni conciliación remota. Revisa esos requisitos con el responsable tributario antes de operar.

- `npm test` prueba la API, permisos, estadías, inventario, caja, copias y firma XML. Usa bases aisladas y una respuesta SOAP simulada. Busca OpenSSL en Git para Windows o en el PATH. Puedes indicar el ejecutable con OPENSSL_PATH.
- `npm run smoke` compila y prueba el flujo de recepción con Playwright sobre una base en memoria y un puerto local temporal. Detecta Edge en Windows y varias instalaciones de Chrome o Chromium. Puedes indicar el ejecutable con CHROMIUM_PATH. Guarda capturas en `scratch/`.

## Mapa del código

La interfaz en `app.jsx` solicita el estado inicial a `GET /api/state`. Para registrar un pago envía `POST /api/pay` con el turno y el importe pagado que veía el operador. `server.mjs` valida la sesión y ejecuta `operate` de `operations.mjs` dentro de una transacción. `db.mjs` inicializa SQLite, calcula los saldos y reconstruye el estado. Los conflictos devuelven HTTP 409 y la sesión ausente en operaciones protegidas devuelve HTTP 401.

Los estilos viven en `style.css`. Edita los archivos fuente y recompila los recursos de `public/`. `sunat.mjs` se ocupa del XML, firma y transporte, y `soles.mjs` del monto en letras. `test.mjs` prueba las reglas del hotel, `api.test.mjs` la API con autenticación y `check.mjs` el recorrido en navegador.
