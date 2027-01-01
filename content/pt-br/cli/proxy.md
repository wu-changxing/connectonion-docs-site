---
title: "co proxy: empreste a internet deste computador a um agente | ConnectOnion"
description: "Compartilhe a conexão de internet deste computador com um agente que você autorizar, para que ele navegue a partir da sua rede."
heading: "co proxy"
source: "06b8fb7cd0c6"
anchors: ["how-it-connects","what-gets-shared-and-what-does-not","dns-and-the-two-decisions","options","security","verified"]
---

Empreste a conexão de internet deste computador a um agente que você autorizar.

Se o agente remoto só precisa de resultados de busca ou de uma página em Markdown, use a [CLI de busca na web para agentes de IA](/cli/search) em vez de uma sessão completa de navegador.

Um navegador que roda em um servidor chega à internet com um endereço de data center. Ao compartilhar a sua conexão, o tráfego dele passa a sair *daqui*:

```text
browser on the host  ──▶  your computer  ──▶  the internet (your address)
```

```bash
co proxy share to 0xHOST     # lend your connection to one agent
co proxy status              # what is shared right now
co proxy stop 0xHOST         # stop lending
co proxy diagnose 0xHOST     # why a share is not working
```

Depois, inicie a sessão remota usando essa conexão:

```bash
co remote-browser 0xHOST start --proxy shared
```

`--proxy direct` (o padrão) mantém o host na conexão dele.

Todos os endereços acima são opcionais depois que `co remote-browser config 0xHOST` tiver memorizado um; `co proxy share`, `stop` e `diagnose` passam a usá-lo.

## Como ele se conecta

Seu computador é que se conecta ao host. Nada fica escutando aqui, então funciona atrás de um roteador doméstico ou do NAT de um hotel, sem redirecionamento de portas nem túneis. `co proxy share` abre o mesmo WebSocket direto e assinado que o `co remote-browser` usa, conecta-se com uma concessão que você assina (com o nome do host e um prazo de validade) e então atende às solicitações do host por esse socket: resolva este nome, conecte a este endereço, aqui estão os bytes.

```text
your computer ──dials──▶ host        PROXY_ATTACH  (signed grant)
your computer ◀──────── host         PROXY_STREAM  resolve / connect / data
```

O comando continua em execução enquanto o compartilhamento está conectado. Se o socket cair, ele reconecta com espera crescente (1 s, 2 s, ... até 60 s) e se conecta de novo com uma concessão que tem o mesmo prazo de validade; enquanto isso, `co proxy status` mostra `attached` ou `reconnecting`. O compartilhamento termina quando você o para, quando o `--ttl` se esgota (padrão: 24 h) ou quando o processo encerra.

Só uma conexão direta é aceita. O relay transporta quadros de controle, não os bytes das páginas; se o host só puder ser alcançado pelo relay, o compartilhamento informa isso e continua tentando.

## O que é compartilhado e o que não é

**Compartilhado:** um caminho de saída para a web pública, para os destinos que a política já permite.

**Não compartilhado:** a rede por trás da sua conexão. O compartilhamento aplica a mesma política de destinos do gateway de saída do próprio host, então um agente remoto não consegue alcançar seu roteador, seu NAS, um serviço no seu laptop nem nada na sua LAN; essas tentativas voltam com `403 DESTINATION_ADDRESS_DENIED`. Emprestar uma conexão não é emprestar uma rede, e a verificação que mantém quem chama de fora longe da rede privada do host é a mesma que o mantém longe da sua.

Nada lê seu perfil do navegador, cookies, arquivos ou credenciais. O túnel transporta bytes que o navegador remoto já decidiu enviar e, em HTTPS, a sessão TLS continua de ponta a ponta: o compartilhamento conecta um socket e copia bytes; ele não instala certificado e não vê o conteúdo das páginas.

## DNS e as duas decisões

No modo `shared`, o servidor remoto não resolve os destinos do navegador. O gateway privado dele pede ao Laptop Proxy que resolva o nome do host. O laptop classifica primeiro o conjunto completo de respostas; o gateway remoto classifica o mesmo conjunto de forma independente e escolhe um endereço numérico; depois, o laptop classifica esse endereço numérico mais uma vez antes de abrir o socket público.

```text
WTF Browser: example.com
        ↓ no server DNS
Laptop DNS: 93.184.216.34
        ↓ complete answer set is accepted by both machines
CONNECT 93.184.216.34:443      ← final Laptop dial
```

Isso dá ao WTF Browser remoto o DNS e o limite de IP público do laptop, sem confiar somente na decisão de uma das máquinas. O DNS de destino do Chromium, o QUIC e o UDP de WebRTC fora do proxy ficam desativados, e o navegador não recorre a uma conexão direta quando o proxy falha.

## Opções

| Opção | O que faz |
| --- | --- |
| `--json` | o envelope completo e estável, para scripts e agentes |
| `--ttl SEC` | para de compartilhar automaticamente depois desse tempo (padrão: 24 h) |

`co proxy stop` envia uma solicitação de parada autenticada ao compartilhamento ativo, espera que ele se desconecte e encerre e só então informa sucesso. Apagar um estado obsoleto não conta como parar um compartilhamento.

`co proxy diagnose` distingue "nunca compartilhado", "o processo de compartilhamento não existe mais" e "o processo está vivo, mas não está conectado agora", cada um com o único comando que resolve.

## Segurança

- **Você assina a concessão.** A conexão leva uma concessão assinada pela identidade deste computador, que nomeia o host como portador e tem um prazo de validade. O host recusa uma concessão feita para outro host, uma expirada ou uma assinada por qualquer um que não seja a identidade no socket, então uma concessão copiada é inútil para quem a copiou.
- **Só as suas próprias sessões a usam.** O host associa os compartilhamentos conectados ao seu endereço. `co remote-browser start --proxy shared` a partir da sua identidade usa o seu compartilhamento; a sessão de mais ninguém pode usá-lo.
- **Assinado em um sentido, TLS nos dois.** Seus quadros para o host são assinados com Ed25519, como todos os outros comandos. Os quadros do host para você não são assinados: eles chegam dentro da sessão TLS que você abriu para um endpoint cuja identidade já verificou, e ninguém mais consegue injetar nada nesse socket.
- **Com limites.** Os streams por compartilhamento e os bytes por quadro têm teto; o `max_bytes` e o `expires_at` de uma concessão são aplicados no host, e o compartilhamento para sozinho no `--ttl`.
- **Política nas duas pontas.** Cada destino é classificado no host e de novo no seu computador. A sua LAN continua sua.

## Verificado

Um navegador em um servidor do Google Cloud, iniciado com a política de saída privada e sem recurso à conexão direta, saindo por um laptop em Sydney:

```text
the server's own address        34.21.243.229
what the site saw               129.94.43.159   (the laptop's)
```

A mesma solicitação sem o compartilhamento informa o endereço do servidor, e essa é toda a razão de existir deste comando.
