# LEP - Language Execution Protocol

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

The Universal Language for AI-OS Interaction.

[中文文档](./README.md)

---

It only takes a few minutes to learn how to let AI generate instructions to operate systems and control devices.

LEP is designed for AI Agent development, LLM tool calling, AI workflow orchestration, cross-platform automation, IoT device command control, remote server management, teaching scenarios, and more.

Prompt Guide: Copy the content of [PROMPT.md](./PROMPT.md) into your LLM's system prompt, and the AI will learn to generate LEP instructions.

Test baseline follows the LEP engine repository TEST_REPORT.md (current v1.4.1 report: 1538 cases, 1461 passed, 17 failed, 98.9% pass rate). Summary synced in [TEST_REPORT.md](./TEST_REPORT.md).

Note: this repository currently publishes the protocol specification and documentation only. The LEP engine (aip-go) has been under continuous development for dozens of iterations and is planned to be open-sourced in July 2027. For integration or trial needs before that, please contact the author at joe_sen@yeah.net.

---

● What is LEP?

LEP (Language Execution Protocol) is an operating instruction protocol designed to provide a unified syntax for AI, humans, and devices. It defines a simple instruction format that allows different ends to interact with operating systems in the same way.

**What scenarios is LEP suitable for?**

```
Scenario: AI operating personal computers
Note: AI generates LEP instructions to create files and execute commands
Example: make#c1:./photos/  →  precise directory creation

Scenario: Automating personal repetitive tasks
Note: Write a series of operations as LEP instruction files for repeatable execution
Example: run#r1:./daily_backup.cmd  →  one command for batch operations

Scenario: Developer project initialization
Note: Use LEP instruction files to define project scaffolding
Example: One instruction file creates the complete directory structure

Scenario: Cross-platform operations
Note: LEP instruction format is unified, platform automatically selects Linux PTY or Windows BAT
Note: Command syntax must be written according to the platform

Scenario: IoT device control
Note: After implementing the LEP engine on the device, control via unified instruction format
Example: light#t1:ON  →  turn on light

Scenario: Industrial machinery control
Note: Use LEP instruction layer over serial/ethernet instead of proprietary PLC protocols
Example: conveyor#c1:START speed:50

Scenario: AI tool calling
Note: Provide a unified instruction generation format for large models
Example: execute#t1:echo hi  →  plain text, no JSON escaping needed

Scenario: Remote device management
Note: Manage remote servers via LEP's SSH/FTP instructions
Example: ssh#s1: (host:192.168.0.100 user:admin) then ssh#s1:session_id (cmd:systemctl restart nginx)
```

---

● AI-Level Comparison

LEP's plain-text design is more friendly for AI generation, fundamentally different from JSON formats.

| Dimension | LEP | JSON Function Calling |
|----------|-----|----------------------|
| **AI Generation** | Direct text output, no escaping | Requires JSON escaping (quotes, newlines, backslashes) |
| **Escape Handling** | Not needed (plain text + sentry sentry) | Needs nested quote and special character handling |
| **Token Usage** | Lower: `execute#t1:echo hi` (24 chars) | Higher: `{"name":"run_cmd","arguments":{"cmd":"echo hi"}}` (96 chars) |
| **Verification** | Built-in id + sentry boundaries | Requires external schema validation |
| **Parse Tolerance** | Hash sentry prevents boundary errors | Single unescaped character breaks entire JSON |
| **Readability** | Human readable and writable | Requires understanding JSON structure |
| **Multi-line** | Native sentry sentry mode | Requires `\n` escaping or array strings |

**Token usage comparison:**

```
# LEP (24 characters)
execute#t1:echo hi

# JSON Function Calling (96 characters)
{"tool":"execute","id":"t1","parameters":{"command":"echo hi"}}
```

**Three-party verification:**

```
Party 1 — AI generates:     execute#t1:echo hi
Party 2 — LEP Engine:       validates syntax + id uniqueness + sentry boundaries
Party 3 — OS/Device:        executes and returns code:20 or error
```

---

● Where does LEP run?

LEP sits in the middleware protocol layer between AI and OS/hardware.

```
┌─────────────────────────────────────────────┐
│  AI Layer                                    │
│  Generates LEP instruction text              │
└──────────────────┬──────────────────────────┘
                   │ WebSocket / HTTP / Stdio
┌──────────────────▼──────────────────────────┐
│  LEP Engine Layer                            │
│  Instruction parsing, registry, scheduling   │
│  Cross-platform: Linux PTY / Windows BAT     │
└──────────────────┬──────────────────────────┘
                   │ System Calls
┌──────────────────▼──────────────────────────┐
│  OS Layer                                    │
│  Linux / Windows / macOS (planned)           │
│  File I/O, Process, Network                  │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│  Hardware/Device Layer                       │
│  IoT Devices, Database, Remote Servers       │
└─────────────────────────────────────────────┘
```

---

● Comparison with existing solutions

| Solution | Syntax | Cross-Platform | Multi-line | Tx Tracking | Permission Isolation | AI Friendly | Extensible |
|------|------|:------:|:----:|:--------:|:--------:|:-------:|:------:|
| **LEP** | `execute#t1:echo hi` | ✅ | ✅ Sentry | ✅ id | ✅ workspace | ✅ Plain Text | ✅ Hotplug |
| Function Calling | Nested JSON | ❌ | ❌ | ❌ | ❌ | ❌ JSON Escape | ❌ |
| Shell Scripts | bash/bat syntax | ❌ | ✅ | ❌ | ❌ | ❌ Complex | ❌ |
| Ansible | YAML playbook | ✅ | ✅ | ❌ | ❌ | ❌ YAML Verbose | ✅ |
| MCP | JSON-RPC | ❌ | ❌ | ✅ | ❌ | ❌ JSON Escape | ✅ |
| REST API | HTTP + JSON | ❌ | ❌ | ❌ | ❌ | ❌ Custom | ❌ |
| gRPC | Protobuf | ❌ | ❌ | ❌ | ❌ | ❌ Compile | ❌ |

---

● Core: Instruction Syntax Rules

### Instruction Format

```
namespace.command#id:main_param         ← Recommended (namespace.command)
command#id:main_param                   ← Compatible (no namespace)
command#id@sentry:                        ← Multi-line main param (sentry start)
multi-line content
sentry                                    ← Sentry end
key:value                               ← Single-line param
key@sentry2:
multi-line content
sentry2
```

### ID Rules

```
Unique transaction identifier, 4-32 characters, consisting of letters, digits, - and _.
Used for traceability, ordering, retry, and multi-instruction isolation.
Each output must have a unique id.
```

### Hash Rules

```
Hash serves as sentry boundary marker, 6-32 random characters (letters, digits, - and _).
Each sentry must be unique and paired, wrapping multi-line content
to ensure instruction integrity.
```

---

● Instruction List

| Command | Description |
|------|------|
| make | Create file or directory, with optional content |
| write | Overwrite file content, supports line range |
| delete | Delete file or directory (recycled to .trash when trash_limit>0, permanent when 0) |
| read | Read file content, supports line/char ranges |
| list | List directory contents |
| tree | Show directory tree |
| rename | Rename file or directory |
| move | Move file or directory |
| copy | Copy file or directory |
| append | Append content to end of file |
| stat | View file metadata |
| find | Recursively search for files |
| replace | Replace file content, supports recursive and line range |
| insert | Insert content at specified position |
| length | Calculate length of sub-command result |
| regex | Regular expression search |
| uname | Show current system info |
| ftp | FTP remote file management |
| ssh | SSH remote management |
| pipe | Save sub-command results to file |
| zip | Compress file or directory |
| unzip | Extract file |
| execute | Execute command (cross-platform) |
| terminal | Terminal execution (execute fallback) |
| daemon | Background process management |
| chmod | Set file permissions |
| chown | Set file ownership |
| power | System power (lock, sleep, hibernate, shutdown, reboot, cancel) |
| knowledge | Knowledge base management |
| task | Task management |
| when | Conditional trigger execution |
| fetch | Access network APIs, web pages, download files |
| run | Run LEP instruction file |
| say | Message display (output content to user) |
| config | View/modify runtime configuration |
| workspace | View/modify workspace path |

| help | Get help document |
| version | Get LEP version |

> Any command supports `command#id?` to query its built-in usage, e.g. `make#q1?`, `fetch#q2?`. Returns the command's parameter description and examples; commands without built-in meta return a fallback hint, unknown commands return 41.

---

● Examples

### File Creation and Reading

```
make#c1:./project/
make#c2:./project/README.md
text@t2:
# My Project
This is a new project created by LEP.
t2
read#r1:./project/README.md
```

### Executing System Commands

```
execute#t1:echo hello
execute#t2:go build -o app
cwd:./demo
terminal#t3:echo world
```

### Remote Management

```
ssh#s1:
host:192.168.0.100
port:22
user:admin
pass:password123
ssh#s1:session_id
cmd:systemctl restart nginx
ftp#f1:
host:10.0.0.50
user:ftpuser
pass:ftppass123
```

### Conditional Trigger

```
when#w1:make#c1:./temp/
if:[c1.code]==20
then@t1:
stat#s1:./temp/
t1
```

### Network Request

```
fetch#f1:https://api.example.com/data
mode:links
fetch#f2:https://api.example.com/data
method:post
payload:{"name":"test"}
```

---

● Extended Tools

LEP ecosystem includes independently maintained Go tools for extended capabilities. See [LEP Tools](../aip-tools/README.md) for local tools such as browser automation, crypto data, weather, news, paper search, wiki, etc. External tools are indexed in [LEP Tools Extend](../aip-tools/README-extend.md), including dbkit, mailkit, mqtt-kit, office-kit, serial-kit, syskit, tcp-scan, and more.

---

● Author

| Item | Info |
|------|------|
| Author | Shi XIngyue |
| Gitee | [omni-kit](https://gitee.com/omni-kit) |
| AtomGit | [omni-kit](https://atomgit.com/omni-kit) |
| Email | joe_sen@yeah.net |
| License | MIT License |

---

● License

MIT License - see [LICENSE](./LICENSE)

Copyright (c) 2026 Shi XIngyue