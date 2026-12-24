---
title: "CLI do Obsidian: listar, ler e buscar notas (co obsidian) | ConnectOnion"
description: "Uma CLI do Obsidian que funciona offline. Liste cofres, leia e busque notas e crie ou acrescente texto com uma prévia. Boa para o Claude Code e o Codex."
heading: "CLI do Obsidian (`co obsidian`)"
source: "ddb0e7655b2a"
anchors: ["choose-what-may-be-read","changed-notes-and-live-source-reads","create-or-append-a-note"]
---

O `co obsidian` descobre os cofres locais e lista, lê e busca notas em Markdown nas pastas selecionadas. `create` e `append` acrescentam gravações explícitas e vinculadas a uma prévia. Os comandos funcionam offline, sem um modelo. Execute-o sem subcomando para listar todos os cofres registrados no Obsidian, inclusive os indisponíveis. `co obsidian --help` mostra o resumo dos comandos sem ler o registro nem nenhuma nota.

Execute `co copy co-obsidian` no projeto de um agente para instalar a skill de uso opcional, que explica como escolher o comando e se recuperar de erros. Execute `co obsidian <command> --help` para ver opções e exemplos.

## Escolha o que pode ser lido

Todos os exemplos usam marcadores e texto sintético. Substitua-os por um cofre que você autorizou e por uma pasta relativa a ele. Descobrir um cofre não dá permissão para lê-lo inteiro. Os nomes precisam ser únicos; os caminhos eliminam a ambiguidade dos nomes.

```sh
co obsidian
co obsidian vaults
co obsidian vaults --json
co obsidian ls --vault 1
co obsidian ls --vault Personal --folder 1
co obsidian read 1
co obsidian ls --vault "<vault-path>" --folder "<folder>" --ids
co obsidian read "<folder>/<note>.md" --vault "<vault-path>" --folder "<folder>"
co obsidian search "<terms>" --vault "<vault-path>" --folder "<folder>" --json
```

Tanto `co obsidian` quanto `co obsidian vaults` listam todos os cofres registrados, com nome, caminho, disponibilidade e se estão abertos. Eles leem o registro de cofres sem abrir nem alterar notas. A saída numerada salva as referências dos cofres fora do cofre por 15 minutos; `co obsidian vaults --json` não as salva. `Next` sugere um comando para o primeiro cofre disponível, com o número da linha dele, se foi salvo, ou o caminho, se não foi. Um nome ou caminho de cofre único também serve para `--vault`. `available` significa que o caminho registrado existe como diretório; os comandos de notas verificam as permissões de leitura. `open` / `not open` é o estado do app registrado pelo Obsidian; a CLI ainda consegue ler um cofre fechado. Uma lista vazia é um resultado bem-sucedido. Abra um cofre no Obsidian para registrá-lo ou passe um caminho autorizado diretamente em `--vault`. As falhas do registro informam um erro e um comando de recuperação, em vez de fingir que a lista está vazia.

Sem `--folder`, `ls` mostra as pastas imediatas e os nomes dos arquivos Markdown na raiz do cofre, sem abrir as notas. `Next` sugere um comando para a primeira pasta listada. As pastas com ponto no início do nome aparecem depois das outras. Se a pasta selecionada estiver vazia, `Next` volta à lista de pastas do cofre. `ls` usa a lista de cofres mais recente e a lista de pastas mais recente do cofre escolhido. As linhas duram 15 minutos. Liste de novo quando uma linha expirar. Use `./1` para uma pasta que se chama literalmente `1`. As primeiras 500 entradas de uma lista de cofres ou de pastas têm atalhos por número de linha. Qualquer entrada pode ser selecionada pelo caminho.

Repita `--folder` para selecionar várias pastas. `.` seleciona deliberadamente o cofre inteiro. `.obsidian`, `.trash`, `.git`, os links simbólicos e os caminhos que saem do cofre continuam excluídos. Não amplie a seleção de um usuário para contornar uma falha. Os comandos de notas com escopo indexam e resolvem links somente dentro das pastas selecionadas. Quando um link não tem destino nessas pastas, `read --json` deixa o `resolved_path` dele como `null`.

A navegação, a leitura de notas e as linhas em cache mantêm os mesmos caminhos validados de cofre e pasta. Se um diretório acima for redirecionado depois da seleção, o comando recusa o local alterado, em vez de ler as notas de outro cofre. Liste de novo depois de mover um cofre de propósito.

Com uma pasta selecionada, `ls` mostra por padrão as 20 notas modificadas mais recentemente. Use `-n` para mostrar até 250 notas. As linhas numeradas mostram os nomes dos arquivos e acrescentam um caminho pai que diferencia os nomes repetidos. Use `--ids` para ver os caminhos completos relativos ao cofre. `search` compara todos os termos com o título, o corpo, as tags, as propriedades e os links; frases entre aspas na consulta ficam juntas. Ele não tem as flags `--tag` nem `--property`. Busque os candidatos e depois use `read --json` para inspecionar o front matter, as tags e os links resolvidos antes de afirmar que um campo corresponde. No terminal, cada resultado agrupa o título, o caminho relativo, o horário de modificação em UTC, os campos correspondentes e um trecho.

Em um terminal, `read` mostra o título e o caminho relativo ao cofre e, em seguida, as propriedades e o Markdown formatado. Use `--raw` para ver o Markdown original. Quando o stdout vai para um pipe ou é redirecionado, recebe o Markdown original por padrão. `--json` devolve o registro completo da nota. `Next` mostra um comando de busca em uma linha própria no stderr, com as mesmas pastas e, quando possível, um nome de cofre registrado único. Ler o arquivo diretamente basta para obter o texto bruto de um arquivo já autorizado. Use a análise de metadados da CLI para perguntas estruturadas sobre o Obsidian. Nenhum dos dois métodos permite ampliar o escopo.

As listas de notas salvam os números de linha por 15 minutos fora do cofre. `co obsidian read 1` usa a lista de notas mais recente e o escopo salvo dela. Obtenha os números das notas com `ls --folder` ou `search`. Copie o comando de leitura sugerido ou passe `--listing <id>` para usar uma lista específica. Se você informar `--vault` com o número de uma nota, inclua também `--folder`. As flags de escopo explícitas precisam corresponder ao cofre e às pastas originais. As linhas de cofres e pastas valem para `ls`. Em scripts, use caminhos explícitos. O JSON não altera o cache de linhas e imprime `Next` no stderr. Sem uma pasta, `ls --json` devolve `vault`, `folders` e os nomes de arquivo em `notes`. Os exemplos da ajuda usam `Personal` como nome de cofre e `Course` como nome de pasta. Troque esses nomes pelo escopo que você selecionou. Os exemplos sem `--vault` supõem um único cofre disponível ou uma lista de notas salva. Se um exemplo com pasta encontrar vários cofres, acrescente `--vault` com o nome ou o caminho que você escolheu.

## Notas alteradas e leitura ao vivo da fonte

Dois outros comandos somente leitura expõem os mesmos campos de primeiro nível da CLI de fonte do Asana. Eles funcionam offline e não gravam arquivos: nada de textos salvos, snapshots, cursor, cache de listagem ou registro de fontes.

```sh
co obsidian changes --since 2026-11-20T00:00:00Z --vault Personal --folder Course --json
co obsidian show "<id-from-changes>" --vault Personal --folder Course --json
co obsidian show Course/Note.md --vault Personal --folder Course --json
```

Use os **caminhos** autorizados do cofre e da pasta nas duas chamadas; repita `--folder` para várias pastas desse cofre. Uma pasta é obrigatória mesmo que só um cofre esteja disponível. `.` é uma seleção deliberada do cofre inteiro, nunca uma alternativa diante de um erro. Esses comandos não usam números de linha temporários.

Para uma referência manual mais curta, `show` também aceita o `path` relativo ao cofre que `changes` imprime, como `Course/Note.md`. Ponha entre aspas os caminhos com espaços. Comece um caminho com `./` se ele iniciar com um hífen ou parecer um ID ou uma citação. O próximo comando impresso usa `./` mais esse caminho na saída para pessoas e o ID estável na saída JSON. As duas formas leem um único arquivo pelas mesmas verificações de pasta e devolvem o mesmo `id` estável; nenhum cache de linhas é necessário. As citações salvas continuam usando esse ID com o vínculo ao cofre, não um caminho nem um número de linha.

`changes` devolve `{"since": "…", "until": "…", "items": […]}`. Cada item tem `id`, `title`, `time`, `path`, `folder` e `link`. Ele examina somente nomes de arquivo e horários de modificação; não abre o corpo de nenhum Markdown. Os itens são ordenados do mais antigo para o mais recente, com o caminho relativo como desempate. Pastas sobrepostas não duplicam itens. Uma varredura que falha devolve um erro, nunca um JSON parcial.

`--since` precisa incluir um fuso horário e não pode estar no futuro. `until` é registrado antes da varredura da fonte. Os dois limites são inclusivos, então quem chama pode repetir com segurança um item do limite. Depois de processar com sucesso o resultado inteiro, quem chama pode guardar `until` para a próxima leitura e eliminar duplicatas por `id` e `time`. Esses comandos não salvam esse cursor. Arquivos editados depois de `until` ficam para uma chamada posterior. Arquivos com horário no futuro esperam até que o relógio os alcance. Edições feitas sem mudar o mtime, como as de algumas importações ou restaurações, não podem ser detectadas de forma confiável; repita uma varredura mais ampla quando esses arquivos precisarem ser reconsiderados. Isto é uma varredura do sistema de arquivos, não um log completo de eventos. Arquivos excluídos não aparecem e não deixam nenhum registro de exclusão.

`show --json` devolve `id`, `title`, `text`, `author`, `time` e `link`, além de `path`, `folder`, `properties`, `tags` e `links`. `text` é o Markdown atual completo, inclusive o front matter e as quebras de linha originais. `title` é o nome do arquivo sem `.md`. `author` é a propriedade `author`, quando ela é um texto não vazio, e null nos demais casos; outros formatos de autor ficam em `properties`. Ele não comprova a identidade do dono da conta. As tags incluem as do front matter e as que estão no texto. Os links mantêm destinos e aliases, mas não são resolvidos: notas vinculadas, conteúdo incorporado e anexos nunca são lidos. `show` lê somente a nota selecionada, então outra nota com YAML quebrado não impede essa leitura.

O ID é um SHA-256 do caminho canônico do cofre, dois-pontos e o caminho da nota relativo ao cofre com codificação percentual (as barras continuam literais). Ele permanece estável quando o conteúdo é editado. Não é um hash do conteúdo nem um token de acesso. Mover o cofre ou renomear uma nota muda o ID; substituir um arquivo no mesmo caminho o mantém. Não deduza um histórico de renomeações a partir desse ID. Uma citação ao vivo é `obsidian:<id>`: remova esse prefixo inicial da fonte antes de chamar `show` e passe separadamente o escopo aprovado que você salvou. Uma citação antiga lê o arquivo atual. Um arquivo ausente, movido, inacessível ou fora do escopo falha de forma clara; não há uma cópia histórica como alternativa. Comparar o horário devolvido com o horário citado originalmente pode indicar uma mudança, dentro das limitações do mtime descritas acima.

`link` usa o [URI de abertura por caminho](https://help.obsidian.md/Extending+Obsidian/Obsidian+URI) do Obsidian, com o caminho absoluto codificado. Devolvê-lo não abre o Obsidian nem dá acesso a outro escopo. O JSON vai para o stdout; os comandos seguintes e os erros vão para o stderr. O código de saída 0 significa sucesso (inclusive uma lista de mudanças vazia), 1 significa que a fonte não pôde ser lida por completo, e 2 significa entrada ou escopo inválido.

Esses comandos fornecem ao REM a CLI de fonte do Obsidian. Quem chama do lado do REM passa o escopo aprovado pelo usuário, controla o próprio cursor e lida com as fontes indisponíveis. A coleta noturna, o encaminhamento das citações ao vivo e a auditoria de ponta a ponta fazem parte da integração do REM.

## Crie uma nota ou acrescente texto a ela

Use uma pasta existente e selecionada e um caminho `.md` relativo ao cofre. Veja a prévia primeiro:

```sh
co obsidian create Course/Plan.md --vault Personal --folder Course --content 'Draft plan'
co obsidian append Course/Plan.md --vault Personal --folder Course --content 'Review complete'
```

Cada comando imprime o caminho selecionado, as contagens de bytes, o texto proposto e um comando `Next` que contém `--yes --expect <hash>`. Revise a prévia e copie esse comando sem alterações para gravar. `--yes` sozinho é recusado. O hash vincula a operação, o cofre canônico, as pastas selecionadas, a identidade do diretório pai, o caminho de destino, o texto de entrada e a versão original do arquivo. Mudar qualquer um deles exige uma nova prévia. O token de um append não pode ser reutilizado depois de um append não vazio bem-sucedido.

`create` nunca sobrescreve um arquivo existente e nunca cria diretórios pai. Um conteúdo vazio pode criar uma nota vazia. `append` exige uma nota existente, que seja um arquivo comum, gravável e em UTF-8; ele preserva os bytes e o front matter originais. Se necessário, insere uma quebra de linha antes do texto acrescentado (CRLF quando a nota a usa; LF nos demais casos). Um append com conteúdo vazio não faz nada. Links simbólicos, destinos de append com links físicos, diretórios excluídos e caminhos fora da seleção são recusados.

Depois de `ls --folder` ou `search`, `co obsidian append 1 --content 'Review complete'` pode mostrar a prévia para uma linha de nota no escopo salvo dela. O comando de confirmação usa um cofre, uma pasta e um caminho de nota explícitos. Um número de linha com `--yes` é recusado; renove as linhas expiradas em vez de adivinhar o destino delas.

Cada prévia ou gravação confirmada usa o cofre e as pastas validados para esse comando. Se a validação detectar um caminho redirecionado, escolha o caminho de novo e gere uma nova prévia.

Para um conteúdo de várias linhas, envie a entrada em UTF-8 por um pipe. Um terminal com `--content -` e sem pipe é recusado, em vez de ficar esperando que você digite:

```sh
printf '# Plan\n\nReview complete.\n' | co obsidian create Course/Plan.md --vault Personal --folder Course --content -
```

Envie pelo pipe exatamente os mesmos bytes ao comando de confirmação impresso. `--json` devolve no stdout uma prévia ou um resultado estruturado e põe os comandos de recuperação e os próximos comandos no stderr. A prévia não cria um arquivo, um diretório, um recibo nem um cache de gravação. O conteúdo proposto está incluído na prévia; revise-o antes de compartilhar a saída.

Salvar notas só é suportado no macOS e no Linux. As plataformas não suportadas recusam a gravação; o comportamento de gravação no Windows não está implementado. Um arquivo preparatório é descarregado no disco antes da publicação. A criação publica sem substituir um nome existente. O append substitui o destino pelo novo arquivo completo e mantém os bits de permissão; a identidade do inode, o dono, os atributos estendidos e as ACLs não são preservados nessa substituição. Não use append quando esses metadados precisarem ser mantidos. Um lock de diretório não bloqueante põe em série as gravações desta CLI, e o conteúdo e o escopo originais são conferidos de novo antes da publicação. Pause outros editores ou ferramentas de sincronização enquanto confirma, porque eles ainda podem gravar no arquivo e causar perda de alterações. Isto não é uma transação do sistema de arquivos contra qualquer programa externo que grave nele. Depois de uma gravação interrompida ou que falhou, leia o destino antes de tentar de novo.

O código de saída 0 significa que a prévia, a gravação ou a operação sem efeito terminou. O código de saída 1 cobre arquivos indisponíveis, falhas de gravação e prévias desatualizadas. O código de saída 2 cobre argumentos inválidos, confirmação ausente ou caminhos inseguros. A recuperação permanece dentro do escopo selecionado.
