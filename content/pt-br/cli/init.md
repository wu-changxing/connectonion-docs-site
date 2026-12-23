---
title: "co init: configuração local completa ou de um projeto | ConnectOnion"
description: "Inicialize a identidade, um perfil local, os links das skills incluídas e os índices de comandos. Execute de novo a configuração local ou do projeto para consertar o que falta sem perder suas edições."
heading: "Comando co init do ConnectOnion"
source: "0deb21e94754"
anchors: ["quick-start","global-setup-no-path","codex-cli-and-browser-sign-in","rem-setup","telling-codex-and-claude-code-that-co-exists","rerun-to-repair-missing-setup","project-setup-explicit-path","options","migrating-scripts"]
---

O `co init` prepara a identidade local, o perfil, a integração com agentes de código e o REM. A inicialização de um projeto exige um diretório explícito, como `co init ./`.

## Início rápido

```bash
co init                           # identity, profile, skills, command index and first REM notebook
co init --yes                     # same prompt-free global setup
co init --no-rem                  # skip REM setup
co init ./ --yes                  # configuration in this existing project
co init /path/to/project --yes    # configuration in another existing project
co init ./ --template co-ai       # also add the hosted agent template
```

O caminho precisa indicar um diretório existente. Use `co create my-agent` para criar um diretório novo com o modelo padrão `co-ai`.

## Configuração global: sem caminho

`co init` sozinho cria ou reutiliza a identidade de assinatura em `~/.co/keys/` e tenta autenticar a chave gerenciada, salvando as credenciais em `~/.co/keys.env`. Ele também cria o perfil local `~/.co/agent.json`, se não existir. Seu perfil existente é mantido; use `co setup --name my-agent --bio "My work" --no-skills` para personalizar só esses campos.

### Codex CLI e login pelo navegador

O `co init` global (inclusive com `--no-rem`) procura o Codex nesta ordem:

1. `codex` no PATH;
2. `/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex`;
3. `/Applications/Codex.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex`.

Um `CODEX_CMD` definido explicitamente é mantido. Uma instalação independente anterior em `~/.local/bin/codex` também é reutilizada quando esse diretório não está no PATH. Os turnos `codex exec` do REM e o `co rem doctor` usam a mesma busca.

Se nenhum estiver disponível, o init usa o [instalador independente oficial da OpenAI](https://github.com/openai/codex#installing-and-running-codex-cli) para macOS e Linux. Ele baixa o script por HTTPS de `https://chatgpt.com/codex/install.sh`, salva-o temporariamente e executa `sh` com `CODEX_NON_INTERACTIVE=true` e `CODEX_INSTALL_DIR="$HOME/.local/bin"`. O [instalador](https://github.com/openai/codex/blob/main/scripts/install/install.sh) confere os digests SHA-256 da versão antes de instalar. Não são necessários npm, Homebrew, sudo nem perguntas de instalação. O comando manual equivalente é:

```bash
curl -fsSL https://chatgpt.com/codex/install.sh | CODEX_NON_INTERACTIVE=true sh
```

Só se a tentativa independente falhar, o init tenta `npm install -g @openai/codex`, quando o npm está disponível, e depois `brew install --cask codex` no macOS, quando o Homebrew está disponível. O resumo informa o caminho reutilizado, a versão e o caminho instalados ou o motivo da falha com o comando exato para tentar de novo. Ele também imprime uma linha para desfazer. O instalador independente pode acrescentar um bloco de PATH `Codex installer` ao perfil do seu shell; abra um terminal novo para usar `codex` sem o caminho. O ConnectOnion consegue usar imediatamente o caminho completo instalado, inclusive em turnos agendados.

O init verifica `<resolved CLI> login status`. Se for preciso, executa `<resolved CLI> login`, que abre o navegador para o seu login no ChatGPT. Ele espera no máximo 45 segundos por essa tentativa e verifica o status de novo. Um cancelamento, uma falha ou um login não concluído no navegador não interrompe o resto do init. O REM usa o Claude Code como alternativa, se ele estiver pronto, depois de verificar `claude auth status --json`; caso contrário, registra que o agendamento espera o login do Codex, conclui a configuração do caderno local e imprime o comando de login exato, seguido de `co rem start`. Um caderno existente e o agendamento dele são preservados quando o init é repetido.

Para desfazer uma instalação independente, remova `~/.local/bin/codex`, `~/.local/bin/codex-code-mode-host` e `~/.codex/packages/standalone/` (ou o caminho do pacote impresso, se `CODEX_HOME` estiver definido) e depois o bloco entre `# >>> Codex installer >>>` e `# <<< Codex installer <<<` no perfil do seu shell. Mantenha `auth.json`, as sessões e suas outras configurações do Codex. As tarefas agendadas preservam `CODEX_HOME` e `CODEX_CMD` quando definidos. Para instalações por gerenciador de pacotes, use `npm uninstall -g @openai/codex` ou `brew uninstall --cask codex`.

### Configuração do REM

O `co init` global não faz perguntas de configuração; se faltar o login do Codex, ele abre o navegador. Ele prepara `~/.co/rem`, registra uma concessão de consentimento do init para as sessões locais do Codex e do Claude Code e para todas as caixas de e-mail autenticadas do Google e da Microsoft, instala a manutenção com o agendador habitual (Codex exec via launchd no macOS, timer de usuário do systemd no Linux) e monta o primeiro caderno em primeiro plano. A estimativa de custo é informativa, sem pausa para confirmação. `--yes` e as execuções sem terminal fazem o mesmo trabalho. Sem uma caixa de e-mail, ele continua com as sessões e imprime `co auth google` / `co auth microsoft`. Uma caixa conectada depois entra automaticamente na próxima rodada agendada; uma fonte removida explicitamente continua removida.

A saída final indica o agendador e explica como desfazer a configuração: `co rem stop` desliga o agendamento; `co rem sources` lista as fontes e `co rem sources remove SOURCE` remove uma; `co auth logout` remove as credenciais da OpenOnion. Não há um comando em `co auth` para desconectar uma caixa de e-mail; revogue o acesso à caixa na sua conta do Google ou da Microsoft. Depois de parar a manutenção, exclua `~/.co/rem` para remover o caderno.

`--no-rem` pula o REM, executar de novo o init global deixa inalterado um REM existente, e `--background` usa a mesma etapa do REM. Use `co rem init` para montar o caderno de novo. Sem um agendador compatível, o init ainda monta o caderno e explica como agendar a sincronização manual. Veja [REM: comece por aqui](rem.md#start-here).

Ele **não** cria nem modifica o `.env`, o `.co/`, o `agent.py` ou outros arquivos de projeto do diretório atual, mesmo quando é executado dentro de um projeto existente.

As credenciais globais de provedores já existentes são preservadas. Um `--key` explícito salva essa chave de provedor globalmente; chaves que só estão no ambiente do processo ou foram carregadas de um projeto não são copiadas para o armazenamento global. Evite deixar segredos no histórico do shell; também é possível editar o arquivo privado de chaves.

Se a autenticação não puder ser concluída, a configuração da identidade local continua disponível, e o comando diz para executar `co auth` depois. Uma inicialização local bem-sucedida não significa que os modelos gerenciados ou o e-mail estejam autenticados.

### Avisar o Codex e o Claude Code de que o `co` existe

`co init`, `co init ./`, `co create` e `co setup` fazem duas coisas para os agentes de código deste computador, somente para os instalados (aqueles cujo diretório `~/.codex` ou `~/.claude` existe):

- executam `co skills link`, para que as skills que vêm com o ConnectOnion apareçam em `~/.codex/skills/` e `~/.claude/skills/`;
- gravam o índice de comandos do ConnectOnion em `~/.codex/AGENTS.md` e `~/.claude/CLAUDE.md`, entre `<!-- co:begin <version> -->` e `<!-- co:end -->`. Ele é gerado a partir da CLI: algumas regras (usar `co commands` e `co <cmd> --help` antes de um navegador ou de um script; não sair à procura de credenciais) e uma linha por comando principal.

O comando imprime cada caminho que alterou. Um diretório em que ele não consegue gravar, como `~/.codex` dentro da sandbox do Codex, é pulado com uma linha que avisa isso, e o init termina mesmo assim; execute `co skills link` e `co skills index` fora da sandbox depois. Seus próprios diretórios de skills são mantidos, inclusive quando o init do projeto usa `--force`. O seu texto fora dos marcadores nunca é tocado. Para retirar o bloco: `co skills index --remove`; para atualizá-lo sem executar o init de novo: `co skills index`. Agentes iniciados com `host()` ou `co ai` atualizam sozinhos um bloco desatualizado, e o `co doctor` avisa quando um bloco está ausente ou desatualizado. Veja [co skills index](/cli/skills#co-skills-index).

### Execute de novo para consertar o que falta

A inicialização verifica estes arquivos em toda execução, inclusive quando já existe uma chave de assinatura. Ela restaura um `keys.env` ausente a partir dessa identidade, cria um perfil local ausente, conserta links simbólicos quebrados das skills incluídas e conecta um agente de código instalado desde a execução anterior. Preserva a identidade, o perfil, os diretórios de skills do usuário e o texto de instruções fora do bloco gerado. Não é preciso um `co skills link` separado depois da inicialização de um projeto.

O diretório global padrão é `~/.co/`; um `AGENT_CONFIG_PATH` explícito no processo seleciona juntos a identidade, o perfil e a biblioteca de skills do usuário. A instalação do navegador e a publicação continuam sendo comandos separados. O REM usa `~/.co/rem`, o mesmo padrão do `co rem`, independentemente de `AGENT_CONFIG_PATH`.

## Configuração de projeto: caminho explícito

`co init ./` usa a identidade global e inicializa o diretório selecionado. Ele também completa a mesma configuração de perfil local, skills e índice de comandos do init sem caminho. Não gera um par de chaves separado para o projeto nem inicializa o REM.

| Arquivo | Comportamento |
| --- | --- |
| `.env` | Cria ou acrescenta as credenciais que faltam; preserva os valores existentes de provedores e da aplicação |
| Entradas de identidade no `.env` | Atualizadas a partir da identidade global, inclusive depois de `co reset` |
| `CO_INVITE_CODE` | Criado uma vez por projeto; preservado nas execuções seguintes |
| `.co/host.yaml` | Cria a configuração do projeto, se não existir |
| `.co/docs/` | Atualiza a documentação incluída do framework |
| `.co/admins.txt` | Registra a identidade que criou o projeto como administradora |
| Arquivos do modelo, como `agent.py` | Só com `--template`; os arquivos existentes são preservados, a menos que você use `--force` |
| `.gitignore` | Acrescenta exclusões de segredos e de arquivos de execução ao inicializar dentro de um repositório Git |

As credenciais OAuth pessoais do Google e da Microsoft e os caminhos de configuração específicos do computador não são copiados das chaves globais para um projeto. Mantenha tanto o `.env` quanto o `keys.env` fora do controle de versão.

```bash
# Add configuration without generating agent.py
co init ./ --yes

# Add the hosted template
co init ./ --template co-ai --yes

# Generate a custom agent
co init ./ --template custom --description "Monitor a site and alert me"

# Refresh configuration and bundled docs without selecting a code template
co init ./ --yes
```

Diretórios não vazios e especiais pedem confirmação, a menos que `--yes` seja informado. `--yes` não autoriza sobrescrever o código de um modelo já existente; `--force`, sim. Trate o `.co/docs/` atualizado como referência gerada do framework, não como um lugar para anotações pessoais.

## Opções

| Opção | Significado |
| --- | --- |
| `PATH` | Diretório de projeto existente, opcional; sem ele, a configuração é global |
| `--key` | Chave de provedor explícita: armazenamento global sem PATH, configuração do projeto com PATH |
| `--yes`, `-y` | Pula as confirmações do projeto |
| `--template`, `-t` | Só para projetos: `co-ai` ou `custom`; se omitido, apenas a configuração |
| `--description` | Só para projetos: descrição de um modelo personalizado |
| `--force` | Só para projetos: permite substituir arquivos existentes do modelo |

As opções exclusivas de projeto usadas sem PATH falham antes de gravar arquivos e mostram um exemplo com `co init ./`.

## Migrar scripts

Os comandos que antes dependiam da inicialização implícita de projetos precisam acrescentar um caminho:

```bash
# Before: co init --yes --template co-ai
co init ./ --yes --template co-ai
```

Os scripts de configuração global podem manter `co init --yes`. O `co create` agora completa a mesma configuração local para agentes de código quando cria um projeto. Durante a execução, as variáveis explícitas do processo têm prioridade sobre o arquivo env selecionado, que é o `~/.co/keys.env` global, a menos que `co --env-file PATH` indique o arquivo de um projeto; não há alternativa chave a chave entre arquivos. `co env` mostra o que o arquivo selecionado contém, e `co env set` o edita. Veja na [referência da CLI](/cli) a autenticação e o diagnóstico de credenciais.

Na versão prévia 1.9.3rc26, executar a inicialização de novo também atualiza um link simbólico de skill incluída que aponta para um pacote mais antigo do ConnectOnion instalado. Os diretórios pessoais de skills e os links fora da estrutura dos pacotes instalados são preservados. Os campos ausentes do perfil local recebem valores padrão; os metadados inválidos de uma skill são mantidos, e o comando informa como consertá-los. Os quatro pontos de entrada compartilham essa preparação.
