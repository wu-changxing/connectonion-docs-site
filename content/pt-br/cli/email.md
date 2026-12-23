---
title: "co email: referência da CLI de e-mail | ConnectOnion"
description: "Comandos da caixa de e-mail da conta, limites explícitos de gasto por envio, recuperação pelo status e gerenciamento de endereços."
heading: "E-mail da OpenOnion"
source: "fb5963c2bfa2"
anchors: ["everyday-mail","attachments","browser-connection","monthly-free-sends-then-payg","addresses-and-allowance","transfer-one-address","validation"]
---

`co email` e o [OO Mail](https://mail.openonion.ai) usam a mesma conta, a mesma caixa de e-mail e a mesma API do servidor. O padrão é a identidade global selecionada; use `co --env-file PATH email ...` para selecionar explicitamente a conta de um projeto. A ajuda é a referência dos comandos: `co email --help`.

## E-mail do dia a dia

```sh
co email inbox --last 50
co email inbox --address you@mail.openonion.ai
co email read 123
co email sent
co email sent read 456
co email search "launch" --last 100 --offset 0 --json
```

`--address` restringe a caixa de entrada a um endereço. Um endereço que não é desta conta, e para o qual ela não recebeu acesso de leitura, termina com um erro que lista os endereços da conta. A API de e-mails recebidos retorna uma página vazia para um endereço que não confirma, então o comando consulta a lista de endereços da conta antes de dizer que essa página é "sem e-mails".

Para marcar as mensagens selecionadas como lidas:

```sh
co email mark-read 123 124
```

Para marcar uma mensagem como não lida:

```sh
co email mark-unread 123
```

Uma resposta é enviada na hora:

```sh
co email reply 123 "Thanks for the update."
```

Um encaminhamento também é enviado na hora:

```sh
co email forward 123 you@example.com "For your review."
```

As leituras de recebidos e de Enviados buscam um registro pelo ID, inclusive mensagens antigas fora da página mais recente. Ler, por si só, não muda o estado de não lida. As leituras de recebidos precisam do endpoint `/email/received/{id}` do backend; as mudanças de não lida usam `/email/s/mark-unread`. O HTTP 404 e a autenticação expirada têm mensagens de recuperação diferentes.

A busca examina uma página limitada de e-mails recebidos: remetente, destinatário, assunto e corpo. A saída informa quantos foram examinados e o offset; use o próximo offset para mensagens mais antigas. Não é um índice de busca do servidor inteiro. Respostas e encaminhamentos usam o caminho de envio idempotente já existente, com o texto puro citado. Eles são enviados na hora e não acrescentam cabeçalhos RFC de encadeamento. Respostas aceitam arquivos novos. Encaminhamentos incluem os anexos originais por padrão.

## Anexos

```sh
co email send you@example.com "Report" "See attached." --attach report.pdf
co email attachments 123
co email download 123 456 --to ./downloads
co email raw 123 --output original.eml
```

O envio aceita até 100 arquivos e 20 MiB de conteúdo total em anexos. Use os IDs de anexo do `co email attachments`. Os downloads verificam o SHA256 e salvam em um arquivo novo. Veja a [referência de anexos](mail-attachments.md) para Enviados, encaminhamento, Python e extração de texto puro.

## Conexão com o navegador

```sh
co email open
co email open --qr
co email open --no-browser
co email connect <challenge-from-the-OO-Mail-dialog>
```

`co email open` abre a conta selecionada no seu computador e imprime um **link independente e ainda não usado para o celular**. A visita automática no computador não pode gastar o acesso do celular. Terminais interativos também mostram o QR correspondente. `co email open --qr` imprime um QR/link para o celular e nunca abre o navegador do computador. `--no-browser` imprime no stdout apenas uma URL não usada, para copiar ou automatizar; os diagnósticos ficam no stderr.

Os links funcionam uma vez e valem por até dez minutos, limitados pela validade da credencial que os emitiu. Abra o link impresso diretamente no Safari/Chrome do celular ou escaneie com a câmera dele. Ele já é um link de login; não é preciso copiar nenhum desafio de volta. Uma sessão de navegador existente também pode criar um QR novo em **Settings → Open on phone**, sem que o computador original da CLI precise continuar online.

O link contém um código aleatório opaco no fragmento da URL, não o seu token de API nem a chave privada. O navegador remove esse fragmento, troca o código uma única vez e mantém a sessão em um cookie HttpOnly. Se outra conta já estiver conectada, ele pergunta antes de trocar. Um link reutilizado ou expirado indica o comando a executar de novo. A página inicial anônima é uma página de conexão; `/demo` é uma caixa de e-mail de exemplo isolada, mesmo quando há uma conta real logada.

Uma CLI mais antiga que já tenha `open` pode usar `co email open --no-browser` para obter um link de celular não usado. O fluxo antigo com desafio assinado continua na ajuda de compatibilidade da página inicial. Gere o desafio no navegador, execute o comando `co email connect` mostrado e cole a saída de volta nesse navegador. Um auxiliar para download continua disponível no diálogo. Esse fluxo de compatibilidade também mantém a chave privada no seu computador.

## Envios grátis por mês e depois pagamento por uso

Toda conta gratuita recebe **100 e-mails incluídos por mês do calendário (UTC)**. O que não for usado não passa para o mês seguinte. As cotas mensais já compradas continuam disponíveis. Depois da cota, um e-mail aceito custa **USD $0.003**, descontados dos créditos OpenOnion existentes. Não há assinatura obrigatória, renovação automática nem recarga automática. A leitura e os rascunhos locais não mudam.

```sh
co email tier
```

Usar somente os envios incluídos:

```sh
co email send you@example.com "Hello" "My message"
```

Ou autorizar até USD $0.003 para um e-mail; os envios incluídos continuam custando $0:

```sh
co email send you@example.com "Hello" "My message" --max-cost 0.003 --idempotency-key my-send-001
```

Conferir esse envio sem reenviar:

```sh
co email status my-send-001 --json
```

`--max-cost` também funciona com `reply` e `forward`. Uma mudança de preço acima desse teto ou créditos insuficientes fazem o envio ser recusado antes do despacho. Repita uma entrega incerta com **o mesmo ID de envio, destinatário, assunto, corpo, endereço From e limite de gasto**. Não transforme um envio incerto em outra mensagem. `status` verifica sem reenviar nem criar outra cobrança; ele pode liberar reservas expiradas. Uma recusa inicial definitiva do provedor devolve o valor reservado. Envios não confirmados expiram depois de 24 horas; uma tarefa em segundo plano normalmente libera a reserva no minuto seguinte, ou uma consulta de status a libera, sem reenviar automaticamente; confira Enviados e o destinatário antes de escrever de novo. Excluir ou transferir o histórico da caixa de e-mail não apaga a cobrança de quem pagou originalmente nem o uso da cota gratuita.

As respostas usam o endereço original de recebimento quando ele ainda é seu; um `--from` explícito tem prioridade. Se esse endereço não estiver disponível, a CLI informa o remetente padrão que será usado no lugar antes de enviar.

## Endereços e cota

```sh
co email tier --json
co email quota
co email domains
co email addresses
co email setup mailbox --domain steadmail.com
co email change you@mail.openonion.ai --domain steadmail.com
co email delete-history you@mail.openonion.ai
```

Estes exemplos consultam ou mostram uma prévia. Criar ou mudar endereços requer `--buy` para cobrar créditos. O setup faz a verificação somente leitura do nome antes de informar um preço. Uma parte local que essa verificação recusa (caracteres errados, um nome reservado como `admin` ou uma caixa automática `0x`) é negada ali mesmo, sem preço e sem a linha `--buy`. Um nome que apenas já está em uso ainda mostra o preço; qual domínio está livre é decidido na hora da compra, e um endereço já ocupado não é cobrado. Se a verificação do nome não puder responder, a prévia mostra o preço como antes; `--buy` vai direto para a compra, que aplica as mesmas regras. `co email quota --buy --idempotency-key <unique-key>` compra exatamente um incremento definido pelo plano; reutilize a chave ao tentar de novo. Excluir o histórico requer `--yes`; o escopo padrão é o histórico de recebidos, e `--include-sent` também exclui os logs de enviados; isso não zera a cota mensal nem remove os comprovantes de envio. O endereço é mantido.

Os comandos existentes cobrem nomes personalizados, o padrão da conta, compartilhamento e revogação e upgrades de nível. `co email setup` não substitui nenhum outro endereço, e `--buy` (em `setup` e `name`) mantém o remetente padrão atual, a menos que você acrescente `--default`; ao final, ele imprime qual endereço é o padrão. `co email addresses` sempre lista o endereço `0x…` derivado da sua chave, e `co email default 0x…@mail.openonion.ai` faz dele o padrão de novo. `co email default N` escolhe o enésimo endereço que `co email addresses` lista naquele momento (a coluna `#` em um terminal; a saída para scripts imprime as mesmas linhas na mesma ordem, sem numeração). As linhas vão do mais antigo ao mais novo, então uma compra nova entra no fim e não renumera as demais. O endereço derivado é a linha 1, a menos que um plano mais antigo o tenha guardado como registro (`keep_address`); nesse caso, ele fica na posição desse registro pela data de criação. `change` localiza o ID do registro do seu endereço e mostra uma prévia do preço atual do backend; nomes e domínios são normalizados antes do cálculo do preço.

## Transfira um endereço

```sh
co email transfer prepare you@mail.openonion.ai --to <recipient-public-key> --out request.json
```

O destinatário indicado executa isto com a própria identidade selecionada:

```sh
co email transfer accept request.json --out approval.json
```

O dono original vê a prévia da conclusão:

```sh
co email transfer complete approval.json
```

Depois de revisar essa prévia, o dono conclui a transferência:

```sh
co email transfer complete approval.json --yes
```

As duas chaves assinam a mensagem de transferência exata do backend, válida por cinco minutos, que cita o endereço e o histórico de recebidos e enviados que ele já tem. Os dois primeiros comandos gravam arquivos novos com modo 0600 e se recusam a sobrescrever. A conclusão mostra uma prévia, a menos que haja `--yes`; só então a propriedade muda. O endereço automático derivado da chave não pode ser transferido. O backend verifica a propriedade e aplica a mudança do endereço e do histórico de forma atômica.

Arquivamento, lixeira, estrelas, rascunhos e threads sincronizados no servidor não são expostos pela API de e-mail existente. A organização pessoal do OO Mail continua local no navegador; esta CLI não inventa endpoints de servidor para esses recursos.

## Validação

Assinaturas do protocolo, expiração, adulteração, seleção de identidade, leituras diretas, reutilização da chave em novas tentativas, prévias de gerenciamento, preços de endereços e falhas parciais em lote são cobertos por testes offline. Uma revisão independente feita por IA verificou os fluxos do usuário, a fidelidade da saída, a segurança das assinaturas e os limites de permissão. A conta real foi conectada no OO Mail; os IDs e o corpo das mensagens coincidiram entre a CLI e a web, e um envio UTF-8 pela web para o próprio endereço apareceu uma vez em Enviados e uma vez na caixa de entrada. Compras, transferências de endereço e exclusão de histórico foram verificadas com mocks e identidades fictícias locais, sem serem executadas na conta real.
