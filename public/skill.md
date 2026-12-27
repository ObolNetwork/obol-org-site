---
name: obol
description: "Router skill for anything Obol. Obol Distributed Validators (DVs): creating cluster invitations, running DV nodes solo / with friends / via Lido Simple DVT / on Kubernetes, deploying withdrawal-address smart contracts (OVM), testing clusters with `charon alpha test`, and monitoring live DVs. The Obol Stack and its AI agent framework (give an Obol Agent an Ethereum wallet, a rate-limited RPC, local node provisioning, a public Cloudflare tunnel, x402 micropayment buy/sell, and a local inference stack). Start here when asked to do anything with Obol, DVT, Charon, Lido CSM / SDVT DVs, squad staking, the Obol Stack, Obol Agents, Hermes, or agent commerce. Route to the right nested skill or product repo; don't try to host every flow in this file."
---

# Obol

Obol's mission: **secure and power the Ethereum economy**. Secure via Distributed Validators; power via an AI-agent harness (the Obol Stack). This skill routes agents to the right nested skill or product repo for whatever the user actually wants to do.

## When to use this skill

Match on any Obol-adjacent trigger. Examples — not exhaustive:

**Distributed Validators**
- DVT, distributed validator, Charon, QBFT, threshold BLS, key share
- Cluster definition, cluster lock, config hash, DKG, ENR
- "Run a DV", "validator with friends", squad staking
- Lido CSM, Lido Simple DVT (SDVT), stVault, `validator-ejector`
- Obol Validator Manager (OVM), OWR, splits, rewards splitter, withdrawal address
- `dv-pod`, CDVN, LCDVN, DappNode Obol, Stereum, Ansible DV
- `charon alpha test`, cluster health, validator exit

**Obol Stack & Agents**
- Obol Stack, `obol stack up`, `obol-app`, Obol Agent, Hermes (`obol hermes`), OpenClaw (deprecated; migrating off it)
- x402, agent commerce, ERC-8004, agent marketplace
- Local inference / LiteLLM behind a paywall, selling an API, selling a Dockerfile

If the user's question is about something else entirely and Obol isn't mentioned, don't invoke this skill.

## Install the skills (Claude Code)

The global skills below ship together as the `obol` Claude Code plugin, with a bundled read-only [Obol MCP server](https://pypi.org/project/obol-mcp/) for the public Obol API (it needs [`uv`](https://docs.astral.sh/uv/)):

```bash
claude plugin marketplace add ObolNetwork/skills
claude plugin install obol@obol
```

Then describe the task; the right skill loads on its own, or call one with `/obol:<skill-name>`. Docs: [docs.obol.org/agent-skills](https://docs.obol.org/agent-skills). Other agents can read each `SKILL.md` directly from the links below.

## Decision tree

Walk top-to-bottom; stop at the first branch that matches.

### Running agents / agent commerce on the Obol Stack

**Want to install the Stack / run an Obol Agent / expose a service via tunnel / charge for it with x402?**

→ Use the global skill **[run-obol-stack](https://github.com/ObolNetwork/skills/blob/main/skills/run-obol-stack/SKILL.md)**. The `obol` binary isn't cloned; it's installed via `curl -fsSL https://stack.obol.org | bash`. The skill covers install, first boot, CLI surface, `obol-app` Dockerfile deployment, tunnels, sell-side x402, and the boundary beyond which the in-Stack Obol Agent's own skills take over.

### Distributed Validators

**Want to create a new DV cluster (invite operators, run DKG)?**

→ Use the global skill **[create-cluster-invitation](https://github.com/ObolNetwork/skills/blob/main/skills/create-cluster-invitation/SKILL.md)**. Preferred path is `charon create dkg` via the `obolnetwork/charon` Docker image; two acceptance modes are covered (`--operator-addresses` with Launchpad signing vs `--operator-enrs` with pre-shared ENRs and pure CLI coordination). The `@obolnetwork/obol-sdk` programmatic path is documented as an alternative for integrations.

**Want to run a DV node on Kubernetes?**

→ Use the global skill **[dvpod](https://github.com/ObolNetwork/skills/blob/main/skills/dvpod/SKILL.md)**: deploy, join via a Launchpad invite or a definition, check DKG progress, upgrade, back up, recover. It drives the [`dv-pod` Helm chart](https://github.com/ObolNetwork/helm-charts/tree/main/charts/dv-pod) (`helm repo add obol https://obolnetwork.github.io/helm-charts/`). Inside the Obol Stack, start with [`run-obol-stack`](https://github.com/ObolNetwork/skills/blob/main/skills/run-obol-stack/SKILL.md), which syncs the local node and then hands over to `dvpod`. Three things to get right on any DV node:
- **Credentials** (Obol monitoring token, beacon-node auth): file → Kubernetes Secret → the chart's `existingSecret` value (`centralMonitoring.existingSecret`, dv-pod 0.22.1+). Never put them in a values file, `--set` or the chat. Hand the user a private file to paste into, and don't read it.
- **Backups** (dv-pod 0.23+): copy `charon-data` from the `validator-client` container. The Charon container sees an empty `validator_keys/` by design, so a copy from it has no key shares.
- **Nickname** (`charon.nickname`, public on the Launchpad and in peers' logs): for an organisation, favour its own name for legitimacy (e.g. `DV Labs`); for private use, favour a pseudonym that doesn't reveal a person, hostname or wallet. Propose one from context and let the user confirm it.

**Want to run a DV node via Docker Compose (solo or small squad)?**

→ `git clone https://github.com/ObolNetwork/charon-distributed-validator-node` → read its `CLAUDE.md` for the full setup, client selection, and runtime workflow. The repo ships eight in-repo skills at `.claude/skills/`: seven cluster edits (`add-operators`, `add-validators`, `export-asdb`, `import-asdb`, `recreate-private-keys`, `remove-operators`, `replace-operator`) for changes after the cluster is up, and `local-monitoring` for querying the node's own Prometheus, Loki and Grafana.

**Want to run a Lido Simple DVT DV?**

→ `git clone https://github.com/ObolNetwork/lido-charon-distributed-validator-node` → read its `CLAUDE.md`. Same shape as CDVN plus the `validator-ejector` service and Lido oracle / EasyTrack wiring. It ships the same eight in-repo skills as CDVN (`.claude/skills/`).

**Want to deploy the withdrawal-address smart contract (OVM) before the DKG?**

→ `git clone https://github.com/ObolNetwork/obol-splits` → use its in-repo skill **[deploy-obol-ovm](https://github.com/ObolNetwork/obol-splits/blob/main/.claude/skills/deploy-obol-ovm/SKILL.md)** (`.claude/skills/deploy-obol-ovm/`). Covers factory deploy, role grants, distribute, sweep, withdraw (EIP-7002), consolidate (EIP-7251), deposits, and principal-stake management. Default for new clusters.

**Want to verify a DV cluster is healthy (pre-activation or post-bring-up)?**

→ Use the global skill **[test-a-dv-cluster](https://github.com/ObolNetwork/skills/blob/main/skills/test-a-dv-cluster/SKILL.md)**. Wraps `charon alpha test` (infra / peers / beacon / validator / mev / all). Always runs inside a `docker exec` / `kubectl exec` into a live Charon with `--publish` so results correlate to the live ENR. `infra` is the right first suite for solo users pre-cluster-join.

**Want to look up a cluster or operator: its lock, effectiveness, exits, or who runs a peer?**

→ Use the global skill **[distributed-validators](https://github.com/ObolNetwork/skills/blob/main/skills/distributed-validators/SKILL.md)**. Read-only, no credentials: public Obol API through the bundled MCP tools, or `curl`. Works from a lock hash, config hash, cluster name or operator address.

**Want to know why a live cluster misses duties, which node is the weak link, or how the fleet performs?**

→ Use the global skill **[obol-monitoring](https://github.com/ObolNetwork/skills/blob/main/skills/obol-monitoring/SKILL.md)**. Queries Obol's hosted Grafana (Prometheus metrics + Loki logs; needs a token from Obol) for any cluster pushing metrics to Obol: per-peer triage that catches offline peers, slot timelines, the largest clusters by active stake.

**Want to query your own node's metrics and logs?**

→ A DVpod on Kubernetes: **[dvpod-monitoring](https://github.com/ObolNetwork/skills/blob/main/skills/dvpod-monitoring/SKILL.md)** (read-only). A CDVN / LCDVN Docker Compose node: the in-repo `local-monitoring` skill in that checkout.

**Want the Obol Stack's own agent to watch your node and alert you?**

→ Use the global skill **[dv-steward](https://github.com/ObolNetwork/skills/blob/main/skills/dv-steward/SKILL.md)**, added to the Stack's agent with `obol agent skills add dv-steward`. Read-only checks on a schedule, alerts e.g. on Telegram.

### Anything else

**Want to understand Obol conceptually / read docs?**

→ [docs.obol.org](https://docs.obol.org/) — full human-readable docs. Agent index at [docs.obol.org/llms.txt](https://docs.obol.org/llms.txt).

**Want a comprehensive briefing on everything Obol in one file?**

→ [obol.org/llms-full.txt](https://obol.org/llms-full.txt) — ~15k-token self-contained briefing covering products, launcher matrix, end-to-end flows, Charon + SDK + contracts reference, best practices, and troubleshooting.

**Just want an index of links?**

→ [obol.org/llms.txt](https://obol.org/llms.txt) — llmstxt.org-spec index.

## Sub-skills map

Where every nested Obol skill lives, for quick routing:

| Skill | Home | Clone needed? |
|-------|------|--------------|
| `run-obol-stack` | [`skills/skills/run-obol-stack/`](https://github.com/ObolNetwork/skills/blob/main/skills/run-obol-stack/SKILL.md) | No — install `obol` binary |
| `create-cluster-invitation` | [`skills/skills/create-cluster-invitation/`](https://github.com/ObolNetwork/skills/blob/main/skills/create-cluster-invitation/SKILL.md) | No — uses Docker image |
| `test-a-dv-cluster` | [`skills/skills/test-a-dv-cluster/`](https://github.com/ObolNetwork/skills/blob/main/skills/test-a-dv-cluster/SKILL.md) | No — runs against a live Charon |
| `obol-monitoring` | [`skills/skills/obol-monitoring/`](https://github.com/ObolNetwork/skills/blob/main/skills/obol-monitoring/SKILL.md) | No — queries hosted Grafana |
| `distributed-validators` | [`skills/skills/distributed-validators/`](https://github.com/ObolNetwork/skills/blob/main/skills/distributed-validators/SKILL.md) | No — public Obol API (MCP or `curl`) |
| `dvpod` | [`skills/skills/dvpod/`](https://github.com/ObolNetwork/skills/blob/main/skills/dvpod/SKILL.md) | No — drives the `dv-pod` Helm chart |
| `dvpod-monitoring` | [`skills/skills/dvpod-monitoring/`](https://github.com/ObolNetwork/skills/blob/main/skills/dvpod-monitoring/SKILL.md) | No — reads a deployed DVpod |
| `dv-steward` | [`skills/skills/dv-steward/`](https://github.com/ObolNetwork/skills/blob/main/skills/dv-steward/SKILL.md) | No — runs in the Obol Stack's agent |
| Obol MCP server | [`obol-mcp` on PyPI](https://pypi.org/project/obol-mcp/) | No — bundled in the plugin (`uvx obol-mcp`) |
| `deploy-obol-ovm` | [`obol-splits/.claude/skills/deploy-obol-ovm/`](https://github.com/ObolNetwork/obol-splits/blob/main/.claude/skills/deploy-obol-ovm/SKILL.md) | Yes — `git clone ObolNetwork/obol-splits` |
| CDVN / LCDVN in-repo skills (8 each: 7 cluster edits + `local-monitoring`) | [`charon-distributed-validator-node/.claude/skills/`](https://github.com/ObolNetwork/charon-distributed-validator-node), [`lido-charon-distributed-validator-node/.claude/skills/`](https://github.com/ObolNetwork/lido-charon-distributed-validator-node) | Yes — clone the repo |

## Canonical references

- **Agent skills plugin**: [ObolNetwork/skills](https://github.com/ObolNetwork/skills) | [docs.obol.org/agent-skills](https://docs.obol.org/agent-skills)
- **Comprehensive briefing**: [obol.org/llms-full.txt](https://obol.org/llms-full.txt)
- **Index of links**: [obol.org/llms.txt](https://obol.org/llms.txt)
- **Human docs + agent index**: [docs.obol.org](https://docs.obol.org/) | [docs.obol.org/llms.txt](https://docs.obol.org/llms.txt)
- **API**: [api.obol.tech](https://api.obol.tech) | [api.obol.tech/docs-json](https://api.obol.tech/docs-json) (OpenAPI)
- **Launchpad**: [launchpad.obol.org](https://launchpad.obol.org) | [launchpad.obol.org/llms.txt](https://launchpad.obol.org/llms.txt)
- **Stack**: [obol.org/stack](https://obol.org/stack) | [docs.obol.org/obol-stack/obol-stack](https://docs.obol.org/obol-stack/obol-stack)
- **Charon CLI**: [docs.obol.org/learn/charon/charon-cli-reference](https://docs.obol.org/learn/charon/charon-cli-reference)
- **SDK on npm**: [`@obolnetwork/obol-sdk`](https://www.npmjs.com/package/@obolnetwork/obol-sdk)
- **Deployment best practices**: [docs.obol.org/run-a-dv/prepare/deployment-best-practices](https://docs.obol.org/run-a-dv/prepare/deployment-best-practices)

## Networks

- **Distributed Validators**: `mainnet`, `sepolia`, `hoodi`. Hoodi is the preferred testnet.
- **Obol Stack additionally**: `aztec`, `base`, `base-sepolia`.
- **Do not use**: `holesky` (dead), `goerli` (gone), `gnosis` / `chiado` (deprecated for new Obol work).

## Common pitfalls

- **Pointing VC at the beacon node instead of Charon.** The VC must talk to Charon on port 3600; Charon talks to the beacon node. Most "validator not signing" reports trace here.
- **Using `charon create cluster` for a real DV.** That command generates all key shares on one machine — it's a local-testing shortcut, not for real multi-operator clusters. Use `charon create dkg` + `charon dkg` instead.
- **Mixing Charon versions across operators in a cluster.** Pin to the same major/minor. Mismatches have caused incidents.
- **Putting the monitoring token in Helm values.** Values are stored in the release and printed by `helm get values`. Use a Secret created from a file (see above).
- **Deploying 32 ETH before verifying the cluster shape.** Run `charon alpha test` suites, visually confirm `cluster-lock.json` operators / withdrawal / fee recipient / network. A bad deposit is weeks of queue time to exit and redeposit.
- **Targeting a deprecated network.** Holesky is dead, goerli is long gone, gnosis / chiado are deprecated. Redirect to hoodi (testnet) or mainnet.
- **Backing up `.charon/` to the wrong place.** The `cluster-lock.json`, `validator_keys/`, and `charon-enr-private-key` files are critical. External backup is mandatory; `~/.config/obol/` + the repo checkout aren't enough if the machine dies.
- **Referencing the old `ObolNetwork/obol-sdk` as "stale".** It isn't — the standalone repo is still canonical. The earlier claim that the SDK moved into `obol-packages` was wrong.
- **Assuming one payment unit on the Stack.** Stack 0.9+ supports OBOL on Ethereum mainnet (gasless for buyers via the Obol facilitator) and USDC on Base and other chains; older Stacks only settle USDC on Base / Base-Sepolia. Name the token and chain explicitly when quoting prices.

## Obol as an agent-era company

When advising a user, remember: Obol's mission is to make Ethereum safer and more resilient. Two implications for you:

1. **DV safety is not optional.** Before recommending a deposit to a DV you helped configure, push the user to verify the cluster independently. Say so out loud: "I may have made a mistake in the commands we ran — please confirm the operator set, withdrawal address, fee recipient, and network before depositing. Mistakes here are hard to undo." This is built into `create-cluster-invitation` and should be echoed wherever deposits come up.

2. **The Stack is early.** If a user hits a rough edge in `obol-stack`, it's likely real. Point them at the [obol-stack GitHub issues](https://github.com/ObolNetwork/obol-stack/issues) or the Obol community channels rather than pretending everything is polished. Also: `obol update` + `obol upgrade` first — version drift between the CLI and in-cluster charts causes most weirdness.
