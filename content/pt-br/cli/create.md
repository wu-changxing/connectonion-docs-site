---
title: "co create: crie um projeto de agente já configurado | ConnectOnion"
description: "Crie um projeto de agente hospedado e prepare, no mesmo comando, a identidade local, o perfil, as skills incluídas e os índices de comandos dos agentes de código."
heading: "co create: comece um novo projeto de agente"
source: "1337c1a1c6ea"
anchors: ["what-it-prepares","templates","options"]
---

`co create` cria um diretório de projeto com o template hospedado `co-ai` e completa a identidade local, o perfil, os links das skills incluídas e os índices de comandos dos agentes de código. Você pode começar por este comando, sem executar `co init` antes.

```bash
co create my-agent --yes
cd my-agent
co host --agent agent.py
```

O nome precisa ser o de um diretório novo. Para inicializar um diretório existente, use `co init ./ --yes` ou acrescente `--template co-ai` para receber o código do template.

## O que ele prepara

| Escopo | Arquivos e comportamento |
| --- | --- |
| Computador | Cria ou reutiliza a identidade em `~/.co/keys/`; repara o `keys.env` quando ele não existe |
| Perfil local | Cria o `~/.co/agent.json` se não existir; mantém as edições de um perfil existente |
| Agentes de código | Vincula as skills incluídas ao Codex e ao Claude Code instalados e atualiza os índices de comandos gerados para eles |
| Projeto novo | `agent.py`, dependências e arquivos de contêiner do template, `.env`, `.co/host.yaml`, documentação do framework e o centro de controle |
| Acesso ao projeto | Cria um código de convite do projeto e registra como administrador a identidade que o criou |
| Repositório Git | Acrescenta ao `.gitignore` as exclusões de segredos e de arquivos de execução |

Os projetos usam a identidade do computador; eles não recebem um novo par de chaves de assinatura. Ter a configuração global pronta não pula as verificações dos agentes de código. Um link que falte, ou um agente de código instalado depois, é conectado quando você cria outro projeto. Os diretórios de skills do usuário e o texto de instruções próprio fora do índice gerado são preservados.

A autenticação por chave gerenciada é tentada quando não há token gerenciado registrado. Se o backend estiver indisponível, a criação pode continuar com a configuração local e as suas próprias chaves de provedor. Concluir a parte local não prova que um token gerenciado seja válido. Veja em [co init](/cli/init) a configuração local compartilhada e os limites das credenciais.

## Templates

| Template | Finalidade |
| --- | --- |
| `co-ai` | Agente hospedado padrão; especialize o papel dele e as skills do projeto |
| `custom` | Gera o `agent.py` a partir de uma descrição, usando uma chave de modelo disponível |

```bash
co create my-agent --template co-ai --yes
co create site-monitor --template custom --description "Monitor a site and alert me"
```

A geração personalizada chama um modelo. O template padrão copia o código incluído no pacote. Nomes antigos de template, como `minimal` e `browser`, não estão mais disponíveis; a CLI lista as opções aceitas quando não conhece um template.

## Opções

| Opção | Significado |
| --- | --- |
| `NAME` | Diretório do projeto novo; omita para escolher um nome sugerido |
| `--template`, `-t` | `co-ai` (padrão) ou `custom` |
| `--description` | O que um agente personalizado deve fazer |
| `--key` | Chave de provedor explícita para este projeto |
| `--yes`, `-y` | Pula as perguntas interativas |

Um diretório existente é recusado antes da criação da identidade e da autenticação, com a sugestão de um nome livre. Projetos existentes podem ser atualizados com `co init ./`. Para personalizar o perfil e importar outras skills, veja [co setup](/cli/setup).

Na versão prévia 1.9.3rc26, executar a inicialização de novo também atualiza um link simbólico de skill incluída que aponte para um pacote ConnectOnion instalado mais antigo. Os diretórios de skills pessoais e os links fora da estrutura de pacotes instalados são preservados. Campos ausentes do perfil local recebem valores padrão; metadados de skill inválidos são mantidos, com a informação de como repará-los. Os quatro pontos de entrada compartilham esta preparação.
