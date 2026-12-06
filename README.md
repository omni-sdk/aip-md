<p align="center"><img src="./assets/aip-32.png" width="32" height="32" alt="AIP logo"></p>

# AIP - Agent Interaction Protocol

**让 LLM 只生成纯文本，把解析、校验、执行、回执交给引擎。**

> **摘要**
> AIP (Agent Interaction Protocol) 是一套面向 LLM 的纯文本操作指令协议。
> 模型生成 `command#id:参数` 文本，引擎解析执行并返回固定结构回执。
> 适用于 AI Agent 工具调用、本地自动化、远程运维、IoT 控制。
> 定位：LLM 与操作系统/设备之间的中间层，替代需严格转义的 JSON 结构化调用。
> 接入：任意文本通道（WebSocket/HTTP），LLM 输出整段透传，无需注册工具。
> 语言：Go 引擎 + Node.js/Python/C++/Java 实现。许可证 MIT。
> 关键词：LLM tool calling, plain-text protocol, no escaping, sentry boundary, id transaction。

> ⚠️ **安全前置声明**
> AIP 引擎具备文件读写、系统命令执行、远程访问能力，权限等同于运行它的账号。
> 推荐部署在受限账号、沙盒或容器环境中作为隔离防护。
> 容器与沙盒只是纵深防御手段，**不能替代鉴权、指令白名单、审计日志**。
> 禁止在无防护的情况下将引擎直接暴露到公网。

[English](./README_EN.md) · [5 分钟接入](#5-分钟接入) · [能力边界](./BOUNDARIES.md) · [模型提示词](./PROMPT.md) · [测试报告](./TEST_REPORT.md)

---

## 30 秒看懂

LLM 输出这一行：

```
execute#t1:echo hello
```

引擎回执：

```
cmd:execute
id:t1
code:20
text:success
data:hello
```

没有 JSON，没有转义，没有额外包装。指令发出去，回执拿回来，`code=20` 就进入下一步。

---

## 它是什么

AIP 是一套面向 LLM 的**纯文本操作指令协议**。模型生成 `command#id:参数` 形式的文本，引擎负责解析与执行，结果以固定结构返回。

它定位在 **LLM 与操作系统/设备之间**的中间层：

```
LLM  ──指令文本──▶  AIP 引擎  ──系统调用──▶  操作系统 / 设备 / 远程主机
     ◀──回执 code──
```

和 Function Calling 相比，AIP 不是另一种调用框架，而是把"调用"退化成纯文本生成：

| 维度 | AIP | JSON Function Calling |
|------|-----|------------------------|
| 模型输出 | 纯文本单行 | 结构化 JSON |
| 转义风险 | 无 | 未转义字符即崩溃 |
| 多行内容 | sentry 哨兵成对包裹 | 字符串内转义换行 |
| 接入成本 | 一条文本通道即可 | 需平台路由与工具注册 |
| 事务追踪 | 每条指令自带唯一 id | 依赖外层调用 id |

> 这是设计定位比较，不是优劣判定。两者可以共存：AIP 可以调用 REST API、脚本或 MCP 工具。

---

## 项目介绍

AIP 以纯文本零转义、id 事务溯源、哨兵边界隔离为核心设计，指令可与自然语言共存，但要求指令头独占一行且格式完整。适用于 AI Agent 开发、LLM 工具调用、AI 工作流编排、少量精确的跨平台自动化操作、IoT 设备、远程服务器运维、教学场景。也可用于对安全与可审计性有要求的场景，但需配套沙盒/容器隔离、指令白名单与审计日志；安全隔离由部署环境与引擎策略承担，协议本身只保证指令格式与执行回执的可控。对比紧凑格式 JSON，单行指令、批量指令与多行内容场景实测 Token 节省均落在 11%~15%，且多行内容无需转义、解析鲁棒性更好。

---

## 仓库简介与标签

仓库页 About/Description 建议填写：

> 面向 LLM 的纯文本操作指令协议（Agent Interaction Protocol）：零转义、id 事务溯源、哨兵边界，LLM 输出整段透传即可执行。适用于 Agent 工具调用、自动化运维与 IoT 控制。

推荐 topics 标签：

`llm` `agent` `protocol` `tool-calling` `plain-text` `function-calling` `automation` `iot` `golang`

---

## 适用 / 不适用

| 适合 | 不适合 |
|------|--------|
| AI Agent 工具调用、本地自动化 | 数据库写入、ETL 转换聚合 |
| 少量精确的文件与命令操作 | 上千文件、上百机器的批量编排 |
| 远程主机管理、IoT 设备控制 | 需要循环、变量、表达式的脚本逻辑 |
| 教学演示、最小可行应用快速接入 | 强类型服务间通信（用 gRPC） |

边界不是限制，是保护。完整设计宪法见 [BOUNDARIES.md](./BOUNDARIES.md)。

**扩展路径**：场景无限，指令有限。核心原语封顶约 50 条，新场景走设备命名空间（[NAMESPACE-SPEC.md](./NAMESPACE-SPEC.md)）与场景配方（[SCENARIO-MAP.md](./SCENARIO-MAP.md)），不往核心塞控制流。

---

## 为什么能进生产

轻量不等于不可靠。AIP 把生产需要的能力做进了协议本身，而不是留给上层补：

| 能力 | 机制 |
|------|------|
| 事务可追踪 | 每条指令携带唯一 id，回执原样带回 |
| 结果可判定 | 两位状态码：20 成功、21 截断、40~49 客户端错误、50~59 服务端异常 |
| 过程可观测 | 独立 status 通道推送 inspect/running/success 等生命周期事件，与回执分离 |
| 越权可拦截 | 指令白名单，未授权指令返回 45 |
| 输出可控 | max_limit 总长度管控，超限标记 truncated 并给出 read/total |
| 删除可回滚 | trash_limit > 0 时移入 .trash 回收站，保留最近 N 个 |
| 链路可探活 | 心跳包标识连接存活 |
| 执行可审计 | execute/terminal 独立日志，按数量上限自动清理 |

这些不是宣传语，是引擎已实现的行为，测试覆盖见 [TEST_REPORT.md](./TEST_REPORT.md)。

---

## 怎么接入：把 LLM 的输出整段丢过来

开发者的工作只有一件：**把 LLM 吐出来的内容，原样发给 AIP。**

LLM 会输出各种东西——解释、代码块、闲聊、指令，混在一起。你不用从中挑指令，也不用解析。整段文本直接通过 WebSocket 发给 AIP，引擎自己读取、解析、执行其中的指令，再把执行结果返回给 LLM。

```
LLM 输出（混着各种内容）
        │
        │  原样发送，不做处理
        ▼
   AIP（WebSocket）
        │
        │  解析 + 执行
        ▼
   执行结果 ──▶ 返回给 LLM
```

示例，LLM 说了这么一大段：

```
好的，我来帮你创建目录并写入文件。

make#c1:./demo/
write#w1:./demo/hello.txt
text@w1s:
hello AIP
w1s

写好了，需要我再读一下确认吗？
```

整段发给 AIP，它会执行 make 和 write，返回结果给 LLM。前面的寒暄和后面的问句不影响执行。

**接入就三步：**

1. 建立 WebSocket 连接
2. 把 LLM 的完整输出发过去
3. 把返回结果交回 LLM，让它继续

不需要学新框架，不需要注册工具，不需要把内容转成 JSON。一条文本通道就够。

### 一条格式规则：指令必须独占一行

内容可以混，格式必须对。就像 Markdown 的标题要独占一行、代码围栏要成对闭合，AIP 的指令头也必须独占一行：

```
好的，我来创建目录。

make#c1:./demo/
write#w1:./demo/hello.txt
text@w1s:
hello AIP
w1s

写好了。
```

上面这段能正常执行。而下面这句里的指令不会被识别：

```
请帮我 make#c1:./demo/ 创建目录
```

原因很直接：指令头混在句子里，边界不明确，引擎无法判断参数到哪里结束。这不是能力缺失，是格式要求——**指令独占一行，参数和 sentry 各有其位**，格式对了才谈得上执行。

LLM 生成时遵守这一条即可，和它生成 Markdown 时要遵守标题独占一行是同一类要求。PROMPT.md 里已经把这条写进规则，模型按要求生成不会有问题。

### 调不通？先用 Debug 工具看一眼

`tools/aip-debug.html` 是一个浏览器单文件工具，不用装任何东西，双击打开就能用。

把 LLM 输出的那段混杂内容原样粘贴进去，它会逐行识别出哪些是 AIP 指令、哪些不是，并把指令头、参数、sentry 哨兵块高亮标注出来。格式有问题会直接提示，这是排查"指令为什么没被执行"最快的方法。

填上 WebSocket 地址连上引擎后，识别出的指令可以直接点运行，执行结果实时显示在卡片里。

这是人工调试的最快路径：粘贴 → 看识别结果 → 点执行 → 看回执。详见 [AIP-DEBUG.md](./tools/AIP-DEBUG.md)。

---

## 语法速览

```
command#id:主参数                    ← 单行
command#id@sentry:                   ← 多行开始
多行内容
sentry                               ← 多行结束

param:值                             ← 单行参数
param@sentry:                        ← 多行参数
内容
sentry

command#id?                          ← 查用法，不执行
```

- **id**：4~32 位，字母/数字/`-`/`_`，每条唯一
- **sentry**：6~32 位，随机生成，成对出现，独占一行
- 内容为任意字符，含空格与特殊符号，**不需要转义**

> 引擎实现中 id 与 sentry 的合法长度下限为 2 位，文档口径以 PROMPT.md 为准。

---

## 指令清单

| 类别 | 指令 |
|------|------|
| 文件 | make、write、read、append、delete、copy、move、rename、list、tree、stat、find、replace、insert |
| 压缩 | zip、unzip |
| 执行 | execute、terminal、daemon、power、uname、chmod、chown |
| 网络 | fetch、ftp、ssh |
| 数据 | knowledge、task、config、workspace |
| 组合 | when、run、pipe、regex、length |
| 交互 | say、help、version |

任一指令可用 `command#id?` 查询用法，例如 `make#q1?`。

> 规划中的新指令（struct/hash/sysinfo/netcheck 等）当前未注册，输出后返回 41，详见 [instructions/](./instructions/)。

---

## 应用领域与最小配方

| 领域 | 最小示例 |
|------|----------|
| AI Agent 工具调用 | `execute#t1:python analyze.py` + `read#r1:./out.json` |
| 本地自动化 | `make#c1:./backup/` + `copy#c2:./data/\nto:./backup/` |
| 远程运维 | `ssh#s1:\nhost:10.0.0.5\nuser:ops\npass:***` 后 `cmd:systemctl restart nginx` |
| IoT / 设备控制 | `light#t1:ON`（设备端实现命名空间） |
| 网页与接口 | `fetch#f1:https://api.example.com/data` |
| 教学演示 | `make/write/read` 三件套即可讲清"指令 → 回执"闭环 |

更多场景见 [scenes/](./scenes/)，角色视角见 [roles/](./roles/)。

---

## 它从哪来

AIP 的起点是对 JSON Function Calling 的反思：一个未转义字符就能让整个调用崩溃，多层嵌套与转义让模型和开发者都付出额外成本。

设计上吸收了多种成熟格式的经验：INI/TOML 的 `key:value` 简洁性、Shell Here Document 的多行边界思想、HTTP 的分层与边界标识。最终收敛为四个特征：**纯文本、单行优先、sentry 边界、id 事务追踪**。

这套思路与 GB/Z 185-2026《人工智能 智能体互联》系列标准在工具调用层面的目标方向一致。
需要说明：AIP 是社区驱动的开源协议，**不是该标准的官方实现**，也不代表标准组织的立场，仅可作为纯文本化工具调用的参考实践。

---

## Token 实测

tiktoken 编码，JSON 侧为紧凑格式（无空格、无缩进）。

**单行指令**（10 类典型指令）：

| 编码器 | AIP | JSON | 节省 |
|--------|-----|------|------|
| cl100k_base | 218 tok | 256 tok | 14.8% |
| o200k_base | 216 tok | 256 tok | 15.6% |

**多行内容**（生成一份 730 字节、含大量引号与换行的 Python 源码）：

| 编码器 | AIP | JSON | 节省 |
|--------|-----|------|------|
| cl100k_base | 201 tok | 234 tok | 14.1% |
| o200k_base | 204 tok | 238 tok | 14.3% |

结论：单行、批量、多行场景实测节省均落在 **11%~15%** 区间。

多行场景同样获益的原因：AIP 只需两行 sentry 标记，而 JSON 要对正文中每个换行写 `\n`、每个双引号写 `\"`。正文越长、引号与换行越多，转义成本越高于 sentry 的固定开销。只有极短多行（两三行、几乎无引号）时，sentry 的固定开销才可能接近或略超转义成本。

---

## 协议版本与兼容性

| 项目 | 内容 |
|------|------|
| 协议版本 | 1.7.0（与引擎 `version` 指令返回一致） |
| 版本查询 | `version#v1:` 返回当前引擎版本 |
| 语法稳定性 | 指令头格式、id/sentry 规则、状态码体系为协议核心，遵循语义化版本，破坏性变更须升主版本 |
| 兼容策略 | 新增指令与新增状态码属向前兼容；旧指令弃用保留一个次版本周期，期间返回 41 并在 CHANGELOG 标注 |
| 状态码稳定性 | 两位状态码的大类划分（00/10/20/40/50）不随次版本变化 |

> 具体指令的增删与行为变化，以引擎仓库 CHANGELOG 为准。

---

## 多语言实现

[aip-nodejs](./aip-nodejs) · [aip-python](./aip-python) · [aip-cpp](./aip-cpp) · [aip-java](./aip-java)，均与 Go 核心对齐，源码托管于 [AtomGit omni-kit](https://atomgit.com/omni-kit)。

---

## 作者

| 项目 | 信息 |
|------|------|
| 作者 | Shi XIngyue |
| Gitee | [omni-kit](https://gitee.com/omni-kit) |
| AtomGit | [omni-kit](https://atomgit.com/omni-kit) |
| 邮箱 | joe_sen@yeah.net |
| 许可证 | MIT License |

Copyright (c) 2026 Shi XIngyue

> **凭据提醒**：上文示例中的 `pass:***` 仅为占位。生产环境禁止把密码硬编码在提示词、指令文本或代码仓库中，应通过环境变量、密钥管理服务或引擎侧的凭据配置注入，并对指令日志做脱敏。

---

## 延伸阅读

README 只做总览与上手，细节按需跳转：

| 文档 | 内容 |
|------|------|
| [BOUNDARIES.md](./BOUNDARIES.md) | 能力边界宪法：三条边界与扩展路径 |
| [PROMPT.md](./PROMPT.md) | 模型可用的完整指令说明，放进系统提示即可 |
| [USE-AIP.md](./USE-AIP.md) | 面向 LLM 的入门与交互流程 |
| [NAMESPACE-SPEC.md](./NAMESPACE-SPEC.md) | 设备命名空间的注册与路由 |
| [SCENARIO-MAP.md](./SCENARIO-MAP.md) | 场景全景与配方组织 |
| [MODEL_COMPATIBILITY.md](./MODEL_COMPATIBILITY.md) | 模型兼容性与实测结论 |
| [AIP-DEBUG.md](./tools/AIP-DEBUG.md) | 指令识别与调试工具用法 |
| [TEST_REPORT.md](./TEST_REPORT.md) | 测试覆盖与最近一次全量结果 |
| [instructions/](./instructions/) | 核心指令扩容规划与设计评审 |
| [scenes/](./scenes/) · [roles/](./roles/) | 场景示例与角色视角 |
| [questions/](./questions/) | 常见问题 |