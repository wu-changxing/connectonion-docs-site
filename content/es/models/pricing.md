---
title: "Precios de los modelos con claves gestionadas | ConnectOnion"
description: "Los mismos precios que las API oficiales. Sin recargos ni comisiones ocultas. Paga solo por lo que usas. Aprende a usar las claves gestionadas de ConnectOnion con ejemplos en Python y consejos de configuración."
heading: "Precios de las claves gestionadas"
lead: "Los mismos precios que las API oficiales. Sin recargos ni comisiones ocultas. Paga solo por lo que usas."
source: "48f5c274af8e"
anchors: ["how-managed-keys-work","add-credits-to-your-account","openai-models","google-gemini-models","anthropic-claude-models","faq","is-there-a-markup-over-official-api-pricing","do-credits-expire","how-do-i-check-my-balance","can-i-switch-between-managed-keys-and-my-own-keys","get-started"]
---

## Cómo funcionan las claves gestionadas

- **1.**: Añade créditos a tu cuenta: [compra créditos aquí](https://o.openonion.ai/purchase) o ejecuta `co purchase`
- **2.**: Usa cualquier modelo con el prefijo `co/`: `model="co/gpt-5"`
- **3.**: Los créditos se descuentan por token según las tarifas oficiales de la API. No caducan.

### Añade créditos a tu cuenta

Hay un plan gratuito: dale una estrella a nuestro repositorio de GitHub y recibe $0.90 de crédito gratis

## Modelos de OpenAI

| Modelo | Entrada / 1M tokens | Salida / 1M tokens | Ideal para |
| --- | --- | --- | --- |
| `gpt-5` | $1.25 | $10.00 | Programación, tareas de agentes |
| `gpt-5-mini` | $0.25 | $2.00 | Rápido y económico |
| `gpt-5-nano` | $0.05 | $0.40 | El más barato de OpenAI |
| `gpt-4o` | $2.50 | $10.00 | Buque insignia de la generación anterior |
| `gpt-4o-mini` | $0.15 | $0.60 | El más rentable |
| `o4-mini` | $1.10 | $4.40 | Razonamiento |

## Modelos de Google Gemini

| Modelo | Entrada / 1M tokens | Salida / 1M tokens | Ideal para |
| --- | --- | --- | --- |
| `gemini-3.7-flash` predeterminado | $0.75 | $3.75 | Modelo predeterminado: precio de lanzamiento hasta el 2026-12-31, después $1.50 / $7.50 |
| `gemini-3.6-flash` | $1.50 | $7.50 | Predeterminado anterior, Gemini rápido ($0.15 en caché) |
| `gemini-3.5-flash` | $1.50 | $9.00 | Gemini rápido anterior |
| `gemini-3-pro-preview` | $2.00 | $12.00 | Razonamiento de última generación |
| `gemini-2.5-pro` | $1.25 | $10.00 | Muy bueno en multimodal, contexto de 2M |
| `gemini-2.5-flash` | $0.15 | $0.60 | La mejor relación entre precio y rendimiento |
| `gemini-2.0-flash` | $0.10 | $0.40 | Todoterreno de la generación anterior |

## Modelos de Anthropic Claude

| Modelo | Entrada / 1M tokens | Salida / 1M tokens | Ideal para |
| --- | --- | --- | --- |
| `claude-opus-4-5` | $5.00 | $25.00 | El más capaz |
| `claude-sonnet-4-5` | $3.00 | $15.00 | El mejor equilibrio |
| `claude-haiku-4-5` | $1.00 | $5.00 | El Claude más rápido |
| `claude-opus-4-1` | $15.00 | $75.00 | Razonamiento especializado |
| `claude-sonnet-4` | $3.00 | $15.00 | Generación anterior |

## Preguntas frecuentes

### ¿Hay algún recargo sobre el precio oficial de la API?

No hay recargos. Los precios de arriba son los de lista de cada proveedor. En los modelos gestionados `co/`, `agent.total_cost` usa el consumo normalizado del backend y los precios vigentes en el momento en que se liquidó el cargo; si un modelo gestionado es desconocido, se rechaza en lugar de facturarse con un precio predeterminado. Las llamadas directas a un proveedor mantienen la estimación local de compatibilidad cuando su modelo no está en la tabla del cliente.

### ¿Caducan los créditos?

No. Los créditos no caducan nunca. Úsalos cuando quieras.

### ¿Cómo consulto mi saldo?

Ejecuta `co status` en tu terminal o visita el [panel de control](https://o.openonion.ai/dashboard).

### ¿Puedo alternar entre las claves gestionadas y las mías?

Sí. Usa el prefijo `co/` para las claves gestionadas o quítalo para usar tus propias claves de API. El código es el mismo; solo cambia el nombre del modelo.

### Empieza

- **Créditos gratis:** [dale una estrella a nuestro repositorio](https://github.com/openonion/connectonion) y recibe $0.90 de crédito gratis
- **Añadir créditos:** [compra créditos](https://o.openonion.ai/purchase) desde $0.99
- **Todos los modelos:** consulta el [catálogo de modelos](/models) completo para ver sus capacidades y la guía de selección
