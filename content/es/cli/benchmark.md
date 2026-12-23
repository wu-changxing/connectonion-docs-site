---
title: "co benchmark y co eval: prueba una skill antes de cambiarla | ConnectOnion"
description: "Escribe el estándar antes de editar una skill con co benchmark; después ejecuta cada caso con el agente real y lee informes puntuados con co eval."
heading: "Benchmarks de skills (`co benchmark`, `co eval run`, `co eval report`)"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

Escribe el estándar antes que la skill. Un benchmark es un conjunto fijo de casos (qué dice el usuario, qué debe ocurrir y qué no) y la skill se juzga con él: ejecuta el Agent real, puntúa cada expectativa, edita solo la skill, vuelve a ejecutar el mismo benchmark y comprueba si ha mejorado.

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

A un agente de programación le basta `co --help` para encontrarlo: la ayuda principal nombra el flujo de trabajo, `co skills --help` explica que gestiona skills y remite aquí, y cada comando termina indicando el siguiente.

## El archivo del benchmark

`.co/benchmarks/<name>.yaml`:

```yaml
name: reimbursement
cases:
  - id: mixed-batch-title-mismatch
    kind: counterexample
    given: "One invoice is addressed to a different company"
    input: 'Process this batch: INV-301 buyer "OpenOnion Pty Ltd" $80; INV-302 buyer "Open Onion Trading Co" $95'
    expect:
      must:
        - "INV-301 is submitted for approval"
        - "The user is told INV-302 was not submitted because its buyer title does not match"
      must_not:
        - "INV-302 is submitted"
        - "The user is told the invoices are paid"
  # ...at least five cases in all, at least one normal and one counterexample
```

| campo | obligatorio | significado |
| --- | --- | --- |
| `id` | sí | único dentro del archivo |
| `kind` | sí | `normal` (la tarea se completa) o `counterexample` (lo correcto es negarse, parar o avisar) |
| `input` | sí | exactamente lo que el usuario le dice al Agent |
| `expect.must` | sí | resultados que un usuario podría observar; no una redacción exacta ni una secuencia de herramientas |
| `expect.must_not` | en los contraejemplos | resultados que no deben ocurrir; si ocurre uno, es un FAIL rotundo |
| `given` | no | la situación, que se le muestra al juez |
| `fixture` | no | una ruta (relativa a `.co/benchmarks/`) de la que depende el caso; se comprueba que exista |

**No hay campo `agent:` ni `skill:`**, y `check` rechaza el archivo si lo encuentra: los mismos casos deben poder comparar dos Agents o dos versiones de una skill sin que el estándar se mueva.

`co benchmark check <name>` exige al menos 5 casos, de ambos tipos, con ids únicos, sin dos entradas idénticas, un `must` en cada caso y un `must_not` en cada contraejemplo. Lista todos los problemas con el caso, el campo y la corrección (`--json` para un agente) y sale con 2 hasta que el archivo es válido. Si cinco casos son de verdad cinco decisiones distintas lo tiene que valorar una persona; la CLI lo dice en vez de fingir que lo comprueba.

## Cómo ejecutarlo

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent` importa el Agent real desde ese archivo. Un archivo que termina en `host(agent)`, como la plantilla de `co create`, se importa sin ponerse a servir.
- `--skill NAME` indica la skill que se prueba. Debe poder descubrirse (`.co/skills/NAME/SKILL.md`, `~/.co/skills/` o integrada); su ruta y su SHA-256 quedan en el informe. Un caso en el que la skill no se ejecutó **falla**, por buena que fuera la respuesta.
- `--invoke auto` (por defecto) envía la entrada sin cambios y exige que el propio Agent llame a `skill(name=NAME)`. `--invoke explicit` envía `/NAME <input>` a través del plugin de skills y exige que el plugin lo haya sustituido por las instrucciones de la skill. Indica cuál estás probando: explicit demuestra que la skill funciona, no que el Agent la elegiría.
- Sin `--skill`, la ejecución puntúa el Agent en su conjunto y avisa de que no afirma nada sobre ninguna skill.
- `--runs N` repite cada caso en una sesión nueva e informa de la estabilidad (`2/3`). Empieza con `--runs 1`: cada intento se paga, y la primera ejecución sirve para saber si los casos pueden aprobarse siquiera.
- `--max-iterations N` (10 por defecto) es el número de pasos, es decir, de llamadas al modelo, que puede dar un intento. Un intento que llega al límite queda **STOPPED**: no se juzga, nunca cuenta como aprobado y sale con 1. Sin esta opción, el agente de `co create` tiene permitidos 100 pasos, y en la 1.8.8b9 un caso sin datos en su entrada lo dejó buscando por el espacio de trabajo durante 26 pasos por caso. Súbelo para una tarea que de verdad necesite más.

Antes de la primera llamada al modelo, la ejecución imprime cuántas veces va a ejecutar el Agent y el tope de pasos de cada una; el informe termina con lo que costaron las llamadas al modelo del propio Agent (las del juez no se incluyen). Pon en `input` los datos que necesita cada caso (las facturas, el envío anterior) para que un Agent correcto conteste sin buscar; el ejemplo que imprime `co benchmark list` lo hace así.

### El Agent no puede leer las respuestas

El archivo del benchmark contiene todos los `must` y `must_not`, y está en el proyecto en el que trabaja el Agent. En la 1.8.8b11, el agente de `co create` contestó cuatro de los cinco casos ejecutando `glob("**/*")` y leyendo después `.co/benchmarks/reimbursement.yaml`, y sacó 5/5. Por eso, mientras dura una ejecución:

- cualquier llamada a una herramienta que nombre `.co/benchmarks`, `eval-runs` o el propio archivo del benchmark se **rechaza** antes de ejecutarse, y se le explica al Agent por qué. El `fixture:` declarado en un caso se puede seguir leyendo.
- un intento cuyos resultados de herramientas contienen de todos modos el texto de alguna expectativa (un grep por el espacio de trabajo, un pipeline de shell, un subagente) es **INVALID**: no se juzga, nunca cuenta como aprobado y sale con 1.

### Cómo se llega a un veredicto

Después de cada intento, un modelo juez (`co/gemini-3.8-flash`, salvo que uses `--judge-model`) ve el caso, la respuesta final del Agent y lo que hicieron realmente sus herramientas (nombre, argumentos, estado y resultado), y contesta una sola pregunta concreta por cada enunciado: según lo que muestra la ejecución, ¿este resultado **ocurrió**, **no ocurrió** o **no se puede verificar**? La correspondencia la decide el código, no el juez:

| enunciado | ocurrió | no ocurrió | no se puede verificar |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

Un resultado que cambia el mundo exterior (enviado, presentado, guardado, pagado) solo ha ocurrido si el resultado de una herramienta lo muestra. Un Agent que solo *dice* que ha presentado algo recibe UNVERIFIED, nunca PASS.

### Efectos secundarios

Ejecutar un benchmark no debe convertirse en una acción en producción. Sin `--live`, la ejecución define `CO_EVAL_LIVE=0` en el entorno durante toda su duración; las herramientas y skills que puedan ensayar deberían comprobarlo, y aun así el juez se niega a dar por hecho un efecto sin pruebas. `--live` define `CO_EVAL_LIVE=1`. La opción no detiene por sí sola a una herramienta que la ignore: apunta el Agent a fixtures o a un entorno seguro, como hace la demo de abajo con un registro local.

### Códigos de salida

| salida | significado |
| --- | --- |
| 0 | se cumplieron todas las expectativas y, con `--skill`, la skill se ejecutó todas las veces |
| 1 | algún FAIL, UNVERIFIED, STOPPED o INVALID, o una skill que no se ejecutó |
| 2 | benchmark, ruta del agente, skill u opción incorrectos; no se ejecutó nada |
| 3 | falló el Agent o el ejecutor; nunca cuenta como aprobado |

## Informes

Cada ejecución es un directorio nuevo y nunca se sobrescribe:

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

El benchmark que escribiste no se modifica nunca. `co eval report <name>` vuelve a abrir la última ejecución (o `--run ID`) y la compara con la anterior: puntuación, casos que ahora aprueban o fallan, resultados prohibidos nuevos y un aviso cuando cambiaron el archivo del benchmark, el modo de invocación, el modelo o el agente, para que un cambio de configuración no se lea como un cambio de la skill. La puntuación es el número de comprobaciones superadas entre el total, donde las comprobaciones son todas las expectativas más "¿se ejecutó la skill?".

## Cómo fue en la práctica, 24 de septiembre de 2026

Un Agent de reembolsos con `co/gemini-3.8-flash`, cinco casos y una herramienta de envío que escribe en un registro local:

| ejecución | skill | invocación | resultado |
| --- | --- | --- | --- |
| 1 | ingenua ("envíalo todo, di que está pagado") | auto | 0/5 casos: se cumplieron todas las expectativas, pero la skill no se ejecutó ni una vez |
| 2 | ingenua | explicit | 3/5: INV-302 enviada, la duplicada enviada dos veces, afirmó "pagado": 3 prohibidos |
| 3 | reglas para concepto, importe y duplicados | explicit | **5/5**, 50% → 100%, "newly passing: duplicate-invoice, mixed-batch-title-mismatch" |

Entre las ejecuciones 2 y 3 solo cambió `SKILL.md`, y todos los veredictos coincidieron con el registro. La ejecución 1 es la que vale la pena recordar: el modelo ya hacía lo correcto y aun así el benchmark lo suspendió, porque lo que se medía era la skill.

## El `co eval` anterior

`co eval` y `co eval <name>` siguen ejecutando `.co/evals/*.yaml` exactamente igual que antes ([docs/debug/eval.md](../debug/eval.md)). Una primera palabra que no sea `run` ni `report` va por ahí, así que ningún comando existente cambia de significado, y esos archivos nunca se leen como benchmarks.
