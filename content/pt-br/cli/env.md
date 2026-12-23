---
title: "co env: ver e editar variáveis de ambiente | ConnectOnion"
description: "Veja de onde vem cada configuração com os valores ocultos, defina ou remova configurações e diagnostique arquivos keys.env malformados com o co env."
heading: "`co env`: veja, defina e conserte o arquivo env selecionado"
source: "23389e762d5d"
anchors: ["what-co-env-shows","set-and-unset-rules","a-broken-file","exit-codes","where-else-the-selected-file-shows-up"]
---

Adicionado na 1.8.4. O `co env` trabalha no arquivo env que a execução atual selecionou: por padrão, o `~/.co/keys.env` global, ou o arquivo indicado por `co --env-file PATH` (veja [Seleção de ambiente](environment.md)). Ele nunca seleciona um arquivo por conta própria e nunca mexe nas variáveis do seu shell.

```bash
co env                              # every setting, all values hidden, with its source
co env --json                       # redacted sources as JSON
co env show --reveal                # the same with full values (keep out of shared logs)
co env path                         # the selected file's path, bare, for $(co env path)
co env get OPENAI_API_KEY           # one value, bare, as a command would see it
co env set OPENAI_API_KEY sk-...    # save one setting; creates the file if needed
co env unset OPENAI_API_KEY         # remove one setting
co --env-file ./project.env env     # the same commands on a project file
```

## O que o `co env` mostra

```
Env file: ~/.co/keys.env (global)
SETTING             VALUE               SOURCE
OPENONION_API_KEY    [redacted]          file
MODEL               [redacted]          process (overrides file)
GOOGLE_EMAIL        [redacted]          ignored: process provider record
All values are hidden; use show --reveal for full values.
Next: co env set <KEY> <value>
```

- **SOURCE** diz se uma configuração prevalece. `process overrides file` significa que o seu shell exporta o mesmo nome com um valor diferente, e os valores do processo prevalecem. `ignored` marca um registro de provedor que está no arquivo enquanto o shell fornece outro; os registros são usados inteiros, nunca mesclados (veja #1444).
- Todo valor aparece como `[redacted]` por padrão, inclusive nomes personalizados, senhas e URLs que contêm credenciais. `show --reveal` exibe explicitamente os valores completos.
- `co env --json` e `co env show --json` mostram a origem com os valores ocultos, inclusive das configurações de provedores e do ConnectOnion que só existem no processo. JSON não pode ser combinado com `--reveal`.
- `get` imprime explicitamente um único valor efetivo. Os campos do Google e da Microsoft vêm do mesmo registro inteiro que os comandos do provedor usam. Um campo ausente em um registro do processo não recorre a outra conta no arquivo; o comando sai com 1.
- O arquivo é lido como está; nada é carregado no processo.

## Regras de `set` e `unset`

`co env set` reescreve o arquivo de forma atômica, sob o mesmo lock que a renovação dos provedores usa. Ele mantém todos os comentários e as linhas não relacionadas, põe entre aspas os valores com espaços e, no Unix, deixa o arquivo acessível só ao dono (`0600`). As chaves existentes são substituídas no lugar; as novas são acrescentadas no fim.

Alguns nomes são recusados, cada caso com o comando a usar no lugar:

| Nome | Por quê | Use no lugar |
| --- | --- | --- |
| `AGENT_CONFIG_PATH` | Ele escolhe qual diretório global é lido, então um arquivo dentro desse diretório não pode defini-lo | `export AGENT_CONFIG_PATH=/path/to/.co` no seu shell |
| `GOOGLE_ACCESS_TOKEN`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_TOKEN_EXPIRES_AT`, `GOOGLE_SCOPES`, `GOOGLE_EMAIL` | O registro de uma conta é gravado inteiro; um campo editado poderia descrever uma conta diferente da dos demais | `co auth google` |
| Os mesmos cinco campos `MICROSOFT_*` | Mesma regra | `co auth microsoft` |

`co env unset` em qualquer um desses campos remove o registro **inteiro** e avisa isso. É a forma suportada de desconectar uma conta de um arquivo.

Se o seu shell exporta o nome que você acabou de definir, `set` ainda o salva e depois avisa que o valor do shell continuará prevalecendo até você usar `unset` nele ali.

## Um arquivo com defeito

Uma linha malformada em `~/.co/keys.env` (uma chave colada com uma aspa sobrando, uma linha sem `=`) faz todo comando `co` parar com código de saída 2:

```
~/.co/keys.env: invalid syntax on line 7. Next: co env
```

O `co env` é o único comando que ainda roda com esse arquivo. Ele repete o número da linha (nunca o conteúdo, que pode ser um segredo) e sai com 2 até que a linha seja corrigida em um editor. `co env set` se recusa a reescrever um arquivo que não consegue interpretar, então a linha com defeito nunca é descartada em silêncio.

## Códigos de saída

| Saída | Significado | Próximo comando (impresso) |
| --- | --- | --- |
| 0 | Concluído | `co env set <KEY> <value>`, `co env get <KEY>` ou `co init` quando o arquivo global ainda não existe |
| 1 | `get` ou `unset` indicou uma configuração que não existe | `co env set <KEY> <value>` / `co env` |
| 2 | Nome inválido, nome protegido, arquivo selecionado explicitamente que não existe ou arquivo que não pode ser interpretado | O comando indicado na mensagem: `co env`, `co env set …`, `co auth google` ou um `export` no shell |

`co env path` e `co env get` imprimem só o valor, para que funcionem dentro de `$(...)`; são os dois comandos que não imprimem uma linha `Next:`.

## Onde mais o arquivo selecionado aparece

`co status`, `co doctor` e `co keys` inspecionam as mesmas fontes selecionadas e indicam `co env set …` como correção para uma chave de provedor ausente. `co gmail`, `co gdrive`, `co gcalendar`, `co youtube`, `co outlook` e seus clientes do SDK dizem qual arquivo (ou que foi o processo) forneceu um registro de conta incompleto e indicam o `co env` antes de pedir que você autorize de novo.
