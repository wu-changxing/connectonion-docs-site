---
title: "co schedule: tareas programadas de un agente | ConnectOnion"
description: "Define el trabajo recurrente en .co/schedule.yaml y luego consúltalo, compruébalo, ejecútalo ahora, ponlo en pausa o reanúdalo con co schedule."
heading: "Trabajo programado: `.co/schedule.yaml` y `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

Un agente puede trabajar con su propio reloj: un informe todos los lunes a las 9, una sincronización cada 15 minutos. Tú escribes la programación en `.co/schedule.yaml`; el agente alojado (el script que llama a `host(...)`, en tu equipo o después de `co deploy`) la ejecuta; `co schedule` la muestra y te permite ejecutar, pausar o reanudar una entrada.

El reloj vive dentro del proceso del agente, así que funciona igual en macOS, Windows y Linux, sin configurar cron ni systemd (#521).

## Inicio rápido

```yaml
# .co/schedule.yaml
- name: morning report
  at: "Mon 09:00"
  tz: Australia/Sydney
  run: "Summarise last week's orders and email the team"

- name: sync
  every: 15m
  exec: "python scripts/sync.py"
```

```bash
co schedule check        # does the scheduler read it the way you meant?
co schedule              # what runs next, what ran last, how it went
```

Arranca el agente alojado (`python agent.py` si llama a `host(...)`, o `co deploy`) y las entradas se ejecutarán a partir de ese momento.

## Campos de una entrada

| campo | significado |
| --- | --- |
| `name` | Cómo se muestra la entrada y cómo te refieres a ella (`co schedule run <name>`). Por defecto es el texto de `run` o `exec`. Debe ser único. |
| `run` | Un prompt. Se ejecuta como un turno del agente, por la misma vía que un mensaje enviado al agente, y queda en `.co/session_results.jsonl` como cualquier otra sesión. |
| `exec` | Un comando de shell que se ejecuta en el directorio del proyecto. Se registra por su código de salida y, si falla, se guarda el final de stderr. Úsalo para trabajo determinista: que un modelo diga "I ran the script" no demuestra que el script se ejecutara (#709). Limitado a 10 minutos; si se agota el tiempo, se detiene el comando con todo lo que arrancó y la ejecución se registra como `failed`. |
| `every` | Un intervalo: `30s`, `15m`, `2h`, `1d`. Debe ser mayor que cero. |
| `at` | Una hora: `"09:00"` (diaria) o `"Mon 09:00"` (semanal). |
| `tz` | Zona horaria IANA para `at`, por ejemplo `Australia/Sydney`. Por defecto, UTC. |

Cada entrada necesita exactamente uno de `run` o `exec`, y uno de `every` o `at`.

## Cómo se ejecuta

- **Una revisión por minuto.** Cada minuto el agente busca las entradas que tocan, marca cada una como `running` en `.co/schedule-state.json` y ejecuta cada una como una tarea propia. Una entrada lenta nunca retrasa a otra, y una entrada reservada arranca aunque falle el mantenimiento de la propia revisión.
- **Una sola copia a la vez.** Una entrada que sigue en marcha cuando le vuelve a tocar se omite, y el log lo dice. Si una entrada se pasa de tiempo siempre, su intervalo está mal configurado.
- **Se pone al día una vez.** Una ejecución perdida mientras el agente estaba parado se lanza en la siguiente revisión, una sola vez, por muchas que se perdieran. Una entrada `at` nueva no recupera las ocurrencias anteriores a su existencia.
- **Un programador por clúster.** Con `--workers N`, un worker reserva cada revisión, así que una entrada no arranca N veces.
- **Los cambios se aplican en vivo.** El archivo se vuelve a leer en cada revisión. Una entrada que el agente escribe en `schedule.yaml` mientras funciona empieza sin reiniciar.
- **Una entrada incorrecta se descarta, pero no detiene nada.** Se informa al arrancar y con `co schedule check`; las demás entradas siguen.

## Verlo y controlarlo: `co schedule`

| comando | qué hace | escribe |
| --- | --- | --- |
| `co schedule` / `co schedule list` | cada entrada: frecuencia, próxima ejecución, última ejecución, estado, motivo del fallo, ID de sesión, si está en pausa. `--json` para scripts. | nada |
| `co schedule check` | valida `schedule.yaml` exactamente como lo lee el programador; termina con código 1 e indica cada entrada ignorada | nada |
| `co schedule run <name>` | ejecuta la entrada en la siguiente revisión, aunque esté en pausa o no le toque; si está en marcha, en la primera revisión después de que termine | el estado de la programación |
| `co schedule pause <name>` | deja de lanzar la entrada | el estado de la programación |
| `co schedule resume <name>` | la devuelve a su programación | el estado de la programación |

`run`, `pause` y `resume` escriben `.co/schedule-state.json`, nunca `schedule.yaml`. El archivo de estado pertenece al equipo donde se ejecuta el agente y un despliegue no lo sobrescribe, así que una pausa sobrevive a reinicios y despliegues. El agente en marcha lo aplica en su siguiente revisión, en menos de un minuto. Ejecuta los comandos en el directorio del proyecto del agente, en el equipo donde este se ejecuta.

La página Home del agente muestra el mismo estado en su sección **Scheduled**: en marcha, en pausa, cuándo se ejecutó por última vez y por qué falló una ejecución.

## Dónde quedan los resultados

| archivo | contiene |
| --- | --- |
| `.co/schedule-state.json` | por entrada: última ejecución, estado (`running`, `done`, `failed`), motivo del fallo, ID de sesión, `paused` |
| `.co/session_results.jsonl` | la sesión completa de cada entrada `run`: prompt, transcripción, resultado, duración. Por HTTP, `GET /sessions` las muestra solo a los administradores del agente: nadie las firmó, así que pertenecen al agente. |

`done` significa que el turno terminó, no que el trabajo saliera bien: un modelo que contestó "I could not reach the drive" también terminó. Revisa la sesión, o usa `exec` cuando el éxito sea un hecho que un comando pueda comunicar.

Si el agente se detiene mientras una entrada está en marcha, el siguiente arranque registra esa ejecución como `failed` con el motivo "the agent stopped during this run".
