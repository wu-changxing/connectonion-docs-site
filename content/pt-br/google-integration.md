---
title: "Integração do Google com agentes de IA | ConnectOnion"
description: "Envie e-mails pelo Gmail e leia eventos da agenda com seus agentes de IA. Configuração em 30 segundos. Aprenda a usar a integração com o Google no ConnectOnion com exemplos em Python e orientações de configuração."
heading: "Um só login local do Google"
source: "5e24cf5790c7"
anchors: ["connect-and-choose-a-tool","credentials-stay-on-this-computer","review-before-writing","upgrade-and-recover"]
---

Gmail, Drive, Calendar e YouTube compartilham um só fluxo de consentimento e um só login salvo localmente.

Disponível no ConnectOnion 1.8.3. Atualize uma vez e reutilize seu login local do Google.

## Conecte e escolha uma ferramenta

```bash
co auth
co auth google
co gmail inbox
co gdrive list
co gcalendar list
co youtube channel
```

| CLI | Python | Escopos padrão |
| --- | --- | --- |
| [co gmail](/cli/gmail) | Gmail | gmail.readonly, gmail.send, gmail.modify |
| [co gdrive](/cli/gdrive) | GDrive | drive |
| [co gcalendar](/cli/gcalendar.md) | GoogleCalendar | calendar |
| [co youtube](/cli/youtube.md) | YouTube | youtube |

Para a identidade, também são solicitados userinfo.email e userinfo.profile. São permissões amplas para os serviços compatíveis, não para todas as APIs do Google. Os escopos realmente concedidos são salvos; permissões recusadas nunca são presumidas.

```bash
co auth google --scopes youtube.readonly
```

## As credenciais ficam neste computador

A CLI cria uma chave efêmera e um callback de loopback. O broker troca o código do Google, sela o pacote de credenciais para essa chave e o envia diretamente à CLI. Nenhuma linha de credencial nem coluna de escopo do Google é gravada.

O token de acesso, o token de atualização, a validade, os escopos e o e-mail da conta são salvos em ~/.co/keys.env, ou em AGENT_CONFIG_PATH/keys.env, com permissões só para o dono. Se o projeto já tiver um .env, ele também é atualizado. O cancelamento preserva o login anterior.

Na renovação, o token de atualização local é enviado por TLS ao broker, que não guarda estado. O segredo do aplicativo do Google fica no servidor; os tokens do usuário passam por lá só durante a troca, não como credenciais duradouras. As solicitações de conteúdo vão direto do computador para o Google.

## Revise antes de gravar

As alterações na agenda mostram uma prévia local até você usar --yes. Uploads e edições de metadados do YouTube exigem o digest exato da prévia com --confirm. O envio de rascunhos do Gmail pede confirmação. O envio e a resposta diretos do Gmail e as gravações no Drive são executados na hora, então chame-os só para uma ação aprovada.

O Calendar usa a agenda principal; os horários livres cobrem das 09:00 às 17:00 UTC, sem considerar os outros participantes. O YouTube lê metadados, não os bytes do vídeo. O consentimento não garante aprovação de upload, processamento nem cota. O TikTok não está incluído.

## Atualização e recuperação

O broker precisa da versão correspondente da CLI, com tokens locais. Clientes antigos, que usam polling ou renovação sem corpo, precisam ser atualizados. As linhas existentes no banco de dados ficam intocadas, sem migração nem redefinição; os tokens de atualização locais já existentes continuam válidos.

```bash
co status
co auth google
```

Mantenha o navegador e a CLI no mesmo computador. O consentimento espera até cinco minutos. Nunca exiba os arquivos de tokens. Para revogar, use as permissões da Conta do Google e remova as entradas locais GOOGLE_*; um painel não consegue apagar credenciais deste computador.
