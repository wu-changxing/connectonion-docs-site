---
title: "co server: cadastrar servidores seus e fazer deploy neles | ConnectOnion"
description: "Cadastre uma máquina, faça a verificação prévia, saiba qual requisito falhou e faça deploy nela com co deploy --to."
heading: "co server"
source: "496b405a193f"
anchors: ["why-a-server-rather-than-a-container","co-server-new","co-server-add","co-server-ls","co-server-check","co-server-ssh","forget-vs-destroy","co-server-invoice","what-lives-on-the-server","see-also"]
---

Um servidor que é seu, *no qual* o deploy é feito, e não um contêiner reconstruído e jogado fora a cada vez.

```bash
co server new prod                       # have one created for you
co server add prod --ssh you@1.2.3.4     # or register one you already have
co server ls                             # what you can deploy to, and what each costs
co server invoice prod                   # its invoices (monthly billing)
co server check prod                     # preflight
co server ssh prod                        # a shell on it
co deploy --to prod                       # put an agent there
```

## Por que um servidor em vez de um contêiner

Um contêiner hospedado é reconstruído e iniciado do zero a cada deploy (o ConnectOnion Cloud funcionava assim até ser desativado em 21 de dezembro de 2026). Um servidor seu oferece:

- **uma identidade que sobrevive.** Antes, um novo deploy gerava outro endereço para o agente, o que mudava o e-mail dele e anulava todas as relações de confiança que outros agentes tinham concedido.
- **um histórico contínuo.** `.co/logs/` e `.co/evals/` são o que um Control Center mostra sobre o passado.
- **a certeza de que uma correção feita à mão às 2h da manhã ainda estará lá amanhã.** Quando a imagem é a fonte da verdade, a correção é descartada no deploy seguinte.

No seu próprio servidor, o deploy sincroniza o código e reinicia uma unidade do systemd. `.co/` nunca é tocado, então os três itens valem.

## co server new

Cria um servidor para você e o cadastra localmente, então você nunca digita um IP. O comando mostra o preço e a forma de cobrança e depois pergunta.

A forma de cobrança de um servidor é decisão do backend, e a pergunta informa a que se aplica. A CLI a lê em `/servers/pricing` e nunca anuncia uma forma de cobrança enquanto o backend está prestes a usar a outra:

- **Mensal, antecipada** (oo-api com cobrança mensal): o primeiro mês é cobrado quando o servidor é criado; cada mês seguinte é cobrado dos seus créditos quando começa; ao destruir o servidor, a parte não usada do mês é reembolsada.
- **12 meses antecipados** (o backend anterior): o ano é cobrado na criação, e a pergunta diz `$30 / month — $360.00 for 12 months, charged now`.

No backend mensal:

```
$ co server new prod --machine e2-standard-4 --disk 200

  name          prod
  region        australia-southeast1
  machine       e2-standard-4 — 4 vCPU, 16 GB
  disk          200 GB pd-balanced — 20 GB included, $0.18 / GB / month beyond
  cost          $222.40 / month — first month charged now, then at the start of each month from credits; destroy refunds the unused part
  your balance  $500.00 → $277.60 after the first month

? Create it? (y/N)
```

O primeiro mês é cobrado quando o servidor é criado, e a data até a qual ele está pago é impressa assim que o servidor existe. Cada mês seguinte é cobrado dos seus créditos quando começa. Seu saldo precisa cobrir esse primeiro mês, e a conta não pode ter nenhuma dívida; quando falta saldo, o comando para (antes de perguntar, se já conseguir saber) e nada é criado nem cobrado. Se não for possível criar a máquina, o mês é reembolsado por inteiro. `--yes` pula a pergunta; nada mais faz isso.

A máquina é criada em **Sydney** por padrão, inicia o Ubuntu 24.04 e leva a chave SSH derivada da sua frase de recuperação; nada mais é instalado. O primeiro `co deploy --to` configura o python, o venv, o systemd e o Caddy.

| Flag |  |
| --- | --- |
| `--machine e2-medium` | outro tamanho; a lista e os preços vêm do backend |
| `--disk 200` | um disco maior, em um dos tamanhos que o backend oferece (20 GB estão incluídos) |
| `--region asia-southeast1` | provisiona em um lugar que não seja Sydney |
| `--yes` | pula a confirmação do preço |

Um `--machine` desconhecido lista o que está à venda com o preço mensal, então `co server new prod --machine list` é a forma de ver as opções. O `e2-standard-4`, de 16 GB, e o `e2-highmem-4`, de 32 GB, são para agentes que rodam navegadores ou modelos.

Cada região tem sua própria cota. A de Sydney acaba com 4 servidores ativos (um teto de endereços externos do GCE, não nosso), então `--region` também é a saída quando você chega ao limite:

```bash
co server new backup --region asia-southeast1
```

No backend de 12 meses antecipados, `--disk` é recusado em vez de ignorado, e a linha do saldo mostra o que sobra depois da cobrança.

## co server add

Cadastra uma máquina que você já tem. Recebe um **destino ssh, não uma credencial**: nós chamamos o `ssh`, então seu agente SSH e o `~/.ssh/config` fazem o trabalho.

```bash
co server add pi --ssh pi@192.168.1.50
```

Daí em diante, tudo usa o mesmo código de um servidor criado por nós. A única diferença: uma máquina cadastrada à mão não tem um nome de host nosso, então o deploy não configura https para ela.

## co server ls

Onde você pode fazer deploy, conciliado com aquilo por que você é **cobrado**.

```
NAME     TARGET           LAST CHECK            BILLING
prod     co@1.2.3.4       ok                    $222.40/mo · paid until 2026-12-12, renews from credits
lab      co@5.6.7.8       never checked         suspended for non-payment — $30.00 unpaid, disk kept
ghost    co@9.9.9.9       not registered here   $30.00/mo · paid until 2026-12-01, renews from credits

1 server(s) you are billed for are not registered on this machine: ghost
  co server add <name> --ssh <target>   to use one from here
  co server destroy <name>              to stop paying for one

lab owes $30.00 and is stopped; it is deleted on 2026-12-01 unless you top up.

Balance $100.00 does not cover the next month of these servers ($282.40).
A month left unpaid stops the server, then deletes it. Top up before 2026-12-01.
```

Para cada servidor: o preço mensal, a data até a qual ele está pago (quando o próximo mês é cobrado) e o que estiver em dívida. Abaixo da tabela, se o seu saldo cobre o próximo mês de todos eles juntos. Um servidor comprado no antigo prazo de 12 meses mostra `prepaid until <date>` em vez disso.

A criação de outro servidor é recusada enquanto houver um mês não pago, e o saldo necessário é o mês desse servidor somado a um mês de cada servidor que você já tem.

Um mês que o seu saldo não consegue pagar suspende o servidor (parado, com o disco mantido) e, se continuar sem pagamento, o exclui. Para um servidor com dívida, `ls` imprime a data em que ele para e a data em que é excluído: o `unpaid_since` do backend (o fim do mês não pago mais antigo) mais os dias do cronograma em `pricing.unpaid`. Um servidor retomado volta com um IP novo; `ls` percebe que o endereço não corresponde mais à sua entrada local e imprime a linha `co server add` que a atualiza.

`~/.co/servers.yaml` é um cache; o registro oficial é o do backend. A linha que só o backend consegue produzir, **cobrado, mas não cadastrado aqui**, é um servidor pelo qual você está pagando e que o `co` de outra forma nunca mostraria: criado em outro notebook ou removido com `co server forget`.

Sem conexão ou sem autenticação, a coluna BILLING é omitida e seus destinos locais continuam listados. "Não conseguimos perguntar" e "você não tem nada" são respostas diferentes e nunca se confundem.

## co server check

Uma verificação prévia, para que "não funciona na minha máquina" continue tendo resposta. Ubuntu 24.04, python 3.11+, systemd, disco suficiente. O comando diz qual requisito falhou, em vez de informar uma falha genérica.

## co server ssh

```bash
co server ssh prod                                   # a shell
co server ssh prod 'journalctl -u myagent -f'        # logs
co server ssh prod 'systemctl status myagent'
```

## forget ou destroy

São dois comandos de propósito, porque um deles encerra a cobrança e o outro não.

|  | o que faz | a máquina |
| --- | --- | --- |
| `co server forget prod` | remove a entrada local | continua rodando e sendo cobrada |
| `co server destroy prod` | destrói a máquina | deixa de existir; a parte não usada deste mês é reembolsada (prazo antigo de 12 meses: a parte não usada do ano) |

Um único "remove" levaria a uma de duas falhas, dependendo de qual ele implementasse: você acha que parou de pagar e continua sendo cobrado, ou arruma sua configuração e exclui a produção.

`destroy` pede que você **digite o nome de volta**, não y/N: um "y" por reflexo é exatamente como a segunda falha acontece. Ele diz quanto vai reembolsar antes de você digitar e, depois, imprime o valor e a nota de crédito:

```
$ co server destroy prod
This destroys the machine 'prod' and everything on it.
The disk, the agent's identity, its logs — none of it is recoverable.
The unused part of this month (about $111.20) is refunded to your credits, and the monthly billing stops.

? Type the server name to confirm (prod): prod

Destroying prod …
✓ prod destroyed
$111.20 refunded to your credits for the unused part of this month — credit note SRV-2026-11-000124.
co server invoice prod SRV-2026-11-000124   to see it
```

Um servidor cujo mês em andamento nunca foi pago (está nos dias de carência) não tem nada a reembolsar: em vez disso, os dias em que ele rodou ficam em dívida, e o comando informa o total que você ainda deve por ele, cobrado na sua próxima recarga. Um servidor no prazo antigo de 12 meses reembolsa a parte não usada do ano, em valor: `$150.41 of $360.00 refunded`.

## co server invoice

Cada cobrança mensal, e o último mês parcial de um servidor destruído, tem uma fatura.

```bash
co server invoice prod                                  # list them
co server invoice prod 1                                # print one, by its row in the list
co server invoice prod SRV-2026-12-000123               # or by its number
co server invoice prod SRV-2026-12-000123 --pdf SRV-2026-12-000123.pdf
co server invoice prod --month 2026-12                  # print the ones issued that month
co server invoice --all --month 2026-12                 # every server's, for one month
co server invoice prod --month 2026-12 --json           # the backend's JSON
```

```
INVOICE SRV-2026-12-000123   PAID
Issued    2026-12-12
Bill to   Fictional Widgets Pty Ltd
Server    prod (e2-standard-4, 200 GB disk)
Period    2026-11-12 to 2026-12-12, 30 days

Description                                                 Months   Per month      Amount
e2-standard-4 server                                             1     $190.00     $190.00
200 GB pd-balanced disk: 180 GB beyond the 20 GB included        1      $32.40      $32.40
                                                                     Total USD     $222.40
```

Os meses são em UTC e selecionam pela data em que a fatura foi emitida. `--all` sem `--month` significa este mês. Todos os valores e linhas são do backend; a CLI não soma nada. `--pdf` grava esse texto em páginas A4, com cada fatura começando em uma página própria e as linhas longas quebradas. `--pdf` sem número nem mês grava a única fatura que um servidor tem e se recusa a adivinhar quando há mais de uma. `--pdf` e `--json` não podem ser combinados, e `--all` não aceita um nome de servidor.

O PDF usa a fonte Courier embutida, que só desenha textos da Europa Ocidental (o conjunto de caracteres cp1252). Um nome ou endereço de cobrança em outra escrita, como o chinês, fica fora do PDF, com uma linha que avisa isso, e o endereço da conta aparece no lugar; `co server invoice <name> <number>` imprime o texto completo. Um backend que ainda cobra 12 meses antecipados não emite faturas de servidor, e o comando avisa.

## O que fica no servidor

```
/srv/<agent>/            code, rsynced each deploy
/srv/<agent>/.venv       dependencies
/srv/<agent>/.co/        identity/logs preserved; project config and skills synced
/etc/systemd/system/<agent>.service
/etc/caddy/Caddyfile     the hostname, proxied to the agent
```

Os caminhos listados no `.gitignore` da raiz do projeto também são preservados. Use isso para diretórios gerados em tempo de execução dentro do projeto, como `work/` ou `state/`.

O `systemctl` dá aquilo para que o contêiner servia: `Restart=always` para se recuperar de falhas, `enable` para iniciar com o sistema e o journald para os logs.

## Veja também

- [deploy.md](../network/deploy.md): as três formas de fazer deploy
- [host.md](../network/host.md): o que `host()` faz
