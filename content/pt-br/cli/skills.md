---
title: "co skills: descubra, importe e vincule skills de agentes | ConnectOnion"
description: "Descubra e importe sua biblioteca de skills, vincule as skills incluídas aos agentes de código e inspecione o índice de comandos que a inicialização mantém."
heading: "co skills: descubra e importe skills"
source: "5e5d0cbfe69b"
anchors: ["quick-start","why","which-tier-travels","commands","co-skills-discover","co-skills-copy-ltnamegt","co-skills-link","co-skills-index","co-skills-manifest","co-skills-list","sources","index-format","how-it-composes","see-also"]
---

Procure arquivos de skill nos seus agentes de código com IA (Claude Code, Codex, Cursor, Kiro) e importe os que quiser para `~/.co/skills/`, para que o ConnectOnion possa usá-los.

Uma skill que pede ao agente para buscar na web pode executar a [CLI de busca na web para agentes de IA](/cli/search).

## Início rápido

```bash
# Scan every known agent skill directory
co skills discover

# Pull a discovered skill into ~/.co/skills/
co skills copy ship-feature

# Or into this project, which is the tier a deploy carries
co skills copy ship-feature --to-project

# See what's already imported
co skills list

# Link ConnectOnion's own skills into Claude Code and Codex
co skills link

# Tell Claude Code and Codex that co exists (co init does this for you)
co skills index
```

Os quatro pontos de entrada da inicialização (`co init`, `co init ./`, `co create`, `co setup`) já vinculam as skills incluídas e atualizam o índice de comandos. Use os comandos avulsos para reparar só uma parte. A biblioteca do usuário fica por padrão em `~/.co/skills/`; um `AGENT_CONFIG_PATH` explícito no processo seleciona outro diretório global para descoberta, importações, manifestos e carregamento em tempo de execução.

## Por quê

As skills que você escreveu para uma ferramenta (por exemplo, o Claude Code) costumam ficar no diretório dessa ferramenta, como `~/.claude/skills/`. `co skills` dá ao ConnectOnion um caminho normal de importação:

- `co ai` carrega as skills do ConnectOnion do projeto e do usuário, de `.co/skills/` e `~/.co/skills/`.
- O plugin `skills`, em tempo de execução, também pode carregar skills do Claude diretamente, mas importá-las para `~/.co/skills/` deixa a publicação e a geração do manifesto consistentes.
- `co setup` executa para você a sequência de descobrir, copiar e gerar o manifesto.

```
~/.claude/skills/<name>/SKILL.md   ─┐
~/.codex/skills/<name>/SKILL.md    ─┤
~/.cursor/rules/<name>.mdc         ─┼─→  co skills discover  →  ~/.co/skills/index.json
~/.kiro/steering/<name>.md         ─┤                              │
~/.co/skills/<name>/SKILL.md       ─┘                              ▼
                                                          co skills copy <name>
                                                                   │
                                                                   ▼
                                                      ~/.co/skills/<name>/SKILL.md
                                                      (now visible to co ai, skills plugin, publishing)
```

Publicar é uma ação separada e explícita: `co announce` lista os metadados das skills do perfil; `publish: true` inclui também o corpo da skill e os arquivos que a acompanham.

## Qual nível viaja

`~/.co/skills/` é a sua biblioteca: todo projeto neste computador pode usar o que está nela, e a biblioteca do usuário fica fora do deploy do projeto. Um deploy leva o `.co/skills/` do **projeto** e nada mais. É isso que a coluna `Deploys` significa:

```
Name           Where     Deploys
ship-feature   user         ✗      in your library, stays here
greet-visitor  project      ✓      in .co/skills/, goes with the deploy
```

`--to-project` copia para o que viaja:

```bash
co skills copy ship-feature --to-project    # → ./.co/skills/ship-feature/
```

Os arquivos da própria skill vão junto (uma skill é um diretório, não um único arquivo markdown), mas `.env*` e chaves privadas nunca viajam, diga o que disser o `.gitignore` da skill.

O `index.json` gerado registra de onde vieram as skills, enquanto `agent.json.skills` registra os metadados de skill de que a publicação precisa.

## Comandos

### `co skills discover`

Percorre todas as raízes de skills conhecidas, interpreta o frontmatter YAML (`name`, `description`), filtra as entradas com namespace de plugin (nomes que contêm `:`) e grava um índice em `~/.co/skills/index.json`.

```bash
co skills discover
```

**Saída:**

```
                Discovered skills (57)
┏━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━┳────────────────────────────┓
┃ Name                  ┃ Source ┃ Description                ┃
┡━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━╇────────────────────────────┩
│ ship-feature          │ claude │ Ship a feature end-to-end… │
│ frontend-test         │ claude │ Use browser agent to test… │
│ tweet                 │ claude │ Post a tweet or thread to… │
│ ship-feature          │ codex  │ Ship a feature end-to-end… │
│ ...                   │        │                            │
└───────────────────────┴────────┴────────────────────────────┘
Index written to /Users/you/.co/skills/index.json
```

**Opções:**

| Opção | Descrição |
| --- | --- |
| `--no-save` | Imprime a tabela, mas não atualiza o `index.json` |
| `--json` | Imprime o JSON bruto do índice em vez de uma tabela |
| `--include-namespaced` | Inclui skills com namespace de plugin (nomes que contêm `:`), filtradas por padrão |

### `co skills copy <name>`

Copia uma skill descoberta do diretório de origem para `~/.co/skills/<name>/`. Se a origem da skill for um diretório (o caso comum no Claude/Codex), todos os arquivos ao lado do `SKILL.md` também são copiados (READMEs, scripts auxiliares etc.).

```bash
co skills copy ship-feature
co skills copy ship-feature x-reply tweet
co skills copy --all                # Copy every discovered skill
co skills copy --all --source claude  # Copy every Claude skill only
co skills copy --all --force        # Refresh all, overwriting existing
```

Quando o mesmo nome de skill existe em várias fontes (por exemplo, você tem `ship-feature` em `~/.claude/skills/` *e* em `~/.codex/skills/`), o comando recusa e pede que você escolha:

```bash
co skills copy ship-feature --source claude
```

Com `--all`, as colisões são resolvidas automaticamente pela **ordem de prioridade de `SOURCES`**: `co-project` > `co-user` > `claude` > `codex` > `cursor` > `kiro`. Cada nome de skill é copiado uma vez, da fonte de maior prioridade em que aparece.

**Opções:**

| Opção | Abreviação | Descrição |
| --- | --- | --- |
| `--all` | `-a` | Copia todas as skills descobertas (sem repetição, pela prioridade das fontes) |
| `--source` | `-s` | Escolhe uma fonte específica: `claude`, `codex`, `cursor`, `kiro`, `co-user`, `co-project` |
| `--force` | `-f` | Sobrescreve as skills existentes no destino |

### `co skills link`

O sentido contrário. `discover`/`copy` **trazem** skills das suas ferramentas de agente; `link` **leva** até elas as skills **incluídas** no ConnectOnion, para que o Claude Code e o Codex possam usar `co browser`, `co gmail`, `co gdrive` e as demais sem que você escreva nada.

```bash
co skills link
co skills link --only co-discord
co skills discover --no-save
```

A skill do Discord também vem com o `co ai`. Use `co copy co-discord` para ter uma cópia no projeto. Por exemplo, uma listagem parcial pode ser assim.

```
                     Linking bundled skills
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┳━━━━━━━━━━━━━━━━┓
┃ Skill                          ┃ claude         ┃ codex          ┃
┡━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━╇━━━━━━━━━━━━━━━━┩
│ browser-workflow-skill-builder │ linked         │ linked         │
│ co-browser                     │ linked         │ already linked │
│ co-discord                     │ linked         │ linked         │
│ co-mail-and-drive              │ linked         │ linked         │
│ install-connectonion           │ linked         │ linked         │
│ ship-feature                   │ already linked │ already linked │
└────────────────────────────────┴────────────────┴────────────────┘
```

Os destinos são `~/.claude/skills/` e `~/.codex/skills/`, mas só para uma ferramenta que esteja instalada: se `~/.codex` não existir, o Codex aparece como `no .codex, skipped` e nada é criado. É seguro executar de novo; é assim que você recebe as skills acrescentadas por uma atualização do ConnectOnion.

**Ele mantém os seus próprios diretórios e os links íntegros para outra fonte.** Se `~/.claude/skills/co-browser/` for um diretório de verdade, e não um link, essa é a sua própria skill com o mesmo nome, e ela não é alterada (aparece como `exists, not ours — skipped`). Links quebrados de uma instalação removida são reparados automaticamente. Passe `--force` para substituir explicitamente um diretório existente ou um link íntegro.

No macOS e no Linux, são links simbólicos, então uma atualização do ConnectOnion atualiza as skills no próprio lugar. No Windows, onde links simbólicos precisam do Developer Mode ou de elevação, os arquivos são copiados. As cópias existentes são mantidas quando você executa de novo; confira-as antes de usar `co skills link --force`, que também substitui os seus próprios diretórios com o mesmo nome.

| Opção | Descrição |
| --- | --- |
| `--only NAME` | Vincula uma única skill incluída, pelo nome exato. Os outros links não mudam. |
| `--force` | Substitui diretórios que são seus (destrutivo) |

### `co skills index`

Uma skill só é carregada quando o agente já desconfia de que precisa dela. Nada dizia ao Codex ou ao Claude Code que o `co` existe, então "o que está aberto no meu quadro do Linear?" ia parar em um navegador. `co skills index` grava uma lista curta, gerada, de todos os comandos `co` de nível superior no arquivo que cada ferramenta lê em toda sessão:

| Ferramenta | Arquivo | Gravado quando |
| --- | --- | --- |
| Codex | `~/.codex/AGENTS.md` | `~/.codex` existe |
| Claude Code | `~/.claude/CLAUDE.md` | `~/.claude` existe |

```bash
co skills index            # write or refresh the block
co skills index --remove   # take it out again
```

O bloco fica entre marcadores que trazem a versão instalada, e nada fora deles é alterado:

```markdown
<!-- co:begin 1.9.2 -->
## ConnectOnion (`co`) — generated by `co init`; refresh: `co skills index`; remove: `co skills index --remove`
- You have `co`, the ConnectOnion CLI. Below is every top-level command.
- For outside services (...), handing work to someone or another machine, or memory: run `co commands` and read `co <cmd> --help` before using a browser or writing a script.
- Don't look for credentials yourself: run the command; if a key is missing, it says how to add it.

co linear — Linear issues from the terminal, with your personal API key: list, read, search, create, update, comment.
...
<!-- co:end -->
```

Ele é gerado a partir da própria CLI: uma linha por comando visível de nível superior, sem os ocultos e os obsoletos, e com os experimentais identificados. Por isso, não pode se afastar do que o `co` realmente tem. Os subcomandos ficam em `co <cmd> --help`. Cerca de 56 linhas, cerca de 1.100 tokens.

Três coisas o mantêm atualizado, todas pela mesma função:

- `co init`, `co init ./`, `co create` e `co setup` o gravam e executam `co skills link`; executar de novo repara o que falta sem substituir os seus próprios diretórios de skills.
- Todo início de agente (`host()`, portanto `co ai` também) o atualiza quando a marca de versão difere da versão instalada, imprimindo uma linha por arquivo alterado. Quando o bloco está atualizado, ele só lê a marca. Um servidor sem `~/.codex` nem `~/.claude` (hosts do `co deploy --to`, Docker, CI) nunca é alterado.
- `co doctor` informa um bloco ausente ou desatualizado em **Skills → Command index**, com `Next: co skills index`.

Um arquivo que o comando criou e que não contém mais nada é excluído por `--remove`; caso contrário, só o bloco sai.

### `co skills manifest`

Monta metadados de skill a partir de um diretório de skills e os mescla em `agent.json["skills"]`. Os fluxos de publicação usam isso em vez de interpretar o frontmatter das skills na hora.

```bash
# Default: scan ~/.co/skills/ → merge into ~/.co/agent.json
co skills manifest

# Scan a different directory
co skills manifest --path ./skills

# Optional standalone JSON export for debugging
co skills manifest -o ./skills-metadata.json

# Merge into a specific agent.json (replaces skills[], strips signature)
co skills manifest --path ./skills -o agent.json

# Print to stdout instead of writing
co skills manifest --stdout
```

**Padrões**:

- `--path` → `~/.co/skills/`
- `--out` → `~/.co/agent.json`

`index.json` e `agent.json` têm finalidades diferentes:

- `index.json`: de onde as skills *vêm* (caminhos de origem em todos os diretórios de agentes); gravado por `discover`
- `agent.json.skills`: o que está *na sua biblioteca*, no formato de que a publicação precisa

Ao mesclar em `agent.json`, os campos `signature` / `signer` anteriores são removidos, porque o conteúdo mudou e precisa ser assinado de novo. Entradas novas usam `publish: false`; a atualização preserva as escolhas de publicação existentes, os metadados extras de cada skill e as entradas mantidas à mão cujo corpo está fora desta biblioteca.

**Formato da saída:**

```json
[
  {"name": "ship-feature", "description": "Ship a feature end-to-end...", "publish": false},
  {"name": "tweet", "description": "Post a tweet or thread to X...", "publish": false}
]
```

**Opções:**

| Opção | Abreviação | Descrição |
| --- | --- | --- |
| `--path` | `-p` | Diretório de skills a examinar (padrão: `~/.co/skills/`) |
| `--out` | `-o` | Arquivo de saída (por padrão, mescla em `~/.co/agent.json`); se não for um `agent.json`, grava um JSON independente |
| `--stdout` |  | Imprime o JSON no stdout em vez de gravar |

### `co skills list`

Lista as skills instaladas no momento em `~/.co/skills/`. É executado por padrão quando você digita `co skills` sem subcomando.

```bash
co skills list
```

## Fontes

| ID da fonte | Raiz | Estrutura |
| --- | --- | --- |
| `co-project` | `./.co/skills/` | `<name>/SKILL.md` |
| `co-user` | `~/.co/skills/` | `<name>/SKILL.md` |
| `claude` | `~/.claude/skills/` | `<name>/SKILL.md` |
| `codex` | `~/.codex/skills/` | `<name>/SKILL.md` |
| `cursor` | `~/.cursor/rules/` | `<name>.mdc` |
| `kiro` | `~/.kiro/steering/` | `<name>.md` |

Raízes que não existem são puladas em silêncio. Para adicionar um agente novo, basta estender a tabela `SOURCES` em `connectonion/cli/commands/skills_commands.py`.

## Formato do índice

`~/.co/skills/index.json`:

```json
{
  "generated_at": "2026-05-13T20:45:00+00:00",
  "sources": ["co-project", "co-user", "claude", "codex", "cursor", "kiro"],
  "skills": [
    {
      "name": "ship-feature",
      "description": "Ship a feature end-to-end — update tests, docs, docs-site, then release to PyPI…",
      "source": "claude",
      "path": "/Users/you/.claude/skills/ship-feature/SKILL.md"
    }
  ]
}
```

O índice é um **cache, não um banco de dados**: ele é gerado de novo a cada execução de `discover`, então as entradas obsoletas somem automaticamente.

## Como tudo se encaixa

```
co skills discover                              ← scan agent dirs → index.json
co skills copy --all                            ← materialize ~/.co/skills/
co skills manifest                              ← merge skill metadata into ~/.co/agent.json
co ai                                           ← auto-loads .co/skills/ and ~/.co/skills/
co setup                                        ← run the full setup sequence
publish workflow                               ← sign + announce ~/.co/agent.json
```

Depois de `co skills copy`, o carregador de skills do `co_ai` (`cli/co_ai/skills/loader.py::discover_skills()`) reconhece a skill automaticamente como uma skill de nível de usuário. O plugin `skills`, em tempo de execução, também verifica `.co/skills/`, `.claude/skills/`, `~/.co/skills/` e `~/.claude/skills/`, em ordem de prioridade.

## Veja também

- [co copy](/cli/copy): copia ferramentas, plugins, skills e prompts integrados (outro comando, ideia parecida)
- [Visão geral das skills](/features/skills): como as skills estendem um agente
- [Plugin de skills](/useful-plugins/skills): descoberta automática em tempo de execução

Na versão prévia 1.9.3rc26, executar a inicialização de novo também atualiza um link simbólico de skill incluída que aponte para um pacote ConnectOnion instalado mais antigo. Os diretórios de skills pessoais e os links fora da estrutura de pacotes instalados são preservados. Campos ausentes do perfil local recebem valores padrão; metadados de skill inválidos são mantidos, com a informação de como repará-los. Os quatro pontos de entrada compartilham esta preparação.
