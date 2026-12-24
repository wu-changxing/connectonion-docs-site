---
title: "co sub | ConnectOnion"
description: "Siga o endereço de outro agente, espelhe no seu computador as skills que ele publica e deixe-as disponíveis para todos os agentes de código do seu sistema (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
heading: "co sub"
lead: "Siga o endereço de outro agente, espelhe no seu computador as skills que ele publica e deixe-as disponíveis para todos os agentes de código do seu sistema (Claude Code, Codex, OpenClaw, Cursor, Kiro)."
source: "751d388afd44"
anchors: ["quick-start","how-the-fan-out-works","commands","co-sub-sync-0xaddress-sync-one-publisher","co-sub-sync-every-subscription","co-sub-list-local-view-only","co-sub-remove-alias0xaddress","address-vs-alias","current-limits","see-also"]
---

## Início rápido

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

Reinicie um agente de código quando a sincronização informar uma contagem de instalações maior que zero para ele. Uma inscrição registrada sem skills espelhadas ou instaladas não exige reinício.

## Como funciona a distribuição

Uma única inscrição assinada, com os arquivos complementares publicados, é espelhada em `~/.co/subs/<alias>/` e distribuída aos agentes de código detectados. O alias local continua fixo se o publicador mudar o dele. As skills ativas também ficam disponíveis no `co ai` como `<alias>-<skill>`.

| Ferramenta | Destino | Mecanismo |
| --- | --- | --- |
| Claude Code | ~/.claude/plugins/<alias>/ | Link simbólico para o pacote inteiro |
| Codex | ~/.codex/skills/<alias>-<skill>/ | Um link simbólico por skill |
| OpenClaw | ~/.openclaw/skills/<alias>-<skill>/ | Um link simbólico por skill |
| Cursor | ~/.cursor/rules/<alias>-<skill>.mdc | Cópia do arquivo com o front matter reescrito |
| Kiro | ~/.kiro/steering/<alias>-<skill>.md | Cópia simples do arquivo |

Só são alteradas as ferramentas que existem no seu computador (as que têm um diretório `~/.<tool>/`).

## Comandos

`co sub sync <target>` passa a seguir um publicador ou o atualiza. `co sub` sozinho atualiza todas as entradas de `~/.co/subscriptions.txt`. Uma atualização concilia as instalações que pertencem ao co sub com a publicação assinada atual, inclusive as skills retiradas.

### co sub sync <0xaddress>: sincronizar um publicador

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

Executar de novo atualiza. Depois que um publicador está em `subscriptions.txt`, o alias local fixado serve como atalho: `co sub sync changxing`. `--relay <url>` substitui o relay configurado. Um arquivo ou diretório do usuário que entre em conflito é preservado e informado.

### co sub: sincronizar todas as inscrições

```bash
co sub
```

Percorre `~/.co/subscriptions.txt` e sincroniza cada publicador de novo, em ordem. Se um deles estiver inacessível, o comando para nessa falha (parar no primeiro erro é intencional).

### co sub list: somente a visão local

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

Não faz chamadas de rede. A primeira contagem é a dos nomes no perfil assinado; a segunda, a dos conteúdos disponíveis localmente. As contagens de instalação refletem os agentes de código detectados.

### co sub remove <alias|0xaddress>

```bash
co sub remove changxing
```

O inverso de sync: tira a linha de `subscriptions.txt`, remove os links e as cópias que o co sub criou em cada ferramenta e exclui `~/.co/subs/<alias>/`. Caminhos do usuário com um nome igual não são tocados.

## Endereço ou alias

**A primeira inscrição exige um endereço 0x.** Aliases podem mudar: um publicador pode trocar o dele, o relay poderia entregar o agente errado sob um nome conhecido, e quem se inscreveu não teria como descobrir depois. Inscrever-se pelo alias abriria uma brecha para ataques MITM.

Depois que você se inscreve pelo endereço, o alias local fica fixado ao lado dele. Se o publicador mudar de nome mais tarde, seus caminhos de instalação não mudam. O alias fixado serve para atualizar; um alias novo que não está em `subscriptions.txt` exige o endereço completo.

`~/.co/subscriptions.txt` é texto simples. Deixe que `co sub sync` e `co sub remove` o mantenham, junto com o espelho e o estado de revisão autenticado:

```
# ~/.co/subscriptions.txt — agents you follow
# Format: <address> <alias>
0xcd92510bb6cc090374ecc345ef8c19b9d3797624fd1fbf7e078a9372fc31bdc1 changxing
0xabc...                                                           alice
```

## Limites atuais

- **O publicador precisa assinar.** Quem se inscreve verifica a assinatura profile-v2 do publicador, o conteúdo e os arquivos complementares antes de gravá-los. Um relay antigo que omite os bytes assinados dos arquivos faz a sincronização falhar.
- **Sem verificação leve de versão.** Cada sincronização baixa de novo o perfil completo e o conteúdo de todas as skills, mesmo que nada tenha mudado. Um futuro endpoint `profile-head` no relay vai permitir pular os publicadores sem mudanças; a interface da CLI não vai mudar.

### Veja também

- [co setup](/cli/setup): o lado do publicador, para configurar a identidade em ~/.co/ e a biblioteca de skills
- [co skills](/cli/skills): descubra e importe skills que você mesmo escreveu
- [Rede multiagente](/connect): a visão mais ampla de relay, host e connect
