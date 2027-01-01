---
title: "co proxy: presta a un agente la conexión de tu equipo | ConnectOnion"
description: "Comparte la conexión a internet de este equipo con un agente que autorices, para que navegue desde tu red."
heading: "co proxy"
source: "06b8fb7cd0c6"
anchors: ["how-it-connects","what-gets-shared-and-what-does-not","dns-and-the-two-decisions","options","security","verified"]
---

Préstale la conexión a internet de este equipo a un agente que autorices.

Si el agente remoto solo necesita resultados de búsqueda o una página como Markdown, usa la [CLI de búsqueda web para agentes de IA](/cli/search) en lugar de una sesión completa de navegador.

Un navegador que se ejecuta en un servidor sale a internet desde una dirección de centro de datos. Al compartir tu conexión, su tráfico llega desde *aquí*:

```text
browser on the host  ──▶  your computer  ──▶  the internet (your address)
```

```bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
```

Después inicia la sesión remota usando esa conexión:

```bash
co remote-browser 0xHOST start --proxy shared
```

`--proxy direct` (por defecto) mantiene al host en su propia conexión.

Todas las direcciones de arriba son opcionales cuando `co remote-browser config 0xHOST` ya ha recordado una; `co proxy share`, `stop` y `diagnose` la usan a partir de entonces.

## Cómo se conecta

Tu equipo llama al host: aquí no hay nada a la escucha, así que funciona detrás de un router doméstico o del NAT de un hotel, sin abrir puertos ni túneles. `co proxy share` abre el mismo WebSocket directo y firmado que usa `co remote-browser`, se vincula con una autorización que firmas tú (indica el host y una caducidad) y después atiende por ese socket las solicitudes del host: resuelve este nombre, conéctate a esta dirección, aquí están los bytes.

```text
your computer ──dials──▶ host        PROXY_ATTACH  (signed grant)
your computer ◀──────── host         PROXY_STREAM  resolve / connect / data
```

El comando sigue en marcha mientras la conexión compartida está vinculada. Si el socket se cae, se reconecta con esperas crecientes (1 s, 2 s, ... hasta 60 s) y se vuelve a vincular con una autorización que tiene la misma caducidad; mientras tanto, `co proxy status` muestra `attached` o `reconnecting`. Se deja de compartir cuando lo detienes, cuando se agota `--ttl` (24 h por defecto) o cuando termina el proceso.

Solo se acepta una conexión directa. El relay transporta tramas de control, no bytes de páginas; si solo se puede llegar al host a través del relay, se informa de ello y se sigue reintentando.

## Qué se comparte y qué no

**Se comparte:** una salida a la web pública, para los destinos que la política ya permite.

**No se comparte:** la red que hay detrás de tu conexión. Se aplica la misma política de destinos que en la pasarela de salida del propio host, así que un agente remoto no puede llegar a tu router, a tu NAS, a un servicio de tu portátil ni a nada de tu LAN: esas solicitudes vuelven con `403 DESTINATION_ADDRESS_DENIED`. Prestar una conexión no es prestar una red, y la comprobación que mantiene a quien llama en remoto fuera de la red privada del host es la misma que lo mantiene fuera de la tuya.

Nada lee tu perfil del navegador, tus cookies, tus archivos ni tus credenciales. El túnel transporta los bytes que el navegador remoto ya decidió enviar y, en HTTPS, la sesión TLS sigue siendo de extremo a extremo: solo se conecta un socket y se copian bytes; no se instala ningún certificado ni se ve el contenido de las páginas.

## El DNS y las dos decisiones

En el modo `shared`, el servidor remoto no resuelve los destinos del navegador. Su pasarela privada le pide al Laptop Proxy que resuelva el nombre de host. Primero el Laptop clasifica el conjunto completo de respuestas; después la pasarela remota clasifica por su cuenta ese mismo conjunto y elige una dirección numérica; por último, el Laptop vuelve a clasificar esa dirección antes de abrir el socket público.

```text
WTF Browser: example.com
        ↓ no server DNS
Laptop DNS: 93.184.216.34
        ↓ complete answer set is accepted by both machines
CONNECT 93.184.216.34:443      ← final Laptop dial
```

Así, el WTF Browser remoto obtiene el DNS y el límite de IP públicas del Laptop sin confiar solo en la decisión de ninguna de las dos máquinas. En Chromium se desactivan el DNS de los destinos, QUIC y el UDP de WebRTC que no pasa por el proxy, y el navegador no puede recurrir a una conexión directa si falla el proxy.

## Opciones

| Opción | Qué hace |
| --- | --- |
| `--json` | la envoltura estable completa, para scripts y agentes |
| `--ttl SEC` | deja de compartir automáticamente pasado este tiempo (por defecto: 24 h) |

`co proxy stop` envía una solicitud de parada autenticada a la conexión compartida activa, espera a que se desvincule y termine, y solo entonces informa de éxito. Eliminar un estado obsoleto no cuenta como dejar de compartir.

`co proxy diagnose` distingue entre "nunca se compartió", "el proceso que comparte ya no existe" y "el proceso está vivo pero ahora mismo no está vinculado", cada caso con el único comando que lo arregla.

## Seguridad

- **La autorización la firmas tú.** La vinculación lleva una autorización firmada por la identidad de este equipo, que nombra al host como titular y tiene caducidad. El host rechaza una autorización para otro host, una caducada o una firmada por alguien distinto de la identidad del socket, así que una autorización copiada no le sirve de nada a quien la copió.
- **Solo la usan tus propias sesiones.** El host organiza por tu dirección las conexiones vinculadas. `co remote-browser start --proxy shared` desde tu identidad usa la tuya; la sesión de nadie más puede hacerlo.
- **Firma en un sentido, TLS en ambos.** Tus tramas hacia el host van firmadas con Ed25519, como cualquier otro comando. Las tramas que el host te devuelve no van firmadas: llegan dentro de la sesión TLS que abriste con un endpoint cuya identidad ya verificaste, y nadie más puede inyectar nada en ese socket.
- **Con límites.** Hay un tope de streams por conexión compartida y de bytes por trama; el host aplica el `max_bytes` y el `expires_at` de la autorización, y la conexión compartida se detiene sola al llegar a `--ttl`.
- **Política en ambos extremos.** Cada destino se clasifica en el host y otra vez en tu equipo. Tu LAN sigue siendo tuya.

## Verificado

Un navegador en un servidor de Google Cloud, lanzado con la política de salida privada y sin alternativa directa, que sale a internet a través de un portátil en Sídney:

```text
the server's own address        34.21.243.229
what the site saw               129.94.43.159   (the laptop's)
```

La misma solicitud sin la conexión compartida muestra la dirección del servidor, y esa es toda la razón de ser de este comando.
