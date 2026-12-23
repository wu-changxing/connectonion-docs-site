---
title: "Conectar Claude Code o Codex con un NAS de Synology | ConnectOnion"
description: "Inicia sesión en tu NAS de Synology por HTTPS o QuickConnect y deja que Claude Code o Codex busque, descargue, suba y comparta archivos con co syno."
heading: "Cómo conectar Claude Code o Codex con un NAS de Synology"
lead: "Inicia sesión en tu NAS de Synology por HTTPS o QuickConnect y deja que Claude Code o Codex busque, descargue, suba y comparta archivos con co syno."
source: "24a169d77ec7"
anchors: ["install-connectonion-with-the-synology-extra","make-a-dsm-user-for-the-agent","sign-in","list-and-search","copy-files-in-both-directions","ask-your-agent","create-a-share-link-that-expires","faq","does-it-work-away-from-home","my-nas-uses-its-own-certificate-can-i-skip-the-check","can-the-agent-see-disk-health-and-storage","do-my-files-pass-through-openonion","related"]
---

Ejecuta `co syno login` con la dirección de tu NAS o tu QuickConnect ID y una cuenta de DSM. Claude Code o Codex puede entonces listar carpetas, buscar por nombre de archivo, descargar, subir y crear enlaces para compartir con caducidad usando `co syno`. No se instala nada en el NAS y no necesitas SSH. Crea un usuario de DSM aparte que solo pueda abrir las carpetas que necesita el agente.

Necesitas Python 3.11 o posterior; `python3 --version` te muestra tu versión.

## 1. Instala ConnectOnion con el extra de Synology

Los comandos de archivos funcionan sin el extra. Este añade el llavero del sistema y los adaptadores de supervisión opcionales.

```bash
pip install 'connectonion[synology]'
```

## 2. Crea un usuario de DSM para el agente

En DSM, abre el Panel de control y luego Usuario y grupo. Dale al nuevo usuario acceso a File Station y solo a las carpetas compartidas que elijas. El agente nunca puede llegar más lejos que este usuario.

## 3. Inicia sesión

Usa la dirección HTTPS o un QuickConnect ID. La contraseña se pide en la terminal. Si el usuario tiene verificación en dos pasos, también se te pide el código.

```bash
co syno login --name home --url https://nas.example:5001 --username agent
# or
co syno login --name home --quickconnect YOUR_ID --username agent
```

## 4. Lista y busca

Las rutas empiezan en una carpeta compartida. La búsqueda mira los nombres de los archivos, no su contenido, e incluye las subcarpetas.

```bash
co syno ls
co syno search invoice --in /home/docs --type file
```

## 5. Copia archivos en ambas direcciones

La carpeta local debe existir de antemano. Los archivos existentes se conservan, salvo que añadas `--overwrite`. `--dry-run` muestra una subida sin copiar nada.

```bash
co syno download /home/docs/invoice.pdf --to ./Downloads/
co syno upload ./report.pdf /home/docs/ --dry-run
co syno upload ./report.pdf /home/docs/
```

## 6. Pídeselo a tu agente

Enlaza las skills y encárgale a Claude Code o Codex algo como "busca en el NAS las facturas de este año y lista los totales".

```bash
co skills link
```

## 7. Crea un enlace para compartir que caduque

Cualquiera que tenga el enlace puede abrir el archivo hasta esa fecha, salvo que añadas `--password`.

```bash
co syno share create /home/docs/report.pdf --expires 2027-01-31
```

## Preguntas frecuentes

### ¿Funciona fuera de casa?

Sí, con QuickConnect o con una dirección HTTPS accesible desde fuera. Una dirección de tu red doméstica deja de funcionar cuando sales de ella.

### Mi NAS usa su propio certificado. ¿Puedo saltarme la comprobación?

No. Los certificados se verifican siempre. Si usas una autoridad de certificación privada, pasa su archivo con `--ca-cert`.

### ¿Puede el agente ver el estado de los discos y el almacenamiento?

Sí, después de configurar la supervisión. `co syno storage` y `co syno network` necesitan SNMP, y `co syno service list` necesita SSH. Ambos son opcionales y ninguno se activa por ti.

### ¿Pasan mis archivos por OpenOnion?

No. Tu equipo se comunica directamente con el NAS, o a través del relay de la propia Synology si usas QuickConnect. Todo lo que lee el agente va al modelo de IA que uses con él.

## Relacionado

- [Referencia de co syno](/cli/synology)
- [Conectar Claude Code o Codex con Google Drive](/guides/claude-code-google-drive)
- [Darle a un agente de IA un navegador con sesión iniciada](/guides/ai-agent-browser)

Actualizado el 2026-12-22. Comandos comprobados con el texto de ayuda de ConnectOnion 1.9.8.
