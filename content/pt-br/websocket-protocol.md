---
title: "Protocolo WebSocket OIP para agentes | ConnectOnion"
description: "Uma só conexão autenticada do navegador para entrada de usuários, sessões, prompts, aprovações, modos, planos e atividade dos provedores."
heading: "Protocolo WebSocket OIP"
lead: "Uma só conexão autenticada do navegador para entrada de usuários, sessões, prompts, aprovações, modos, planos e atividade dos provedores."
source: "7c9a1b4bedbe"
anchors: ["connect","rolling-compatibility","core-frames"]
---

## Conectar

O cliente assina o `CONNECT`. Depois das verificações de confiança, o Host retorna o descritor exato do protocolo e os perfis de permissão oficiais.

```
{
  "type": "CONNECTED",
  "session_id": "550e8400-...",
  "status": "new",
  "protocol": {
    "name": "oip",
    "version": "0.1",
    "min_version": "0.1",
    "max_version": "0.1",
    "websocket_path": "/ws"
  },
  "session_modes": {
    "currentModeId": ":read-only",
    "availableModes": [
      {"id": ":read-only", "name": "Read only"},
      {"id": ":workspace", "name": "Auto"}
    ]
  }
}
```

## Compatibilidade contínua

O Host publica o mesmo descritor limitado no `/info` público com `Cache-Control: no-store`, e o React envia o descritor dele no `CONNECT`. Um par estável sem descritor é tratado como OIP 0.1 legado durante a série de versões prévias 1.7.

Eventos adicionais desconhecidos e sem autoridade são ignorados. Uma versão anunciada como incompatível gera um único erro tipado, sem nova tentativa, e o socket se fecha, então a interface oferece uma ação de recarregar ou atualizar em vez de entrar em um loop de reconexão.

## Frames principais

| CONNECT | Autenticar e iniciar ou retomar uma sessão |
| --- | --- |
| INPUT | Enviar o próximo prompt do usuário |
| APPROVAL_RESPONSE | Responder à aprovação de ferramenta atual |
| mode_change | Solicitar um perfil de permissão do Host |
| INTERRUPT | Parar o turno ativo de forma cooperativa |
| OUTPUT | Concluir um turno e manter a sessão ativa |
| plan | Substituir o plano observacional completo |
| provider_invocation | Agrupar a atividade nativa do Codex ou do Claude Code |
