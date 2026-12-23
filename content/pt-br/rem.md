---
title: "Caderno pessoal com IA a partir de e-mails e código | ConnectOnion"
description: "Use o REM para transformar e-mails e sessões de código aprovados em notas locais. Explore um projeto de exemplo, rastreie uma decisão até a fonte e configure seu primeiro caderno."
heading: "Monte seu caderno pessoal."
source: "6bdd2ff8b609"
anchors: ["experience-title","truth-title","start","sources-and-storage","stable-channel"]
---

O co rem transforma seus e-mails e sessões de código em notas locais sobre pessoas, projetos e decisões, cada uma rastreável até a fonte. Ele as cria usando somente a sua cota do Codex. De código aberto e gratuito.

[Explorar um caderno de exemplo](/rem/demo) [Começar](#start)

O leitor da manhã Snapshot local · caderno fictício

![Leitor do co rem com o resumo da manhã, uma memória antiga para relembrar e assuntos em aberto](/rem/reader-desktop.png)![Leitor da manhã do co rem na largura de um celular, com o contexto de hoje e os assuntos em aberto](/rem/reader-phone.png)

Uma tela do leitor na versão estável 1.9.0. Os nomes e as fontes na imagem foram inventados para revisão.

[Abrir o leitor de exemplo em tamanho real →](/rem/demo)

O ciclo

## A memória deve acompanhar você.

O co rem foi pensado para a volta ao trabalho, quando o contexto volta a ser útil.

1. 01 / Durante a noite
   ### Não perca o fio.
   Uma execução agendada lê as fontes que você aprovou e atualiza as páginas locais de pessoas e projetos.
2. 02 / De manhã
   ### Veja o que continuou.
   O leitor separa as mudanças de fatos com fonte citada das páginas reescritas e depois mostra o que precisa da sua resposta e o que continua conectado.
3. 03 / Quando importa
   ### Tente lembrar.
   Uma página mais antiga vira uma pergunta. Pare um instante antes de revelar a resposta que o co rem já escreveu.

Em que você pode confiar

## Uma memória precisa mostrar em que se baseia.

Um cartão da manhã leva de volta à página e às fontes dele. O leitor identifica de formas diferentes os links diretos, as menções citadas e os backlinks. A menção de um nome ajuda na navegação; não é uma relação verificada.

Antes de uma página ser salva, cada citação nela precisa corresponder palavra por palavra à fonte citada, e um segundo modelo audita as afirmações com fonte. O que falha volta duas vezes ao redator; depois disso, só as frases refutadas são removidas. Um telefone ou e-mail só permanece quando a mensagem mostra que é da própria pessoa; caso contrário, aparece Unknown.

As execuções noturnas concluídas podem comparar os campos Facts e Contact com fonte citada antes e depois da execução. Outras mudanças de texto continuam no nível da página, e logs de execuções mais antigas não têm comparação por campo. Uma página reescrita, por si só, não é um fato novo, e revelar uma resposta antiga não mede retenção. Esses limites são acompanhados na [auditoria do produto](https://github.com/openonion/connectonion/blob/main/docs/design-evidence/rem-product-audit-2026-10-01.md).

Comece com o seu próprio caderno

## Experimente o co rem na sua máquina.

O leitor é um snapshot local. As instalações comuns agora recebem a versão estável 1.9.8.

`co rem init` investiga as fontes aprovadas com o modelo que você configurou. As páginas de projeto escritas começam pelas conclusões com respaldo e têm links para as evidências. O [guia da CLI](/cli/rem) explica o controle de fontes, o progresso e os limites noturnos, além do `co rem status`.

Terminal 1.9.8

```
python -m pip install --upgrade connectonion
co rem init
co rem open
```

Conecte antes uma caixa de e-mail com `co auth google` ou `co auth microsoft`. No macOS, `co rem start` mostra as fontes e pergunta antes de agendar. No Linux e no Windows, execute `co rem sync` manualmente quando quiser uma atualização; o agendamento em segundo plano só existe no macOS.

**Fontes, armazenamento e limites da versão**

## Fontes e armazenamento

O co rem pode usar e-mails do Gmail e do Outlook conectados e sessões locais do Codex e do Claude Code. As conversas do WhatsApp são opcionais e selecionadas uma a uma. O caderno fica na sua máquina, em `~/.co/rem`; as páginas legíveis são Markdown, e o material bruto das fontes fica no estado privado do caderno. As páginas têm links para os registros das fontes, para você ver por que o co rem escreveu uma afirmação. A referência da CLI descreve [os controles exatos de fontes, revisão e orçamento](/cli/rem).

## Canal estável

O canal padrão de `pip install connectonion` é a versão estável 1.9.2 e inclui o `co rem`. Leia sobre os [canais de versão](/releases) e as [notas da 1.9.1](/releases/1.9.1) para conhecer o escopo testado e os limites restantes.

[Instalar o REM](https://rem.openonion.ai/) [Ler a referência da CLI](/cli/rem) [Comparar os canais de versão](/releases)
