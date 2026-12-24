---
title: "CLI do YouTube: enviar e editar vídeos (co youtube) | ConnectOnion"
description: "Uma CLI do YouTube para envios, títulos e descrições. Faça login no Google uma vez, veja a prévia de cada envio e confirme. Funciona com o Claude Code e o Codex."
heading: "CLI do YouTube (`co youtube`)"
source: "ab3bd16d5e71"
anchors: ["read-results","confirmed-writes","limits"]
---

Use a YouTube Data API oficial com seu login do Google já salvo, como no `co gmail`. Liste os envios recentes, leia canais e vídeos e veja a prévia de envios ou de edições de metadados. As gravações exigem o digest exato da prévia atual.

```bash
co auth google
co youtube
co youtube --help
co youtube channel @YouTube --json
co youtube list @YouTube -n 20
co youtube video 1 --json
co youtube put clip.mp4 --title "Demo #Shorts" --channel UCxxxxxxxxxxxxxxxxxxxxxx --dry-run --json
co youtube update 1 --title "A clearer title" --dry-run --json
```

Conecte uma vez com `co auth google`. Isso amplia o fluxo OAuth normal do Google com a permissão do YouTube; os comandos seguintes usam o login salvo e renovam os tokens pelo mesmo backend do Gmail. Os tokens nunca são passados como argumentos nem colados a cada comando. As operações do YouTube chamam a API diretamente.

Isso exige o broker oo-api correspondente, com credenciais locais. O login padrão do Google pede o YouTube junto com Gmail, Calendar e Drive; use `--scopes` para restringir o pedido. Os escopos realmente concedidos ficam salvos localmente, não em uma coluna de banco de dados. Se a permissão for negada, expirar ou não existir, reconecte com o comando impresso. A CLI aceita concessões somente leitura para as leituras, mas verifica a permissão de envio e gerenciamento antes de uma gravação confirmada.

O operador precisa ativar a YouTube Data API no projeto OAuth do Google existente e cumprir os requisitos de verificação de apps do Google. A autorização usa a página de consentimento normal do Google; ela não automatiza uma página do YouTube. A aceitação local neste PR usa somente credenciais sintéticas e HTTP simulado.

## Resultados das leituras

`co youtube` sozinho lista os envios recentes do canal autorizado. `list` também aceita um ID de canal, um @handle ou a URL de um canal. Ele percorre a playlist de envios, preserva a ordem, lê os metadados em lotes e limita as requisições a 200 itens e dez páginas da playlist. Não gasta cota de busca.

`video` lê metadados e contagens; não baixa vídeo nem áudio. Ele aceita um ID de 11 caracteres, uma URL watch/Shorts/youtu.be ou um número da última listagem da API. Esse número só é resolvido por `~/.co/youtube_last_list.json`, um arquivo atômico que contém apenas o mapa de números para IDs, com modo 0600. Listas vazias preservam o mapa anterior. Um número ausente ou corrompido falha sem buscar uma lista substituta. Prefira um ID de vídeo completo depois de mudar as concessões; uma atualização confere de novo o dono real.

A saída em TTY usa uma tabela. Listas em um pipe usam, separados por tabulações, o número da linha, o ID completo, o título, a visibilidade e as visualizações. Toda execução termina com um próximo comando literal. `--json` emite um único objeto, que inclui `ok` e `next_command`. As contagens são inteiros ou null, então um valor ausente não pode virar um zero inventado. Vídeos ausentes são “não devolvidos”, sem presumir que foram excluídos ou são privados. A contagem de inscritos é o valor da API, possivelmente arredondado.

## Gravações confirmadas

A prévia de um envio é offline: ela confere se é um arquivo comum, não vazio e com nome de vídeo, calcula o hash dos bytes e inclui o canal pretendido, o título, a descrição, a categoria, a privacidade e a configuração de notificações. Validar a extensão do arquivo não é validar o codec nem a mídia. `--privacy` usa `private` por padrão; as notificações aos inscritos ficam desativadas. Nenhum arquivo é enviado enquanto o plano é montado.

A prévia de uma atualização lê o vídeo selecionado e verifica se o canal do token é dono dele. Ela inclui o snippet antigo, o snippet proposto e o ETag. Só o título e a descrição podem ser alterados; os campos omitidos do snippet são preservados, e a parte de status nunca é enviada.

Depois que o usuário revisa e aprova o plano concreto, execute de novo o mesmo comando com `--confirm <plan.confirmation>`. Não há uma opção geral `--yes`. Mudanças nos bytes do arquivo, nos metadados, no canal ou no ETag invalidam o digest. Um envio confirmado cria um snapshot privado temporário dos bytes exatos e faz uma única requisição retomável, com o progresso por partes no stderr. Ele precisa de espaço em disco para essa cópia. Uma atualização confirmada envia If-Match, para não sobrescrever mudanças simultâneas.

Antes de uma gravação, um recibo local exclusivo em `~/.co/youtube_operations/<digest>.json` consome o plano. Só o digest dele e o estado da tentativa são guardados, nunca o conteúdo nem os tokens. Uma falha, um tempo esgotado ou uma resposta ambígua não libera esse recibo. Inspecione a conta antes de uma nova ação; de propósito, não há nova tentativa automática nem comando para redefinir o recibo. O fato de o servidor aceitar um envio não prova o processamento nem a visibilidade pública. Informe a visibilidade devolvida e “processamento não verificado”.

A estimativa antiga da #261, de 1.600 unidades de cota por envio, está obsoleta. A página oficial atual documenta um limite padrão específico para envios, de 100 chamadas por dia; a atualização de metadados custa 50 unidades. A prévia local não consegue ver a cota restante do projeto. Os envios de projetos não verificados podem ficar restritos a privados. Veja [videos.insert](https://developers.google.com/youtube/v3/docs/videos/insert), [videos.update](https://developers.google.com/youtube/v3/docs/videos/update) e a [proteção de atualizações com ETag](https://developers.google.com/youtube/v3/getting-started#using-etags).

## Limites

Esta versão não inclui busca, estatísticas, legendas, comentários, edição de playlists, exclusão, agendamento nem download de mídia. O TikTok está fora desta versão, que é só do Google, e continua adiado; veja #1426 e a prévia em #1439.

O código de saída 0 significa um resultado de leitura, prévia ou gravação; o código 1, uma falha operacional com a causa sem dados sensíveis e o próximo comando; o código 2, um erro de uso do Typer. O modo de prévia sempre fica explícito na saída. O corpo dos erros do provedor, as URLs e os valores locais dos tokens nunca são impressos.

Cada prévia de gravação imprime um `next_command` completo, com os argumentos exatos e o digest de confirmação. Depois de aprovar esse plano, use o comando impresso. O comando continua visível quando a saída vai para um pipe.
