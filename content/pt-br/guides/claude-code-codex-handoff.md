---
title: "Transferir sessões entre Claude Code e Codex | ConnectOnion"
description: "Transfira uma sessão do Codex para o Claude Code ou faça o caminho inverso. Revise o rascunho com dados ocultados, envie-o a você ou a um colega e retome na pasta do projeto."
heading: "Transfira uma sessão entre o Claude Code e o Codex ou compartilhe-a com um colega"
lead: "Transfira uma sessão do Codex para o Claude Code ou faça o caminho inverso. Revise o rascunho com dados ocultados, envie-o a você ou a um colega e retome na pasta do projeto."
source: "380bf72224ee"
anchors: ["install-the-skill-and-cli","preview-the-session-in-the-project-folder","check-the-redactions-and-approve-the-exact-draft","paste-the-line-and-resume-the-conversation","ask-a-question-or-return-the-result","protect-the-handoff-link","faq","can-i-import-a-codex-session-into-claude-code-on-another-computer","how-do-i-share-a-claude-code-session-with-a-colleague","can-i-export-a-claude-code-conversation-to-markdown","related"]
---

**Para continuar uma sessão do Codex no Claude Code, envie-a a você mesmo.** Revise o rascunho com os dados ocultados, aprove-o e cole a linha que o `send` imprime em uma conversa nova do Claude Code, na mesma pasta do projeto. Para o caminho inverso, comece no Claude Code e cole no Codex. Mesmo em uma única máquina, o `co handoff`, que é experimental, usa o [serviço de handoff criptografado](https://handoff.openonion.ai). Não existe importação offline.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale a skill e a CLI

Instale a [skill de handoff](https://github.com/openonion/handoff) no seu agente de código e atualize a CLI do ConnectOnion. O comando pip permite versões prévias. Quem recebe precisa de acesso à rede e do Codex ou do Claude Code.

```bash
npx skills add openonion/handoff
pip install --upgrade --pre connectonion
```

## 2. Veja a prévia da sessão na pasta do projeto

Na sessão original, peça: “Prepare um handoff para [bob@example.com](mailto:bob@example.com) e me mostre a prévia.” Ou use o exemplo de terminal abaixo para enviar a você mesmo. Substitua `you@example.com` pelo seu próprio e-mail ou por um contato salvo. O destinatário é obrigatório e também pode ser um endereço de agente `0x` completo.

Use `--agent claude` para partir do Claude Code. Sem `--agent`, o co escolhe a sessão compatível mais recente desta pasta. Use `--session` com um ID ou um caminho para selecionar uma mais antiga.

```bash
co handoff send you@example.com "Continue the slugify tests in Claude Code" --agent codex
```

## 3. Confira o que foi ocultado e aprove exatamente esse rascunho

O primeiro comando só mostra a prévia. Confira o destinatário, suas mensagens, as respostas citadas (as longas podem aparecer encurtadas), o relatório, o local do código e as alterações anexadas, se houver. Para revisar o texto, gere outra prévia com `--edit`. Use `--no-code` para deixar de fora commits ainda não enviados por push e alterações sem commit. O relatório e a notificação só aceitam `--lang en` ou `--lang zh`.

Só quando estiver satisfeito, use o mesmo destinatário e substitua o ID do exemplo pelo ID do rascunho revisado. O envio exige `--draft <id> --yes`.

```bash
co handoff send you@example.com --draft ho-1a2b3c4d --yes
```

## 4. Cole a linha e retome a conversa

Copie a linha impressa pelo `send` ou incluída na notificação. Na mesma pasta, abra uma conversa nova na outra ferramenta e cole a linha. Um colega deve abrir a própria pasta do projeto. O agente executa `co handoff accept <code>` com o código do prompt. O aceite informa ao remetente o endereço do seu agente.

Procure `Handoff from <sender>: <title>` na barra lateral do Codex ou em `/resume`, ou execute `claude --resume` no Claude Code. Se a conversa não aparecer, execute `co handoff thread <id> --agent claude` na pasta do projeto, com o ID do handoff aceito. Para o Codex, use `--agent codex`.

## 5. Faça uma pergunta ou devolva o resultado

Quem recebe usa o código do prompt em `co handoff ask <code> "Should we keep underscores?"` e `co handoff done <code> "Added slugify tests"`. Acrescente `--file result.patch` para devolver um patch. Quem envia usa o ID do handoff em `co handoff status <id>` e `co handoff answer <id> "Yes, keep them"`.

## 6. Proteja o link do handoff

Revise a prévia mesmo depois da ocultação automática. Credenciais detectadas bloqueiam o envio. As chamadas de ferramentas e a saída delas ficam no seu computador. O handoff é criptografado na sua máquina, mas a notificação é um e-mail comum. O link contém a chave, então mantenha em sigilo o link e a linha para colar. O prazo de retenção é limitado. Use `co handoff withdraw <id>` para remover a página antes do prazo e impedir que o handoff seja aceito. Os e-mails já entregues e as cópias baixadas permanecem.

## Perguntas frequentes

### Posso importar uma sessão do Codex para o Claude Code em outro computador?

Sim. Envie a você mesmo e depois cole a linha no Claude Code, na pasta do projeto do segundo computador. Os dois dispositivos precisam de acesso ao serviço ao enviar ou receber.

### Como compartilho uma sessão do Claude Code com um colega?

Execute `co handoff send bob@example.com "Review the slugify tests" --agent claude` com o endereço da pessoa. Revise a prévia e aprove esse rascunho para o mesmo endereço. Ela pode colar a linha no Codex ou no Claude Code.

### Posso exportar uma conversa do Claude Code para Markdown?

Não existe um comando de exportação para Markdown. Você pode copiar a prévia em Markdown sem enviá-la.

## Veja também

- [Referência do comando co handoff](/cli/handoff)

Atualizado em 2026-12-23. Comandos verificados na ajuda do co 1.9.8a26+rempages.1.
