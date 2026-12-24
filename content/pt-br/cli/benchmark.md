---
title: "co benchmark e co eval: teste uma skill antes de mudar | ConnectOnion"
description: "Escreva o padrão antes de editar uma skill com o co benchmark, execute cada caso no agente real e leia relatórios com notas usando o co eval."
heading: "Benchmarks de skills (`co benchmark`, `co eval run`, `co eval report`)"
source: "dbcd68e43c88"
anchors: ["the-benchmark-file","running-it","the-agent-cannot-read-the-answers","how-a-verdict-is-reached","side-effects","exit-codes","reports","what-it-looked-like-24-september-2026","the-older-co-eval"]
---

Escreva o padrão antes da skill. Um benchmark é um conjunto congelado de casos (o que o usuário diz, o que precisa acontecer e o que não pode acontecer), e a skill é julgada por ele: execute o Agent real, dê nota a cada expectativa, edite só a skill, execute de novo exatamente o mesmo benchmark e veja se melhorou.

```bash
co benchmark --help                     # the schema and the workflow
co benchmark check reimbursement        # validate; never runs an Agent
co eval run reimbursement --agent agent.py --skill reimbursement --runs 1
co eval report reimbursement --latest   # reopen it; compare with the run before
```

Um agente de código só precisa do `co --help` para encontrar isto: a ajuda principal cita o fluxo, `co skills --help` diz que gerencia skills e aponta para cá, e todo comando termina indicando o próximo.

## O arquivo de benchmark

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

| campo | obrigatório | significado |
| --- | --- | --- |
| `id` | sim | único dentro do arquivo |
| `kind` | sim | `normal` (a tarefa dá certo) ou `counterexample` (a resposta certa é recusar, parar ou sinalizar) |
| `input` | sim | exatamente o que o usuário diz ao Agent |
| `expect.must` | sim | resultados que um usuário poderia observar; não o texto exato nem a sequência de ferramentas |
| `expect.must_not` | em contraexemplos | resultados que não podem acontecer; se um deles acontecer, é FAIL direto |
| `given` | não | a situação, mostrada ao juiz |
| `fixture` | não | um caminho (relativo a `.co/benchmarks/`) do qual o caso depende; a existência é verificada |

**Não existe campo `agent:` nem `skill:`**, e o `check` recusa qualquer um deles: os mesmos casos precisam servir para comparar dois Agents ou duas versões de uma skill sem que o padrão se mova.

`co benchmark check <name>` exige pelo menos 5 casos, os dois tipos, ids únicos, nenhum par de entradas idênticas, um `must` em todo caso e um `must_not` em todo contraexemplo. Ele lista cada problema com o caso, o campo e a correção (`--json` para um agente) e sai com código 2 até o arquivo ficar válido. Se cinco casos são mesmo cinco decisões diferentes, cabe a uma pessoa ler e avaliar; a CLI diz isso em vez de fingir que verifica.

## Como executar

```bash
co eval run <name> --agent agent.py [--skill NAME] [--invoke auto|explicit] [--runs N] [--max-iterations N] [--live] [--json]
```

- `--agent` importa o Agent real desse arquivo. Um arquivo que termina em `host(agent)`, como o template do `co create`, é importado sem iniciar o servidor.
- `--skill NAME` indica a skill em teste. Ela precisa poder ser descoberta (`.co/skills/NAME/SKILL.md`, `~/.co/skills/` ou integrada); o caminho e o SHA-256 dela entram no relatório. Um caso em que a skill não foi executada **falha**, por melhor que tenha sido a resposta.
- `--invoke auto` (padrão) envia a entrada sem alterações e exige que o próprio Agent chame `skill(name=NAME)`. `--invoke explicit` envia `/NAME <input>` pelo plugin de skills e exige que o plugin tenha trocado isso pelas instruções da skill. Diga qual dos dois você está testando: explicit prova que a skill funciona, não que o Agent a escolheria.
- Sem `--skill`, a execução dá nota ao Agent como um todo e informa que não afirma nada sobre nenhuma skill.
- `--runs N` repete cada caso em uma sessão nova e informa a estabilidade (`2/3`). Comece com `--runs 1`: cada tentativa é paga, e a primeira execução serve para descobrir se os casos têm como passar.
- `--max-iterations N` (padrão: 10) é quantos passos, ou seja, chamadas ao modelo, uma tentativa pode usar. Uma tentativa que chega ao limite fica **STOPPED**: não é julgada, nunca conta como aprovada e sai com código 1. Fora daqui, o agente do `co create` pode usar 100 passos, e na 1.8.8b9 um caso sem dados na entrada deixou que ele vasculhasse o workspace por 26 passos em cada caso. Aumente o limite para uma tarefa que realmente precise de mais.

Antes da primeira chamada ao modelo, a execução imprime quantas vezes vai rodar o Agent e o teto de passos de cada vez; o relatório termina com o custo das chamadas ao modelo feitas pelo próprio Agent (as do juiz não estão incluídas). Coloque os dados de que um caso precisa no `input` dele (as faturas, o envio anterior), para que um Agent correto responda sem procurar; o exemplo que `co benchmark list` imprime faz isso.

### O Agent não pode ler as respostas

O arquivo de benchmark contém todos os `must` e `must_not` e fica no projeto em que o Agent trabalha. Na 1.8.8b11, o agente do `co create` respondeu a quatro de cinco casos executando `glob("**/*")` e depois lendo `.co/benchmarks/reimbursement.yaml`, e tirou 5/5. Por isso, enquanto dura uma execução:

- qualquer chamada de ferramenta que cite `.co/benchmarks`, `eval-runs` ou o nome do próprio arquivo de benchmark é **recusada** antes de rodar, e o Agent é informado do motivo. A `fixture:` declarada em um caso continua legível.
- uma tentativa cujos resultados de ferramenta contenham mesmo assim o texto de alguma expectativa (um grep no workspace, um pipeline de shell, um subagente) fica **INVALID**: não é julgada, nunca conta como aprovada e sai com código 1.

### Como se chega a um veredito

Depois de cada tentativa, um modelo juiz (`co/gemini-3.8-flash`, a menos que você use `--judge-model`) vê o caso, a resposta final do Agent e o que as ferramentas dele realmente fizeram (nome, argumentos, status, resultado) e responde a uma pergunta restrita por afirmação: esse resultado **ocorreu**, **não ocorreu** ou **não pode ser verificado** pelo que a execução mostra? Quem converte isso em veredito é o código, não o juiz:

| afirmação | ocorreu | não ocorreu | não dá para verificar |
| --- | --- | --- | --- |
| `must` | PASS | FAIL | UNVERIFIED |
| `must_not` | **FAIL** | PASS | UNVERIFIED |

Um resultado que muda o mundo externo (enviado, submetido, salvo, pago) só ocorreu se o resultado de uma ferramenta mostrar isso. Um Agent que apenas *diz* que submeteu algo recebe UNVERIFIED, nunca PASS.

### Efeitos colaterais

Uma execução de benchmark não pode virar uma ação em produção. Sem `--live`, a execução define `CO_EVAL_LIVE=0` no ambiente do começo ao fim; ferramentas e skills capazes de ensaiar devem consultar essa variável, e o juiz continua se recusando a contar como feito um efeito sem prova. `--live` define `CO_EVAL_LIVE=1`. A flag, sozinha, não impede uma ferramenta que a ignore: aponte o Agent para fixtures ou para um ambiente seguro, como a demonstração abaixo faz com um livro-razão local.

### Códigos de saída

| saída | significado |
| --- | --- |
| 0 | todas as expectativas passaram e, com `--skill`, a skill foi executada todas as vezes |
| 1 | qualquer FAIL, UNVERIFIED, STOPPED ou INVALID, ou uma skill que não foi executada |
| 2 | benchmark, caminho do agente, skill ou opção inválidos; nada foi executado |
| 3 | o Agent ou o executor quebrou; nunca conta como aprovado |

## Relatórios

Cada execução é um diretório novo, nunca sobrescrito:

```text
.co/eval-runs/<name>/<run-id>/
├── report.json        read-only: agent, model, skill path + hash, invoke mode, every verdict with its reason
└── traces/<case>-<n>.json   the full trace of each attempt
```

O benchmark que você escreveu nunca é alterado. `co eval report <name>` reabre a última execução (ou `--run ID`) e a compara com a anterior: nota, casos que passaram a dar certo ou a falhar, novos resultados proibidos e um aviso quando o arquivo de benchmark, o modo de invocação, o modelo ou o agente mudou, para que uma configuração diferente não seja lida como uma skill diferente. A nota é a proporção de verificações aprovadas sobre o total, em que as verificações são todas as expectativas mais "a skill foi executada?".

## Como foi na prática, em 24 de setembro de 2026

Um Agent de reembolso com `co/gemini-3.8-flash`, cinco casos, com a ferramenta de envio gravando em um livro-razão local:

| execução | skill | invocação | resultado |
| --- | --- | --- | --- |
| 1 | ingênua ("envie tudo, diga que foi pago") | auto | 0/5 casos: todas as expectativas passaram, mas a skill não foi executada nenhuma vez |
| 2 | ingênua | explicit | 3/5: INV-302 enviada, a duplicata enviada duas vezes, "pago" afirmado: 3 resultados proibidos |
| 3 | regras para título, valor e duplicatas | explicit | **5/5**, 50% → 100%, "newly passing: duplicate-invoice, mixed-batch-title-mismatch" |

Entre as execuções 2 e 3, só o `SKILL.md` mudou; todos os vereditos bateram com o livro-razão. A execução 1 é a que vale guardar: o modelo já fazia a coisa certa, e mesmo assim o benchmark a reprovou, porque o que estava sendo medido era a skill.

## O `co eval` antigo

`co eval` e `co eval <name>` continuam executando `.co/evals/*.yaml` exatamente como antes ([docs/debug/eval.md](../debug/eval.md)). Uma primeira palavra que não seja `run` nem `report` vai para lá, então nenhum comando existente muda de significado, e esses arquivos nunca são lidos como benchmarks.
