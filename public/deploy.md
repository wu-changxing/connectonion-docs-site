# Deploy Your Agent

Get your agent running in production.

> **ConnectOnion Cloud was retired on 21 December 2026.** `co deploy` without `--to` no
> longer works. Deploy to a server you own over SSH, as below. If you need us to host an
> agent for you, contact OpenOnion at https://openonion.ai.

---

## Deploy to your own server over SSH

```bash
co server add prod --ssh ubuntu@203.0.113.10   # register a machine you can already ssh into
co server check prod                           # check it has what a deploy needs
co deploy --to prod                            # run from your agent project
```

The project needs `.co/host.yaml` (created by `co create`) and an entrypoint that calls
`host()`. The first deploy sets up Python, a virtual environment and a systemd service; no
Docker is involved. Later deploys keep the agent's keys, address, logs and evals.

A machine you register yourself gets no HTTPS hostname from us. See the
[co server guide](cli/server.md) for every option.

---

## Choose a dedicated server region

`co server new` creates a separate machine; `co deploy --to` installs your agent
onto it. Sydney remains the default. To create one browser-agent server in Melbourne:

```bash
co server new prod --machine e2-medium --region australia-southeast2
co deploy --to prod
```

Available region IDs:

| Location | Region |
|---|---|
| Sydney (default) | `australia-southeast1` |
| Melbourne | `australia-southeast2` |
| Singapore | `asia-southeast1` |
| Iowa | `us-central1` |
| Oregon | `us-west1` |

The CLI reads available regions from `GET /api/v1/servers/pricing`. Selecting a
region does not migrate existing servers. Quota and capacity are still required;
the API tries zones only within the region you chose, not a different country.

`co server new` shows the price and how it is charged, then asks before it creates anything.


---

## Self-Host

Deploy to your own VPS or infrastructure using `host()`.

```python
# agent.py
from connectonion import Agent
from connectonion.network import host, create_app

agent = Agent("my-agent", tools=[my_tool])

# Export ASGI app for uvicorn/gunicorn
app = create_app(agent)

if __name__ == "__main__":
    host(agent)
```

Deploy with uvicorn, gunicorn, or any ASGI server:

```bash
# Direct
python agent.py

# Uvicorn
uvicorn agent:app --workers 4

# Gunicorn
gunicorn agent:app -w 4 -k uvicorn.workers.UvicornWorker
```

For full API reference, see [host()](host.md).

---

## When to Use Which

**Use `co deploy --to`:** you have a machine you can SSH into and want one command to update it.

**Use self-hosting:** you already have your own process manager, containers or cloud setup.
