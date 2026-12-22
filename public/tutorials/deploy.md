# Agent Deployment

Deploy a ConnectOnion agent to a server you own.

> **ConnectOnion Cloud was retired on 21 December 2026.** `co deploy` without `--to` no
> longer works. Deploy to a server you own over SSH, as below. If you need us to host an
> agent for you, contact OpenOnion at https://openonion.ai.

## Quick Start

```bash
co server add prod --ssh ubuntu@203.0.113.10   # register a machine you can already ssh into
co server check prod                           # check it has what a deploy needs
co deploy --to prod                            # run from your agent project
```

## Before you start

- A Linux machine you can already reach with `ssh`.
- A project with `.co/host.yaml`, which `co create` writes for you.
- An entrypoint that calls `host()`.

## Everyday commands

```bash
co server ls                                   # the servers you can deploy to
co server ssh prod 'journalctl -u my-agent -f' # follow the agent's logs
co deploy --to prod                            # deploy again after a change
```

## Next Steps

- [co server](/cli/server) - Register, check and manage servers
- [Deploy guide](/deploy) - Docker, Google Cloud and AWS examples
- [host()](/host) - The server your agent runs
