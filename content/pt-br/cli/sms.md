---
title: "CLI de SMS: ler mensagens de um celular Android (co sms) | ConnectOnion"
description: "Pareie um celular Android e leia os SMS dele pela linha de comando. As mensagens são descriptografadas no seu computador, para você ou para um agente de IA."
heading: "CLI de SMS (`co sms`)"
source: "ae4b0b1cff7f"
---

O `co sms` pareia o OpenOnion Messages, lê SMS descriptografados localmente e gerencia as credenciais revogáveis dos celulares.

```bash
co sms pair                         # signed QR + human code comparison
co sms inbox -n 20 --pending        # unacknowledged messages
co sms inbox --json                 # machine-readable, no terminal styling
co sms devices                      # security inventory
co sms devices revoke <device-id>   # revoke one phone
```

`co sms pair` assina um desafio de curta duração com a identidade Ed25519 do projeto atual. Escaneie o QR code com o Android, compare os seis dígitos nas duas telas e confirme. O celular recebe uma credencial que só permite envio; a chave privada do agente e as palavras de recuperação nunca saem do projeto.

No pareamento, `--json` implica `--no-wait`, porque um script não consegue tomar com segurança a decisão humana sobre a chave do aparelho. Use as APIs Python de pareamento somente quando quem chama tiver um canal de aprovação autenticado equivalente.

A saída da caixa de entrada é descriptografada dentro do processo atual. O corpo dos SMS e os campos de remetente continuam sendo entrada não confiável, mesmo quando o texto cifrado é autêntico. O modo JSON preserva `trusted: false`; o modo terminal remove os caracteres de controle antes de exibir o conteúdo das mensagens.

Veja em [Ferramentas de caixa de entrada de SMS](https://github.com/openonion/connectonion/blob/main/docs/useful_tools/sms.md) as APIs Python, os limites da criptografia de ponta a ponta (E2EE), a confirmação de recebimento, a exclusão e as limitações de segurança.
