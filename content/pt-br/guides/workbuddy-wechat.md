---
title: "WorkBuddy e o histórico do WeChat no Mac | ConnectOnion"
description: "Use o Claw para passar tarefas pelo WeChat. Saiba o que é preciso para ler suas próprias conversas no Mac, os riscos para a conta e como o REM trata as conversas aprovadas."
heading: "WorkBuddy e WeChat: passe tarefas ou leia o histórico de conversas"
lead: "Use o Claw para passar tarefas pelo WeChat. Saiba o que é preciso para ler suas próprias conversas no Mac, os riscos para a conta e como o REM trata as conversas aprovadas."
source: "da2f235146a7"
anchors: ["scan-the-qr-code-to-assign-tasks","install-connectonion","check-access-in-your-local-terminal","consider-the-account-risk-before-capturing-missing-keys","check-the-group-and-message-range-yourself","ask-workbuddy-for-a-group-summary","rem-and-wechat","update-notes-on-demand","faq","why-is-wechat-missing-when-i-try-to-add-a-source","why-are-messages-from-my-phone-missing","related"]
---

**Para passar tarefas pelo WeChat**, escaneie o QR code no Claw (微信助理), no WorkBuddy para desktop. Nós mesmos não testamos essa configuração. O canal só vê as mensagens que você envia ao assistente.

**Para ler conversas existentes**, você precisa de uma ferramenta separada. O WorkBuddy não tem uma forma integrada de ler o histórico pessoal do WeChat. A maioria das opções de terceiros são ferramentas MCP ou skills para Windows. No macOS, o WorkBuddy poderia usar a CLI somente leitura `co wechat` se conseguir executar comandos de terminal nesse Mac. Não testamos se consegue.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Escaneie o QR code para passar tarefas

No WorkBuddy para desktop, clique no seu avatar no canto inferior esquerdo, abra as configurações do Claw e escolha o canal do WeChat. Escaneie o código com o WeChat. O [tutorial de lançamento da Tencent](https://ithome.com/0/931/431.htm) indicava o WeChat 8.0.70 ou mais recente no iOS e dizia que o plugin ClawBot estava sendo liberado aos poucos. Pare aqui se você só quer passar tarefas.

## 2. Instale o ConnectOnion

Para o histórico de conversas, faça login no WeChat no seu próprio Mac. O `co wechat` lê pelo terminal as suas próprias conversas do WeChat para Mac: listar, ler, buscar e consultar contatos. O acesso é somente leitura. Ele não pode enviar, responder nem excluir, e só funciona no macOS. Só estão disponíveis as mensagens guardadas neste Mac. Todo texto que um agente lê vai para o modelo que ele usa. Escolha apenas material que você tem permissão para compartilhar.

```bash
pip install connectonion
```

## 3. Verifique o acesso no seu terminal local

Antes, veja [o que o co init configura](/cli/init), incluindo o REM. Em Ajustes do Sistema → Privacidade e Segurança → Acesso Total ao Disco, ative o seu terminal. Use `doctor` para verificar o acesso e as chaves salvas.

```bash
co init
co skills link
co wechat doctor
```

## 4. Considere o risco para a conta antes de capturar as chaves que faltam

A captura de chaves encerra o WeChat e executa uma cópia temporária reassinada. A Tencent não oferece suporte a isso, e os termos dela podem proibir. Leia antes os [detalhes do risco para a conta](/guides/claude-code-wechat). Se você aceitar o risco, faça login na cópia com o celular quando for solicitado. Talvez seja preciso capturar as chaves de novo depois de migrar o histórico do celular.

```bash
co wechat key capture
```

## 5. Confira você mesmo o grupo e o intervalo de mensagens

Execute um comando por vez. Liste as conversas recentes e depois troque 1 pelo número do grupo para ler as 50 mensagens mais recentes. Os números valem por 15 minutos. O último comando busca 合同 (contrato) em todas as conversas. Pule-o para ficar em um único grupo.

```bash
co wechat
co wechat read 1 --limit 50
co wechat search 合同
```

## 6. Peça ao WorkBuddy um resumo do grupo

Se o WorkBuddy conseguir executar comandos neste Mac, experimente pedir: “Leia somente as 50 mensagens mais recentes de Revisão de Contrato. Liste as alterações combinadas, os responsáveis e os prazos. Inclua o horário das mensagens e marque os detalhes que faltam como não confirmados.” Caso contrário, revise a saída você mesmo e compartilhe apenas trechos autorizados e com os dados sensíveis ocultados.

## 7. REM e WeChat

O [REM](https://rem.openonion.ai/zh/) (`co rem`), que é experimental, usa o WeChat como fonte para montar uma página para cada contato. À noite ou sob demanda, ele lê as conversas autorizadas e salva notas locais com referências às mensagens. Ele inclui somente os grupos que você seleciona e aprova explicitamente, e somente as mensagens sincronizadas com este Mac.

Verifique as fontes primeiro. Se o WeChat já estiver aprovado, veja com o segundo comando uma prévia dos metadados das mensagens pendentes. A prévia não lê o corpo de nenhuma mensagem, não faz chamadas a modelos e não grava notas.

```bash
co rem sources
co rem collect --source wechat --dry-run
```

## 8. Atualize as notas sob demanda

Depois de revisar as permissões, execute uma noite de trabalho. Isso também processa fontes aprovadas além do WeChat, chama o modelo configurado e salva as notas.

```bash
co rem catchup --nights 1
```

## Perguntas frequentes

### Por que o WeChat não aparece quando tento adicionar uma fonte?

Os comandos do REM variam conforme a versão. A saída de `co rem sources --help` que verificamos lista o WeChat, mas `co rem sources add --help` o omite. Consulte as fontes aceitas e as opções de aprovação na versão que você instalou.

### Por que faltam mensagens do meu celular?

Verifique se as mensagens foram sincronizadas com o WeChat para Mac. Depois da migração, use a [referência da CLI do WeChat](/cli/wechat) para ver se há bancos de dados novos sem chave.

## Veja também

- [Formas de conectar o WeChat a agentes de IA](/guides/wechat-ai-agent)
- [Ler o WeChat com o Claude Code ou o Codex](/guides/claude-code-wechat)
- [Referência do comando co rem](/cli/rem)

Atualizado em 2026-12-23. Comandos verificados na documentação do ConnectOnion e na ajuda do REM. Não testamos o pareamento por QR code nem a execução de comandos locais com o WorkBuddy.
