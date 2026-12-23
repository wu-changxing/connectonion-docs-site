---
title: "CLI de OneDrive y SharePoint (co onedrive) | ConnectOnion"
description: "Lista, descarga y sube archivos en una carpeta de OneDrive o SharePoint que alguien compartió contigo mediante un enlace. En la preview 1.9.9."
heading: "CLI de OneDrive y SharePoint (`co onedrive`)"
source: "51da4a78aba4"
anchors: ["who-can-do-what","what-it-changes","for-agents"]
---

Archivos de una carpeta de OneDrive o SharePoint que alguien compartió contigo mediante un enlace: el enlace `https://<tenant>-my.sharepoint.com/:f:/g/personal/...` o `https://1drv.ms/...` que te envió.

```bash
co auth microsoft                                             # once
co onedrive ls  <share-link>                                  # what the folder holds
co onedrive get <share-link> report.pdf --to ~/Downloads      # download one file
co onedrive put signed-letter.pdf --to <share-link>           # upload into the folder
co onedrive put v2.pdf --to <share-link> --replace            # replace a file of the same name
```

## Quién puede hacer qué

El acceso depende a la vez del enlace y de tu sesión de Microsoft.

- Un enlace que permite **editar** a cualquiera basta para `put`, incluso desde una cuenta personal (outlook.com), con la que `co teams` no funciona.
- Un enlace que solo permite **ver** admite `ls` y `get`. En ese caso `put` se detiene con HTTP 403 e indica que el enlace no permite que tu cuenta añada archivos.
- Un enlace compartido con **personas concretas** solo funciona si has iniciado sesión como una de ellas. Si no, Microsoft contesta 404, y el error te dice que revises el enlace o inicies sesión con la cuenta con la que se compartió.

El inicio de sesión completo con `co auth microsoft` pide acceso a OneDrive y SharePoint. `co auth microsoft --core` no lo pide, así que `co onedrive` te solicita que vuelvas a iniciar sesión.

## Qué modifica

- `ls` solo lee.
- `get` escribe un archivo local nuevo y nunca sobrescribe ninguno.
- `put` añade un archivo a la carpeta compartida. Si ya hay un archivo con ese nombre, no se sube nada, salvo que pases `--replace`. Los archivos de más de 4 MB se suben en fragmentos de 5 MiB con una sesión de subida.

Para deshacer un `put`, elimina el archivo en OneDrive o SharePoint; `co onedrive` no elimina.

## Para agentes

```python
from connectonion import Agent, OneDrive
agent = Agent("files", tools=[OneDrive()])
```

La herramienta tiene `list_shared(link)`, `download_shared(link, name, to)` y `upload_to_shared(path, link, replace=False)`.
