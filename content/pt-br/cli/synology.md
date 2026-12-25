---
title: "Synology CLI: gerencie arquivos do NAS sem SSH | ConnectOnion"
description: "Busque e transfira arquivos e crie links temporários por HTTPS ou QuickConnect sem instalar pacotes no NAS."
heading: "CLI do Synology NAS (`co syno`)"
source: "cebea9b193f1"
anchors: ["quickconnect-connection","connection-and-monitoring","command-inventory","listings-and-search","transfers-and-ordinary-directories","copy-move-and-pending-operations","sharing","output-and-exits"]
---

Entre com uma conta DSM com acesso ao File Station e execute `co syno ls --json` para ver as pastas compartilhadas disponíveis.

- [Servidor MCP para Synology ou CLI: qual escolher?](/guides/synology-mcp)
- [Como transferir arquivos do Synology NAS sem SSH](/guides/synology-without-ssh)
- [Synology QuickConnect na CLI: acesso e diagnóstico](/guides/synology-quickconnect-cli)
- [Codex e Synology NAS: revise o PDF antes do envio](/guides/codex-synology)
- [Claude Code e Synology NAS](/guides/claude-code-synology)

O ConnectOnion 1.8.4 traz vinte comandos para o dia a dia com o NAS: perfis de conexão, inspeções somente leitura, arquivos comuns e links de compartilhamento. Testes de regressão e percursos direcionados em um NAS físico cobrem as operações de arquivo e o compartilhamento. O comportamento com senha, com link já expirado e com revogação também foi verificado em um navegador. Isso não significa cobertura de uma matriz de hardware nem da virada da meia-noite. Veja nas [notas de versão](../releases/1.8.4.md) as evidências e os limites restantes.

```bash
co syno login --name home --url https://nas.example:5001 --username alice
co syno status --json
co syno ls /home/docs --json
co syno search invoice --in /home/docs --type file --json
co syno download /home/docs/invoice.pdf --to ./Downloads/
```

O diretório de destino deste exemplo já precisa existir. Os caminhos são de pastas compartilhadas do NAS, como `/home/docs`, nunca um diretório de trabalho remoto implícito. `/` lista os compartilhamentos acessíveis, não a raiz do sistema do DSM.

## Conexão por QuickConnect

`co syno login` aceita um QuickConnect ID ou uma URL HTTPS na primeira pergunta. Para uma chamada explícita, use `co syno login --quickconnect YOUR_ID --username YOUR_USER`. Se os endereços diretos não responderem, a descoberta pede o relay HTTPS temporário da Synology e verifica o endpoint regional do DSM dentro do timeout do comando. A página pública do QuickConnect, sozinha, não é um endpoint da API do DSM. Os certificados são sempre verificados; a descoberta nunca envia a senha do seu NAS.

## Conexão e monitoramento

Instale os adaptadores opcionais com `pip install 'connectonion[synology]'`. O File Station por HTTPS funciona com o pacote principal. O login verifica o acesso autenticado ao File Station antes de gravar um perfil. Se uma substituição falhar, o último perfil salvo continua selecionado. O primeiro perfil vira o padrão; adicionar outro não muda isso.

A verificação de TLS está sempre ativada. Para uma autoridade certificadora privada, informe `--ca-cert FILE`. `--quickconnect ID` descobre e testa endereços HTTPS candidatos dentro de um tempo limitado; um certificado que não corresponde não ativa uma alternativa insegura. Um endpoint de LAN verificado pode parar de funcionar quando você muda de rede; faça login explicitamente com uma URL verificada que esteja acessível.

As senhas só são pedidas em um terminal real. `--password-stdin` lê uma linha com a senha; ela nunca serve também como entrada de OTP. Um OTP obrigatório só é pedido em um login interativo e nunca é salvo. Comandos JSON e não interativos não conseguem fazer o login inicial com OTP.

Os perfis ficam no subdiretório `synology/` do diretório global de configuração selecionado (normalmente `~/.co/synology`). Eles contêm as configurações e referências opacas às credenciais. Os segredos usam o chaveiro do sistema operacional por padrão. A alternativa explícita `--credential-store file` usa arquivos privados em POSIX e não tem suporte no Windows. O logout mantém as configurações, limpa a autenticação local e informa se a invalidação da sessão remota foi confirmada.

Os valores `SYNOLOGY_*` de um `keys.env` antigo não são importados em silêncio. Faça de novo o login verificado para migrar. Nenhuma sessão ou senha é gravada de volta nesse arquivo. A migração não exclui nem reescreve o arquivo existente.

O monitoramento opcional é configurado durante o login, sem ativar serviços no NAS. `--monitoring FILE` aceita um arquivo JSON que contenha apenas configurações não secretas de `snmp` e/ou `ssh`:

```json
{
  "snmp": {
    "host": "nas.example", "port": 161, "username": "nas-reader",
    "auth_protocol": "SHA256", "priv_protocol": "AES128", "context": ""
  },
  "ssh": {
    "host": "nas.example", "port": 22, "username": "nas-reader",
    "key_file": "~/.ssh/nas-reader", "known_hosts": "~/.ssh/known_hosts"
  }
}
```

As chaves de autenticação e de privacidade do SNMP são pedidas em um prompt ou lidas de um arquivo JSON privado, selecionado explicitamente com `--snmp-secrets-file FILE`. Esse arquivo contém somente os campos não vazios `snmp_auth` e `snmp_priv`. Ele é separado da configuração de monitoramento não secreta. Os segredos nunca vão no argv. Ao substituir um perfil, você informa a configuração de monitoramento dele de novo; ele não aproveita as credenciais de adaptador do NAS ou da conta anterior.

O SSH usa a chave e o arquivo de hosts conhecidos indicados, recusa chaves de host desconhecidas e executa somente os dois comandos `synoservice --list` documentados. Ele não registra chaves de host, não ativa SSH/SNMP, não recorre a uma senha e não aciona controles de serviço.

| Inspeção | Origem dos campos e limites |
| --- | --- |
| `status` | Identidade e acesso verificados do File Station, mais cada monitor configurado. Fontes ausentes continuam indisponíveis; cobertura parcial sai com código 1. |
| `network status` | Endpoint HTTPS, TLS e tempos descrevem o cliente. O IF-MIB do SNMPv3 descreve as interfaces do NAS; o IP-MIB acrescenta os endereços IPv4 disponíveis. O IPv6 está explicitamente indisponível neste adaptador. |
| `storage status` | Linhas de RAID, status e contadores de capacidade por SNMPv3. As unidades continuam sendo as do provedor; a porcentagem de uso emprega contadores correspondentes. As linhas não são somadas nem rotuladas como uma topologia deduzida de volumes e pools. |
| `storage disks` | Identidade, implantação, temperatura e indicadores de saúde disponíveis dos discos por SNMPv3. Uma implantação normal não quer dizer que uma saúde ausente seja normal. A cobertura completa dos OIDs de saúde requer DSM 7.1 ou posterior. |
| `service list` | Enumeração real dos serviços por SSH, com um conjunto separado dos que estão em execução. Um comando ou uma permissão indisponível é um erro, não uma lista de nomes de API. |

Os resultados incluem `checked_at`. Todas as inspeções atuais são feitas na hora, então `--refresh` executa o mesmo trabalho ao vivo. Nenhum modelo de NAS ou versão do DSM passou ainda pela aceitação ao vivo desta tarefa. As APIs do File Station negociam as versões necessárias; a implementação segue o comportamento documentado do File Station no DSM 6.0+, e o OID adicional de saúde dos discos precisa do DSM 7.1+. Veja a [decisão sobre fontes e configuração inicial](https://github.com/openonion/connectonion/blob/main/docs/design-decisions/070-synology-inspections-and-durable-operations.md).

## Lista de comandos

Cada comando final tem um `--help` gerado pelo parser, um exemplo e as opções comuns `--nas NAME`, `--json`, `--non-interactive` e `--timeout SECONDS`. As opções comuns funcionam antes de um grupo ou depois de um comando final. Valores repetidos em conflito são erros de uso. O tempo padrão de espera pela rede é de 60 segundos, com máximo de 3600. O tempo de digitação interativa é contado à parte da espera pelo provedor.

| Comando depois de `co syno` | Argumentos e opções |
| --- | --- |
| `login` | `--name`, `--url` ou `--quickconnect`, `--username`, `--password-stdin`, `--ca-cert`, `--credential-store`, `--monitoring`, `--snmp-secrets-file` |
| `logout` | Mantém as configurações de conexão; limpa a autenticação |
| `nas list` | Lista os perfis salvos e o padrão |
| `nas use NAME` | Seleciona o padrão salvo |
| `status` | `--refresh`, ou `--operation ID` com `--wait` opcional |
| `network status` | `--refresh` |
| `storage status` | `--refresh` |
| `storage disks` | `--refresh` |
| `service list` | `--running`, `--refresh` |
| `ls [PATH]` | `--limit`, `--cursor`, `--sort name\|modified\|size`, `--order asc\|desc` |
| `info PATH` | Caminho completo no NAS |
| `search QUERY --in PATH` | `--glob`, `--type file\|directory\|all`, `--limit`, `--cursor` |
| `download PATH` | `--to`, `--recursive`, `--overwrite` ou `--skip-existing`, `--dry-run`, `--listing` para migração |
| `upload LOCAL REMOTE_DIR` | `--recursive`, `--overwrite` ou `--skip-existing`, `--dry-run` |
| `mkdir PATH` | `--parents`, `--dry-run` |
| `copy SOURCE DEST` | `--recursive`, `--overwrite`, `--dry-run` |
| `move SOURCE DEST` | `--overwrite`, `--dry-run` |
| `share create PATH` | `--expires YYYY-MM-DD` ou `--no-expiry`, `--password` ou `--password-stdin`, `--yes`, `--dry-run`, `--listing` para migração |
| `share list` | `--limit`, `--cursor`, `--show-url` |
| `share revoke ID` | `--yes`, `--dry-run` |

`--last` e `-n` são aliases de `--limit`, cujo padrão é 20 e cujo intervalo é 1–1000. `get`, `put`, `shares` e `share PATH` continuam como aliases de migração, com as opções canônicas. Os novos exemplos da ajuda e os comandos de recuperação usam os nomes canônicos.

## Listagens e busca

`ls` pede ao DSM a ordem crescente por nome, no lugar da antiga ordem por data de modificação. O DSM pode agrupar os diretórios antes dos arquivos; a paginação preserva essa ordem. Diretórios têm `size: null`; um arquivo vazio tem `size: 0`. A saída para máquinas mantém os caminhos completos. As páginas ao vivo de diretórios e links podem mudar entre uma solicitação e outra; não são instantâneos imutáveis.

Os cursores ficam vinculados à identidade do perfil e ao caminho, consulta, tipo, ordenação, ordem e limite originais. Repita os mesmos parâmetros com `--cursor TOKEN` ou use o próximo comando impresso. Um cursor de outro perfil, uma consulta alterada, um registro corrompido ou um contexto de 15 minutos expirado são recusados. Substituir um perfil invalida os contextos antigos dele.

A busca exige `--in` e procura nomes de forma recursiva, não o conteúdo dos arquivos. Padrões exigem `--glob` explícito; consultas comuns viram correspondências por trecho. O cliente espera a conclusão, busca até 10.000 resultados e pede a limpeza da tarefa no servidor antes de publicar um instantâneo local. A limpeza também é tentada em caso de timeout, falha ou interrupção. Um NAS desconectado pode impedir a confirmação; isso não é informado como uma saída vazia bem-sucedida.

As linhas numéricas antigas sempre exigem o `--listing ID` exato impresso na listagem correspondente. O antigo cache mutável da última lista é ignorado. Isso vale também no modo interativo, que é, de propósito, mais rígido do que uma confirmação implícita da última linha. Prefira caminhos completos:

```bash
co syno get 3 --listing LISTING_ID --to ./Downloads/
co syno download /home/docs/report.pdf --to ./Downloads/
```

## Transferências e diretórios comuns

O padrão é não sobrescrever. Escolha `--overwrite` ou `--skip-existing` explicitamente; os dois não podem ser combinados. Conflitos de tipo sempre falham. Destinos que já são diretórios exigem uma escolha explícita de mesclagem. Envios e downloads recursivos preservam o diretório base de origem e os diretórios vazios; um diretório nunca é reconstruído a partir de um ZIP devolvido pelo DSM.

Um diretório local existente recebe o nome da origem. Um caminho local que não é diretório é um nome de arquivo exato, cujo diretório pai precisa existir. Um diretório ausente indicado com barra no final é um erro. O upload exige um diretório de destino existente no NAS. `mkdir --parents` cria diretórios comuns dentro de um compartilhamento existente, nunca novas raízes compartilhadas do DSM.

A verificação prévia recusa links simbólicos locais e escapes por caminho remoto resolvido ou por montagem virtual. Os downloads em POSIX fixam os diretórios pais com descritores que não seguem links. O Windows valida a cadeia de caminhos existente, mas não oferece a mesma proteção contra condições de corrida que os descritores de diretórios pais dão em POSIX. O File Station não tem uma primitiva de transferência com compare-and-swap; uma edição simultânea no sistema de arquivos remoto continua sendo uma condição de corrida.

Os downloads gravam um arquivo temporário privado, validam a evidência disponível de tamanho em bytes e colocam o resultado no lugar de forma atômica. O SHA-256 da saída descreve os bytes baixados, não um hash inventado do servidor. As falhas preservam um arquivo local existente. Os uploads informam a confirmação do DSM e a evidência do tamanho local. Suas respostas ambíguas nunca são repetidas automaticamente; confira antes o estado remoto.

A saída recursiva registra os itens concluídos, pulados, com falha e não iniciados. Transferências parciais não são atômicas. `--dry-run` faz uma verificação prévia limitada usando uma sessão salva existente e pode ler o armazenamento de credenciais para carregar essa sessão. Ele não renova a autenticação, não pergunta nada, não salva estado, não cria caches, não grava arquivos nem submete mudanças. Um dry-run não é uma reserva nem uma garantia de permissão. As prévias de compartilhamento protegido por senha deixam a validação do segredo para depois.

## Copiar, mover e operações pendentes

Um diretório de destino existente recebe o nome da origem; caso contrário, o caminho indicado é o destino exato. Não há mesclagem de árvores de diretórios existentes. Copiar um diretório exige `--recursive`; mover inclui o conteúdo do diretório. Operações de um diretório para dentro dele mesmo e conflitos de tipo são recusados.

Destinos com o mesmo nome usam a tarefa CopyMove do DSM. Nomes novos exatos podem exigir um diretório intermediário próprio da operação e etapas de renomear e posicionar. Isso pode mover temporariamente uma origem para o caminho intermediário informado; não é uma renomeação atômica entre pastas. Só o diretório intermediário vazio da própria operação é limpo.

Cada etapa de mudança é registrada antes de ser submetida. IDs de tarefa conhecidos sobrevivem a reinicializações da CLI; submissões desconhecidas não são repetidas. Um timeout com um ID de tarefa informa `operation_pending` e um `operation_id`:

```bash
co syno status --operation OPERATION_ID --wait --json
```

O status só observa a tarefa atual. Se um fluxo em etapas precisa de mais uma etapa de gravação, ele informa `continuation_required` e o comando original exato de cópia ou de movimentação para retomar. Repetir esse comando retoma o fluxo registrado em vez de submeter de novo a tarefa anterior. Se nenhum ID de tarefa foi recebido, `submission_unknown` exige uma inspeção remota. O histórico de tarefas pode sumir depois que o NAS reinicia; isso não prova que a operação falhou. Os comprovantes não expiram automaticamente.

`--wait` exige `--operation`; `--operation` e `--refresh` não podem ser combinados.

## Compartilhamento

```bash
co syno share create /home/docs/report.pdf --expires 2026-09-30 --yes
co syno share list --json
co syno share list --show-url --json
co syno share revoke LINK_ID --yes
```

A criação interativa pede uma data ou a escolha explícita de não ter validade e depois uma confirmação. A criação sem supervisão exige uma escolha de validade e `--yes`. As datas são datas de calendário no fuso local do NAS; o resultado não inventa um fuso horário do NAS que desconhece. As senhas são pedidas com `--password` ou lidas de uma linha com `--password-stdin`. O contrato v3 negociado aceita no máximo 16 caracteres; não há truncamento nem enfraquecimento silencioso.

A criação lê o link novo de volta do DSM e confere a identidade, o indicador de proteção por senha e a data de validade antes de retornar a URL com `settings_verified: true`. A validade inclui a hora retornada pelo DSM, quando presente. Se as configurações forem diferentes, a CLI tenta revogar somente esse link recém-identificado e informa uma falha. Uma leitura de volta ou uma revogação incerta exige conferir `co syno share list` antes de tentar de novo; ela nunca cria outro link em silêncio. Essa conferência das configurações não substitui testar o acesso pela página de compartilhamento.

O inventário oculta as URLs, que dão acesso a quem as tiver, a menos que `--show-url` seja informado, e inclui ID, caminho, validade, proteção e status do provedor. A revogação exige confirmação ou `--yes` e nunca exclui a origem. Não há neste núcleo nenhum comando público para excluir arquivos ou controlar serviços.

## Saída e códigos de saída

Cada comando final aceita um único envelope JSON de esquema 1 com `provider`, `nas`, `command`, `ok`, `status`, `complete`, `data`, `error` e um `next_command` entre aspas. `--json` nunca pergunta nada nem imprime ANSI. Os resultados para pessoas são JSON legível no stdout; a única dica de recuperação vai para o stderr. A saída para pessoas não é uma API para scripts.

| Saída | Significado |
| --- | --- |
| 0 | Operação concluída ou uma lista vazia bem-sucedida |
| 1 | Falha operacional, cobertura ou transferência parcial, trabalho pendente ou desconhecido, ou confirmação recusada |
| 2 | Erro de uso ou de entrada, ou uma opção exclusivamente interativa no modo sem supervisão |
| 130 | Interrompido; confira o estado remoto antes de repetir uma gravação |

Leia o resultado além do código de saída. Autenticação ausente, fontes sem suporte, cursores obsoletos, conflitos, buscas incompletas e gravações incertas têm códigos de erro diferentes. Resultados vazios nunca sugerem baixar uma primeira linha que não existe.

Para a aceitação opcional dos comandos, execute `scripts/acceptance/synology_release.py` com o Python da versão candidata e `--nas`, `--parent` e `--allow-fixture-writes` explícitos. Acrescente `--allow-test-share` somente quando quiser links de compartilhamento sintéticos. O script cria um diretório de teste exclusivo, confere os resultados dos comandos e os bytes transferidos e depois remove os próprios arquivos e links. Ele mantém o login do dono. Os relatórios podem conter caminhos locais de teste e devem ser revisados antes de serem compartilhados. Esta mudança não inclui relatórios de dispositivos reais.
