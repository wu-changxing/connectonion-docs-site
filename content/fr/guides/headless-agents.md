---
title: "Agents headless et logiciels headless | ConnectOnion"
description: "Voyez comment un forward deployed engineer peut transformer la consultation d’une facture dans l’ERP Sage en commande CLI en lecture seule, puis y donner accès à un agent ConnectOnion."
heading: "Agents headless pour les systèmes internes d’entreprise"
lead: "Voyez comment un forward deployed engineer peut transformer la consultation d’une facture dans l’ERP Sage en commande CLI en lecture seule, puis y donner accès à un agent ConnectOnion."
source: "40843f825e38"
anchors: ["choose-how-the-agent-will-reach-the-system","design-the-command-around-one-question","wrap-a-sage-erp-invoice-lookup","test-the-command-as-the-deployment-user","give-a-connectonion-agent-the-lookup","connect-the-customers-data-and-verify-access","faq","what-are-headless-agents","what-does-headless-mean-in-software","headless-agents-and-salesforce","do-headless-agents-need-mcp","headless-agents-vs-cli","related"]
---

Un logiciel headless expose ses fonctions sans que personne n’ait à manipuler son interface graphique. Les agents headless utilisent ces fonctions pour accomplir des tâches sans qu’une personne clique d’écran en écran. Par exemple, un agent peut répondre à « La facture INV-42 a-t-elle été payée ? » en lançant une commande qui renvoie l’état du paiement.

## 1. Choisissez comment l’agent accédera au système

Une application peut proposer la même consultation de facture de trois façons. Avec une **API**, votre code envoie une requête authentifiée pour obtenir la facture. Avec un [outil Model Context Protocol (MCP)](https://modelcontextprotocol.io/specification/2025-11-25/server/tools), un client découvre l’outil sur un serveur et l’appelle avec l’ID de la facture. Avec une **interface en ligne de commande (CLI)**, l’agent lance un programme et lit sa sortie. En dessous, la commande peut appeler la même API.

[Salesforce présente Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) comme un moyen de rendre chaque grande fonctionnalité de Salesforce disponible sous forme d’« API, d’outil Model Context Protocol (MCP) ou de commande CLI ». Vous pouvez appliquer cette idée à une seule opération d’un système interne, même si le reste exige toujours une application de bureau.

## 2. Concevez la commande autour d’une seule question

Pour un agent qui a accès au shell, la CLI est notre référence absolue. Une commande **atomique** fait une seule chose. Consulter l’état d’un paiement ne peut pas aussi envoyer une relance. Elle peut être **ultra-économe en tokens**, car l’agent n’a besoin que de l’aide utile et d’un résultat court. **`--help` est le prompt** quand il indique à l’agent quoi passer et montre un exemple qui fonctionne. **La CLI elle-même est du code exécutable** qu’une personne peut relancer et qu’un script peut tester.

Un skill peut expliquer quand vérifier une facture et qui doit examiner une exception. La commande effectue la consultation. Si le client expose déjà cette consultation avec MCP, gardez cette intégration. Voir [CLI vs MCP](/guides/cli-vs-mcp).

## 3. Créez une commande de consultation des factures Sage ERP

Commencez par le [brief de réécriture en CLI pour Sage ERP](https://github.com/wu-changxing/connectonion-docs-site/issues/388). Un forward deployed engineer (FDE) s’installe avec l’équipe financière du client et demande quel champ elle vérifie avant de relancer un paiement. Pour cet exemple, utilisez la distinction entre impayé, partiellement payé et payé de la [documentation de Sage sur les états de facture](https://developer.sage.com/accounting/docs/v1.0.0/guides/learning/key-concepts/artefact-statuses).

Enregistrez cet exemple autonome sous le nom `invoice_status.py`. Il utilise des données fictives et ne fait aucun appel réseau. Le script appartient au client. ConnectOnion ne fournit pas de commande Sage.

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

## 4. Testez la commande avec l’utilisateur du déploiement

Lancez ces commandes depuis le dossier qui contient le script. La première affiche l’utilisation, la deuxième affiche `part paid` et la dernière se termine par une erreur. Une facture indisponible ne doit jamais être considérée comme impayée.

```bash
python invoice_status.py --help
python invoice_status.py INV-42
python invoice_status.py INV-99
```

## 5. Donnez la consultation à un agent ConnectOnion

Après avoir [installé ConnectOnion](/quickstart), enregistrez ce code sous le nom `finance.py` à côté de la commande et lancez `python finance.py`. L’[Agent](/agent) reçoit un seul [outil](/tools) Python. Celui-ci passe l’ID comme un argument séparé et ne renvoie que l’état ou un échec explicite. L’agent peut vérifier la facture sans avoir accès à un shell généraliste.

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

## 6. Connectez les données du client et vérifiez l’accès

Pour le déploiement réel, remplacez `lookup` par une lecture depuis un service approuvé par le client ou depuis un export autorisé de l’ERP. S’il n’existe que l’interface graphique, organisez d’abord un export avec le responsable du système. Pour un export, incluez sa date d’arrêté afin que l’équipe financière sache si un paiement récent peut manquer.

Demandez au FDE et à l’équipe financière de comparer les résultats avec des factures connues, dont un paiement partiel et un enregistrement hors des permissions du compte de déploiement. Gardez le compte en lecture seule et testez sans personne pour approuver les demandes. Traitez l’envoi d’une relance comme une action distincte qui exige une approbation. Voir [Headless does not mean unconfigured](/blog/headless-does-not-mean-unconfigured).

## FAQ

### Que sont les agents headless ?

Ce sont des agents qui effectuent un travail par des interfaces logicielles, sans que personne ne manipule une application graphique. Un agent planifié pourrait vérifier les factures contestées et signaler à l’équipe financière les enregistrements manquants.

### Que veut dire headless pour un logiciel ?

Une fonction marche sans son écran habituel. Les personnes peuvent continuer d’utiliser l’écran des factures pendant que des scripts et des agents appellent directement la même consultation.

### Agents headless et Salesforce

[Salesforce Headless 360](https://developer.salesforce.com/blogs/2026/05/headless-360-what-it-means-for-developers) expose des fonctionnalités par des API, des outils MCP et des commandes CLI. Un agent peut utiliser l’interface que son environnement prend en charge et que son identité est autorisée à appeler.

### Les agents headless ont-ils besoin de MCP ?

Non. Un agent peut utiliser une API ou lancer une CLI directement. MCP est utile quand un serveur propose déjà l’opération et que l’agent dispose d’un client compatible.

### Agents headless vs CLI

L’agent décide quoi vérifier et interprète la réponse. La CLI effectue l’opération. Un analyste financier peut lancer la même commande de son côté pour vérifier le résultat.

## À lire aussi

- [CLI vs MCP](/guides/cli-vs-mcp)
- [Qu’est-ce qu’une boîte à outils CLI pour agents ?](/guides/what-is-an-agent-cli-harness)
- [Headless does not mean unconfigured](/blog/headless-does-not-mean-unconfigured)

Mis à jour le 23 décembre 2026. Exemple d’agent basé sur la documentation de ConnectOnion 1.9.8. Les données de facture sont fictives.
