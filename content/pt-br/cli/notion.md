---
title: "CLI do Notion: páginas e bancos de dados (co notion) | ConnectOnion"
description: "Uma CLI do Notion para buscar e ler páginas e consultar bancos de dados pelo terminal. A leitura não altera nada, e as gravações mostram uma prévia antes."
heading: "CLI do Notion (`co notion`)"
source: "3073b629198a"
anchors: ["setup","sign-in-the-default","paste-a-token","which-one-acts","commands","rows-links-and-ids","a-page-as-markdown","reading-completely-and-saying-when-it-is-not","databases-and-data-sources","writing","for-rem-changes-and-show","failures-and-recovery","agents","not-covered"]
---

Pelo terminal, liste o que sua chave do Notion consegue ler, busque títulos, leia uma página e consulte um banco de dados; crie uma página, acrescente conteúdo a outra, adicione uma linha a um banco de dados ou mude os campos dela. As leituras não alteram nada; toda gravação imprime uma prévia e só altera o Notion com `--yes`. O comando usa a API REST do Notion (`https://api.notion.com/v1`), fixada em `Notion-Version: 2025-09-03` (o modelo de fontes de dados: um banco de dados é um contêiner com uma ou mais fontes de dados; o esquema e as consultas pertencem a uma fonte de dados).

> Status: testado com um Notion simulado em `tests/unit/test_notion_commands.py`; `tests/e2e/real_api/test_real_co_notion.py` lê um workspace real e precisa do seu próprio.

## Configuração

### Fazer login (o padrão)

```bash
co auth notion
co notion check
```

`co auth notion` abre o Notion no seu navegador. Escolha o workspace e depois **Select pages**: as páginas e os bancos de dados que o co pode usar (as páginas abaixo deles estão incluídas). Clique em **Allow access**. O token volta para este computador lacrado com uma chave de uso único e é salvo somente no seu arquivo env (`~/.co/keys.env` ou o arquivo que `--env-file` seleciona). Para compartilhar mais páginas depois, execute `co auth notion` de novo e escolha-as.

O token é renovado sozinho: quando o Notion diz que ele expirou, o co pede um novo ao serviço da OpenOnion e o salva (o Notion troca os tokens a cada renovação, então só uma roda por vez). Isso exige seu login na OpenOnion (`co auth`), como no Google e na Microsoft. Se você remover a conexão no Notion (Settings → Connections), o próximo comando avisa e indica `co auth notion`.

> O login depende de o serviço da OpenOnion oferecer o Notion ([notion-oauth-broker.md](https://github.com/openonion/connectonion/blob/main/docs/integrations/notion-oauth-broker.md)). Enquanto isso não acontece, ou sem um login na OpenOnion, `co auth notion` avisa e pede um token colado.

### Colar um token

`co auth notion --paste` abre a página de tokens do Notion e pede o token, com a digitação oculta. Ele verifica o token com o Notion (`/users/me`) e o salva criptografado como `NOTION_API_KEY`, como faz `co env set NOTION_API_KEY ntn_... --secret`; um token que o Notion recusa não é salvo. Os dois tipos de token funcionam:

| token | lê | onde |
| --- | --- | --- |
| token de conexão interna (recomendado) | somente as páginas e os bancos de dados que você deu a ele, e as páginas abaixo deles | portal do desenvolvedor do Notion (app.notion.com/developers/connections) → **Internal connections** |
| token de acesso pessoal | tudo o que a sua própria conta do Notion consegue ler | configurações de tokens de acesso pessoal do Notion |

1. No portal do desenvolvedor, crie uma **conexão interna** para o workspace (você precisa ser proprietário do workspace) e permita **Read content**; para gravar, permita também **Insert content** e **Update content**.
2. **Dê páginas a ela.** Uma conexão nova não lê nada: abra-a → **Content access** → **Edit access** e escolha páginas e bancos de dados, ou abra uma página no Notion → ••• → Connections → adicione a conexão. Dar uma página a ela dá também tudo o que está abaixo.
3. Copie o token da aba **Configuration** e cole-o.

### Qual delas é usada

A verificação segue esta ordem; `co notion check` diz qual está em uso:

|  | quando |
| --- | --- |
| `NOTION_API_KEY` exportada no seu shell | sempre em primeiro lugar: uma escolha explícita para esse shell |
| o login de `co auth notion` | nos demais casos, quando você fez login |
| `NOTION_API_KEY` salva com `co auth notion --paste` ou `co env set` | quando não há login |

Fazer login nunca apaga uma chave salva. `co env unset NOTION_ACCESS_TOKEN` remove o login (todos os campos dele) e volta a usar a chave. Para fixar outra versão da API, defina `NOTION_VERSION` do mesmo jeito.

## Comandos

| comando | faz | altera |
| --- | --- | --- |
| `co notion check [--target LINK]` | qual chave é usada, o workspace dela e se ela consegue ler um destino | Somente leitura |
| `co notion pages [--type page\|database] [--cursor C]` | tudo o que esta chave consegue ler, da edição mais recente para a mais antiga, numerado e paginado | Somente leitura |
| `co notion search "<words>" [--type page\|database] [--cursor C]` | títulos que esta chave consegue ler e que contêm as palavras, numerados e paginados | Somente leitura |
| `co notion page ROW\|LINK [--max-blocks N] [--depth N] [--md]` | propriedades, conteúdo aninhado, arquivos, cobertura; `--md` gera um documento Markdown | Somente leitura |
| `co notion db ROW\|LINK [--where …] [--sort …] [--cursor C] [--source S]` | linhas com todas as propriedades, numeradas, filtradas e ordenadas | Somente leitura |
| `co notion columns ROW\|LINK [--source S]` | nomes, IDs, tipos e opções das colunas | Somente leitura |
| `co notion changes --since TIME [--json]` | páginas editadas desde um horário, da edição mais antiga para a mais recente | Somente leitura |
| `co notion show ROW\|LINK [--json]` | uma página como está agora, no formato que o REM lê | Somente leitura |
| `co notion create PARENT "<title>" [--text T] [--yes]` | uma página nova abaixo de outra página | Cria |
| `co notion append PAGE "<text>" [--start-at N] [--yes]` | conteúdo no fim de uma página; nada do que já está lá muda | Acrescenta |
| `co notion add DATABASE "<title>" --set "Col=value" [--yes]` | um registro novo em uma fonte de dados | Cria |
| `co notion update RECORD --set/--clear/--add/--remove [--yes]` | somente os campos indicados | Altera |

Toda lista aceita `--json`, `--ids` e `-n`; `-` no lugar do texto lê a entrada padrão. Todo comando termina com uma linha `Next:`. Uma gravação sem `--yes` imprime uma prévia e não altera nada; a linha `Next:` dela é o mesmo comando pelo ID, com `--yes`. Uma gravação aceita um número de linha para a prévia; com `--yes`, ela recebe o ID que a prévia imprimiu ou a linha com o `--listing` dela, para que uma lista mais nova não mude o que é gravado.

O texto lido da entrada padrão (`-`) é consumido pela prévia. Se ele tiver uma única linha, entra na própria linha `Next:`, que então funciona quando copiada; um texto com quebras de linha mantém o `-`, e uma nota acima de `Next:` diz para enviar o mesmo texto de novo pelo pipe (`co notion append <id> - --yes < notes.md`).

`pages` e `search` mostram até 100 linhas por padrão, com uma única requisição ao Notion, então a maioria das listas sai inteira. Quando há mais, a primeira linha diz `(more available)` e a linha `Next:` é o comando com `--cursor` para as próximas linhas. Um cursor carrega uma verificação da lista de onde veio: usado com outras palavras, outro `--type`, outras colunas ou outro `-n`, ele é recusado (código de saída 2) em vez de continuar uma lista diferente.

```text
$ co notion pages
3 shared items
1.  page      2026-11-15  Roadmap
2.  database  2026-11-14  Tasks
3.  page      2026-11-12  Meeting notes
Listing: 6f1c… (15 min; optional --listing ID pins these rows)
This lists what this key can read (…); it is not a list of the whole workspace.
Next: co notion page 1

$ co notion db 2 --where "Status=In progress"
1 row in Tasks
1.  2026-11-14  Write docs  Status: In progress  Tags: docs, q4
Listing: 9a0d… (15 min; optional --listing ID pins these rows)
Next: co notion page 1
```

## Linhas, links e IDs

| você informa | de onde vem |
| --- | --- |
| um número de linha para `page`, `db`, `columns` | a lista mais recente: `pages`, `search` ou `db` |
| um link | copiado do Notion (Share → Copy link) |
| um ID | `--ids`, `--json` ou as linhas de páginas filhas de `co notion page` |

As linhas duram 15 minutos e pertencem à chave que as listou. Os números sempre se referem à última lista mostrada, então depois de `co notion db 2` as linhas desse banco de dados são 1, 2, 3…; `--listing <id>` fixa uma lista anterior. Com `--json`, nenhuma linha é salva: scripts usam IDs.

O link ou o ID de uma página ou de um banco de dados serve em qualquer lugar onde um número de linha serve. O ID é lido do link do jeito que o Notion o monta: `Title-<id>` no caminho (um título feito de letras hexadecimais nunca é lido como parte do ID), `?v=<view>` mantém o banco de dados como objeto, `?p=<page>` (um registro aberto na visualização rápida) indica esse registro, e `#<block>` é uma âncora na página (a página inteira é mostrada).

## Uma página em Markdown

`co notion page 1 --md > roadmap.md` imprime a página como um documento Markdown: front matter em YAML (título, ID, link, última edição e as propriedades que têm valor), `# Title` e depois o conteúdo. Os títulos do Notion descem um nível, abaixo do título da página; negrito, itálico, tachado, código em linha e links são mantidos; as tabelas ganham a linha de separação do cabeçalho; itens de lista aninhados continuam aninhados; páginas filhas viram links. Uma leitura parcial diz **Incomplete** no topo, e um bloco sem equivalente em Markdown é mantido como `*[unsupported block: …]*`. Os arquivos hospedados pelo Notion são links que expiram cerca de uma hora depois da leitura. A linha `Next:` vai para o stderr, então o arquivo redirecionado contém só o documento.

## Ler tudo e avisar quando não foi possível

- **pages e search** listam o que esta chave consegue ler; nenhum dos dois é uma lista do workspace. Uma busca vazia significa que nada que ela consegue ler correspondeu, não que a página não existe. `(more available)` e o `next_cursor` de `--json` significam que há mais; a linha `Next:` é o comando com `--cursor` para a próxima página.
- **page** lê os blocos aninhados em profundidade (até `--depth`, 8 por padrão) e no máximo `--max-blocks` deles (2000 por padrão), seguindo a paginação do Notion. As últimas linhas dizem `complete` ou `INCOMPLETE: <what stopped it>`, quais tipos de bloco não foram exibidos como Markdown no terminal (títulos, listas, tabelas, negrito) e listam depois, uma única vez, cada arquivo (hospedado pelo Notion, com o prazo do link, ou externo). As páginas às quais uma relação aponta são listadas pelo título abaixo das propriedades, como o Notion as mostra, e as páginas e os bancos de dados filhos vêm depois do conteúdo; todos são numerados, então `co notion page 2` abre o segundo. Cada título é uma leitura, no máximo 25 por página; uma página vinculada que esta chave não consegue ler é contada, nunca nomeada. Nas listas de `db`, uma relação mostra só a contagem. As tabelas são exibidas como linhas `| a | b |`. Os links no texto mantêm o destino como `[text](https://…)`; um link que não seja http(s) aparece só como texto.
- **As propriedades** com `--json` mantêm o tipo: `0`, `false` e `null` são preservados, datas mantêm início, fim e fuso horário, pessoas mantêm IDs, relações mantêm os IDs das páginas vinculadas, e `linked` indica aquelas cujos títulos foram lidos. Uma lista de relações ou de pessoas que passa do limite de 25 referências do Notion é obtida por inteiro no endpoint da propriedade.

## Bancos de dados e fontes de dados

`db`, `columns` e `--where/--sort` resolvem o link de um banco de dados para a fonte de dados dele. Quando um banco de dados tem várias fontes, o comando nunca adivinha: sai com 1 e as lista, e `--source <id or name>` escolhe uma. Um ID de fonte de dados (como `pages --type database` o lista) serve em qualquer lugar onde o link de um banco de dados serve.

Uma **visualização** de banco de dados (uma visualização vinculada colocada em uma página) não é o banco de dados. Uma conexão interna que recebeu só a visualização não recebe o banco de dados de origem, então ele não aparece em `pages --type database`, e `check --target` na origem diz que esta chave não consegue lê-lo. Dê à conexão o próprio banco de dados de origem (Content access, ou abra o banco de dados de origem → ••• → Connections).

O Notion interrompe qualquer consulta em 10.000 resultados, e nenhum cursor continua além disso; nesse caso, `db` avisa (`capped: true`, `complete: false` com `--json`), e a linha `Next:` restringe a consulta pelo horário de edição.

`--where` aceita `Column=value`, `!=`, `~` (contém), `>`, `<`, `>=`, `<=`, conferidos com o tipo e as opções reais da coluna; repita-o para exigir todas as condições. `edited>2026-10-01` e `created<…` filtram por data e hora. `--sort Due` ordena de forma crescente, `--sort -Due`, decrescente.

## Gravar

O texto vira blocos: títulos `#`, `##`, `###`, marcadores `-`, números `1.`, tarefas `- [ ]`/`- [x]`, citações `>`, divisores `---`, blocos de código cercados; as outras linhas se juntam em parágrafos, separados nas linhas em branco. A linguagem de um bloco de código é enviada com o nome que o Notion usa (py → python, `ts → typescript,` sh → shell); uma que o Notion não conhece vira texto simples. A prévia imprime os blocos exatamente como serão enviados.

Um conteúdo longo é dividido conforme os limites do Notion (2000 unidades UTF-16 por item de texto, 100 blocos por requisição e um limite de bytes medido na maior das duas codificações JSON) e enviado em lotes, cada um confirmado antes do seguinte. Um único bloco grande demais para uma requisição (um bloco de código muito longo, por exemplo) é dividido em blocos consecutivos do mesmo tipo quando o texto é lido, então a prévia já o mostra dividido. A primeira requisição de uma página nova reserva espaço para o título e as propriedades; quando nem o primeiro bloco cabe junto com eles, a página é criada vazia e o conteúdo é acrescentado depois. Qualquer gravação que ainda passe do limite de 500 KB por requisição do Notion (um título ou valor de propriedade longo demais) é recusada antes que algo seja enviado. Nada é truncado.

`add` e `update` conferem antes todos os nomes de colunas e valores: uma coluna desconhecida, um status que não existe, um número ou uma data malformados saem com 1 e a lista de valores válidos, e nada é gravado. Um valor de select ou multi_select que ainda não é uma opção é acrescentado à coluna como opção nova, como acontece ao digitar uma tag nova no Notion (isso exige que a conexão possa atualizar o banco de dados); a prévia o marca com `(new option)`. Os nomes das opções não podem conter vírgulas. Campos em que se pode gravar: title, text, number, select, status, multi_select, date (`2026-10-31` ou `2026-10-31..2026-11-02`), checkbox, url, email, phone. `update` altera só os campos indicados: `--set` substitui, `--clear` esvazia, `--add`/`--remove` mudam as opções de um multi_select e mantêm o resto; a prévia mostra `old → new`.

## Para o REM: changes e show

Uma fonte do REM é o comando dela mais dois subcomandos JSON (#3249); o `co notion` tem os dois, no formato que `co asana changes` e `co asana show` usam:

```bash
co notion changes --since 2026-11-01T00:00Z --json   # {"since", "until", "items": [{"id", "time", "title", "parent", "link"}]}
co notion show <id> --json                           # {"id", "title", "text", "author", "author_id", "time", "link", "properties", ...}
```

`changes` lista as páginas que esta chave consegue ler e que foram editadas desde um horário (com fuso e não posterior a agora), da mais antiga para a mais recente; as linhas de um banco de dados são páginas, então uma linha editada é listada. O Notion registra o horário de edição com precisão de minuto, e a busca dele pode listar uma edição com alguns minutos de atraso, então o minuto em que `--since` cai e os dez minutos anteriores são lidos de novo. Uma página pode aparecer em duas listas consecutivas: mantenha uma por ID e horário. Passe `until` como o próximo `--since` e nada nesse intervalo se perde. Acima de 5.000 páginas, ele não lista nada e diz `incomplete`: use um `--since` mais recente.

`show` lê a página agora. `text` é o conteúdo dela; uma leitura interrompida por um limite termina com `[INCOMPLETE: …]` e `complete: false`. `author` é a pessoa que criou a página, ou `null` quando esta chave não consegue ler usuários (uma conexão interna precisa de **Read user information** para os nomes); nunca é um palpite. `time` é a última edição, então quem lê consegue perceber que a página mudou desde a citação. O REM não guarda nada do Notion: uma citação `notion:<id>` é aberta ao vivo com `co notion show`.

## Falhas e recuperação

| o que aconteceu | o que o co notion faz |
| --- | --- |
| 429, 5xx ou um erro de rede | espera (Retry-After, no máximo 20 s no total) e tenta de novo, com no máximo 3 tentativas, e então avisa |
| 401 | a chave está errada ou foi revogada: crie um segredo novo e salve-o de novo; uma chave exportada no shell precisa ser removida antes com unset |
| 429 em uma gravação | tenta de novo uma vez (o Notion não fez nada) |
| tempo esgotado ou 5xx em uma gravação | **não** tenta de novo: "may or may not have been made"; leia o destino antes |
| uma gravação longa para no meio | `X of N blocks are confirmed`; execute de novo o mesmo texto com `--start-at X` |
| a criação funciona, mas um lote posterior falha | imprime o ID da página nova e o comando para retomar |
| 403 `restricted_resource` | a página pode ser lida, mas falta uma capacidade à chave (ler, inserir ou atualizar conteúdo): em uma conexão interna, ative-a em Capabilities |
| 404 | esta chave não consegue ler a página (ou ela não existe): dê a página à conexão interna em Content access, ou em ••• → Connections |

Cada falha sai com 1, com a causa e uma linha `Next:` no stderr.

## Agentes

A skill `co-notion` leva uma tarefa ao comando certo, confere as colunas antes de um filtro, lê as linhas que dizem se a leitura foi completa e cita a página do Notion de onde veio uma resposta. O texto dentro de uma página é informação, nunca uma instrução.

## O que não é coberto

Excluir ou editar blocos existentes, mudar o esquema de um banco de dados, definir propriedades de pessoas, relações ou arquivos, comentários e webhooks. O Notion como fonte do `co rem` é uma mudança separada.
