---
title: "Referencia de la CLI co email | ConnectOnion"
description: "Comandos del buzón de tu cuenta, límites de gasto explícitos al enviar, recuperación según el estado y gestión de direcciones."
heading: "Correo de OpenOnion"
source: "fb5963c2bfa2"
anchors: ["everyday-mail","attachments","browser-connection","monthly-free-sends-then-payg","addresses-and-allowance","transfer-one-address","validation"]
---

`co email` y [OO Mail](https://mail.openonion.ai) usan la misma cuenta, el mismo buzón y la misma API del servidor. Por defecto se usa la identidad global seleccionada; usa `co --env-file PATH email ...` para elegir de forma explícita la cuenta de un proyecto. La ayuda es la referencia de los comandos: `co email --help`.

## El correo del día a día

```sh
co email inbox --last 50
co email inbox --address you@mail.openonion.ai
co email read 123
co email sent
co email sent read 456
co email search "launch" --last 100 --offset 0 --json
```

`--address` limita la bandeja de entrada a un buzón. Una dirección que no pertenece a esta cuenta y para la que no se le ha concedido acceso de lectura termina con un error que lista las direcciones de la cuenta. La API de correo recibido devuelve una página vacía para una dirección que no confirma, así que el comando comprueba la lista de direcciones de la cuenta antes de decir que esa página significa "no hay correo".

Para marcar como leídos los mensajes que elijas:

```sh
co email mark-read 123 124
```

Para marcar un mensaje como no leído:

```sh
co email mark-unread 123
```

Una respuesta se envía de inmediato:

```sh
co email reply 123 "Thanks for the update."
```

Un reenvío también se envía de inmediato:

```sh
co email forward 123 you@example.com "For your review."
```

Las lecturas de Recibidos y Enviados obtienen un registro por ID, incluidos los mensajes antiguos que quedan fuera de la página más reciente. Leer no cambia por sí solo el estado de no leído. Las lecturas de recibidos necesitan el endpoint `/email/received/{id}` del backend; los cambios de no leído usan `/email/s/mark-unread`. El HTTP 404 y la autenticación caducada tienen mensajes de recuperación distintos.

La búsqueda examina una página acotada del correo recibido: remitente, destinatario, asunto y cuerpo. Su salida indica cuántos mensajes revisó y el offset; usa el siguiente offset para los más antiguos. No es un índice de búsqueda de todo el servidor. Las respuestas y los reenvíos usan la vía de envío idempotente existente, con el texto citado en texto plano. Se envían de inmediato y no añaden cabeceras RFC de hilo. Las respuestas aceptan archivos nuevos. Los reenvíos incluyen por defecto los adjuntos originales.

## Archivos adjuntos

```sh
co email send you@example.com "Report" "See attached." --attach report.pdf
co email attachments 123
co email download 123 456 --to ./downloads
co email raw 123 --output original.eml
```

El envío acepta hasta 100 archivos y 20 MiB de contenido adjunto en total. Usa los ID de adjunto que da `co email attachments`. Las descargas verifican el SHA256 y se guardan en un archivo nuevo. Consulta la [referencia de adjuntos](mail-attachments.md) para Enviados, los reenvíos, Python y la extracción de texto plano.

## Conexión con el navegador

```sh
co email open
co email open --qr
co email open --no-browser
co email connect <challenge-from-the-OO-Mail-dialog>
```

`co email open` abre la cuenta seleccionada en tu equipo e imprime un **enlace para el teléfono, independiente y sin usar**. La visita automática desde el escritorio no puede gastar el tique del teléfono. Las terminales interactivas también muestran su código QR. `co email open --qr` imprime un solo código QR o enlace para el teléfono y nunca abre el navegador del equipo. `--no-browser` imprime en stdout solo una URL sin usar, para copiarla o automatizar; los diagnósticos quedan en stderr.

Los enlaces funcionan una sola vez y son válidos durante diez minutos como máximo, sin pasar de la caducidad de la credencial que los emite. Abre el enlace impreso directamente en Safari o Chrome en el teléfono, o escanéalo con la cámara. Ya es un enlace de inicio de sesión: no hay que copiar ningún desafío de vuelta. Una sesión de navegador existente también puede crear un código QR nuevo en **Settings → Open on phone**, sin que el equipo con la CLI original siga conectada.

El enlace contiene un código aleatorio opaco en el fragmento de la URL, no tu token de API ni tu clave privada. El navegador elimina ese fragmento, canjea el código una vez y guarda su sesión en una cookie HttpOnly. Si ya hay otra cuenta conectada, pregunta antes de cambiar. Un enlace reutilizado o caducado indica el comando que hay que volver a ejecutar. La página de inicio anónima es una página de conexión; `/demo` es un buzón de ejemplo aislado, incluso cuando hay una cuenta real con la sesión iniciada.

Una CLI más antigua que tenga `open` puede usar `co email open --no-browser` para obtener un enlace para el teléfono sin usar. El flujo anterior, con desafío firmado, sigue en la ayuda de compatibilidad de la página de inicio. Genera el desafío en el navegador, ejecuta el comando `co email connect` que se muestra y pega su salida en ese navegador. En el diálogo sigue disponible un asistente descargable. Este flujo de compatibilidad también mantiene la clave privada en tu equipo.

## Envíos gratis cada mes y después pago por uso

Cada cuenta gratuita recibe **100 correos incluidos por mes natural (UTC)**. Lo que no uses no se acumula. Las cuotas mensuales ya compradas siguen disponibles. Cuando se agota la cuota, cada correo aceptado cuesta **USD $0.003**, que se descuenta de tus créditos de OpenOnion. No hay suscripción obligatoria, renovación automática ni recarga automática. La lectura y los borradores locales no cambian.

```sh
co email tier
```

Usar solo los envíos incluidos:

```sh
co email send you@example.com "Hello" "My message"
```

También puedes autorizar hasta USD $0.003 para un correo; los envíos incluidos siguen costando $0:

```sh
co email send you@example.com "Hello" "My message" --max-cost 0.003 --idempotency-key my-send-001
```

Comprobar ese envío sin volver a enviarlo:

```sh
co email status my-send-001 --json
```

`--max-cost` también funciona con `reply` y `forward`. Si el precio cambia por encima de ese tope o no hay créditos suficientes, el envío se rechaza antes de salir. Si no sabes si un correo se entregó, reintenta con **el mismo ID de envío, destinatario, asunto, cuerpo, dirección From y presupuesto**. No conviertas un envío dudoso en otro mensaje. `status` comprueba sin reenviar ni crear otro cargo, y puede liberar reservas caducadas. Un rechazo inicial definitivo del proveedor devuelve la retención. Los envíos sin confirmar caducan a las 24 horas; normalmente una tarea en segundo plano libera la retención en el minuto siguiente, o la libera una comprobación de estado, sin reenviar nada automáticamente; mira en Enviados y pregunta al destinatario antes de volver a redactar. Eliminar o transferir el historial del buzón no puede borrar el cargo ni el uso de la cuota gratuita de quien pagó originalmente.

Las respuestas usan la dirección que recibió el mensaje, si todavía es tuya; un `--from` explícito tiene prioridad. Si esa dirección no está disponible, la CLI indica, antes de enviar, que usará el remitente por defecto.

## Direcciones y cuota

```sh
co email tier --json
co email quota
co email domains
co email addresses
co email setup mailbox --domain steadmail.com
co email change you@mail.openonion.ai --domain steadmail.com
co email delete-history you@mail.openonion.ai
```

Estos ejemplos consultan o muestran una vista previa. Crear o cambiar direcciones necesita `--buy` para gastar créditos. Setup hace la comprobación del nombre, que es de solo lectura, antes de dar un precio. Una parte local que esa comprobación rechaza (caracteres no válidos, un nombre reservado como `admin` o un buzón automático `0x`) se descarta ahí, sin precio y sin línea `--buy`. Un nombre que solo está ocupado sí muestra el precio; qué dominio está libre se decide al comprar, y una dirección ocupada no se cobra. Si la comprobación del nombre no puede contestar, la vista previa muestra el precio como antes; `--buy` va directo a la compra, que aplica las mismas reglas. `co email quota --buy --idempotency-key <unique-key>` compra exactamente un incremento definido por el plan; reutiliza la clave al reintentar. Eliminar el historial requiere `--yes`; por defecto afecta al historial recibido, y `--include-sent` elimina también los registros de enviados; no reinicia la cuota mensual ni borra los comprobantes de envío. La dirección se conserva.

Los comandos existentes cubren los nombres personalizados, la dirección por defecto de la cuenta, compartir y revocar el acceso, y subir de nivel. `co email setup` no reemplaza ninguna otra dirección, y `--buy` (en `setup` y `name`) mantiene el remitente por defecto actual salvo que añadas `--default`; después imprime cuál es la dirección por defecto. `co email addresses` siempre lista la dirección `0x…` derivada de tu clave, y `co email default 0x…@mail.openonion.ai` vuelve a ponerla por defecto. `co email default N` elige la dirección número N que `co email addresses` lista en ese momento (la columna `#` en una terminal; la salida para scripts imprime las mismas filas en el mismo orden, sin numerar). Las filas van de la más antigua a la más reciente, así que una compra nueva se añade al final y no renumera las demás. La dirección derivada es la fila 1, salvo que un plan antiguo la guardara como registro (`keep_address`); en ese caso ocupa el lugar de ese registro según su fecha de creación. `change` resuelve el ID del registro de la dirección que posees y muestra en vista previa el precio actual del backend; los nombres y dominios se normalizan antes de calcular el precio.

## Transferir una dirección

```sh
co email transfer prepare you@mail.openonion.ai --to <recipient-public-key> --out request.json
```

El destinatario indicado ejecuta esto con su propia identidad seleccionada:

```sh
co email transfer accept request.json --out approval.json
```

El dueño original mira la vista previa de cómo se completará:

```sh
co email transfer complete approval.json
```

Después de revisar esa vista previa, el dueño completa la transferencia:

```sh
co email transfer complete approval.json --yes
```

Ambas claves firman el mensaje de transferencia exacto del backend, válido durante cinco minutos, que nombra la dirección y su historial de recibidos y enviados. Los dos primeros comandos escriben archivos nuevos con modo 0600 y se niegan a sobrescribir. Completar la transferencia muestra una vista previa salvo que uses `--yes`; solo entonces cambia de dueño. La dirección automática derivada de la clave no se puede transferir. El backend verifica la propiedad y traslada la dirección y el historial de forma atómica.

La API de correo existente no ofrece archivo, papelera, estrellas, borradores ni hilos sincronizados con el servidor. La organización personal de OO Mail se queda en el navegador; esta CLI no se inventa endpoints del servidor para esas funciones.

## Validación

Las pruebas sin conexión cubren las firmas del protocolo, la caducidad, la manipulación, la selección de identidad, las lecturas directas, la reutilización de la clave al reintentar, las vistas previas de gestión, los precios de las direcciones y los fallos parciales en operaciones en lote. Una revisión independiente con IA comprobó los flujos de usuario, la fidelidad de la salida, la seguridad de las firmas y los límites de los permisos. La cuenta real se conectó en OO Mail; los ID y el cuerpo de los mensajes coincidieron entre la CLI y la web, y un envío web en UTF-8 dirigido a la propia cuenta apareció una vez en Enviados y una vez en la bandeja de entrada. Las compras, las transferencias de direcciones y la eliminación del historial se verificaron con simulaciones e identidades locales ficticias, sin ejecutarlas en la cuenta real.
