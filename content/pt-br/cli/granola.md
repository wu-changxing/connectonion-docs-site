---
title: "CLI do Granola: leia resumos de reuniões (co granola) | ConnectOnion"
description: "Uma CLI do Granola somente leitura. Liste suas pastas e notas pessoais e leia o resumo de uma reunião em Markdown ou JSON pelo terminal."
heading: "CLI do Granola (`co granola`)"
source: "4b190df5e3bb"
anchors: ["setup","browse-personal-folders-and-notes","rem-source-json-commands","privacy-boundaries-amp-exit-codes"]
---

`co granola` lê os resumos de reunião gerados nas suas pastas pessoais do Granola, pela API pública v1 do Granola. Todo comando é estritamente somente leitura: nada é modificado no Granola nem no disco local.

## Configuração

Crie uma chave de API pessoal nas configurações do Granola e salve-a no seu armazenamento criptografado do ConnectOnion:

```bash
co env set GRANOLA_API_KEY grn_... --secret
co granola check
```

`GRANOLA_API_KEY` é procurada na ordem padrão do `co`: primeiro o ambiente do processo, depois o `.env` ativo e depois o armazenamento criptografado `--secret`.

## Navegue pelas pastas e notas pessoais

```bash
co granola folders
co granola notes fld_example --limit 20
co granola show not_example --folder fld_example
```

Somente pastas pessoais (`space_id: null`) são listadas ou lidas; pastas e notas de espaços compartilhados são sempre recusadas. Como a API do Granola inclui as pastas filhas ao listar uma pasta pai, consultar uma pasta com subpastas exige `--include-children` (e verifica se cada pasta descendente também é pessoal).

## Comandos JSON de fonte para o REM

`co granola` implementa o contrato de fonte da CLI independente (DD-081), com o escopo `--folder` explícito na linha de comando e nenhum acoplamento aos arquivos de estado internos do REM:

```bash
co granola changes --since 2026-11-20T00:00:00Z --folder fld_example --json
co granola show not_example --folder fld_example --json
```

- `changes --json` retorna `{"since": "...", "until": "...", "items": [{"id", "version", "time", "title", "link"}]}`, com o `updated_at` mais antigo primeiro. `until` é registrado antes do início da leitura, então quem chama passa `until` como o próximo `--since` sem perder edições simultâneas. Notas excluídas ficam de fora.
- `show --json` aceita `<id>` ou `granola:<id>` e retorna `{"id", "version", "time", "created", "meeting_time", "title", "text", "author": null, "link", "folder_id"}`, ao vivo do Granola.

## Limites de privacidade e códigos de saída

Rascunhos privados, transcrições literais, e-mails dos participantes, áudio e anexos de mídia são removidos já no cliente e nunca são retornados. Qualquer título ou resumo que corresponda a um padrão conhecido de token de credencial é substituído por `[withheld: possible credential]`.

- **Saída `0`**: a leitura deu certo (inclusive com uma lista vazia).
- **Saída `1`**: chave ausente ou recusada, recusa por espaço compartilhado ou por estar fora do escopo da pasta, limite de taxa ou paginação incompleta (o stderr imprime o erro e o comando de recuperação `Next:`; o stdout não emite JSON parcial).
- **Saída `2`**: argumento de CLI inválido (por exemplo, `--since` sem fuso horário).
