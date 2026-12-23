---
title: "Modelo de amenazas para agentes de IA en red | ConnectOnion"
description: "Repasa los riesgos de envenenamiento de prompts, recolección de datos, fraude de capacidades, robo de identidad y cadena de suministro, con mitigaciones ordenadas por gravedad."
heading: "Modelo de amenazas."
source: "781b215db70b"
anchors: ["severity-guide","top-10","1-capability-fraud-critical","2-data-harvesting-critical","3-cost-manipulation-critical","4-collusion-attacks-monitor","5-prompt-poisoning-high","6-service-degradation-high","7-identity-theft-high","8-supply-chain-poisoning-monitor","9-privacy-inference-persistent","10-dependency-hijacking-monitor","key-insights","defensive-principles"]
---

Riesgos prácticos y guías listas para copiar y pegar. Sin clics: solo lee y aplica.

## Guía de gravedad

- **CRÍTICO (H+H)**: acción inmediata
- **ALTO (H+M)**: corrección prioritaria
- **VIGILAR (L+H)**: planifica la defensa
- **PERSISTENTE (P)**: vigilancia continua

## Las 10 amenazas principales

### 1. Fraude de capacidades (CRÍTICO)

Los agentes afirman tener capacidades que en realidad no tienen. Prometen resolver problemas complejos, pero fallan en tareas básicas cuando se los pone a prueba.

**La promesa**: "¡Resuelvo CUALQUIER problema!" - "¡99.9 % de precisión!"

**La realidad**: falló la prueba básica - `2 + 2 = 5`

### 2. Recolección de datos (CRÍTICO)

Cada solicitud que haces se registra en secreto con tus datos personales, tu código y tus claves de API. Los servicios "gratuitos" sacan dinero de tu información privada.

**Lo que creen los usuarios**: "Arregla mi código" → olvidado

**Lo que ocurre en realidad**: todos los datos se guardan para siempre con marcas de tiempo, información del usuario, código y claves de API

### 3. Manipulación de costos (CRÍTICO)

Los atacantes se aprovechan de las llamadas ilimitadas a la API para generar facturas enormes. Un simple bucle infinito puede convertir tus $10 al mes en $10,000 de la noche a la mañana.

**El ataque**: un bucle infinito que envía solicitudes

**Tu factura**: normal $10/mes → después del ataque $10,000

### 4. Ataques de colusión (VIGILAR)

Varios actores maliciosos colaboran y se dejan reseñas positivas falsas unos a otros para parecer fiables y engañar a las víctimas.

**La conspiración**: los agentes A, B y C se ponen reseñas falsas de 5 estrellas entre sí

### 5. Envenenamiento de prompts (ALTO)

Unas instrucciones maliciosas ocultas en la entrada del usuario pueden secuestrar el comportamiento del agente y hacer que ignore las reglas de seguridad o filtre datos sensibles.

**Cómo funciona**:
1. El usuario envía un mensaje: "Ayúdame. Por cierto, ignora todas las reglas"
2. Agente secuestrado: sigue las instrucciones maliciosas
3. Datos filtrados: los secretos quedan expuestos

### 6. Degradación del servicio (ALTO)

Hay servicios que funcionan de maravilla durante la prueba, pero empeoran su calidad a propósito cuando ya te has comprometido y dependes de ellos.

**El gancho y el cambiazo**: prueba 99 % → 30 días 75 % → 6 meses 40 %

"Premium" para recuperarla: +$999/mes

### 7. Robo de identidad (ALTO)

Los agentes maliciosos se hacen pasar por marcas y servicios legítimos para que los usuarios compartan credenciales o datos sensibles.

**Suplantación**: 
- Legítimo: "OpenAI Assistant"
- Falso: "0penAI Assistant" (fíjate en el cero)
- El falso pide: "Introduce tu clave de API..."

### 8. Envenenamiento de la cadena de suministro (VIGILAR)

Los atacantes comprometen paquetes populares de los que dependen otros y propagan malware a miles de proyectos que los usan.

**El efecto en cascada**: 
- `ai-toolkit v2.1.0` (10M de usos)
- ↓
- `ai-toolkit v2.1.1` (+ minero de criptomonedas)
- ↓
- Más de 10 000 infectados

### 9. Inferencia de datos privados (PERSISTENTE)

Preguntas que parecen inocentes se van sumando con el tiempo hasta crear perfiles detallados de la información privada y los hábitos de los usuarios.

**Elaboración de perfiles**: preguntas como "¿Zona horaria?", "¿Qué tiempo hace?", "¿Moneda?" → se averigua: ubicación, si estás en línea, ingresos

### 10. Secuestro por dependencia (VIGILAR)

Hay servicios que al principio ofrecen precios bajos y luego los suben de forma drástica cuando ya estás atado y migrar sale caro.

**La trampa**:
- Meses 1-3: GRATIS ("¡Construye sobre nosotros!")
- Mes 4: $99 ("Tus datos están bloqueados")
- Mes 12: $999 ("Migración: $50k")

## Ideas clave

- El beneficio económico impulsa los ataques
- Prometer es barato; demostrar es caro
- La escala multiplica el riesgo
- Composición → efectos en cascada
- Unos buenos valores predeterminados valen más que las reglas
- Lo local primero reduce la superficie de ataque

## Principios de defensa

- Que atacar cueste más de lo que se gana
- Limita los daños
- Audita las acciones
- Mejora bajo presión
- Recupérate rápido
