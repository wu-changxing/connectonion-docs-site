# Deploy Your Agent

Get your agent running in production.

> **ConnectOnion Cloud was retired on 21 December 2026.** `co deploy` without `--to` no
> longer works. Deploy to a server you own over SSH, as below. If you need us to host an
> agent for you, contact OpenOnion at https://openonion.ai.

---

## co deploy --to (a server you own)

```bash
co server new prod          # or: co server add prod --ssh you@1.2.3.4
co deploy --to prod
```

```
myagent → prod (co@1.2.3.4)
  converging server …
  syncing code …
  installing dependencies …
  configuring https …
  restarting …

✓ myagent is running on prod
  https://prod-abc.agents.openonion.ai — the certificate lands within a minute
  logs:  co server ssh prod 'journalctl -u myagent -f'
  state: /srv/myagent/.co/  — untouched by deploys
```

### What a deploy does

```
ensure(setup) → sync code → install deps if changed → authenticate live identity → write unit if changed → restart
```

`ensure(setup)` is idempotent and a no-op once the server is converged, which is why a
machine registered by hand needs no separate path: its **first** deploy is the one that
sets it up. A marker at `/srv/<agent>/.co/provision.json` is read in one ssh call to
decide whether to spend seconds or tens of seconds.

### What survives, and what does not

The rsync carries the project tree. Framework-owned state under `.co/` is
protected, while project-authored configuration and skills still travel:

| | |
|---|---|
| `.co/keys/` | **kept** — the agent's address, so its email and every trust relationship hold |
| `.co/logs/`, `.co/evals/` | **kept** — history a dashboard can actually show |
| `.co/skills/` | **synced** — skills are what the agent *is*, not state it accumulated |
| everything else in the project | synced, with `--delete`, so a deleted file goes away |

The project's root `.gitignore` is the boundary for its own generated state too.
An ignored path is neither uploaded nor deleted on the server. For example, an agent
that writes a cache under `work/` should include:

```gitignore
work/
```

The live `/srv/<agent>/work/` then survives every deploy, including files that exist
only on the server. Non-ignored source still follows the laptop and `--delete`, so a
source file removed locally is removed remotely. Keep large or irreplaceable state
outside `/srv/<agent>/` when possible; otherwise list it in `.gitignore` before the
first deploy.

### The agent runs as itself, not as you

Your project `.env` names *you*. `co init ./` puts `AGENT_ADDRESS`, `AGENT_EMAIL`,
`IS_EMAIL_ACTIVE` and `OPENONION_API_KEY` there on purpose, so the project runs on
your account while you are developing it.

On the server those four are wrong, and not inertly so: `AGENT_EMAIL` overrides the
mailbox the agent derives from its own address, and `OPENONION_API_KEY` decides whose
credits every model call spends. So the deploy **withholds them** and substitutes the
agent's own, authenticated from the key the server holds:

```
myagent → prod (co@1.2.3.4)
  …
  writing secrets … (5 keys)
  account 0xcf1619cb4c… — the agent's own
```

Everything else in `.env` — your Gemini key, your database URL — travels unchanged.
Deploy stores those values in the root-owned
`/etc/connectonion/<agent>.env` (`0600`) and systemd loads that file. It is
outside `/srv/<agent>/`, so rsync cannot expose or overwrite it. When Host
startup reports an invite setting such as `CO_INVITE_CODE`, it names this exact
file; edit it with root privileges, then restart the agent service.

`--own-identity` mints the key on the machine, so this laptop cannot authenticate as
that agent and no account is written. The deploy says so and the agent has no access
to `co/*` models until you run `co auth` in `/srv/<agent>`:

```
  run co auth in /srv/myagent to give it one; co/* models need it
```

That is deliberate. An agent with no account fails visibly on its first model call;
an agent quietly spending its author's credits does not fail at all — and the spend
cannot be separated afterwards, because usage records carry no column naming the
machine that made the call.

### https and the hostname

A server created by `co server new` gets a DNS record of its own, and the deploy
installs Caddy in front of the agent. `AGENT_PUBLIC_DOMAIN` goes into the systemd unit
so the agent announces `https://<hostname>` to the relay rather than an IP and a port
that is closed — without it clients probe an endpoint that can never answer.

A hand-registered machine gets no https: there is no name of ours to get a certificate
for, and inventing one would fail the challenge rather than fail honestly.

One agent per hostname — there is one name and one `:443`.

### Admin

The deploy writes your **public address** into the agent's `.co/admins.txt`, every
time. A deployed agent generates its own keypair, and admin actions are gated on it,
so without this nobody could ever administer it — the only account that could grant
admin is the one nobody can sign as. Same idea as `ssh-copy-id`, one layer up: nothing
secret travels, and revoking is deleting a line.

---

### Configuration

```yaml
# .co/host.yaml
name: my-agent          # Project name 
entrypoint: agent.py    # Script to run in container
trust: careful          # Trust level for incoming requests

# Agent info — displayed on the frontend landing page
summary: "What your agent does"
examples:
  - "Example prompt 1"
  - "Example prompt 2"
```

---

## After Deployment

### Access Your Agent

Your deployed agent exposes these endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/input` | POST | Send prompt, get response |
| `/ws` | WebSocket | Real-time streaming |
| `/info` | GET | Agent metadata (name, tools, trust, examples) |
| `/health` | GET | Health check |
| `/docs` | GET | Interactive API docs |
| `/admin/logs` | GET | Activity logs (signed admin or dedicated admin token) |

### Frontend (oo-chat)

Users can interact with your agent at:

```
https://chat.openonion.ai/{your_agent_address}
```

The landing page shows:
- Agent name, model, trust level
- Tools and skills your agent has
- `summary` and `examples` from `host.yaml` as suggested prompts
- Chat input for conversation

### Connect from Code

**Python SDK:**
```python
from connectonion import connect

agent = connect("0x7a9f3b2c...")
response = agent.input("Hello!")
print(response.text)
```

**HTTP:**
```bash
curl -X POST https://your-agent.example.com/input \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello"}'
```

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

**Use `co deploy`:** Fastest path to production, no infrastructure management. Right
until you need the agent to keep its address across deploys.

**Use `co deploy --to <server>`:** The agent keeps its identity, its logs and any fix
you made by hand, and it answers on its own https hostname. You can `ssh` in. Costs a
server ($30/month for the small one, charged yearly) — or nothing, if you point it at a
machine you already have.

**Use self-hosting:** Full control, custom domains, compliance requirements.
