---
title: "co server: registra y comprueba tus propios servidores | ConnectOnion"
description: "Registra un equipo, comprueba de antemano si cumple los requisitos y cuál falla, y luego despliega en él con co deploy --to."
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

Un servidor tuyo *en* el que se despliega, no un contenedor que se reconstruye y se tira cada vez.

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## Por qué un servidor y no un contenedor

Un contenedor alojado se reconstruye y arranca desde cero en cada despliegue (ConnectOnion Cloud funcionó así hasta que se retiró el 21 de diciembre de 2026). Un servidor tuyo te da:

- **una identidad que sobrevive.** Antes, cada nuevo despliegue creaba otra dirección de agente, lo que cambiaba el correo del agente y anulaba todas las relaciones de confianza que otros agentes le habían concedido.
- **un historial continuo.** `.co/logs/` y `.co/evals/` son lo que muestra un Control Center sobre el pasado.
- **que un arreglo que hiciste a mano a las 2 de la madrugada siga ahí mañana.** Si la fuente de verdad es una imagen, se descarta en el siguiente despliegue.

En tu propio servidor, el despliegue sincroniza el código y reinicia una unidad de systemd. `.co/` nunca se toca, así que se cumplen las tres cosas.

## co server new

Encarga la creación de un servidor para ti y lo registra en tu equipo para que nunca tengas que escribir una IP. Muestra el precio y cómo se cobra, y luego pregunta.

Cómo se cobra un servidor lo decide el backend, y la pregunta indica la modalidad que se aplica. La CLI la lee de `/servers/pricing` y nunca anuncia una forma de cobro mientras el backend va a usar otra:

- **Mensual, por adelantado** (oo-api con facturación mensual): el primer mes se cobra al crear el servidor; cada mes siguiente se cobra de tus créditos cuando empieza; al destruirlo se reembolsa la parte no usada del mes.
- **12 meses por adelantado** (el backend anterior): el año se cobra al crearlo, y la pregunta dice `$30 / month — $360.00 for 12 months, charged now`.

Con el backend mensual:

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

El primer mes se cobra al crear el servidor, y la fecha hasta la que está pagado se imprime cuando el servidor ya existe. Cada mes siguiente se cobra de tus créditos al empezar. Tu saldo tiene que cubrir ese primer mes, y la cuenta no puede tener nada pendiente de pago. Si no alcanza, el comando se detiene (antes de preguntar, cuando puede saberlo) y no se crea ni se cobra nada. Si el servidor no se puede crear, el mes se reembolsa entero. `--yes` omite la pregunta; ninguna otra cosa lo hace.

El servidor se crea por defecto en **Sídney**, arranca Ubuntu 24.04 y lleva la clave SSH derivada de tu frase de recuperación; no se instala nada más. El primer `co deploy --to` configura python, el venv, systemd y Caddy.

| Opción |  |
| --- | --- |
| `--machine e2-medium` | otro tamaño; la lista y los precios vienen del backend |
| `--disk 200` | un disco más grande, de los tamaños que ofrece el backend (se incluyen 20 GB) |
| `--region asia-southeast1` | crea el servidor en un lugar distinto de Sídney |
| `--yes` | omite la confirmación del precio |

Un `--machine` desconocido lista lo que está a la venta con su precio mensual, así que `co server new prod --machine list` es la forma de verlos. Los tamaños `e2-standard-4` de 16 GB y `e2-highmem-4` de 32 GB son para agentes que ejecutan navegadores o modelos.

Cada región tiene su propia cuota. La de Sídney se agota con 4 servidores activos (un tope de direcciones externas de GCE, no nuestro), así que `--region` es también la salida cuando la alcanzas:

```bash
co server new backup --region asia-southeast1
```

Con el backend de 12 meses por adelantado, `--disk` se rechaza en lugar de ignorarse, y la línea del saldo muestra lo que queda después del cobro.

## co server add

Registra un servidor que ya tienes. Acepta un **destino ssh, no una credencial**: ejecutamos `ssh`, así que tu agente ssh y tu `~/.ssh/config` hacen el trabajo.

```bash
co server add pi --ssh pi@192.168.1.50
```

Todo lo que viene después es el mismo código que con un servidor creado por nosotros. La única diferencia: un servidor registrado a mano no tiene un nombre de host nuestro, así que el despliegue no le configura https.

## co server ls

En qué puedes desplegar, cotejado con lo que se te **cobra**.

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

De cada servidor muestra el precio mensual, la fecha hasta la que está pagado (cuando se cobra el mes siguiente) y lo que se deba. Debajo de la tabla, si tu saldo cubre el mes siguiente de todos juntos. Un servidor comprado con la antigua modalidad de 12 meses muestra en su lugar `prepaid until <date>`.

No se permite crear otro servidor mientras haya un mes sin pagar, y el saldo necesario es el mes de ese servidor más un mes de cada servidor que ya tienes.

Un mes que tu saldo no puede pagar suspende el servidor (se detiene y se conserva el disco) y, si sigue sin pagarse, lo elimina. Para un servidor con deuda, `ls` imprime la fecha en que se detiene y la fecha en que se elimina: el `unpaid_since` del backend (el final del mes impagado más antiguo) más los días de su calendario `pricing.unpaid`. Un servidor reanudado vuelve con una IP nueva; `ls` detecta que la dirección ya no coincide con tu entrada local e imprime la línea `co server add` que la actualiza.

`~/.co/servers.yaml` es una caché; el libro de cuentas es el backend. La fila que solo el backend puede aportar, **billed for, not registered here**, es un servidor que estás pagando y que `co` no te mostraría de otro modo: creado desde otro portátil o quitado con `co server forget`.

Sin conexión o sin autenticar, se omite la columna BILLING y tus destinos locales se siguen listando. "No pudimos preguntar" y "no tienes nada" son respuestas distintas y nunca se confunden.

## co server check

Una comprobación previa, para que "en mi servidor no funciona" siempre tenga respuesta. Ubuntu 24.04, python 3.11+, systemd, disco suficiente; e indica el requisito que falló en lugar de informar de un fallo genérico.

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget o destroy

Son dos comandos a propósito, porque uno detiene el cobro y el otro no.

|  | qué hace | el servidor |
| --- | --- | --- |
| `co server forget prod` | quita la entrada local | sigue en marcha y se sigue cobrando |
| `co server destroy prod` | lo desmonta | desaparece; se reembolsa la parte no usada de este mes (antigua modalidad de 12 meses: la parte no usada del año) |

Un único "remove" acabaría en uno de dos errores, según cuál de los dos hiciera: creer que dejaste de pagar cuando se te sigue cobrando, o limpiar tu configuración y eliminar producción.

`destroy` te pide que **escribas el nombre**, no y/N: una "y" por reflejo es justo como ocurre el segundo error. Dice qué va a reembolsar antes de que escribas, y después imprime el importe y la nota de crédito:

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

Un servidor cuyo mes en curso no llegó a pagarse (está en sus días de gracia) no tiene nada que reembolsar: se deben los días que funcionó, y el comando dice el total que aún debes por él, que se cobra en tu próxima recarga. Un servidor con la antigua modalidad de 12 meses reembolsa la parte no usada de su año, como importe: `$150.41 of $360.00 refunded`.

## co server invoice

Cada cobro mensual, y la última parte del mes de un servidor destruido, tiene su factura.

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

Los meses van en UTC y se seleccionan por la fecha de emisión de la factura. `--all` sin `--month` se refiere a este mes. Todos los importes y líneas son del backend; la CLI no suma nada. `--pdf` escribe ese texto en páginas A4, cada factura en su propia página y con las líneas largas divididas. `--pdf` sin número ni mes escribe la única factura que tiene un servidor, y se niega a adivinar cuando hay más. `--pdf` y `--json` no se combinan, y `--all` no acepta un nombre de servidor.

El PDF usa la fuente Courier integrada, que solo dibuja texto de Europa occidental (el juego de caracteres cp1252). Si el nombre o la dirección de facturación está en otra escritura, como el chino, se deja fuera del PDF con una línea que lo dice, y en su lugar se muestra la dirección de la cuenta; `co server invoice <name> <number>` imprime el texto completo. Un backend que todavía cobra 12 meses por adelantado no emite facturas de servidor, y el comando lo dice.

## Qué hay en el servidor

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

También se conservan las rutas listadas en el `.gitignore` de la raíz del proyecto. Úsalo para los directorios que se generan en ejecución dentro del proyecto, como `work/` o `state/`.

`systemctl` aporta aquello para lo que servía el contenedor: `Restart=always` para recuperarse de un fallo, `enable` para arrancar con el sistema y journald para los logs.

## Ver también

- [deploy.md](../network/deploy.md): las tres formas de desplegar
- [host.md](../network/host.md): qué hace `host()`
