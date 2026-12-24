---
title: "Agentes headless y software headless | ConnectOnion"
description: "Cómo un ingeniero integrado en el cliente puede convertir una consulta de facturas de Sage ERP en un comando de CLI de solo lectura y darle acceso a un agente de ConnectOnion."
heading: "Agentes headless para los sistemas internos de una empresa"
lead: "Cómo un ingeniero integrado en el cliente puede convertir una consulta de facturas de Sage ERP en un comando de CLI de solo lectura y darle acceso a un agente de ConnectOnion."
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

El software headless ofrece sus funciones sin que nadie tenga que manejar su interfaz gráfica. Los agentes headless usan esas funciones para completar tareas sin que una persona vaya haciendo clic de pantalla en pantalla. Por ejemplo, un agente puede contestar “¿Se ha pagado la factura INV-42?” ejecutando un comando que devuelve el estado del pago.

## 1. Elige cómo llegará el agente al sistema

Una aplicación puede ofrecer la misma consulta de facturas de tres maneras. Con una **API**, tu código envía una petición autenticada para obtener la factura. Con una [herramienta de Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), un cliente descubre la herramienta en un servidor y la llama con el ID de la factura. Con una **interfaz de línea de comandos (CLI)**, el agente ejecuta un programa y lee su salida. Por debajo, el comando puede llamar a la misma API.

[Salesforce describe Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) como poner todas las funciones principales de Salesforce a disposición como “an API, Model Context Protocol (MCP) tool, or CLI command” (una API, una herramienta MCP o un comando de CLI). Puedes aplicar esa idea a una sola operación de un sistema interno aunque el resto siga necesitando una app de escritorio.

## 2. Diseña el comando en torno a una sola pregunta

Para un agente con acceso a un shell, la CLI es nuestro estándar de referencia. Un comando **atómico** hace una sola cosa. Consultar el estado de un pago no puede enviar además un recordatorio. Puede ser **extremadamente eficiente en tokens**, porque el agente solo necesita la ayuda pertinente y un resultado breve. **`--help` es el prompt** cuando le dice al agente qué debe pasar y muestra un ejemplo que funciona. **La propia CLI es código ejecutable** que una persona puede volver a ejecutar y un script puede probar.

Una skill puede explicar cuándo comprobar una factura y quién debería revisar una excepción. El comando hace la consulta. Si el cliente ya ofrece la consulta mediante MCP, conserva esa integración. Consulta [CLI vs MCP](/guides/cli-vs-mcp).

## 3. Envuelve una consulta de facturas de Sage ERP

Empieza por la [propuesta de reescritura de la CLI de Sage ERP](https://github.com/wu-changxing/connectonion-docs-site/issues/388). Un ingeniero integrado en el cliente (forward deployed engineer, FDE) se sienta con el equipo de finanzas del cliente y pregunta qué campo miran antes de reclamar un pago. Para este ejemplo, usa la distinción entre sin pagar, pagada en parte y pagada de la [documentación de Sage sobre el estado de las facturas](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses).

Guarda este ejemplo independiente como `invoice_status.py`. Usa datos de muestra y no hace llamadas de red. El script pertenece al cliente. ConnectOnion no incluye un comando para Sage.

```python
import argparse

parser = argparse.ArgumentParser(
    description="Read the payment status of one invoice.",
    epilog="Example: python invoice_status.py INV-42",
)
parser.add_argument("invoice_id", help="Invoice ID, such as INV-42")
args = parser.parse_args()

def lookup(invoice_id):
    return {"INV-42": "part paid"}.get(invoice_id)

status = lookup(args.invoice_id)
if status is None:
    parser.error("Invoice unavailable")
print(status)
```

## 4. Prueba el comando con el usuario del despliegue

Ejecuta estos comandos desde el directorio que contiene el script. El primero imprime el uso, el segundo imprime `part paid` y el último termina con un error. Una factura no disponible nunca debe tratarse como si estuviera sin pagar.

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. Dale la consulta a un agente de ConnectOnion

Después de [configurar ConnectOnion](/quickstart), guarda esto como `finance.py` junto al comando y ejecuta `python finance.py`. El [Agent](/agent) recibe una sola [herramienta](/tools) de Python. Esta pasa el ID como argumento separado y devuelve solo el estado o un fallo explícito. El agente puede comprobar la factura sin tener acceso a un shell general.

```python
import subprocess
import sys
from pathlib import Path
from connectonion import Agent

command = Path(__file__).with_name("invoice_status.py")

def invoice_status(invoice_id: str) -> str:
    """Check one invoice before deciding whether to follow up."""
    result = subprocess.run(
        [sys.executable, str(command), "--", invoice_id],
        capture_output=True, text=True,
    )
    if result.returncode:
        return "Status unknown. Ask finance to check."
    return result.stdout.strip()

agent = Agent("finance", tools=[invoice_status])
print(agent.input("Check INV-42. Has it been paid in full?"))
```

## 6. Conecta los datos del cliente y verifica el acceso

Para el despliegue real, sustituye `lookup` por una lectura de un servicio aprobado por el cliente o de una exportación autorizada del ERP. Si solo existe la interfaz gráfica, acuerda antes una exportación con el responsable del sistema. Si usas una exportación, incluye su fecha de corte para que finanzas sepa si puede faltar un pago reciente.

Haz que el FDE y el equipo de finanzas comparen los resultados con facturas conocidas, incluidos un pago parcial y un registro que quede fuera de los permisos de la cuenta del despliegue. Mantén la cuenta en solo lectura y haz la prueba sin nadie presente para aprobar solicitudes de permiso. Trata el envío de un recordatorio como una acción aparte que requiere aprobación. Consulta [Headless no significa sin configurar](/blog/headless-does-not-mean-unconfigured).

## Preguntas frecuentes

### ¿Qué son los agentes headless?

Son agentes que hacen su trabajo a través de interfaces de software sin que nadie maneje una app gráfica. Un agente programado podría comprobar facturas en disputa y avisar a finanzas de los registros que faltan.

### ¿Qué significa headless en software?

Que una función opera sin su pantalla habitual. Las personas pueden seguir usando la pantalla de facturas mientras los scripts y los agentes llaman directamente a la misma consulta.

### Agentes headless y Salesforce

[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) ofrece sus funciones mediante API, herramientas MCP y comandos de CLI. Un agente puede usar cualquiera de esas interfaces que su entorno admita y que su identidad esté autorizada a llamar.

### ¿Necesitan MCP los agentes headless?

No. Un agente puede usar una API o ejecutar una CLI directamente. MCP es útil cuando un servidor ya ofrece la operación y el agente tiene un cliente compatible.

### Agentes headless vs CLI

El agente decide qué comprobar e interpreta la respuesta. La CLI realiza la operación. Un analista financiero puede ejecutar el mismo comando por su cuenta para verificar el resultado.

## Relacionado

- [CLI vs MCP](/guides/cli-vs-mcp)
- [¿Qué es un kit CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Headless no significa sin configurar](/blog/headless-does-not-mean-unconfigured)

Actualizado el 2026-12-23. El ejemplo del agente se basa en la documentación de ConnectOnion 1.9.8. Los datos de las facturas son ilustrativos.
