---
title: "Sua CLI serve para agentes de IA? Teste com co audit | ConnectOnion"
description: "Um agente de IA só tem o que a CLI imprime. O co audit executa as páginas de --help de um comando, com todos os subcomandos, e dá uma nota: imprime, não trava, não grava arquivos, uso, exemplos, flags documentadas."
heading: "Como saber se uma CLI funciona para um agente de IA"
lead: "Um agente de IA só tem o que a CLI imprime. O co audit executa as páginas de --help de um comando, com todos os subcomandos, e dá uma nota: imprime, não trava, não grava arquivos, uso, exemplos, flags documentadas."
source: "ae4f9157eae9"
anchors: ["install-connectonion","audit-a-cli","read-the-result","ask-a-model-to-review-the-pages-optional","check-only-what-changed","faq","what-makes-a-cli-usable-by-an-ai-agent","does-co-audit-read-the-source-code","what-does-it-run-on-my-machine","which-help-formats-does-it-understand","is-it-in-the-stable-release","related"]
---

Um agente que usa uma ferramenta de linha de comando só tem o que ela imprime, então verifique as páginas de ajuda como um agente faria. `co audit <command>` executa `--help` no comando e em cada subcomando que ele lista, cada um com pasta pessoal e diretório de trabalho vazios e sem entrada, e dá uma nota a cada página: ela imprime e termina, retorna em até 20 segundos, sua leitura não grava nenhum arquivo, ela tem uma linha de uso e um exemplo, e os exemplos usam apenas flags documentadas. Ele nunca lê o código-fonte. Vem no ConnectOnion 1.8.9.

Você precisa do Python 3.11 ou mais recente; `python3 --version` mostra a sua versão.

## 1. Instale o ConnectOnion

O `co audit` está na 1.8.9, a versão estável.

```bash
pip install --upgrade connectonion
```

## 2. Audite uma CLI

Escreva o comando como você o digitaria. Funciona com qualquer programa no seu PATH, não só com o co.

```bash
co audit yt-dlp
co audit gh pr
co audit co gmail
```

## 3. Leia o resultado

O código de saída 0 significa que a CLI serve. O código de saída 1 lista cada problema com sua correção, e uma tabela dá a nota de cada regra em todas as páginas encontradas.

```bash
gh: 228 pages
  prints         227/228
  hangs          228/228
  writes           1/228
  usage          228/228
  example        127/228
✗ not yet fit for an agent harness: 329 problems
```

## 4. Peça a um modelo que revise as páginas (opcional)

As páginas que passam em todas as regras vão para um modelo, que julga o que uma regra não consegue: a primeira linha é clara? A página diz o que o comando lê ou altera? O exemplo é realista e simples? Ele devolve uma sugestão concreta de reescrita. Isto chama um modelo.

```bash
co audit gh pr --review
```

## 5. Verifique só o que mudou

Salve um inventário das impressões digitais da ajuda e depois audite apenas os comandos adicionados ou alterados desde então.

```bash
co audit co --inventory > before.json
co audit co --since before.json
```

## Perguntas frequentes

### O que torna uma CLI utilizável por um agente de IA?

A ajuda dela precisa imprimir e terminar, retornar rápido sem esperar entrada, não gravar arquivos e mostrar uma linha de uso e um exemplo que funcione usando apenas flags documentadas. Todo subcomando precisa ser acessível a partir da ajuda do comando pai. Essas são as regras que o co audit verifica.

### O co audit lê o código-fonte?

Não. Ele julga cada comando apenas pelo que a ajuda imprime, a mesma informação que um agente tem.

### O que ele executa na minha máquina?

Apenas `<command> --help` (ou `-h`) para o comando e cada subcomando que ele lista, cada um com pasta pessoal e diretório de trabalho vazios e sem entrada. Se a leitura da ajuda criar um arquivo, a regra `writes` informa.

### Quais formatos de ajuda ele entende?

Painéis do Typer e do Rich, seções no estilo `Commands:` (uv, click, kubectl), linhas `CORE COMMANDS` (gh) e o `{build,serve}` do argparse.

### Ele está na versão estável?

Ainda não. O co audit vem na versão prévia 1.8.9; instale-a com `pip install --pre connectonion`.

## Veja também

- [Referência do co audit](/cli/audit)
- [O que é um kit de CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Todos os comandos co](/cli)

Atualizado em 2026-09-26. Comandos verificados no ConnectOnion 1.8.8.
