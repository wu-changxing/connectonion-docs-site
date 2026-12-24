---
title: "co schedule: agendar tarefas recorrentes de um agente | ConnectOnion"
description: "Escreva o trabalho recorrente em .co/schedule.yaml e use o co schedule para ver, verificar, executar agora, pausar e retomar."
heading: "Trabalho agendado: `.co/schedule.yaml` e `co schedule`"
source: "ac0cc05dafaf"
anchors: ["quick-start","entry-fields","how-it-runs","seeing-and-controlling-it-co-schedule","where-results-go"]
---

Um agente pode trabalhar no próprio relógio: um relatório toda segunda-feira às 9h, uma sincronização a cada 15 minutos. Você escreve o agendamento em `.co/schedule.yaml`; o agente hospedado (o script que chama `host(...)`, localmente ou depois de `co deploy`) o executa; e o `co schedule` o mostra e permite executar, pausar ou retomar uma entrada.

O relógio vive dentro do processo do agente, então funciona do mesmo jeito no macOS, no Windows e no Linux, sem configurar cron nem systemd (#521).

## Início rápido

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

Inicie o agente hospedado (`python agent.py`, quando ele chama `host(...)`, ou `co deploy`) e as entradas passam a ser executadas.

## Campos de uma entrada

| campo | significado |
| --- | --- |
| `name` | Como a entrada é mostrada e chamada (`co schedule run <name>`). O padrão é o texto de `run` ou `exec`. Precisa ser único. |
| `run` | Um prompt. É executado como um turno do agente, pelo mesmo caminho de uma mensagem enviada a ele, e vai para `.co/session_results.jsonl` como qualquer outra sessão. |
| `exec` | Um comando de shell, executado no diretório do projeto. É registrado pelo código de saída, e o fim de stderr é guardado em caso de falha. Use-o para trabalho determinístico: um modelo dizer "executei o script" não prova que o script rodou (#709). Limitado a 10 minutos; quando o tempo se esgota, o comando e tudo o que ele iniciou são encerrados e a execução é registrada como `failed`. |
| `every` | Um intervalo: `30s`, `15m`, `2h`, `1d`. Precisa ser maior que zero. |
| `at` | Um horário: `"09:00"` (diário) ou `"Mon 09:00"` (semanal). |
| `tz` | Fuso horário IANA para `at`, por exemplo, `Australia/Sydney`. O padrão é UTC. |

Cada entrada precisa de exatamente um entre `run` e `exec` e de um entre `every` e `at`.

## Como funciona

- **Um ciclo por minuto.** A cada minuto, o agente encontra as entradas que estão na hora, marca cada uma como `running` em `.co/schedule-state.json` e executa cada uma como uma tarefa própria. Uma entrada lenta nunca atrasa outra, e uma entrada já assumida começa mesmo que a manutenção do próprio ciclo falhe.
- **Uma cópia por vez.** Uma entrada que ainda está em execução quando chega a hora dela de novo é pulada, e o log avisa. Uma entrada que sempre estoura o tempo está com o intervalo errado.
- **Recuperação, uma vez.** Uma execução perdida enquanto o agente estava fora do ar acontece no ciclo seguinte, uma única vez, não importa quantas foram perdidas. Uma entrada nova com `at` não recupera as ocorrências anteriores à sua criação.
- **Um agendador por cluster.** Com `--workers N`, um worker assume cada ciclo, então uma entrada não é iniciada N vezes.
- **As edições valem na hora.** O arquivo é relido a cada ciclo. Uma entrada que o agente grava em `schedule.yaml` durante a execução começa sem reiniciar nada.
- **Uma entrada inválida é descartada, não derruba o agente.** Ela é informada na inicialização e pelo `co schedule check`; as outras continuam funcionando.

## Ver e controlar: `co schedule`

| comando | o que faz | grava |
| --- | --- | --- |
| `co schedule` / `co schedule list` | de cada entrada: frequência, próxima execução, última execução, status, motivo da falha, ID da sessão e se está pausada. `--json` para scripts. | nada |
| `co schedule check` | valida o `schedule.yaml` exatamente como o agendador o lê; sai com 1 e diz qual é cada entrada ignorada | nada |
| `co schedule run <name>` | executa a entrada no próximo ciclo, mesmo que ela esteja pausada ou fora da hora; se estiver em execução agora, no primeiro ciclo depois que essa execução terminar | estado do agendamento |
| `co schedule pause <name>` | impede que a entrada dispare | estado do agendamento |
| `co schedule resume <name>` | devolve a entrada ao agendamento dela | estado do agendamento |

`run`, `pause` e `resume` gravam em `.co/schedule-state.json`, nunca em `schedule.yaml`. O arquivo de estado pertence ao computador em que o agente roda e não é sobrescrito no deploy, então uma pausa sobrevive a reinicializações e deploys. O agente em execução age sobre ele no próximo ciclo, em até um minuto. Execute os comandos no diretório do projeto do agente, no computador em que ele roda.

A página Home do agente mostra o mesmo estado na seção **Scheduled**: em execução, pausada, quando rodou pela última vez e por que uma execução falhou.

## Para onde vão os resultados

| arquivo | contém |
| --- | --- |
| `.co/schedule-state.json` | por entrada: última execução, status (`running`, `done`, `failed`), motivo da falha, ID da sessão, `paused` |
| `.co/session_results.jsonl` | a sessão completa de cada entrada `run`: prompt, transcrição, resultado, duração. Por HTTP, `GET /sessions` mostra essas sessões somente aos administradores do agente: ninguém assinou por elas, então elas pertencem ao agente. |

`done` significa que o turno retornou, não que o trabalho deu certo: um modelo que respondeu "não consegui acessar o drive" também retornou. Confira a sessão ou use `exec` quando o sucesso for um fato que um comando consegue informar.

Se o agente parar enquanto uma entrada está em execução, a próxima inicialização registra essa execução como `failed`, com o motivo "the agent stopped during this run".
