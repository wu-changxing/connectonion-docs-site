---
title: "Agentes headless e software headless | ConnectOnion"
description: "Veja como um engenheiro alocado no cliente (FDE) pode transformar uma consulta de faturas do Sage ERP em um comando de CLI somente leitura e dar acesso a ele a um agente do ConnectOnion."
heading: "Agentes headless para sistemas internos de empresas"
lead: "Veja como um engenheiro alocado no cliente (FDE) pode transformar uma consulta de faturas do Sage ERP em um comando de CLI somente leitura e dar acesso a ele a um agente do ConnectOnion."
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

Um software headless expõe suas funções sem exigir que alguém opere a interface gráfica. Agentes headless usam essas funções para concluir tarefas sem que uma pessoa clique em telas. Por exemplo, um agente pode responder “A fatura INV-42 já foi paga?” executando um comando que devolve o status do pagamento.

## 1. Escolha como o agente vai chegar ao sistema

Um aplicativo pode oferecer a mesma consulta de fatura de três formas. Com uma **API**, seu código envia uma requisição autenticada pedindo a fatura. Com uma [ferramenta do Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), um cliente descobre a ferramenta em um servidor e a chama com o ID da fatura. Com uma **interface de linha de comando (CLI)**, o agente executa um programa e lê a saída. Por baixo, o comando pode chamar a mesma API.

[A Salesforce descreve o Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) como uma forma de deixar todas as principais capacidades do Salesforce disponíveis como “an API, Model Context Protocol (MCP) tool, or CLI command” (uma API, uma ferramenta MCP ou um comando de CLI). Você pode aplicar essa ideia a uma única operação de um sistema interno, mesmo que o resto ainda dependa de um app de desktop.

## 2. Projete o comando em torno de uma única pergunta

Para um agente com acesso a um shell, a CLI é o nosso padrão de referência. Um comando **atômico** faz uma coisa só. Consultar o status de um pagamento não pode também enviar uma cobrança. Ele pode ser **extremamente econômico em tokens**, porque o agente só precisa da ajuda relevante e de um resultado curto. **O `--help` é o prompt** quando diz ao agente o que passar e mostra um exemplo que funciona. **A própria CLI é código executável**, que uma pessoa pode executar de novo e um script pode testar.

Uma skill pode explicar quando verificar uma fatura e quem deve revisar uma exceção. O comando faz a consulta. Se o cliente já expõe a consulta por MCP, mantenha essa integração. Veja [CLI vs MCP](/guides/cli-vs-mcp).

## 3. Crie um comando para consultar faturas do Sage ERP

Comece pelo [resumo do projeto de reescrita do Sage ERP como CLI](https://github.com/wu-changxing/connectonion-docs-site/issues/388). Um engenheiro alocado no cliente (forward deployed engineer, FDE) senta com a equipe financeira do cliente e pergunta qual campo ela verifica antes de cobrar um pagamento. Neste exemplo, use a distinção entre não paga, parcialmente paga e paga da [documentação de status de faturas da Sage](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses).

Salve este exemplo independente como `invoice_status.py`. Ele usa dados de exemplo e não faz chamadas de rede. O script pertence ao cliente. O ConnectOnion não inclui um comando da Sage.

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

## 4. Teste o comando com o usuário da implantação

Execute estes comandos no diretório que contém o script. O primeiro imprime as instruções de uso, o segundo imprime `part paid` e o último termina com um erro. Uma fatura indisponível nunca pode ser tratada como não paga.

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. Dê a consulta a um agente do ConnectOnion

Depois de [configurar o ConnectOnion](/quickstart), salve isto como `finance.py` ao lado do comando e execute `python finance.py`. O [Agent](/agent) recebe uma única [ferramenta](/tools) Python. Ela passa o ID como argumento separado e devolve apenas o status ou uma falha explícita. O agente pode verificar a fatura sem ter acesso a um shell geral.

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

## 6. Conecte os dados do cliente e verifique o acesso

Na implantação real, substitua `lookup` por uma leitura de um serviço aprovado pelo cliente ou de uma exportação autorizada do ERP. Se só existir a interface gráfica, combine antes uma exportação com o responsável pelo sistema. No caso de uma exportação, inclua a data de referência dos dados, para que o financeiro saiba se um pagamento recente pode estar faltando.

Peça ao FDE e à equipe financeira que comparem os resultados com faturas conhecidas, incluindo um pagamento parcial e um registro fora das permissões da conta da implantação. Mantenha a conta somente leitura e teste sem ninguém presente para aprovar solicitações. Trate o envio de uma cobrança como uma ação separada, que exige aprovação. Veja [Headless não significa sem configuração](/blog/headless-does-not-mean-unconfigured).

## Perguntas frequentes

### O que são agentes headless?

São agentes que realizam trabalho por interfaces de software sem que alguém opere um app gráfico. Um agente agendado poderia verificar faturas contestadas e sinalizar ao financeiro os registros que faltam.

### O que significa headless em software?

Uma função que opera sem a tela habitual. As pessoas podem continuar usando a tela de faturas enquanto scripts e agentes chamam diretamente a mesma consulta.

### Agentes headless e Salesforce

O [Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) expõe capacidades por APIs, ferramentas MCP e comandos de CLI. Um agente pode usar qualquer interface que o ambiente dele aceite e que a identidade dele esteja autorizada a chamar.

### Agentes headless precisam de MCP?

Não. Um agente pode usar uma API ou executar uma CLI diretamente. O MCP é útil quando um servidor já oferece a operação e o agente tem um cliente compatível.

### Agentes headless vs CLI

O agente decide o que verificar e interpreta a resposta. A CLI executa a operação. Um analista financeiro pode executar o mesmo comando por conta própria para verificar o resultado.

## Veja também

- [CLI vs MCP](/guides/cli-vs-mcp)
- [O que é um kit de CLI para agentes?](/guides/what-is-an-agent-cli-harness)
- [Headless não significa sem configuração](/blog/headless-does-not-mean-unconfigured)

Atualizado em 2026-12-23. Exemplo de agente baseado na documentação do ConnectOnion 1.9.8. Os dados das faturas são ilustrativos.
