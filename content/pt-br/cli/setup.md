---
title: "co setup: personalize seu perfil e importe skills | ConnectOnion"
description: "Personalize o perfil criado pelo co init, importe sua biblioteca de skills e repare a integração local com agentes de código sem substituir as suas próprias skills."
heading: "co setup: personalize seu perfil e importe skills"
source: "6da5260f966e"
anchors: ["what-setup-prepares","preserve-edits-or-recreate-the-profile","import-a-skill-library","authentication-and-recovery","options"]
---

`co init` prepara a identidade local, um perfil padrão, os links das skills incluídas e os índices de comandos dos agentes de código. Use `co setup` para personalizar esse perfil e importar as skills que você guarda em outras ferramentas de código.

```bash
co setup --name my-alias --bio "What I work on"
```

`--no-skills` pula a descoberta da biblioteca, a cópia e a geração do manifesto. Ele ainda repara a identidade, o perfil padrão, os links das skills incluídas e os índices de comandos.

Para preparar só essa integração local, sem importar a sua biblioteca:

```bash
co setup --no-skills
```

## O que o setup prepara

| Item | Comportamento |
| --- | --- |
| `~/.co/keys/` | Reutiliza a identidade do computador; cria uma quando não existe |
| `~/.co/keys.env` | Repara um arquivo ausente sem trocar a identidade; tenta a autenticação por chave gerenciada para uma identidade nova |
| `~/.co/agent.json` | Cria um perfil ausente; `--name` e `--bio` explícitos atualizam só esses campos |
| Links das skills incluídas | Vincula ao Codex e ao Claude Code instalados; mantém os seus próprios diretórios de skills |
| Índice de comandos gerado | Atualiza o bloco marcado nos arquivos de instruções dos agentes de código; mantém o seu próprio texto |
| `~/.co/skills/` | Descobre e importa a sua biblioteca, a menos que você use `--no-skills` |
| `agent.json.skills` | Gera metadados a partir dessa biblioteca, mantendo as escolhas de publicação existentes |

O setup executa essa preparação no processo atual da CLI. Ele não precisa de outra cópia do `co` instalada no PATH. Toda execução procura o que falta, mesmo quando a identidade já existe.

O diretório global padrão é `~/.co/`. Um `AGENT_CONFIG_PATH` explícito no processo seleciona juntos a identidade, o perfil e a biblioteca de skills do usuário; `co skills` e o plugin de skills em tempo de execução leem a mesma biblioteca. O `co setup` global não aceita um seletor `--env-file` de projeto; ele o recusa antes de criar ou reparar arquivos.

## Preserve as edições ou recrie o perfil

```bash
# Update only the named fields; keep other profile metadata
co setup --name writing-tools --bio "Tools for writing" --no-skills

# Recreate the complete profile, backing up the old file to agent.json.bak
co setup --name writing-tools --bio "Tools for writing" --force --no-skills
```

Sem opções de perfil, um perfil existente é mantido. Atualizar campos do perfil remove a assinatura anterior, para que o perfil alterado possa ser assinado de novo. `--force` recria o perfil; ele não substitui os diretórios de skills do usuário nem força a cópia da biblioteca importada. Para atualizar explicitamente uma skill importada, use `co skills copy <name> --force`.

## Importe uma biblioteca de skills

O setup padrão executa:

```bash
co skills discover
co skills copy --all
co skills manifest
```

As skills já importadas são mantidas. Entradas novas no manifesto usam `publish: false`; as escolhas de publicação existentes, as entradas manuais e os metadados extras das skills são preservados. Revise o perfil e a biblioteca antes de anunciar:

```bash
co skills list
co announce --dry-run
```

`--dry-run` mostra o anúncio proposto sem enviá-lo. O setup em si não publica um perfil. Veja em [co skills](/cli/skills) a precedência das fontes e o que acompanha um projeto.

## Autenticação e recuperação

O setup informa se há um token da OpenOnion presente, sem imprimi-lo nem afirmar que o servidor o verificou. Quando o token falta, a configuração local continua disponível, e `co auth` é impresso como a ação de recuperação. Um diretório de agente de código somente leitura é pulado, com um comando de reparo para executar em um shell com permissão de escrita.

```bash
co auth
co skills link
co skills index
```

## Opções

| Opção | Significado |
| --- | --- |
| `--name`, `-n` | Define o alias e o nome; o padrão para um perfil novo é `$USER` |
| `--bio`, `-b` | Define a bio; em um perfil existente, os campos omitidos não mudam |
| `--force`, `-f` | Recria o `agent.json`, com uma cópia de segurança do perfil antigo |
| `--no-skills` | Pula a importação da biblioteca do usuário; mantém o reparo da integração básica |

Use [co init](/cli/init) para a inicialização local, `co init ./` para um projeto existente ou [co create](/cli/create) para um diretório de projeto novo. Cada um completa a mesma integração local, então nenhum comando inicial deixa skills sem vínculo.

Na versão prévia 1.9.3rc26, executar a inicialização de novo também atualiza um link simbólico de skill incluída que aponte para um pacote ConnectOnion instalado mais antigo. Os diretórios de skills pessoais e os links fora da estrutura de pacotes instalados são preservados. Campos ausentes do perfil local recebem valores padrão; metadados de skill inválidos são mantidos, com a informação de como repará-los. Os quatro pontos de entrada compartilham esta preparação.
