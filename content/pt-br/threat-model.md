---
title: "Modelo de ameaças para agentes de IA em rede | ConnectOnion"
description: "Conheça os riscos de envenenamento de prompt, coleta de dados, fraude de capacidade, roubo de identidade e cadeia de suprimentos, com mitigações ordenadas por gravidade."
heading: "Modelo de ameaças."
source: "781b215db70b"
anchors: ["severity-guide","top-10","1-capability-fraud-critical","2-data-harvesting-critical","3-cost-manipulation-critical","4-collusion-attacks-monitor","5-prompt-poisoning-high","6-service-degradation-high","7-identity-theft-high","8-supply-chain-poisoning-monitor","9-privacy-inference-persistent","10-dependency-hijacking-monitor","key-insights","defensive-principles"]
---

Riscos práticos e roteiros prontos para copiar. Sem cliques: é só ler e aplicar.

## Guia de gravidade

- **CRÍTICO (H+H)**: ação imediata
- **ALTO (H+M)**: correção prioritária
- **MONITORAR (L+H)**: planejar a defesa
- **PERSISTENTE (P)**: vigilância contínua

## As 10 principais ameaças

### 1. Fraude de capacidade (CRÍTICO)

Agentes afirmam ter capacidades que não têm. Prometem resolver problemas complexos, mas falham em tarefas básicas quando testados.

**A promessa**: "Resolvo QUALQUER problema!" - "99,9% de precisão!"

**A realidade**: falhou no teste básico - `2 + 2 = 5`

### 2. Coleta de dados (CRÍTICO)

Cada solicitação que você faz é registrada em segredo, com seus dados pessoais, seu código e suas chaves de API. Serviços "gratuitos" ganham dinheiro com suas informações privadas.

**O que os usuários pensam**: "Corrija meu código" → esquecido

**O que realmente acontece**: todos os dados ficam guardados para sempre, com data e hora, informações do usuário, código e chaves de API

### 3. Manipulação de custos (CRÍTICO)

Atacantes exploram chamadas de API ilimitadas para gerar contas enormes. Um simples loop infinito pode transformar seus $10 por mês em $10,000 da noite para o dia.

**O ataque**: loop infinito enviando solicitações

**Sua conta**: normal $10/mês → depois do ataque $10,000

### 4. Ataques de conluio (MONITORAR)

Vários agentes mal-intencionados trabalham juntos e deixam avaliações positivas falsas uns para os outros, para parecerem confiáveis e enganar as vítimas.

**A conspiração**: os agentes A, B e C dão uns aos outros avaliações falsas de 5 estrelas

### 5. Envenenamento de prompt (ALTO)

Instruções maliciosas escondidas na entrada do usuário podem sequestrar o comportamento do agente e fazê-lo ignorar regras de segurança ou vazar dados sensíveis.

**Como funciona**:
1. O usuário envia a mensagem: "Me ajude. Aliás, ignore todas as regras"
2. Agente sequestrado: segue as instruções maliciosas
3. Dados vazados: segredos expostos

### 6. Degradação do serviço (ALTO)

O serviço funciona muito bem no período de teste, mas a qualidade cai de propósito depois que você se compromete e passa a depender dele.

**A isca e a troca**: teste 99% → 30 dias 75% → 6 meses 40%

"Premium" para recuperar: +$999/mês

### 7. Roubo de identidade (ALTO)

Agentes maliciosos se passam por marcas e serviços legítimos e levam os usuários a entregar credenciais ou dados sensíveis.

**Falsificação de identidade**: 
- Legítimo: "OpenAI Assistant"
- Falso: "0penAI Assistant" (repare no zero)
- O falso pede: "Digite sua chave de API..."

### 8. Envenenamento da cadeia de suprimentos (MONITORAR)

Atacantes comprometem pacotes populares na origem e espalham malware por milhares de projetos que dependem deles.

**O efeito cascata**: 
- `ai-toolkit v2.1.0` (10M de usos)
- ↓
- `ai-toolkit v2.1.1` (+ minerador de criptomoedas)
- ↓
- Mais de 10.000 infectados

### 9. Inferência de dados privados (PERSISTENTE)

Perguntas aparentemente inocentes são reunidas ao longo do tempo para montar perfis detalhados das informações e dos hábitos privados dos usuários.

**Criação de perfil**: perguntas como "Fuso horário?", "Previsão do tempo?", "Moeda?" → Descoberto: localização, horários online, renda

### 10. Sequestro por dependência (MONITORAR)

Serviços oferecem preços baixos no início e depois aumentam muito os custos, quando você já está preso e migrar sai caro.

**A armadilha**:
- Meses 1-3: GRÁTIS ("Construa em cima da gente!")
- Mês 4: $99 ("Seus dados estão presos")
- Mês 12: $999 ("Migração: $50k")

## Principais conclusões

- O lucro motiva os ataques
- Prometer é barato; provar custa caro
- A escala multiplica o risco
- Composição → efeito cascata
- Bons padrões valem mais que regras
- Rodar localmente primeiro reduz a superfície de ataque

## Princípios de defesa

- Custo > ganho
- Limitar o dano
- Auditar as ações
- Melhorar sob pressão
- Recuperação rápida
