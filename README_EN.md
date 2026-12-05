# AIP - Agent Interaction Protocol

**Let the LLM generate plain text only; leave parsing, validation, execution, and receipts to the engine.**

> **Summary**
> AIP (Agent Interaction Protocol) is a plain-text operation instruction protocol for LLMs.
> The model generates `command#id:param` text; the engine parses, executes, and returns a fixed-structure receipt.
> Use cases: AI agent tool calling, local automation, remote operations, IoT control.
> Positioning: a middleware layer between the LLM and the OS/device, replacing JSON structured calls that require strict escaping.
> Integration: any text channel (WebSocket/HTTP); the LLM output is forwarded as-is, no tool registration needed.
> Implementations: Go engine + Node.js/Python/C++/Java. License: MIT.
> Keywords: LLM tool calling, plain-text protocol, no escaping, sentry boundary, id transaction.

> ⚠️ **Security Notice**
> The AIP engine can read and write files, execute system commands, and access remote hosts. Its privileges equal those of the account running it.
> Deploy it under a restricted account, sandbox, or container as isolation.
> Containers and sandboxes are defense-in-depth only. They **do not replace authentication, command allowlists, or audit logs**.
> Never expose the engine directly to the public internet without protection.

[中文](./README.md) · [Getting Started](#getting-started) · [Boundaries](./BOUNDARIES.md) · [Prompt](./PROMPT.md) · [Test Report](./TEST_REPORT.md)

---

## Understand it in 30 seconds

The LLM outputs this line:

```
execute#t1:echo hello
```

The engine replies:

```
cmd:execute
id:t1
code:20
text:success
data:hello
```

No JSON, no escaping, no wrapping. Send the instruction, get the receipt back. `code=20` means move on.

---

## What it is

AIP is a **plain-text operation instruction protocol** for LLMs. The model generates `command#id:param` text; the engine parses and executes it and returns a fixed-structure receipt.

It sits between the **LLM and the operating system or device**:

```
LLM  ──instruction text──▶  AIP Engine  ──system calls──▶  OS / Device / Remote Host
     ◀──receipt code──
```

Compared with Function Calling, AIP is not another calling framework. It reduces "calling" to plain-text generation:

| Dimension | AIP | JSON Function Calling |
|-----------|-----|------------------------|
| Model output | Plain text, single line | Structured JSON |
| Escaping risk | None | One unescaped char breaks it |
| Multi-line content | Paired sentry delimiters | Escaped newlines inside strings |
| Integration cost | Any text channel | Platform routing and tool registration |
| Transaction tracking | Unique id per instruction | Depends on outer call id |

> This compares design positioning, not superiority. The two can coexist: AIP can call REST APIs, scripts, or MCP tools.

---

## Project introduction

AIP is built around plain text with zero escaping, id-based transaction tracing, and sentry boundary isolation. Instructions can coexist with natural language, but each instruction header must occupy its own line and be complete. It suits AI agent development, LLM tool calling, AI workflow orchestration, small and precise cross-platform automation, IoT devices, remote server operations, and teaching. It can also serve scenarios with security and auditability requirements, provided sandbox/container isolation, command allowlists, and audit logs are in place; isolation is handled by the deployment environment and engine policy, while the protocol itself guarantees instruction format and receipt controllability. Compared with compact JSON, measured token savings across single-line, batched, and multi-line cases all fall in the 11%-15% range, and multi-line content needs no escaping and parses more robustly.

---

## Repository description and topics

Suggested About/Description:

> A plain-text operation instruction protocol for LLMs (Agent Interaction Protocol): zero escaping, id-based tracing, sentry boundaries; forward the LLM output as-is and it executes. Suited to agent tool calling, automation ops, and IoT control.

Suggested topics:

`llm` `agent` `protocol` `tool-calling` `plain-text` `function-calling` `automation` `iot` `golang`

---

## When to use / when not to

| Good fit | Poor fit |
|----------|----------|
| AI agent tool calling, local automation | Database writes, ETL transforms |
| Small, precise file and command operations | Batch orchestration over thousands of files or hundreds of hosts |
| Remote host management, IoT device control | Script logic requiring loops, variables, or expressions |
| Teaching demos, fast minimal viable integration | Strongly typed service-to-service RPC (use gRPC) |

Boundaries are protection, not limitation. See [BOUNDARIES.md](./BOUNDARIES.md) for the full design constitution.

**Extension path**: infinite scenarios, finite instructions. Core primitives are capped at about 50. New scenarios go through device namespaces ([NAMESPACE-SPEC.md](./NAMESPACE-SPEC.md)) and scene recipes ([SCENARIO-MAP.md](./SCENARIO-MAP.md)), never into the core as control flow.

---

## Why it is production-ready

Lightweight does not mean unreliable. AIP builds production needs into the protocol itself:

| Capability | Mechanism |
|------------|-----------|
| Traceable transactions | Every instruction carries a unique id, returned in the receipt |
| Deterministic results | Two-digit status codes: 20 success, 21 truncated, 40-49 client error, 50-59 runtime error |
| Observable process | A separate status channel pushes inspect/running/success lifecycle events |
| Access control | Command allowlist; unauthorized commands return 45 |
| Output control | `max_limit` caps total output; truncation is flagged with read/total |
| Reversible deletion | With `trash_limit > 0`, deletions move to the `.trash` recycle bin |
| Liveness detection | Heartbeat packets indicate connection health |
| Auditable execution | Dedicated execute/terminal logs, auto-trimmed by count limit |

These are implemented behaviors, not slogans. Coverage is in [TEST_REPORT.md](./TEST_REPORT.md).

---

## Getting started: send the LLM output as-is

The developer's job is just one thing: **send whatever the LLM produces to AIP unchanged.**

The LLM outputs all sorts of content — explanations, code blocks, chat, instructions, mixed together. You do not pick out instructions or parse anything. Send the whole text over WebSocket; the engine reads it, parses and executes the instructions inside, and returns the results.

```
LLM output (mixed content)
        │
        │  send as-is, no processing
        ▼
   AIP (WebSocket)
        │
        │  parse + execute
        ▼
   results ──▶ returned to the LLM
```

Example: the LLM says all this:

```
Sure, let me create the directory and write the file.

make#c1:./demo/
write#w1:./demo/hello.txt
text@w1s:
hello AIP
w1s

Done. Want me to read it back to confirm?
```

Send the whole block to AIP. It executes make and write and returns the results. The greeting before and the question after do not interfere.

**Three steps to integrate:**

1. Open a WebSocket connection
2. Send the LLM's full output
3. Return the results to the LLM and let it continue

No new framework to learn, no tools to register, no JSON conversion. One text channel is enough.

### One format rule: instructions must occupy a line of their own

Content can be mixed; format must be correct. Just as Markdown headings must be on their own line and code fences must be paired, an AIP instruction header must occupy a line of its own:

```
Sure, let me create the directory.

make#c1:./demo/
write#w1:./demo/hello.txt
text@w1s:
hello AIP
w1s

Done.
```

The block above executes. The line below will not:

```
please make#c1:./demo/ create the directory
```

The reason is simple: when the header is buried in a sentence, the boundary is unclear and the engine cannot tell where the parameter ends. This is not a missing feature; it is a format requirement — **instruction on its own line, parameters and sentries each in their place.**

The LLM just needs to follow this rule when generating, the same way it follows "headings on their own line" for Markdown. PROMPT.md encodes this rule.

### Not working? Check with the debug tool first

`tools/aip-debug.html` is a single-file browser tool. Open it by double-clicking; nothing to install.

Paste the LLM's mixed output as-is. It identifies line by line which parts are AIP instructions, highlights headers, parameters, and sentry blocks, and reports format problems directly. This is the fastest way to find out why an instruction was not executed.

Connect it to the engine via WebSocket and you can run identified instructions with one click, with results shown live in the card.

Fastest manual debugging path: paste → inspect → run → read receipt. See [AIP-DEBUG.md](./tools/AIP-DEBUG.md).

---

## Syntax overview

```
command#id:main-param                ← single line
command#id@sentry:                   ← multi-line start
multi-line content
sentry                               ← multi-line end

param:value                          ← single-line param
param@sentry:                        ← multi-line param
content
sentry

command#id?                          ← query usage, no execution
```

- **id**: 4-32 chars, letters/digits/`-`/`_`, unique per instruction
- **sentry**: 6-32 random chars, paired, each on its own line
- Content is arbitrary text, including spaces and special characters, **no escaping needed**

> In the engine implementation the lower bound for id and sentry is 2 characters. PROMPT.md is the canonical spec.

---

## Command list

| Category | Commands |
|----------|----------|
| Files | make, write, read, append, delete, copy, move, rename, list, tree, stat, find, replace, insert |
| Archive | zip, unzip |
| Execution | execute, terminal, daemon, power, uname, chmod, chown |
| Network | fetch, ftp, ssh |
| Data | knowledge, task, config, workspace |
| Composition | when, run, pipe, regex, length |
| Interaction | say, help, version |

Any command supports `command#id?` to query usage, e.g. `make#q1?`.

> Planned commands (struct/hash/sysinfo/netcheck, etc.) are not registered yet and return 41. See [instructions/](./instructions/).

---

## Application domains and minimal recipes

| Domain | Minimal example |
|--------|-----------------|
| AI agent tool calling | `execute#t1:python analyze.py` + `read#r1:./out.json` |
| Local automation | `make#c1:./backup/` + `copy#c2:./data/\nto:./backup/` |
| Remote ops | `ssh#s1:\nhost:10.0.0.5\nuser:ops\npass:***` then `cmd:systemctl restart nginx` |
| IoT / device control | `light#t1:ON` (device-side namespace) |
| Web and APIs | `fetch#f1:https://api.example.com/data` |
| Teaching | make/write/read is enough to show the instruction → receipt loop |

More in [scenes/](./scenes/) and [roles/](./roles/).

> **Credential notice**: `pass:***` above is a placeholder. Never hardcode passwords in prompts, instruction text, or repositories. Inject them via environment variables, a secret manager, or engine-side credential config, and redact instruction logs.

---

## Where it comes from

AIP started from a reflection on JSON Function Calling: one unescaped character can break an entire call, and nesting plus escaping costs both the model and the developer.

The design borrows from proven formats: the simplicity of INI/TOML `key:value`, the multi-line boundary idea of Shell Here Documents, and HTTP's layering and boundary markers. It converged on four traits: **plain text, single-line first, sentry boundaries, id transaction tracking**.

This direction aligns with GB/Z 185-2026 (Artificial Intelligence — Agent Interconnection) in tool calling. Note that AIP is a community-driven open protocol, **not an official implementation of that standard**, and does not represent the standards body; it serves only as a reference practice for plain-text tool calling.

---

## Token measurements

tiktoken encoding; JSON side uses compact format (no spaces, no indentation).

**Single-line instructions** (10 typical commands):

| Encoder | AIP | JSON | Saving |
|---------|-----|------|--------|
| cl100k_base | 218 tok | 256 tok | 14.8% |
| o200k_base | 216 tok | 256 tok | 15.6% |

**Multi-line content** (generating a 730-byte Python source file with many quotes and newlines):

| Encoder | AIP | JSON | Saving |
|---------|-----|------|--------|
| cl100k_base | 201 tok | 234 tok | 14.1% |
| o200k_base | 204 tok | 238 tok | 14.3% |

Conclusion: across single-line, batched, and multi-line cases, the measured saving falls in the **11%-15%** range.

Why multi-line also benefits: AIP needs only two sentry lines, while JSON escapes every newline as `\n` and every double quote as `\"`. The longer the body and the more quotes and newlines it contains, the more the escaping cost exceeds the fixed sentry overhead. Only for very short multi-line content (two or three lines with almost no quotes) can the sentry overhead approach or slightly exceed the escaping cost.

---

## Protocol version and compatibility

| Item | Content |
|------|---------|
| Protocol version | 1.7.0 (matches the `version` command) |
| Version query | `version#v1:` returns the current engine version |
| Syntax stability | Header format, id/sentry rules, and status codes are core; semver applies, breaking changes require a major bump |
| Compatibility | New commands and status codes are forward compatible; deprecated commands are kept for one minor cycle, returning 41 and noted in CHANGELOG |
| Status code stability | The two-digit class scheme (00/10/20/40/50) does not change across minor versions |

> Command additions and behavior changes follow the engine repository CHANGELOG.

---

## Multi-language implementations

[aip-nodejs](./aip-nodejs) · [aip-python](./aip-python) · [aip-cpp](./aip-cpp) · [aip-java](./aip-java), all aligned with the Go core, hosted on [AtomGit omni-kit](https://atomgit.com/omni-kit).

---

## Further reading

The README is an overview and quick start; go deeper as needed:

| Document | Content |
|----------|---------|
| [BOUNDARIES.md](./BOUNDARIES.md) | Capability boundaries: three limits and extension paths |
| [PROMPT.md](./PROMPT.md) | Full command reference for models |
| [USE-AIP.md](./USE-AIP.md) | LLM-oriented introduction and interaction flow |
| [NAMESPACE-SPEC.md](./NAMESPACE-SPEC.md) | Device namespace registration and routing |
| [SCENARIO-MAP.md](./SCENARIO-MAP.md) | Scenario panorama and recipe organization |
| [MODEL_COMPATIBILITY.md](./MODEL_COMPATIBILITY.md) | Model compatibility and measured results |
| [AIP-DEBUG.md](./tools/AIP-DEBUG.md) | Instruction inspection and debugging tool |
| [TEST_REPORT.md](./TEST_REPORT.md) | Test coverage and latest full run |
| [instructions/](./instructions/) | Core command expansion planning |
| [scenes/](./scenes/) · [roles/](./roles/) | Scenario examples and role perspectives |
| [questions/](./questions/) | FAQ |

---

## Author

| Item | Info |
|------|------|
| Author | Shi XIngyue |
| Gitee | [omni-kit](https://gitee.com/omni-kit) |
| AtomGit | [omni-kit](https://atomgit.com/omni-kit) |
| Email | joe_sen@yeah.net |
| License | MIT License |

Copyright (c) 2026 Shi XIngyue