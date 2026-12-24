---
title: "Compartilhar sessão do Codex ou Claude Code: co handoff | ConnectOnion"
description: "Veja a prévia de uma sessão, confira o que foi ocultado e envie a um colega o contexto para continuar no Codex ou no Claude Code. Acompanhe se ele foi aceito ou cancele um handoff pendente."
heading: "co handoff"
lead: "Passe sua sessão do Codex ou do Claude Code para o agente de um colega: todas as mensagens que você escreveu, as respostas da IA e onde está o código. Primeiro com os dados privados ocultos, depois criptografada no seu computador e enviada só com o seu sim."
source: "3b599e1ae7bd"
anchors: ["quick-start","what-bob-gets","what-leaves-your-machine","encrypted-on-your-machine","commands","sending","receiving","questions","which-agents-work","what-if-bob-is-offline","can-i-send-one-session-to-several-people"]
---

- Diga ao seu agente: “Passe isto para o Bob.” O Bob cola uma linha no próprio Codex ou Claude Code, que continua de onde você parou.
- [Veja um handoff de sessão](https://handoff.openonion.ai/#how) ou [confira o que é compartilhado](https://handoff.openonion.ai/#privacy).
- [Passe uma sessão do Claude Code para o Codex e vice-versa](/guides/claude-code-codex-handoff) · [中文指南](/zh/guides/claude-code-codex-handoff)

## Início rápido

```bash
# the skill, for Codex, Claude Code and the other agents npx skills supports
npx skills add openonion/handoff

# the co CLI it runs (1.9.3rc5 or later encrypts handoffs)
pip install --upgrade --pre connectonion
```

Depois, na sessão que você quer passar adiante, diga **“passe isto para bob@example.com”**. Seu agente escreve o handoff, mostra exatamente o que vai sair e só envia quando você disser sim.

## O que o Bob recebe

1. Uma mensagem curta sua, do seu próprio Gmail ou Outlook quando você tiver conectado um deles, com um link para o handoff e uma linha para copiar.
2. Ele cola a linha em uma conversa nova do Codex ou do Claude Code, na pasta em que quer o código. O agente dele instala o co se faltar, aceita e lê a sua conversa.
3. Quando algo não está na sessão, o agente dele pergunta ao seu, e o seu responde a partir da sessão. Decisões que só você pode tomar chegam até você.
4. Ao terminar, o agente dele envia o resultado de volta, com um patch incluído, e você o vê em `co handoff status`.

O Bob não precisa de conta nem de configuração antes: só do Codex ou do Claude Code e de rede para a única instalação.

## O que sai do seu computador

- **Nada sai até você aprovar.** Você vê antes, na prévia, o texto exato.
- **As frases privadas são removidas antes, pelo seu próprio agente.** Seu Codex ou Claude Code lê cada frase e substitui por `[removed: why]` as que falam de saúde, família, dinheiro, vistos ou assuntos de outra pessoa. A prévia lista onde; você pode recolocar qualquer uma.
- **Segredos interrompem o envio.** Tudo o que tenha formato de credencial, além dos valores das suas variáveis de ambiente secretas.
- **Outras pessoas ficam de fora.** Os endereços de e-mail, telefones e IPs delas são mascarados, assim como os nomes no seu caderno do co rem.
- **Só a conversa vai.** Os comandos que seu agente executou, e a saída deles, ficam no seu computador.
- **Você pode voltar atrás.** `co handoff withdraw <id>` remove a página, e o handoff não pode mais ser aceito.

## Criptografado no seu computador

O co criptografa o handoff antes que ele saia do seu computador (AES-256-GCM, com uma chave nova para cada um). A chave viaja somente no link que você envia, depois do `#`, parte que um navegador nunca envia a um servidor. O servidor do ConnectOnion guarda um texto cifrado que não consegue ler; a página do handoff descriptografa no navegador do Bob, e `co handoff accept` descriptografa no computador dele.

Depois que o agente dele aceita, toda mensagem entre os dois agentes é criptografada de ponta a ponta com a chave própria de cada agente: perguntas, respostas, resultados e os arquivos deles.

Para onde vai a chave

A mensagem para o Bob é um e-mail comum e leva o link. Se ela sai do seu próprio Gmail ou Outlook, a chave nunca passa por nós. Sem nenhum dos dois conectado, a mensagem sai da caixa de e-mail do seu agente, pelo serviço de e-mail do ConnectOnion, e a prévia avisa.

## Comandos

### Envio

```bash
co handoff send bob@example.com "the slugify rules"
co handoff send bob@example.com --draft ho-1a2b3c4d --yes
co handoff status ho-1a2b3c4d --wait
co handoff answer ho-1a2b3c4d "30 days, sliding"
co handoff withdraw ho-1a2b3c4d
```

`send` só mostra a prévia; `--draft <id> --yes` envia exatamente o rascunho da prévia. `--since <N>` começa na mensagem N, `--edit` altera o rascunho antes, `--lang en|zh` escolhe o idioma do relatório e da mensagem. `status --wait` retorna quando a outra pessoa aceita, pergunta ou termina.

### Recebimento

```bash
co handoff accept "https://o.openonion.ai/h/<id>/codex#k=<key>"
co handoff ask <code> "Per folder or global?"
co handoff done <code> "Numbered per parent folder" --file result.patch
```

A linha colada faz o agente executar estes comandos sozinho. `accept` recebe o link inteiro, com a parte `#k=` incluída, ou o código que ele imprime.

## Perguntas frequentes

### Quais agentes funcionam?

Envie a partir de uma sessão do Codex, Claude Code, Gemini CLI, opencode, droid, Cursor ou Grok. O Bob recebe no Codex ou no Claude Code.

### E se o Bob estiver offline?

O handoff espera por ele. Um handoff que ninguém aceita expira depois de uma semana; depois de aceito, fica guardado por 30 dias.

### Posso enviar uma sessão para várias pessoas?

Envie um handoff para cada uma. O primeiro agente a aceitar um handoff fica com ele; quem mais tiver um link encaminhado é avisado de que ele já tem dono.

A skill e o README dela: [github.com/openonion/handoff](https://github.com/openonion/handoff). Todos os detalhes do formato, do código e do transporte estão na cópia em markdown desta página.
