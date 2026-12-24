---
title: "co sub | ConnectOnion"
description: "Sigue la dirección de otro agente, replica en tu equipo las skills que publica y ponlas a disposición de todos tus agentes de programación (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
heading: "co sub"
lead: "Sigue la dirección de otro agente, replica en tu equipo las skills que publica y ponlas a disposición de todos tus agentes de programación (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## Inicio rápido

```bash
# Subscribe to a publisher (first time needs the full 0x address)
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1

# Re-sync every publisher you follow (refresh after they push new versions)
co sub

# Show who you follow (local only, no relay calls)
co sub list

# Stop following
co sub remove changxing
```

Reinicia un agente de programación cuando la sincronización indique para él un número de skills instaladas mayor que cero. Si la suscripción quedó registrada pero no hay skills replicadas ni instaladas, no hace falta reiniciar.

## Cómo funciona la distribución

Una suscripción firmada, con los archivos complementarios publicados, se replica en `~/.co/subs/<alias>/` y se distribuye a los agentes de programación detectados. El alias local queda fijado aunque el autor cambie el suyo. Las skills activas también están disponibles en `co ai` como `<alias>-<skill>`.

| Herramienta | Destino | Mecanismo |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | Enlace simbólico al paquete entero |
| Codex | ~/.codex/skills/<alias>-<skill>/ | Un enlace simbólico por skill |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | Un enlace simbólico por skill |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | Copia del archivo con el front matter reescrito |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | Copia simple del archivo |

Solo se tocan las herramientas que existen en tu equipo (las que tienen un directorio `~/.<tool>/`).

## Comandos

`co sub sync <target>` sigue o actualiza a un autor. `co sub` a secas actualiza todas las entradas de `~/.co/subscriptions.txt`. Una actualización ajusta las instalaciones propias a la publicación firmada actual, incluidas las skills retiradas.

### co sub sync <0xaddress>: sincronizar un autor

```bash
co sub sync 0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1
```

```text
Fetching profile 0xcd92510bb6cc...
✓ Subscribed to changxing (0xcd92510bb6cc...)
  mirrored 18 skill(s) → /Users/you/.co/subs/changxing
  claude: installed 18 skill(s)
  codex: installed 18 skill(s)
  openclaw: installed 18 skill(s)
  cursor: installed 17 skill(s)

→ Restart your coding agent to load the new skills.
```

Si lo repites, se actualiza. Cuando un autor ya está en `subscriptions.txt`, el alias local fijado sirve como atajo: `co sub sync changxing`. `--relay <url>` sustituye el relay configurado. Si un archivo o directorio del usuario entra en conflicto, se conserva y se informa.

### co sub: sincronizar todas las suscripciones

```bash
co sub
```

Recorre `~/.co/subscriptions.txt` y vuelve a sincronizar cada autor por orden. Si alguno no está accesible, el comando se detiene en ese fallo (detenerse al primer fallo es intencionado).

### co sub list: solo lo que hay en tu equipo

```bash
co sub list
```

```text
                              Subscriptions
┏━━━━━━━━━━━┳━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━┳━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━┓
┃ Alias     ┃ Address            ┃ Version ┃ Listed/Mirrored ┃ Installed ┃
┡━━━━━━━━━━━╇━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━╇━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━┩
│ changxing │ 0xcd92510bb6cc…  │ v0.1.0  │           18/18 │ codex:18  │
└───────────┴────────────────────┴─────────┴─────────────────┴───────────┘

Stored in: /Users/you/.co/subscriptions.txt
```

No hace llamadas de red. El primer número son los nombres del perfil firmado; el segundo, los contenidos disponibles en tu equipo. Los números de instaladas reflejan los agentes de programación detectados.

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

Lo contrario de sync: quita la línea de `subscriptions.txt`, elimina los enlaces y copias propios de cada herramienta y borra `~/.co/subs/<alias>/`. Las rutas del usuario con un nombre coincidente no se tocan.

## Dirección o alias

**La primera suscripción requiere una dirección 0x.** Los alias pueden cambiar: un autor puede cambiar el suyo, el relay podría servir el agente equivocado con un nombre conocido, y quien se suscribe no podría saberlo después. Suscribirse por alias abriría la puerta a un ataque MITM.

Una vez que te suscribes por dirección, su alias local queda fijado junto a ella. Si el autor cambia de nombre después, tus rutas de instalación no cambian. El alias fijado sirve para actualizar; un alias nuevo que no esté en `subscriptions.txt` requiere la dirección completa.

`~/.co/subscriptions.txt` es texto plano. Deja que `co sub sync` y `co sub remove` lo mantengan junto con la réplica y el estado de revisión autenticado:

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## Límites actuales

- **El autor debe firmar.** Quien se suscribe verifica la firma profile-v2 del autor, el contenido y los archivos complementarios antes de escribirlos. Un relay antiguo que omite los bytes firmados de los archivos hace que la sincronización falle.
- **No hay una comprobación ligera de versión.** Cada sincronización vuelve a descargar el perfil completo y el contenido de todas las skills, aunque no haya cambiado nada. Un futuro endpoint `profile-head` del relay permitirá omitir a los autores sin cambios; los comandos de la CLI no cambiarán.

### Ver también

- [co setup](/cli/setup): el lado del autor; configura la identidad de ~/.co/ y la biblioteca de skills
- [co skills](/cli/skills): descubre e importa las skills que has escrito tú
- [Conexión en red de varios agentes](/connect): el panorama general de relay, host y connect
