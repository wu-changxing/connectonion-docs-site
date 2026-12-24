---
title: "Dar um endereço de e-mail próprio a um agente de IA | ConnectOnion"
description: "O co init dá ao agente de IA uma caixa de e-mail própria em 0x…@mail.openonion.ai, sem registros DNS nem provedor de e-mail. Envie com co email send, leia com co email inbox e reserve um nome legível."
heading: "Como dar a um agente de IA um endereço de e-mail próprio"
lead: "O co init dá ao agente de IA uma caixa de e-mail própria em 0x…@mail.openonion.ai, sem registros DNS nem provedor de e-mail. Envie com co email send, leia com co email inbox e reserve um nome legível."
source: "4411b8e87c36"
anchors: ["create-the-agent39s-identity","find-its-address","send-an-email","read-what-arrives","claim-a-readable-name-optional","faq","do-i-need-to-set-up-dns-or-an-email-provider","can-people-reply-to-the-agent","can-another-account-use-the-same-address","how-is-this-different-from-connecting-gmail","related"]
---

Execute `co init`. O agente recebe um par de chaves, um endereço 0x e uma caixa de e-mail em `0x…@mail.openonion.ai`. A caixa é hospedada pela OpenOnion, então você não precisa de conta em um provedor de e-mail nem de registros DNS. O agente envia com `co email send` e lê com `co email inbox`. Para ter um endereço legível, `co email name <name> --buy` reserva `name@openonion.ai` usando seus créditos.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Crie a identidade do agente

`co init` gera o par de chaves e faz o login, o que ativa a caixa de e-mail.

```bash
pip install connectonion
co init
```

## 2. Descubra o endereço dele

`co status` mostra o endereço do agente, o e-mail e o saldo de créditos.

```bash
co status
# │ Email: 0xcbef…@mail.openonion.ai
```

## 3. Envie um e-mail

Destinatário, assunto e corpo.

```bash
co email send alice@example.com "Hello" "Sent by my agent."
```

## 4. Leia o que chega

Ler uma mensagem não a marca como lida, a menos que você passe `--mark-read`.

```bash
co email inbox --unread
co email read 42
```

## 5. Reserve um nome legível (opcional)

Veja se o nome está livre e quanto custa e, então, reserve-o. O valor é descontado dos seus créditos da OpenOnion.

```bash
co email name support
co email name support --buy
```

## Perguntas frequentes

### Preciso configurar DNS ou um provedor de e-mail?

Não. A caixa de e-mail é um serviço hospedado pela OpenOnion, então não há registros SPF, DKIM ou MX nem conta no SendGrid ou no Resend.

### As pessoas podem responder ao agente?

Sim. As respostas chegam à caixa de entrada do agente: `co email inbox` lista as mensagens e `co email read` mostra o corpo.

### Outra conta pode usar o mesmo endereço?

Sim. `co email share` permite que outra conta envie e/ou leia como um dos seus endereços sem transferi-lo, e `co email unshare` revoga essa permissão.

### Qual é a diferença em relação a conectar o Gmail?

Este é o endereço do próprio agente. Já conectar o Gmail com `co auth google` faz o agente trabalhar na sua caixa de e-mail.

## Veja também

- [Referência do co email](/cli/email)
- [Dar acesso ao Gmail e ao Outlook a um agente de IA](/guides/ai-agent-gmail)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.
