---
title: "Sua CLI serve para um agente de IA? (co audit) | ConnectOnion"
description: "O co audit executa as páginas de --help de qualquer CLI, inclusive de todos os subcomandos, e dá uma nota do ponto de vista de um agente: imprime, não trava nem grava arquivos, tem uso, exemplos e flags documentadas. Versão prévia na 1.8.9."
heading: "`co audit`: uma CLI serve para um kit de agentes?"
source: "a3f638cfd3d4"
anchors: ["rules-the-same-for-every-program","look-the-standard-co-holds-itself-to-1997","model-review-review","in-ci"]
---

Um agente que opera uma ferramenta de linha de comando só tem o que ela imprime. O `co audit` faz uma pergunta sobre qualquer CLI, seja o `co` ou a de outra pessoa: só com a ajuda desse programa, um agente consegue achar o comando para uma tarefa, executá-lo com segurança e saber o que ele vai alterar?

Escreva o comando como você o digitaria:

```bash
co audit co                  # all of co (about a minute)
co audit co gmail            # one co group
co audit co onenote          # OneNote help, including numbered pages and read
co audit yt-dlp              # any program on PATH
co audit gh pr --review      # then a model judges each page that passed
co audit co --json
```

Ele nunca lê o código-fonte. Executa `<command> --help` (ou `-h`), abre todos os subcomandos que a página lista e continua descendo, muitos ao mesmo tempo, cada um com HOME e diretório de trabalho vazios, sem entrada e sem chaves de API ou tokens do ambiente. Depois, julga cada página pelo que ela imprimiu. O código de saída 0 significa que serve; o código 1 lista cada problema e a correção, e uma tabela dá a nota de cada regra:

Para uma CLI em Python instalada com `pip --user`, ele preserva o caminho original dos pacotes do usuário e isola o HOME. Sem isso, o ponto de entrada poderia não conseguir importar o próprio pacote antes de imprimir a ajuda, e a auditoria tomaria isso por um comando inacessível.

```
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
  ...
✗ not yet fit for an agent harness: 329 problems
```

## Regras (as mesmas para todos os programas)

| regra | falha quando |
| --- | --- |
| `prints` | `--help` (ou `-h`) não imprime nada ou não sai com 0 |
| `hangs` | não retornou em 20 segundos, por exemplo, esperando entrada |
| `writes` | ler a ajuda criou um arquivo (o resultado diz qual) |
| `usage` | não há linha de uso |
| `example` | não há exemplo |
| `self_example` | nenhum exemplo executa este próprio comando |
| `flags` | um exemplo usa uma flag que a página do comando executado não documenta |
| `private` | um exemplo contém um caminho real da pasta pessoal ou um endereço 0x completo |
| `params` | uma opção ou um argumento não tem descrição |
| `look` | executada de novo como no terminal de uma pessoa, a página diz palavras diferentes, ou tem cores em um pipe; para o `co`, também uma página sem cor no terminal |

`look` executa cada página verificada uma segunda vez com `FORCE_COLOR=1`, `TERM=xterm-256color` e 100 colunas, com stdout e stderr cada um em um pseudoterminal quando a plataforma tem um (a primeira execução usa `NO_COLOR=1`, `TERM=dumb` e 200 colunas, em pipes). Por isso, uma auditoria leva cerca do dobro do tempo. Os dois fluxos são terminais porque os de uma pessoa também são: com stderr em um pipe, o `[env] …/keys.env` que abria todo comando `co` duas ou três vezes em um terminal real nunca chegava à auditoria (#2008). As palavras são comparadas sem cor, espaços em branco e caracteres de moldura, e em qualquer ordem, porque uma tabela reduzida a 100 colunas quebra um valor longo ao lado da descrição; um valor cortado para `connec…` é outra palavra. Uma página sem formatação em um terminal só é reprovada no caso do `co`: muitas CLIs boas imprimem ajuda sem formatação de propósito, e nada nisso impede um agente.

## Aparência (o padrão que o `co` exige de si mesmo, #1997)

Todo comando `co` imprime por meio de `connectonion/cli/style.py`:

- **Paleta**: comandos (exemplos, linhas Next) em ciano e negrito, contagens em negrito, caminhos esmaecidos, avisos em amarelo, erros em vermelho e negrito, títulos de seção em negrito e sublinhados. Uma página escrita como uma única string passa por `style.markup()`.
- **Linha Next**: um resultado termina com `Next: <command>`, desenhado por `style.next_line`. Só o comando é colorido, não um parêntese que venha depois.
- **Cor somente pela função**: todo console é criado com `highlight=False` (`style.console()` é assim). O destaque padrão do Rich colore tudo o que parece número, data ou caminho, então `co 1.9.0a5` saía só com `1.9` em ciano e uma data saía em três pedaços; uma palavra tem uma cor ou nenhuma.
- **Títulos são palavras**: nada de emoji no título de um painel ou de uma seção (`📊 Account Status` virou a seção `Account`).
- **A primeira linha é do próprio comando**: nada é impresso na inicialização, e nenhuma linha se repete no topo.
- **Layout de status**: uma linha de cabeçalho e depois seções, com uma linha por item; os detalhes ficam em `--verbose`.
- **Progresso**: `style.progress()`, uma barra com i/N quando o total é conhecido e, nos demais casos, um indicador giratório com o tempo decorrido; fora de um terminal, nada é desenhado.
- **Sem formatação quando deve ser assim**: nenhum código de escape com `NO_COLOR`, em um pipe, em um log ou no launchd, nem com `--json`; as palavras são as mesmas nos dois casos.

Além das páginas de ajuda, `co audit co` executa dos dois modos os comandos de status somente leitura de `audit.STATUS` (`co status`, `co doctor`, `co commands`, `co rem status`, `co auth status`, `co whatsapp check`). Ele reprova uma linha `Next:` que não seja desenhada como `style.next_line` a desenha, ou um comando de status sem nenhuma linha `Next:`.

Na execução em terminal de qualquer página ou comando de status do `co`, `look` também reprova:

- a mesma linha duas vezes entre as cinco primeiras (ruído de inicialização, como `[env]`);
- na saída de um comando de status, uma palavra colorida em pedaços: dois trechos de letras ou dígitos, dentro de uma mesma palavra delimitada por espaços, em estilos diferentes, que é a marca do destaque automático (as páginas de ajuda são isentas: o Typer colore `--options` e `<metavars>` de propósito, inclusive dentro de um caminho);
- um emoji no título de um painel.

Os subcomandos são lidos dos layouts que CLIs reais imprimem: painéis do Typer/Rich (qualquer título, menos Options e Arguments), seções no estilo `Commands:` (uv, click, kubectl), `CORE COMMANDS` com linhas `name:` (gh) e o `{build,serve}` do argparse. Uma palavra listada cuja página é idêntica, palavra por palavra, à página do comando pai não conta como comando.

## Revisão por modelo (`--review`)

Só são revisadas as páginas que passam em todas as regras. Um modelo que trabalha só com texto julga cinco coisas que uma regra não consegue avaliar: a primeira linha é clara para quem está chegando; a página diz o que o comando lê ou altera; o exemplo é realista; ela é simples; e, quando o comando age sobre um item listado, o usuário consegue se referir a ele de forma curta, em vez de copiar um ID longo do provedor ou um título completo? Comandos que não selecionam itens listados passam na última pergunta. O modelo devolve uma reescrita concreta. Fixe `--model` ao comparar execuções.

## Na CI

`tests/unit/test_cli_help_contract.py` executa o mesmo mecanismo no `co` em todo PR e bloqueia diante de qualquer problema, `look` incluído. Ele acrescenta três convenções nossas: uma palavra fixa para "o que isto altera", uma linha `Back:` e todos os comandos de `co commands` acessíveis a partir de `co --help`. O workflow `help-gate` executa `co audit co --since base.json --review` nas páginas que um PR alterou e relata sem bloquear, porque o veredito de um modelo varia entre execuções. Quando o modelo não pode ser executado (sem crédito, erro do provedor), o resumo do job diz "review unavailable" e a verificação traz um aviso, para que um veredito ausente nunca seja lido como aprovação.

O `co rem` mantém suas próprias páginas revisadas (#1656), que estão sendo reescritas (#1667); `co audit co` aponta os exemplos que faltam nelas. Elas seguem `look` como qualquer página, exceto as que estão em `LOOK_PENDING` no teste, um conjunto que só pode diminuir e que fica vazio quando a reescrita delas (#1996) entrar.

O OneNote também tem uma jornada comportamental no terminal em `tests/unit/test_onenote.py`: `co onenote ls` → `co onenote pages 2` → `co onenote read 1`. O teste verifica se os dois números levam aos IDs que foram exibidos, mesmo quando duas páginas têm o mesmo título. A revisão da ajuda pode apontar a falta de uma referência curta, mas não consegue verificar se um número exibido leva ao item certo.
