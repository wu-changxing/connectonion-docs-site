---
title: "CLI de automação de navegador para agentes de IA (co browser) | ConnectOnion"
description: "Dê a um agente de IA um navegador de verdade e logado: entre à mão uma vez, inclusive com 2FA, e depois execute funções diretas ou uma tarefa entre aspas. O Chrome do sistema é o padrão e não tem custo."
heading: "CLI de automação de navegador (`co browser`)"
source: "0a07c91d0005"
anchors: ["quick-start-60-seconds","choosing-the-browser-engine","the-wtf-browser-in-applications-macos","why-use-this","how-it-works","how-a-command-is-dispatched","discovering-functions","common-functions","screenshots","scripting","sharing-the-browser-with-other-agents","headless-vs-gui","natural-language-agent","installation","sessions-amp-profile","importing-logins-from-chrome","error-messages","troubleshooting","see-also"]
---

Controle um navegador de verdade pelo shell: chame as funções dele diretamente ou entregue uma tarefa ao agente de IA.

Se você só precisa de resultados de busca ou de uma página em Markdown, use a [CLI de busca na web para agentes de IA](/cli/search) em vez de abrir um navegador.

## Início rápido (60 segundos)

```bash
co browser go_to news.ycombinator.com    # opens a browser, navigates
co browser get_current_url               # → https://news.ycombinator.com/
co browser take_screenshot /tmp/shot.png # saves a PNG, prints the path
co browser close                         # done
```

O navegador continua aberto **entre os comandos**. Cada chamada `co browser ...` controla a *mesma* janela: a navegação, os cookies e a sessão logada persistem até você usar `close`.

## Escolha do motor do navegador

O ConnectOnion 1.8 define o motor uma única vez, quando o daemon do navegador inicia:

```bash
co browser go_to example.com                  # default: Patchright + system Chrome, $0
co browser --engine system go_to example.com  # the same thing, said explicitly
co browser --engine wtf go_to example.com     # paid WTF Browser, and only when asked
```

Pagar é opcional. Um comando comum nunca inicia uma sessão cobrada, nem mesmo em um computador com o Onionwright instalado e com crédito.

O caminho pago requer o Onionwright 0.0.16 ou mais recente (o primeiro com suporte a Windows). Instale ou atualize explicitamente o wheel privado verdadeiro:

```bash
co browser install-onion
```

Este comando usa o login atual do ConnectOnion, verifica o feed de versões com a chave pública Ed25519 fixada no ConnectOnion, confere o checksum do wheel a partir desse manifesto assinado e só então chama o pip deste interpretador Python. Ele não inicia o daemon do navegador nem uma sessão paga, e baixar e instalar o cliente custa $0. O wheel verdadeiro vem do endpoint autenticado de artefatos da OpenOnion, não do pacote que só reserva o nome no PyPI público.

| modo | comportamento |
| --- | --- |
| `auto` | O padrão, e o que envia todo comando que não indica um motor. Usa o Chrome do sistema sem importar o Onionwright, ler credenciais pagas, chamar a oo-api nem baixar um artefato. Custo: $0. |
| `system` | O mesmo resultado, pedido explicitamente. |
| `wtf` | Exige o artefato Onion compatível e saldo suficiente. Qualquer falha na verificação prévia volta como um erro tipado; não há troca silenciosa para o Chrome do sistema. `onion`, a grafia antiga, ainda é aceita e significa o mesmo. |

Um daemon fica preso ao motor com que foi iniciado. Quando você escolher um motor explicitamente, mantenha essa flag nos comandos seguintes, inclusive no `close`. Começar do zero sem indicar um motor leva de novo ao Chrome do sistema. Isto é uma escolha por sessão, não uma alternância automática entre leitura e escrita; não há um painel separado para a parte paga.

Verificar e baixar o artefato não gera cobrança. Uma sessão paga só começa depois que o artefato completo está pronto no seu computador e então paga $0.025 adiantado por um intervalo de 15 minutos. A renovação ocorre antes do prazo assinado. Se a renovação falhar, exatamente esse processo Onion para em `paid_until`; ele nunca é trocado pelo Chrome do sistema no meio da sessão.

O daemon fica preso ao motor escolhido. Feche-o antes de mudar de modo:

```bash
co browser close
co browser --engine wtf go_to example.com
co browser --engine wtf get_text
co browser --engine wtf close
co browser go_to example.com  # a fresh default session is free again
```

`co browser close` encerra as abas de todas as sessões. Quando o navegador pago não está em execução, porque a sessão terminou ou porque ele não conseguiu iniciar, um comando que peça o Chrome do sistema faz o daemon trocar de motor sem fechar nada:

```bash
co browser --engine system -t mytab go_to example.com
```

As outras sessões mantêm as abas e as recebem de volta no Chrome do sistema no próximo comando de cada uma. Enquanto um navegador pago estiver em execução, o vínculo ao motor continua valendo.

O Chrome do sistema e o Onion Browser usam perfis persistentes separados. Os cookies e o estado de fingerprint não são copiados em silêncio de um para o outro. `co browser status` mostra o motor pedido e o resolvido, o motivo tipado e, no caso do pago, o artefato exato; o status local mostra também o diretório de dados de usuário do Chromium, as pastas de perfil no disco e o PID do navegador, quando disponível. Para conferir o perfil exato dentro desse diretório (por exemplo, `Default`), abra `chrome://version` nesse navegador e leia **Profile Path**.

### O WTF Browser em /Applications (macOS)

O `co` baixa e executa a própria cópia do WTF Browser. O que você abre com dois cliques, `/Applications/WTF Browser.app`, é uma segunda cópia, e o `co` evita que ela fique atrás do build que ele executa: depois de cada inicialização com `--engine wtf`, ele compara as duas (versão e canal de lançamento, dois arquivos pequenos) e não faz nada quando são iguais.

| o que está em /Applications | o que o `co` faz |
| --- | --- |
| nada | instala o build que acabou de iniciar |
| o navegador da OpenOnion, em uma versão mais antiga ou em outro canal | move-o para o Lixo como `WTF Browser <version> <date time>.app` e depois instala o build que acabou de iniciar |
| o mesmo build | nada |
| o navegador da OpenOnion, no mesmo canal, em uma versão mais nova que a executada pelo `co` | não mexe: outro `co` neste Mac, fixado em uma versão posterior, colocou-o ali, e um build mais antigo seria recusado |
| o app está aberto | não mexe e o substitui em uma inicialização posterior, quando estiver fechado |
| um app com esse nome que não é da OpenOnion | não mexe |
| você não tem permissão de escrita em `/Applications` | não mexe |

A cópia tem cerca de 350 MB e é feita em paralelo ao navegador, depois que ele já está no ar: ela não atrasa a inicialização, e uma cópia que falha não pode fazer a inicialização falhar. Um script que abre o WTF Browser e termina logo em seguida espera a cópia acabar. O que foi feito é impresso no stderr do processo que iniciou o navegador, e `co browser status` informa a situação atual:

```text
WTF Browser app: /Applications has 154.0.8037.100, the build co runs
WTF Browser app: /Applications has 151.0.7922.222, co runs 154.0.8037.100 — it is open, so co leaves it
WTF Browser app: /Applications has 155.0.8100.12, newer than the 154.0.8037.100 co runs, so co leaves it
WTF Browser app: none in /Applications — co installs the build it runs the next time it starts the WTF browser
```

Nada aqui é configurável, e o caminho gratuito do Chrome do sistema nunca toca em `/Applications`.

## Por que usar

Há duas formas de usar um navegador pela CLI, e você escolhe a cada comando:

- **Chamada direta de função**: `co browser go_to x.com`. Determinística e instantânea, sem cobrança de LLM; o custo de execução do navegador depende do motor escolhido. Ótima para scripts e para passos exatos que você já conhece.
- **Linguagem natural**: `co browser "find the cheapest flight"`. O agente de IA descobre os passos. Ótima quando você não quer detalhar cada um.

As duas controlam o **mesmo navegador aberto**, então você pode misturá-las: deixe as partes repetitivas em script e a parte difícil com o agente.

```bash
co browser go_to myapp.com/login
co browser "log me in and open the billing page"   # agent takes over the same window
co browser take_screenshot /tmp/billing.png           # back to a direct call
```

## Como funciona

O primeiro comando `co browser` inicia um pequeno **daemon** em segundo plano, dono de um navegador. Todos os comandos seguintes se conectam a ele por um socket local e controlam esse mesmo navegador. O daemon vive exatamente enquanto o navegador vive:

```
co browser go_to x.com   ──► starts daemon ──► opens browser ─┐
co browser click "Login" ──────────────────► same browser    │  state persists
co browser screenshot    ──────────────────► same browser    │
co browser close         ──► browser closes ──► daemon exits ─┘
```

Você nunca gerencia o daemon diretamente: o **primeiro comando o inicia**, e `close` (ou fechar a janela) o encerra. Não há um passo separado para "iniciar".

### Como um comando é encaminhado

A primeira palavra é comparada com os nomes das funções do navegador:

| Você digita | O que acontece |
| --- | --- |
| `co browser go_to x.com` | `go_to` **é** uma função → executa-a diretamente |
| `co browser "..."` | Entrega uma tarefa entre aspas ao agente de IA |
| `co browser frobnicate` | não corresponde a nada → `unknown command: frobnicate` (código de saída 1) |

> Coloque instruções em linguagem natural entre aspas: `co browser "click the blue button"`. Uma palavra solta que por acaso seja o nome de uma função (como `click`) é tratada como chamada direta, não como linguagem.

## Descubra as funções

A CLI descreve a si mesma: execute `help` para listar todas as funções disponíveis, com os argumentos e um resumo de uma linha (nenhum navegador é aberto):

```bash
co browser help
```

```
Functions:
  go_to(url) — Navigate to a URL.
  take_screenshot(path=None, full_page=False) — Take a screenshot of the current page...
  click(description) — Click on an element using natural language description.
  get_links_from_page(domain_filter='') — Extract all unique links from the current page...
  ...
```

Esta é a forma mais rápida, para uma pessoa ou um agente de IA, de achar o nome exato da função e os argumentos antes de chamá-la.

## Funções comuns

Qualquer função listada por `co browser help` pode ser chamada. Estas são as que você mais vai usar:

```bash
co browser go_to <url>                     # navigate
co browser get_current_url                 # print the current URL
co browser get_text                        # print visible page text
co browser take_screenshot /tmp/shot.png [--full-page]
co browser click "<description or selector>"
co browser type_text_by_selector <css> "<text>"
co browser fill_text_by_selector <css> --stdin < secret.txt  # replace controlled input; secret stays out of argv
co browser get_focused_element             # bounded JSON; password values are redacted
co browser keyboard_press Meta+a           # refused unless focus is editable
co browser get_links_from_page             # one link per line
co browser scroll                          # scroll the main content
co browser close                           # close browser, stop daemon
```

Os argumentos são strings simples; flags como `--full-page` e `--index=2` correspondem aos parâmetros da função, e `--index 2` ou `--full-page true` significam o mesmo que as formas com `=`. Em `fill_text_by_selector`, `type_text_by_selector` e `keyboard_type`, um `--stdin` no final lê o texto da entrada padrão redirecionada, para que senhas e códigos de uso único não apareçam nos argumentos do processo. Prefira `fill_text_by_selector` para substituir o valor de um campo controlado por um framework; use `type_text_by_selector` para acrescentar texto em um seletor.

`keyboard_type` e `type_text_by_selector` colam o texto como um único evento, então um post de 1.400 caracteres entra de uma vez, em vez de levar cerca de 0,1 s por caractere (#2901). Acrescente `--human` para digitar tecla por tecla em ritmo humano, em campos em que a cadência importa, como um formulário de login. Quando a colagem não funciona, como no Chrome headless no Windows via SSH, o texto inteiro é inserido pelo `Input.insertText` do CDP, que não precisa da área de transferência do sistema. O resultado diz o que aconteceu: `Entered by paste.`, `Entered by CDP insertText…` ou `Entered key by key.` Um campo que não aceita nenhuma das duas formas é digitado tecla por tecla: caracteres latinos um a um e trechos em chinês, japonês e coreano colados, recorrendo à composição por IME somente quando o texto do campo não mudou nada. Um editor de texto rico vazio (Feishu, Lark, Slate) substitui um marcador de largura zero na primeira colagem, então "cresceu exatamente o tamanho do texto" é o teste errado; desde a 1.8.9b19, o texto é digitado uma vez, não duas (#1877). Uma colagem que entra só em parte não é digitada de novo, então continue tirando uma captura de tela antes de pressionar Enter.

Antes de substituir o texto em foco com um atalho de teclado, inspecione o alvo:

```bash
co browser get_focused_element
co browser keyboard_press Meta+a       # macOS
co browser keyboard_press Control+a    # Windows/Linux
co browser keyboard_press Backspace
```

`get_focused_element` segue o foco para dentro de shadow roots abertos e informa se o alvo é editável. A prévia do valor tem tamanho limitado, e valores de senha são sempre ocultados. `keyboard_press` recusa selecionar tudo, Backspace e Delete quando o foco está fora de um input editável, de um textarea ou de um elemento contenteditable. Para um atalho proposital no nível da página, assuma o risco explicitamente com `--allow-non-editable`.

A inspeção do foco abrange o documento principal e os shadow roots abertos. Se o foco estiver dentro de um iframe, o resultado descreve o próprio iframe e o trata como não editável; shadow roots fechados não podem ser inspecionados. Nesses casos, o comando opta pelo lado seguro: indique o campo por seletor ou use a liberação explícita somente depois de verificar o frame e a ação pretendida no nível da página.

> **Use caminhos absolutos para os arquivos que o navegador lê.** `upload_file_by_selector` e `run_page_script` resolvem um caminho relativo a partir do diretório de trabalho do *daemon* (onde ele foi iniciado pela primeira vez), não do diretório em que você executa cada comando. As capturas de tela são a exceção: a imagem é transmitida de volta e salva pelo seu próprio comando, então o caminho é relativo a onde você o executou.

## Capturas de tela

`take_screenshot` grava um PNG e imprime **onde ele foi salvo**, não os dados da imagem:

```bash
$ co browser take_screenshot /tmp/shot.png
Screenshot saved to: /tmp/shot.png
```

Um caminho relativo é resolvido a partir do diretório em que você executou o comando. Omita o caminho e o nome é escolhido para você, em `.tmp/screenshots/` nesse diretório:

```bash
$ co browser take_screenshot
Screenshot saved to: /Users/you/project/.tmp/screenshots/screenshot-3f9a1c2b7d4e.png
```

Acrescente `--full-page` para capturar toda a altura rolável, em vez de só a área visível.

> **Por que um caminho, e não a imagem?** A função `take_screenshot()` por trás do comando retorna uma data URL em base64, que é o que o agente de IA "vê" durante uma tarefa entre aspas. Uma chamada direta pela CLI imprime de propósito o **caminho do arquivo**, para que `co browser take_screenshot` nunca encha o terminal com uma tela de base64. Abra o arquivo salvo ou passe-o adiante por pipe quando quiser a imagem em si.

## Uso em scripts

A saída é um stdout limpo, os erros vão para o stderr, e o código de saída é `0` em caso de sucesso / `1` quando a ação falhou (um seletor que não encontrou nada, um script ausente, um índice de página que não existe ou um comando que estourou o prazo de 120 segundos) / `2` para erro de uso (argumentos errados para uma função ou um endereço de `go_to` que não é uma URL da web) / `3` quando não há sobre o que agir (nenhum navegador aberto ainda ou uma aba `-t` desconhecida) / `4` quando outro agente está com a aba / `5` quando uma tarefa entre aspas não tem conta nem credenciais para rodar o modelo (`co auth`) / `6` quando o daemon em execução está preso a outro motor. Assim, os comandos se combinam como qualquer ferramenta Unix:

```bash
# Capture a value
url=$(co browser get_current_url)

# Pipe list output (one item per line)
co browser get_links_from_page | grep github | wc -l

# Fail-fast in a script
co browser go_to "$DEPLOY_URL" && co browser take_screenshot /tmp/deployed.png
```

## Compartilhe o navegador com outros agentes

Um computador, um navegador, muitas vezes vários agentes. Eles não se atrapalham porque usam abas com nome e porque dizem por quanto tempo esperam precisar de cada uma.

```bash
co browser tab open scrape --who alice --for "scrape pricing" --needs 10m
co browser -t scrape go_to example.com/pricing    # -t on EVERY command
co browser -t scrape get_text
co browser tab close scrape                        # release when done
```

`--needs` aceita `30s`, `10m` ou `2h`. Não é uma trava: é a estimativa que os outros agentes leem antes de tocar na sua aba:

```bash
co browser tab ls
```

```
Tabs (2):
   [scrape] https://example.com/pricing  who=alice  purpose='scrape pricing'  open 3m
      last: get_text · 12s ago
      owner expects to finish by 14:20 (7m left) — leave it alone until then
   [stale] https://...  who=bob  purpose='check stock'  open 2h
      owner expected to finish by 12:30 (1h ago) — free for another agent to close
```

**Dentro do prazo, não mexa nela**: abra a sua própria aba. **Depois que o prazo passou, a aba está livre**, e fechá-la é uma gentileza: uma estimativa que venceu com a aba ainda aberta significa que aquele agente caiu, não que ainda está trabalhando.

Uma aba aberta sem `--needs` fica livre depois de ~2 minutos de silêncio, o que é errado sempre que você está esperando uma página lenta ou uma pessoa. Informe o tempo.

As abas com nome também são o limite de concorrência. O daemon tem um único runtime asyncio de navegador: duas operações dirigidas a `scrape` entram em fila uma atrás da outra, enquanto `scrape` e `inbox` podem rodar ao mesmo tempo. Uma trava no registro decide as disputas pela aba antes que qualquer operação toque em uma página, então concorrência nunca significa dois agentes dividindo uma aba em silêncio.

Defina `CO_WHO` para que os seus comandos levem a sua identidade:

```bash
export CO_WHO=alice
```

## Headless ou com janela

Por padrão, o navegador é **visível** (uma janela real do Chrome que você pode acompanhar). Acrescente `--headless` para scripts e CI:

```bash
co browser --headless go_to example.com    # no window
co browser go_to example.com               # visible window (default)
```

O modo é fixado quando o daemon inicia (no primeiro comando que precisa de um; uma leitura como `get_current_url`, sem nada em execução, responde com código de saída 3 sem iniciá-lo). Um `--headless` que chega a um daemon que já mostra uma janela imprime um aviso no stderr em vez de ser ignorado. Para trocar de modo, execute antes `co browser close` e depois inicie de novo no modo que quiser.

## Agente em linguagem natural

Uma tarefa entre aspas executa o agente de navegador com IA completo no navegador aberto e imprime a resposta final:

```bash
co browser "search for wireless headphones and list the top 3 prices"
```

Este caminho usa chaves gerenciadas; execute `co auth` uma vez se vir uma mensagem de autenticação.

## Instalação

**Não precisa instalar nada (1.2.1+).** A biblioteca Patchright vem com o connectonion, e o primeiro comando que controla uma página instala um navegador automaticamente quando não existe nenhum: um download único, anunciado no terminal, para o seu diretório de usuário (sem direitos de administrador). Se houver um Google Chrome para desktop no local padrão, ele é detectado e usado no lugar, sem nenhum download.

Alternativa manual (versões mais antigas, computadores isolados da internet ou falha na instalação automática):

```bash
python -m patchright install chromium   # per-user, never needs admin
python -m patchright install chrome     # branded Chrome: best stealth, system installer
```

## Sessões e perfil

- Um runtime assíncrono de navegador por computador, com um perfil persistente em `~/.co/browser_profile/`, então os logins sobrevivem a reinicializações.
- O endpoint do daemon: um socket Unix em `/tmp/co-<user>/browser.sock` no Linux e `<per-user temp dir>/co-<user>/browser.sock` no macOS, o mesmo não importa como você entrou no sistema, já que nenhuma variável de sessão o desloca; e um named pipe por usuário no Windows (nativo, 1.2.1+, sem WSL). Substitua com `$CO_BROWSER_SOCK`. Um daemon que uma versão mais antiga iniciou em `$XDG_RUNTIME_DIR/co/`, `/run/user/<uid>/co/` ou `$TMPDIR/co-<user>/` ainda é encontrado até ser fechado.
- O trabalho dos clientes tem limites: 1 MiB por solicitação, prazos de leitura e resposta de 120 segundos, prazo de 120 segundos para o próprio comando (cancelado depois disso, o que libera a aba), 32 conexões admitidas (um comando além delas é informado de que o daemon está ocupado, no limite de conexões; `status`, `close`, `tab ls` e `tab close` são exceção, com oito conexões só para eles) e oito workers de transporte bloqueantes no Windows. Um cliente que se desconecta leva o próprio comando junto. A verificação de vida feita após a resposta roda depois que a conexão é fechada e dá 3 segundos ao Chrome; a falta de resposta nunca é interpretada como um navegador morto.
- O cliente espera 30 segundos por `status`/`tab ls` e, nos outros comandos, o prazo do próprio daemon (120 segundos, ou um `--timeout` maior mais 15) e mais 10 segundos para a resposta chegar. Uma leitura (`get_current_url`, `list_pages`, `cookies`, `save_state`, ...) consulta `status` a cada 10 segundos enquanto espera, então, diante de um daemon congelado, ela desiste tão cedo quanto `status` desistiria, enquanto uma leitura na fila atrás de um comando lento em um daemon vivo continua esperando. Um daemon que não diz nada (parado, travado) é informado como sem resposta, e `co browser close` o encerra à força e remove o socket, o `.pid` e o `.lock` que ele deixou.
- Sem nenhum daemon em execução, as leituras (`get_current_url`, `list_pages`, `cookies`, `save_state`, `tab ls`, `tab close`, `status`) respondem que não há navegador aberto e não iniciam nada, então um comando `--headless` posterior ainda decide o modo da janela.
- No Windows, `co browser close` só retorna depois que o daemon em serviço termina, então o próximo comando pode iniciar um daemon novo com segurança logo em seguida.
- Para uma execução de automação isolada, defina `$CO_BROWSER_PROFILE_DIR` como um diretório absoluto dedicado e `$CO_BROWSER_SOCK` como um socket dedicado. Mantenha o `$HOME` real; trocá-lo pode quebrar comportamentos do navegador e credenciais que dependem do sistema operacional. O motor pago Onion também respeita isso: o perfil dele vai para `$CO_BROWSER_PROFILE_DIR/onion` em vez do perfil do próprio app, `~/Library/Application Support/WTF Browser/profile` no macOS (uma pasta separada porque é um build do Chromium diferente do Chrome do sistema, que o motor gratuito abre no próprio diretório).
- Um supervisor pode definir `$CO_BROWSER_DAEMON_PID` com o PID positivo do daemon local dele que já está em execução. A partir daí, os comandos falham se esse dono registrado estiver ausente, tiver sido substituído ou estiver indisponível; eles nunca iniciam um daemon nem instalam um navegador. Sondagens de motor, reconexões e keepalives de leitura mantêm o mesmo vínculo. Um fechamento nunca vai atrás de um dono substituto para uma limpeza forçada. Mantenha essa variável restrita ao job supervisionado e use um endpoint e um perfil privados; o PID é uma restrição de ciclo de vida, não autenticação nem ID de sessão paga. Alvos privados explícitos do Host ignoram esse vínculo local. Sem ele, a inicialização normal no primeiro comando funciona como antes. Comandos comuns com o vínculo também pulam a instalação automática do cliente pago; um comando explícito `install-onion` continua sendo um pedido de instalação.

## Importe logins do Chrome

Um perfil de navegador novo começa sem nenhum login, e entrar de novo a partir de um navegador novo é exatamente o que alguns sites marcam como incomum. `co browser import` leva para o perfil do co browser a sessão que você já tem no Google Chrome:

```bash
co browser import --profile "Profile 1" --domain linkedin.com --dry-run   # sites and counts, nothing written
co browser import --profile "Profile 1" --domain linkedin.com             # asks once, then imports
co browser --engine wtf go_to https://www.linkedin.com/feed/              # check it landed signed in
```

- `--profile` recebe o nome da pasta do Chrome (`Default`, `Profile 1`) ou o nome que o Chrome mostra para o perfil (`openonion`). Padrão: `Default`.
- `--domain` mantém um site e os subdomínios dele; repita para incluir mais. Sem isso, todos os sites do perfil são importados.
- `--engine` escolhe o destino. Sem isso, a importação vai para o motor que `co browser config` indicar ou, na falta dele, para o WTF Browser pago, já que é esse o perfil que começa vazio. Uma importação de verdade inicia uma sessão de navegador, e uma sessão do WTF Browser é cobrada.
- `--dry-run` lista apenas os sites e a quantidade de cookies: sem Keychain, sem navegador.
- `--yes` pula a única confirmação; sem um terminal, é obrigatório.
- Um site em que o navegador de destino já está logado não é alterado e aparece como "already signed in in the target", com o nome do cookie de login encontrado, então uma importação nunca troca uma conta que o destino está usando. Estar logado significa ter um cookie de login, não um cookie qualquer: `user_session` em github.com, `li_at` em linkedin.com, `SID`/`__Secure-1PSID` em google.com, `auth_token` em x.com, `c_user` em facebook.com, `_aat` em airbnb.com; em outros sites, um cookie Secure e HttpOnly com nome de sessão (session/auth/token/sid) que o perfil do Chrome também tenha. Cookies anônimos de uma visita anterior não contam: a importação prossegue e informa quantos ela substituiu. `--replace` importa por cima de um login real; cookies com o mesmo nome, domínio e caminho são sobrescritos, e os demais ficam.

Como funciona: o comando lê uma cópia privada do banco de cookies do Chrome (o Chrome trava o arquivo enquanto está aberto, e o perfil de origem nunca é modificado), descriptografa-a com a chave "Chrome Safe Storage" do Keychain do macOS, do mesmo jeito que o Chrome, e grava cada site pela API de cookies do próprio navegador de destino (`add_cookies` do Playwright). Assim, o destino os criptografa como costuma guardar cookies, inclusive com um keychain simulado (mock). Os valores dos cookies nunca são impressos. O relatório cita cada cookie que foi pulado e o motivo: expirado, particionado (pertence a um único site que o incorpora), impossível de descriptografar ou recusado pelo navegador de destino.

Limites desta primeira versão:

- **Somente macOS e Google Chrome.** Outros navegadores e plataformas ainda não são lidos.
- **Somente cookies.** Local storage, senhas salvas, histórico e extensões não são importados; as senhas salvas nunca são lidas.
- **O diálogo do Keychain.** O macOS pode perguntar se `security` pode ler "Chrome Safe Storage". Essa é a chave com que o Chrome criptografa os cookies; escolha Permitir. Se você negar, nada é importado.
- **Sessões vinculadas ao dispositivo.** Um site que prende a sessão ao dispositivo (Google, alguns bancos) ainda pode pedir que você faça login. Verifique com `co browser --engine wtf go_to https://<site>`.
- O Playwright não consegue criar cookies host-only, então um cookie que o Chrome guardava para um host exato é definido como cookie de domínio para esse host; um cookie `__Host-` pode ser recusado pelo mesmo motivo, e isso é informado.

## Mensagens de erro

`go_to` retorna o código de saída `1` com `BrowserNavigationError` quando o proxy recusa a autenticação ou o Chromium devolve um erro de rede no lugar do documento de destino. O código é `NAVIGATION_PROXY_AUTH_FAILED` para um 407 observado ou um erro explícito de autenticação e `NAVIGATION_NETWORK_ERROR` para outras falhas de rede do Chromium (inclusive desafios recusados que o driver apresenta dessa forma). Essas mensagens omitem URLs e logs do driver que possam conter credenciais. Uma página vazia comum ou um documento HTTP 404 continua legível e não é tratado como falha de transporte.

Um endereço que não tem como carregar é recusado antes que qualquer coisa inicie, com código de saída `2`: um esquema que não seja `http`, `https`, `file`, `data`, `about` ou `chrome`, ou um texto que não seja um nome de host.

```bash
$ co browser go_to htp://example.com
go_to 'htp://example.com': htp: is not a web address this browser opens
Next: co browser go_to https://example.com   (http, https, file, data, about and chrome addresses)
```

Os erros são impressos no **stderr** e saem com código diferente de zero (`1` para uma ação que falhou; veja os demais em Uso em scripts). Cada um diz qual é o próximo passo, o que ajuda quando um agente de IA está usando a CLI e precisa se corrigir sozinho.

**Função desconhecida**

```bash
$ co browser frobnicate
unknown command: frobnicate
Run 'co browser help' to list functions, or 'co browser "<instruction>"' for natural language.
```

A primeira palavra não correspondeu a nenhuma função do navegador. Liste as funções com `co browser help` ou coloque uma tarefa completa entre aspas: `co browser "<instruction>"`.

**Argumentos errados**

```bash
$ co browser go_to
go_to: missing a required argument: 'url'
usage: co browser go_to(url, purpose='', who='', hours=0.0)
```

A função existe, mas os argumentos não se encaixam, então ela sai com `2` (uso) sem executar. A linha `usage:` mostra a assinatura exata; passe o argumento que falta: `co browser go_to example.com`. Um valor do tipo errado (`wait abc`) é o mesmo tipo de erro.

**Tempo esgotado**

```bash
$ co browser cookies --all
cookies did not finish within 120s — it was waiting on Chrome's cookie store — on macOS it waits on a Keychain prompt until someone answers it (look behind other windows).
It was cancelled; tab 'main' is free again.
Next: retry once that answers, or start over (logins are kept): co browser close
```

Todo comando recebe resposta em até 120 segundos, ou no `--timeout` maior dele mais 15; o cliente desiste 10 segundos depois disso se um daemon parado nunca responder. Um timeout do driver aparece da mesma forma, `go_to timed out: Timeout 30000ms exceeded.`, com um próximo passo, e não com o nome de uma exceção e um log de chamadas.

**Autenticação necessária** (somente para uma tarefa de navegador entre aspas)

```bash
$ co browser "find the price"
Browser agent requires authentication. Run: co auth
```

O agente em linguagem natural usa chaves gerenciadas. Execute `co auth` uma vez. Chamadas diretas de função não precisam disso.

**Patchright não instalado**

```bash
Browser tools not installed. Run: pip install patchright && patchright install chrome
```

## Solução de problemas

```bash
# Nothing happens / stuck browser → close and start fresh
co browser close

# See what the agent/daemon is doing
cat ~/.co/browser.log

# Authentication needed (only for a quoted browser task)
co auth
```

## Veja também

- [`co auth`](/cli/auth): chaves gerenciadas para o agente de tarefas do navegador
- [Biblioteca de ferramentas do navegador](/useful-tools/browser-tools): o `BrowserAutomation` nos seus próprios agentes
- [Templates](/tutorials/templates): crie um projeto cujo agente controla esta CLI
