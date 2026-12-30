---
title: "WhatsApp CLI: envie uma mensagem pelo terminal do Linux ou Mac | ConnectOnion"
description: "Envie mensagens e arquivos no WhatsApp pelo terminal do Linux ou do Mac com co whatsapp, ou use a Cloud API da Meta. Veja as diferenças e o risco de banimento."
heading: "Como enviar uma mensagem no WhatsApp pela linha de comando"
lead: "co whatsapp send envia uma mensagem a partir de um número do WhatsApp conectado ao computador."
source: "8cc0e831f71b"
anchors: ["1-choose-the-account", "2-install", "3-link-the-dedicated-number", "4-check-the-recipient", "5-send-text-a-photo-or-a-file", "6-send-to-a-group-by-name-preview-199a12-only", "faq", "can-i-use-my-personal-number", "does-the-phone-have-to-stay-on", "can-i-message-many-people", "can-claude-code-or-another-ai-agent-send-these-messages", "what-was-checked-for-this-guide", "related"]
---

**Risco de banimento:** o `co whatsapp` é um cliente não oficial. Ele conecta o computador pelo neonize e pelo whatsmeow, usando o mesmo mecanismo do WhatsApp Web. Os termos do WhatsApp não cobrem esse uso. Automatizar uma conta comum viola a Business Messaging Policy, e a Meta bane números por isso. **Use somente um número dedicado.** Para falar com clientes, use a WhatsApp Cloud API, da Meta.

## 1. Escolha a conta

| | `co whatsapp` | WhatsApp Cloud API |
|---|---|---|
| Número | Um número dedicado, conectado por QR Code | Um número comercial registrado na Meta |
| Grupos criados por pessoas | Sim | Não |
| Primeira mensagem para alguém | Qualquer texto | Um modelo aprovado pela Meta |
| Permitido pelo WhatsApp | Não, há risco de banimento | Sim |

## 2. Instale

No Linux, troque a segunda linha por `sudo apt install libmagic1`.

```bash
pip install 'connectonion[whatsapp]'
brew install libmagic
```

Se o ConnectOnion pedir para ser inicializado, rode `co init --no-host --no-rem`. O `co init` sem opções também inicia um Host em segundo plano e cria um caderno do REM. Com `--no-host`, você pula o Host; com `--no-rem`, pula o caderno.

## 3. Conecte o número dedicado

No celular, abra **Dispositivos conectados**, toque em **Conectar dispositivo** e leia o QR Code. Se você não estiver vendo esse terminal, use `--phone` com o número dedicado para conectar por código de pareamento. Deixe o processo de escuta aberto e use outro terminal nos próximos passos.

```bash
co whatsapp listen
# ou:
co whatsapp listen --phone +61412345678
```

## 4. Confira o destinatário

O `lookup` informa se o número tem WhatsApp, sem avisar a pessoa.

```bash
co whatsapp lookup +61412345678
```

## 5. Envie texto, foto ou arquivo

Cada comando de envio abaixo manda a mensagem na hora, sem pedir confirmação, e mostra o ID da nova mensagem. Informe o número completo com o código do país, o nome de um contato salvo ou o ID da conversa. Para grupos, rode `co whatsapp chats` e copie o ID do grupo, que termina em `@g.us`. A lista mostra as conversas que esta caixa de entrada já registrou.

```bash
co whatsapp chats
co whatsapp send +61412345678 "O backup terminou"
co whatsapp send 1203630000000@g.us "O backup terminou"
co whatsapp send +61412345678 --file report.pdf
co whatsapp send +61412345678 --image chart.png "Gráfico de hoje"
```

O `--file` envia documentos de até 100 MB. O `--image` envia imagens JPEG, PNG ou WebP de até 16 MB. Adicione `--plain` para enviar o texto exatamente como foi digitado, sem interpretar Markdown. Se você informar só o destinatário, o comando lê a mensagem da entrada padrão, o que permite enviar avisos a partir de scripts. Nesse caso, use um destinatário fixo que você já conferiu e evite que uma falha ou repetição do script gere mensagens indesejadas.

```bash
echo "Deploy concluído" | co whatsapp send 1203630000000@g.us
```

## 6. Envie pelo nome do grupo (somente versão prévia 1.9.9a12)

Enviar pelo nome do grupo só funciona na **versão prévia**, conferida na 1.9.9a12. A versão estável 1.9.8.post1 exige o ID do grupo, como mostrado acima. Para testar a versão prévia, instale-a em um ambiente Python separado:

```bash
pip install --pre 'connectonion[whatsapp]'
co whatsapp group ls --search onboarding
co whatsapp send "Acme onboarding" "Os arquivos estão prontos"
```

Consulte a [tabela de comandos da versão estável](/pt-br/cli/whatsapp#stable-commands-198post1) para ver os demais comandos.

## Perguntas frequentes

### Posso usar meu número pessoal?

Use um número dedicado. O dispositivo conectado vê todas as conversas daquele número, e a Meta pode bani-lo.

### O celular precisa ficar ligado?

Funciona como o WhatsApp Web: a conta fica no celular. Abra o WhatsApp no celular de vez em quando para a conexão não expirar.

### Posso enviar para muitas pessoas?

Para isso, use a Cloud API e envie apenas para clientes que concordaram em receber suas mensagens.

### O Claude Code ou outro agente de IA consegue enviar essas mensagens?

Sim. Em [Claude Code e WhatsApp](/guides/claude-code-whatsapp) (em inglês), o Claude Code escreve rascunhos e espera sua aprovação antes de enviar. Para outros agentes, veja [conecte um agente de IA ao WhatsApp](/pt-br/guides/ai-agent-whatsapp).

### O que foi conferido neste guia?

Os comandos foram conferidos na ajuda da versão estável 1.9.8.post1 e da versão prévia 1.9.9a12 do ConnectOnion, no Linux. Nenhuma conta do WhatsApp foi conectada e nenhuma mensagem foi enviada.

## Relacionados

- [Referência do co whatsapp](/pt-br/cli/whatsapp)
- [Claude Code e WhatsApp](/guides/claude-code-whatsapp)
- [Conecte um agente de IA ao WhatsApp](/pt-br/guides/ai-agent-whatsapp)
