---
title: "Configuração global ou por projeto com --env-file | ConnectOnion"
description: "Escolha o keys.env global ou um arquivo de projeto explícito com co --env-file. Entenda a prioridade das variáveis do processo e as credenciais de provedor, tratadas por conta inteira."
heading: "Seleção de ambiente (implementação da 1.8.4)"
source: "b98931fd1947"
anchors: ["seeing-and-editing-the-selected-file","auth-refresh-and-identity","migration-from-183","recovery"]
---

Todas as configurações dotenv gerenciadas pelo ConnectOnion usam por padrão o `~/.co/keys.env`, seja qual for o diretório de trabalho. Um `AGENT_CONFIG_PATH` herdado seleciona outro diretório global e o `keys.env` dele. Um arquivo dotenv não pode redirecionar esse caminho. `co init` inicializa a configuração e a identidade globais. Ele recusa `--env-file` com código de saída 2; omita esse seletor na inicialização global.

Execute `co` para ver um guia curto de comandos e exemplos de configuração, ou `co --help` para a lista completa. `co init ./` inicializa um projeto explicitamente.

Use um arquivo de projeto de forma explícita, com a opção **antes** do comando:

```sh
co gmail inbox
co --env-file /path/to/project/.env gmail inbox
co --env-file /path/to/project/.env auth google
co --env-file /path/to/project/.env auth microsoft
co --env-file /path/to/project/.env status
```

O arquivo selecionado substitui o arquivo env global; não se recorre ao global para chaves que faltem. Arquivos selecionados explicitamente que não existam, não possam ser lidos ou estejam malformados falham com código de saída 2 antes de o comando rodar. A exceção é `co env`, que roda com qualquer arquivo selecionado para poder apontar o arquivo ausente ou a linha quebrada. Caminhos relativos partem do diretório de trabalho da invocação. Caminhos absolutos dão a mesma seleção a partir de qualquer diretório.

## Veja e edite o arquivo selecionado

`co env` mostra o que o arquivo selecionado contém, quais valores dele o shell substitui e qual registro de provedor é ignorado porque o processo fornece outro. `co env set KEY VALUE` e `co env unset KEY` editam o arquivo no próprio lugar, sob a mesma trava usada na renovação do provedor. Os campos de conta de provedor são recusados pelo `set` e removidos como um registro inteiro pelo `unset`, então uma edição nunca deixa um registro descrevendo duas contas. Veja [`co env`](env.md).

```sh
co env                                  # global ~/.co/keys.env
co --env-file /path/to/project/.env env # the project file, same selector rule
co env set OPENAI_API_KEY sk-...
```

Um agente hospedado acrescenta uma camada: `host()` (o que `python agent.py` executa) também lê o `.env` do próprio projeto, abaixo do ambiente do processo e acima de `~/.co/keys.env`. É ali que `co create` grava o `CO_INVITE_CODE` do agente. Os comandos `co` em si continuam sem nunca pegar um `.env` do diretório em que são executados. Veja [host()](../network/host.md).

As variáveis herdadas do processo têm prioridade sobre as configurações do arquivo. Para Google e Microsoft, fornecer qualquer variável de token de acesso, token de atualização, expiração, escopo ou e-mail seleciona o **registro inteiro do processo**. Campos ausentes continuam ausentes; eles nunca são emprestados de outra fonte. A inicialização da CLI espera a seleção do arquivo antes de carregar as configurações, então um arquivo global malformado não pode bloquear um arquivo válido selecionado explicitamente. Imports comuns do SDK continuam carregando as configurações globais imediatamente. Um cliente fica ligado ao próprio registro quando é construído. Para usar um ambiente alterado depois, é preciso construir outro cliente.

## Autenticação, renovação e identidade

Os clientes do Google para Gmail, Drive, Calendar e YouTube compartilham o mesmo registro do Google. O Outlook e o Microsoft Calendar compartilham o registro da Microsoft. Os nomes existentes continuam: `<PROVIDER>_ACCESS_TOKEN`, `REFRESH_TOKEN`, `TOKEN_EXPIRES_AT`, `SCOPES`, `EMAIL`. Nenhum segundo armazenamento global é criado.

O consentimento salva um registro completo no arquivo selecionado. A renovação preserva o e-mail, os escopos e o token de atualização quando o provedor os omite. Uma renovação de credenciais herdadas do processo fica na memória; ela não pode sobrescrever um arquivo que contenha outra conta. Use a seleção de arquivo para renovações duradouras.

A renovação em arquivo mantém uma trava entre processos, com tempo limitado, durante a chamada de rede e a gravação atômica. Um processo em espera reutiliza um token válido mais novo se for do mesmo e-mail verificado ou da mesma concessão de renovação. Uma troca de conta falha antes de gravar. Se um registro antigo não tiver nem o e-mail nem o token de atualização correspondente, tente de novo com um cliente novo; o resolvedor não consegue provar que ainda é a mesma conta. As gravações preservam as configurações não relacionadas e, no Unix, usam permissões de arquivo só para o dono.

Nenhum escopo é inventado. Quando faltam metadados de escopo, a própria operação no provedor determina se há permissão; nos diagnósticos, isso aparece como metadados incompletos. Uma renovação bem-sucedida pode recuperar os metadados reais de escopo do provedor. A API continua sendo a autoridade, e uma operação negada sai com código diferente de zero.

A identidade de assinatura padrão também é global. Um `--env-file` explícito usa a identidade no `.co` ao lado do arquivo selecionado, quando existe; caso contrário, usa a identidade global. O `project_identity(co_dir=...)` explícito do SDK continua com suporte. As chaves e os arquivos de projeto existentes são preservados. `co create` e a inicialização explícita de projeto continuam disponíveis.

## Migração da 1.8.3

Os PRs #1381/#1382 implementaram o carregamento canônico **com o projeto em primeiro lugar**. A mudança da 1.8.4 substitui essa política de propósito. `--env-file` é o único seletor da CLI. Não existia comando `co env` antes da 1.8.4; o que foi acrescentado na 1.8.4 mostra e edita o arquivo que o seletor escolheu e nunca seleciona um arquivo por conta própria.

Aplicações que importam `connectonion` agora carregam só as configurações globais. Para manter o ambiente específico do projeto de uma aplicação, carregue explicitamente o arquivo dela no seu código antes de importar o ConnectOnion ou forneça variáveis de processo pelo seu inicializador. Esses valores passam a ser configuração de processo sob responsabilidade de quem chama.

Em automações com a CLI, troque `co gmail ...` por `co --env-file /absolute/.env gmail ...` sempre que a conta do projeto for a intencional. Mantenha todos os campos de uma conta nesse arquivo. Não copie escopos nem um e-mail de outro registro para fazer um registro incompleto parecer conectado. Arquivos antigos de projeto não são reescritos nem excluídos automaticamente.

O deploy também usa o env selecionado. O padrão global exclui da carga exportada as credenciais pessoais do Google/Microsoft e os campos de identidade do operador; um `--env-file` explícito escolhe o arquivo da aplicação a exportar. O ambiente inteiro do sistema operacional nunca é exportado. Um caminho env no `host.yaml` não seleciona mais um arquivo de projeto implicitamente; atualize o comando de deploy para selecioná-lo de forma explícita.

## Recuperação

| Falha | Saída | Próximo comando |
| --- | --- | --- |
| Arquivo selecionado ausente, ilegível ou malformado | 2 | `co env` com o mesmo seletor: ele aponta a linha quebrada; ou `co env set`, que cria um arquivo ausente |
| Provedor não configurado ou explicitamente revogado | 1 | `co auth google` ou `co auth microsoft`, com o mesmo seletor |
| Chave do broker da OpenOnion ausente ou recusada | 1 | `co auth` |
| Falha de rede ou do provedor, resposta de renovação inválida, troca de conta simultânea | 1 | `co status` e depois repita a leitura pretendida |
| Permissão realmente negada pelo Google/Graph | 1 | O comando de autenticação do provedor impresso pela operação que falhou |

`co env`, `co status`, `co doctor` e `co keys` inspecionam as mesmas fontes selecionadas. Os diagnósticos padrão mostram a fonte e o estado, nunca os valores dos tokens. Não use `--reveal` em logs compartilhados. Um comando de provedor que não encontra um token, ou que encontra um registro incompleto, informa a fonte que leu e aponta para `co env` antes da linha `Next: co auth …`. Este documento descreve a branch de implementação, não uma 1.8.4 publicada.

A visão geral do ambiente oculta todos os valores por padrão; `co env --json` expõe as mesmas fontes, com os valores ocultos, para scripts. `co env get` segue a seleção de provedor por registro inteiro, em vez de completar com outra fonte os campos de conta que faltam.
