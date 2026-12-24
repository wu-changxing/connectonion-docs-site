---
title: "Canales de versiones de ConnectOnion"
description: "Versiones estables, en estabilización y preview de ConnectOnion, con los comandos de instalación exactos."
heading: "Canales de versiones"
lead: "Instala la versión estable y consulta las anteriores."
source: "00a29a795092"
anchors: ["connectonion-198","connectonion-199a2","earlier-releases"]
---

Recomendada · Estable

## ConnectOnion 1.9.8

La opción predeterminada para el día a día. Las versiones preview nunca sustituyen a esta en las actualizaciones normales.

`python -m pip install --upgrade connectonion`

[Leer sobre la versión estable](/releases/1.9.8)

Opcional · Última preview

## ConnectOnion 1.9.9a2

Una versión exacta da acceso a trabajo que todavía se está probando. Requiere Python 3.11 o posterior.

`python -m pip install --upgrade 'connectonion==1.9.9a2'`

[Leer las notas de la preview](/releases/1.9.9a2) [Todas las versiones](/releases/archive)

## Versiones anteriores

Consulta en el archivo completo las preview anteriores, las pruebas de cada versión y la política de versiones.

- [Historial completo de versiones](https://github.com/openonion/connectonion/releases)
- [1.9.0a10 · Lector de REM](/releases/1.9.0a10)
- [1.9.7 · Estable anterior](/releases/1.9.7)
- [1.9.0a9 · Primer lector de REM](/releases/1.9.0a9)

**Cómo funcionan los canales de versiones**

Fijar una versión exacta te da acceso a una preview sin cambiar las instalaciones estables normales. Una versión se promociona después de hacer pruebas con el paquete publicado y un navegador real.

- **Alpha**: X.Y.ZaN Trabajo de desarrollo incompleto y opcional.
- **Beta**: X.Y.ZbN Funciones completas; las pruebas continúan.
- **Release candidate**: X.Y.ZrcN Solo quedan correcciones que bloquean la publicación.
- **Estable / LTS**: X.Y.Z Recomendada para las instalaciones normales.

[Leer la política de versiones](/releases/archive)
