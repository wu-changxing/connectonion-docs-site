---
title: "Canais de versão do ConnectOnion"
description: "Versões estáveis, em estabilização e prévias do ConnectOnion, com os comandos exatos de instalação."
heading: "Canais de versão"
lead: "Instale a versão estável e navegue pelas versões anteriores."
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

Recomendada · Estável

## ConnectOnion 1.9.8

O padrão para o uso diário. As versões prévias nunca substituem esta versão nas atualizações normais.

`python -m pip install --upgrade connectonion`

[Ler sobre a versão estável](/releases/1.9.8)

Opcional · Versão prévia mais recente

## ConnectOnion 1.9.9a2

Fixar a versão exata dá acesso a um trabalho que ainda está em teste. Requer Python 3.11 ou mais recente.

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[Ler as notas da versão prévia](/releases/1.9.9a2) [Todas as versões](/releases/archive)

## Versões anteriores

Veja no arquivo completo as versões prévias passadas, as evidências de lançamento e a política de versões.

- [Histórico completo de versões](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · Leitor do REM](/releases/1.9.0a10)
- [1.9.7 · Estável anterior](/releases/1.9.7)
- [1.9.0a9 · Primeiro leitor do REM](/releases/1.9.0a9)

**Como funcionam os canais de versão**

Fixar uma versão exata coloca você em uma versão prévia sem mudar as instalações estáveis normais. A promoção vem depois de testes com o pacote publicado e um navegador de verdade.

- **Alpha**: X.Y.ZaN Trabalho incompleto para desenvolvedores, opcional.
- **Beta**: X.Y.ZbN Recursos completos; os testes continuam.
- **Release candidate**: X.Y.ZrcN Restam apenas correções que bloqueiam o lançamento.
- **Estável / LTS**: X.Y.Z Recomendada para instalações normais.

[Ler a política de versões](/releases/archive)
