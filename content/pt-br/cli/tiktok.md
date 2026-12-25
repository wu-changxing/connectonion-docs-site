---
title: "CLI do TikTok: confira a publicação antes do envio (co tiktok) | ConnectOnion"
description: "Uma CLI experimental do TikTok. Ela confere um arquivo de vídeo, a legenda e o login e imprime um plano de publicação. Ainda não envia nem publica no TikTok."
heading: "CLI do TikTok (`co tiktok`)"
source: "fae219697e62"
anchors: ["status","see-also"]
---

> **Experimental.** Nada é enviado nem publicado: `--confirm` verifica o plano e depois recusa.

Prepare um plano local de publicação no TikTok e inspecione a página atual do navegador. Esta etapa não envia um arquivo, não cria um rascunho no TikTok e não publica um post.

```bash
co tiktok post clip.mp4 --caption "Demo #example" --account @creator --dry-run --json
co tiktok inspect --tab creator-tiktok --json
co tiktok --help
```

`post` valida um arquivo local comum, não vazio e com nome de vídeo, calcula o hash dos bytes e inclui a legenda exata e o @handle pretendido em um plano que pode ser revisado. Ele mostra uma prévia por padrão, com `--dry-run` disponível para uso explícito. O limite local atual da legenda é de 2.200 caracteres, um limite conservador para a prévia, e não uma afirmação sobre todas as versões da interface do TikTok. A privacidade precisa ser escolhida depois, no formulário de envio verificado. O @handle é a intenção que você informou, não uma prova de login.

`--confirm <plan.confirmation>` valida o digest SHA-256 e depois retorna `submit_unavailable` com código de saída 1. Ele nunca envia nem clica. A opção torna o limite reproduzível em testes; não é um adaptador de publicação funcional. Tanto a saída normal quanto `--json` chamam isso explicitamente de plano local.

O próximo comando da prévia, `co browser tab ls`, lista as abas disponíveis. Para inspecionar o navegador, use primeiro a skill `co-browser` para reservar a sua própria aba e abrir `https://www.tiktok.com/tiktokstudio/upload`. Defina `CO_WHO` em todos os comandos. A CLI captura uma imagem da área visível e o contexto antes de ler qualquer coisa; o script local da skill verifica o título da página de login pelo texto exato e pelo hash. Uma página de login retorna `ok: false, reason: login_required`, mesmo quando a verificação do título em si passa. Qualquer outra tela retorna, por enquanto, `unverified_surface`; ver um campo de arquivo não é tratado como sinal de que está pronto.

A página real, em 2026-09-05, redirecionava para o login. Uma implementação futura precisa de uma conta de teste com consentimento e login feito à mão, do contexto salvo do formulário de envio, da identidade da conta verificada, de seletores semânticos para o campo de arquivo e a legenda, das opções de privacidade, de evidência de que o envio terminou e de uma barreira final de publicação de uso único. Nenhuma credencial deve ser inspecionada nem automatizada. O login sozinho nunca autoriza um envio; até anexar um arquivo é uma ação externa que exige um escopo aprovado.

A [skill co-tiktok](https://github.com/openonion/connectonion/blob/main/connectonion/useful_skills/co-tiktok/SKILL.md) cita os scripts exatos e o protocolo de evidências. Mantenha as capturas de tela brutas e as capturas do DOM no seu computador; publique apenas evidências de teste sanitizadas. Nenhum comportamento específico do TikTok foi acrescentado ao núcleo do navegador.

A abordagem pelo navegador segue a [#262](https://github.com/openonion/connectonion/issues/262). A auditoria e as restrições de cliente da Content Posting API oficial ainda precisam de uma avaliação separada; esta CLI não chama essa API. Ela também não implementa as consultas de perfil e vídeo da Display API para apps aprovados, propostas na [#1426](https://github.com/openonion/connectonion/issues/1426), nem busca em toda a plataforma, comentários, mensagens privadas, rascunhos ou análises.

O código de saída 0 significa uma prévia local; o código 1 significa entrada inválida, submissão sem suporte, estado de login ou de página desconhecida, ou falha do navegador; o código 2 significa erro de uso da CLI. Toda saída operacional inclui um próximo comando literal, inclusive quando vai para um pipe. Os erros de uso imprimem a causa e uma dica de recuperação no stderr, como todos os outros comandos `co`.

## Status

Incluídos nesta versão prévia: `post` (plano local; a confirmação se recusa a submeter) e `inspect` (somente evidência de login). Não implementados: envio, rascunho, publicação, a Content Posting API e qualquer aceitação ao vivo com uma conta real do TikTok.

## Veja também

- [Claude Code × TikTok](/guides/claude-code-tiktok)
