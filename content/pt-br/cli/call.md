---
title: "Executar um comando em um agente de IA remoto (co call) | ConnectOnion"
description: "Execute um comando em um agente remoto pelo shell e imprima o resultado. Sem LLM e sem sessão, como uma linha de comando remota."
heading: "co call"
lead: "Execute um comando em um agente remoto pelo shell e imprima o resultado. Sem LLM e sem sessão, como uma linha de comando remota."
source: "ef21f3611bd6"
anchors: ["quick-start","how-it-works","gated-by-the-remotes-whitelist","driving-a-remote-browser","options","scripting","identity","when-to-use","see-also"]
---

## Início rápido

```bash
co call 0x3d40... co status
co call 0x3d40... co browser go_to https://example.com
co call --out shot.png 0x3d40... co browser take_screenshot
co call 0x3d40... uptime
```

O `co call` é o **gêmeo remoto do `co browser`**: o que `co browser take_screenshot` faz neste computador, `co call <address> co browser take_screenshot` faz em um agente remoto. Os verbos são os mesmos, com um endereço a mais na frente.

## Como funciona

```text
co call <address> <command...>
        │           │
        │           └── runs on the REMOTE agent, verbatim
        └────────────── the agent's 0x address (or an announced alias)
```

O comando é enviado pelo mesmo WebSocket autenticado que o cliente Python `connect()` usa (direto ou via relay), é executado no agente remoto pelo caminho de execução direta, e a saída bruta volta na hora. Por baixo, é isto:

```python
connect(address).call("bash", command="<command...>")
```

## Controlado pela lista de permitidos do agente remoto

O agente remoto decide o que pode ser executado: cada `co call` é conferido na lista de permitidos `permissions` do **`.co/host.yaml` desse agente**, a mesma que o LLM dele usa para executar um comando sem perguntar. Os comandos `co ...` (inclusive `co browser <verb>`) são permitidos por padrão, assim como comandos de shell somente leitura. O que não está na lista volta como erro:

```bash
$ co call 0x3d40... rm -rf /
blocked: command not in the permission whitelist. Allow it by adding a rule to .co/host.yaml permissions.
$ echo $?
1
```

Para liberar mais comandos, edite a lista de permitidos **no agente remoto** (`.co/host.yaml`); por exemplo, acrescente `"Bash(git status)"`.

## Controlar um navegador remoto

O controle do navegador passa pelo `co browser`, que no agente remoto fala com o **daemon** persistente do navegador (um processo separado que gerencia sozinho as abas e o ciclo de vida):

```bash
co call 0x3d40... co browser go_to https://news.ycombinator.com
co call 0x3d40... co browser click "text=login"
co call --out home.png 0x3d40... co browser take_screenshot
```

Uma captura de tela volta em base64; o `co call` detecta que o resultado é uma imagem, salva em `--out PATH`, se informado, ou em `./screenshot.png`, e imprime o caminho.

## Opções

As opções vêm **antes** do endereço; tudo o que vem depois do endereço é o comando remoto, ao pé da letra (e por isso ele mantém as próprias flags: `co call 0x.. ls -la` funciona).

| Opção | Padrão | Descrição |
| --- | --- | --- |
| --out PATH | ./screenshot.png | Salva um resultado de imagem (captura de tela) em PATH |
| --timeout SEC | 60 | Segundos de espera pelo resultado |
| --relay URL | wss://oo.openonion.ai | Servidor de relay |

## Em scripts

Stdout limpo e códigos de saída padrão, seguros para usar em pipes e condicionais:

```bash
status=$(co call 0x3d40... co status)
co call 0x3d40... co browser get_links_from_page | grep github
co call --out /tmp/s.png 0x3d40... co browser take_screenshot && open /tmp/s.png
```

Códigos de saída: `0` ok · `1` falha (erro da ferramenta / fora da lista de permitidos / conexão) · `2` uso.

## Identidade

O `co call` assina a requisição com a sua identidade local (`.co` no projeto ou, se não houver, `~/.co`), que o agente remoto exige quando roda em um nível de confiança estrito. Para agentes open / careful, nenhuma chave é necessária: funciona sem configurar nada.

## Quando usar

- **co call**: você sabe o comando exato e quer o resultado agora (scripts, um agente operando outro agente, passos de controle remoto).
- **Python `connect().input(prompt)`**: você entrega ao agente remoto uma tarefa aberta e deixa o LLM dele decidir os passos. Veja [Rede multiagente](/connect).

### Veja também

- [connect() e remote.call()](/connect): a API Python que esta CLI encapsula
- [co browser](/tools/browser): a CLI local de navegador que esta espelha
- [host()](/host): configure a lista de permitidos que controla cada chamada
