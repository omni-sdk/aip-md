# AIP - Agent Interaction Protocol

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

The Universal Language for AI-OS Interaction.

[English Document](./README_EN.md)

> **能力边界（设计宪法）**：AIP 不是 ETL 工具，不承担数据库写入；不是批量编排工具，不承担上千文件的循环与并发；不是脚本语言，不引入循环、变量、表达式。场景无限，指令有限——新场景优先落到设备命名空间与场景配方，核心指令集封顶约 50 条。详见 [BOUNDARIES.md](./BOUNDARIES.md)。

---

你只需要几分钟就学会让 AI 生成指令来操作系统、控制设备。

AIP 适用于 AI Agent 开发、LLM 工具调用、AI 工作流编排、跨平台自动化操作、IoT 设备指令控制、远程服务器管理、教学场景等。

▶ 想让模型立刻上手: [USE-AIP.md](./USE-AIP.md) —— 一份让 LLM 读完就想用的 AIP 入门文档

直接使用提示词: 将 [PROMPT.md](./PROMPT.md) 的内容复制到大模型的系统提示中，AI 即可学会生成 AIP 指令。

测试基线以 AIP 引擎仓库 TEST_REPORT.md 为准（当前 v1.4.1 报告：1538 项用例，1461 通过、17 失败，通过率 98.9%），本文档同步摘要见 [TEST_REPORT.md](./TEST_REPORT.md)。

▶ 多语言引擎（可运行）: [aip-nodejs](./aip-nodejs) · [aip-python](./aip-python) · [aip-cpp](./aip-cpp) · [aip-java](./aip-java) —— 均与 Go 核心对齐，源码托管于 [AtomGit omni-kit](https://atomgit.com/omni-kit)

说明：本仓库当前仅公开协议规范与文档。AIP 引擎（aip-go）已持续开发迭代数十个版本，计划于 2027 年 7 月正式开放引擎代码；在此之前，可直接使用上述多语言实现跑通指令，或通过邮箱 joe_sen@yeah.net 联系作者。

▶ 模型兼容性: [DeepSeek 14B 级及以上模型配合完整 AIP 说明可稳定生成正确指令并驱动智能家电，详见 MODEL_COMPATIBILITY.md](./MODEL_COMPATIBILITY.md)

▶ 指令调试工具: [AIP Debug 快速识别与校验工具](./tools/AIP-DEBUG.md) —— 浏览器直接打开 `tools/aip-debug.html` 即可使用，截图见 [screenshot/](./screenshot/)

---

▶ 场景速览: [文件操作](./scenes/scene-file-crud.md) · [物联网控制](./scenes/scene-iot-control.md) · [系统指令](./scenes/scene-system-command.md) · [远程管理](./scenes/scene-remote-management.md) · [AI 工具调用](./scenes/scene-ai-tool-calling.md) · [代码运行](./scenes/scene-code-run.md) · [数据库](./scenes/scene-database.md) · [Docker](./scenes/scene-docker.md) · [Git](./scenes/scene-git.md) · [网络诊断](./scenes/scene-network.md) · [定时备份](./scenes/scene-cron-backup.md) · [系统监控](./scenes/scene-monitor.md) · [智能家居](./scenes/scene-smart-home.md) · [DevOps](./scenes/scene-devops.md) · [错误处理](./scenes/scene-error-handling.md) · [教学](./scenes/scene-teaching.md) · [更多...](./scenes/)

▶ 角色示例: [系统管理员](./roles/role-system-admin.md) · [DevOps](./roles/role-devops.md) · [数据科学家](./roles/role-data-scientist.md) · [家庭自动化](./roles/role-home-automation.md) · [物联网开发](./roles/role-iot-developer.md) · [后端开发](./roles/role-backend-dev.md) · [前端开发](./roles/role-frontend-dev.md) · [安全工程师](./roles/role-security-engineer.md) · [更多...](./roles/)

---

● AIP 是怎么形成的？

AIP 不是凭空设计出来的，它的诞生源于一个朴素的观察和长期的探索。

**起点：对 Function Calling 的反思**

在 AI Agent 开发中，作者发现现有的 LLM 工具调用方案——特别是 JSON Function Calling——存在根本性的问题：AI 生成 JSON 时，一个未转义的特殊字符就能让整个请求崩溃。多层嵌套、转义地狱、Token 浪费，这些都让 AI 和开发者备受折磨。这些痛点促使作者开始寻找一种更自然的 AI-OS 交互方式。

**探索：从现有标准中汲取养分**

为了找到最优解，作者系统性地研究了业界各种数据交换和配置格式，从中提取设计灵感：

| 研究的技术 | 汲取的灵感 |
|-----------|-----------|
| **JSON / YAML** | 结构清晰，但转义复杂、冗余括号多 |
| **Protobuf** | 高效紧凑，但对 AI 生成不友好，需要编译 |
| **INI / TOML** | `key:value` 的简洁性，适合单行参数 |
| **XML / HTML** | 标签闭合的确定性边界思想 |
| **HTTP / RFC2046** | 协议分层、多部分边界标识的设计哲学 |
| **JavaScript 模板字面量** | 多行字符串原生支持的优雅性 |
| **Shell Here Document** | `<<EOF ... EOF` 的多行内容边界方案 |

**成形：提炼 LLM 生成式内容的规律**

通过大量实际测试和迭代，作者总结出 LLM 生成结构化指令的核心规律：

1. **LLM 擅长生成纯文本**：避免让 AI 处理转义字符，纯文本的生成准确率远高于 JSON
2. **边界标识胜过括号配对**：用显式的 sentry 哨兵标记多行内容边界，远比括号嵌套更可靠
3. **单行优于多行**：单行指令格式简单，LLM 一次生成成功率极高
4. **事务追踪不可或缺**：每条指令需要唯一 ID，用于异步回调、错误追踪和断点重试

**与国家标准的契合**

本项目的设计思想与正在推进的国家标准 **GB/Z 185-2026《人工智能 智能体互联》**系列标准（特别是第 7 部分"智能体工具调用"）不谋而合。AIP 所倡导的纯文本交互、多智能体指令规范、跨平台统一调度等理念，与该标准的目标高度一致。

作为一项开源社区驱动的协议，AIP 可以作为 GB/Z 185-2026 在工具调用与自动化操作层面的一种**轻量级、纯文本化的社区实现参考**，为开发者提供从理论到实践的快速落地路径。

经过数十个版本的迭代打磨，AIP 最终形成了现在的形态：**纯文本、单行优先、sentry 哨兵边界、id 事务追踪**。它不是凭空想象，而是从真实痛点出发，吸收多种技术精华，专为 LLM 生成而生的操作指令协议。

---

● 什么是 AIP？

AIP (Agent Interaction Protocol) 是一套操作指令协议，旨在为 AI、人和设备提供一套统一的操作语法。它定义了一套简洁的指令格式，让不同端之间可以通过相同的方式与操作系统交互。

**AIP 适合哪些典型场景？**

```
场景: AI 操作个人电脑
说明: AI 通过生成 AIP 指令来创建文件、执行命令，替代模糊的自然语言描述
示例: make#c1:./photos/  →  精确创建目录

场景: IoT 与工业设备控制
说明: 设备端实现 AIP 引擎后，可通过统一指令格式控制，替代私有 PLC 协议
示例: light#t1:ON  →  开灯

场景: 远程设备管理
说明: 通过 AIP 的 SSH/FTP 指令管理远程服务器
示例: ssh#s1:
host:192.168.0.100
user:admin
pass:password
ssh#s1:session_id
cmd:systemctl restart nginx
```

更多场景见上方"场景速览"或 [scenes/](./scenes/) 目录。

---

● AIP 运行在哪个环节？

AIP 位于 AI 与操作系统/硬件之间的中间协议层。

```
┌─────────────────────────────────────────────┐
│  AI 层                                       │
│  生成 AIP 指令文本                           │
└──────────────────┬──────────────────────────┘
                   │ WebSocket / HTTP / 标准输入
┌──────────────────▼──────────────────────────┐
│  AIP 引擎层                                   │
│  指令解析、注册、执行调度                     │
│  跨平台: Linux PTY / Windows BAT             │
└──────────────────┬──────────────────────────┘
                   │ 系统调用
┌──────────────────▼──────────────────────────┐
│  操作系统层                                   │
│  Linux / Windows / macOS (电源等部分指令)     │
│  文件系统、进程管理、网络请求                  │
└──────────────────┬──────────────────────────┘
                   │

┌──────────────────▼──────────────────────────┐
│  硬件/设备层                                  │
│  IoT 设备、数据库、远程服务器                 │
└─────────────────────────────────────────────┘
```

---

## LLM 接入 AIP：完整交互流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant L as LLM
    participant E as AIP 引擎

    U->>L: ① 自然语言需求
    Note over L: 拆解为原子子任务<br/>生成 AIP 指令
    L->>E: ② AIP 指令
    Note over E: 语法 / id / sentry 校验<br/>执行实际操作
    E->>L: ③ 执行回执 code / text / data
    Note over L: 评估回执<br/>判断任务是否完成
    L->>E: ④ 未完成，继续下发指令
    E->>L: ⑤ 回执
    Note over L: 全部完成，汇总结果
    L->>U: ⑥ 自然语言回复
```

上图为时序图：三条竖线分别是用户、LLM、AIP 引擎，横向箭头代表一次跨方交互，箭头上的编号①~⑥与下文流程分解一一对应。每方只承担自己的职责，纵向自循环的步骤以 Note 标注。以下文字与图中每一环节严格对应。

### 一个必须先讲清楚的前提

**LLM 的职责只有一个：把完整、合法的 AIP 指令文本交给解析器。剩下的全部由解析器自动完成。**

这是 AIP 与其他工具调用方案最本质的区别，也是最容易被误解的一点。

很多方案要求模型参与执行过程：先返回一个结构化调用请求，等平台路由，再拿结果拼下一轮请求，中间还要处理各种回调与状态同步。模型被迫理解执行细节，任何一环出错都要重新协商。

AIP 不需要这些。

LLM 生成的内容只要是完整的 AIP 指令，直接交给 AIP 解析器即可。解析、语法校验、id 唯一性检查、sentry 边界校验、参数合法性检查、指令分发、实际执行、结果封装、回执生成——这一整条链路全部由解析器自动完成。模型不需要知道指令是怎么被解析的，不需要知道底层调用的是系统 API 还是设备协议，不需要参与任何中间环节。

对模型来说，这件事被简化成了两句话：

1. 生成内容完整时，直接发送。
2. 收到回执后，再决定下一步。

**「完整」的含义很具体**：指令头格式正确（`command#id:主参数`）、id 唯一且合法、多行内容用成对 sentry 完整包裹、参数名与取值符合该指令的定义。做到这四点，解析器就能接手。

**「直接发送」的含义同样具体**：不需要额外包装，不需要先转成 JSON，不需要加解释性文字，不需要等待某个中间层确认。把指令原样交给解析器，解析器自己会逐行读取、逐条执行。

这种设计带来两个直接结果：

- **模型侧负担极低。** 生成纯文本是 LLM 最擅长的能力，成功率远高于生成需要严格转义的结构化数据。
- **链路极短。** 从「模型说完」到「设备动起来」之间没有多余环节，出错时也只有一个地方需要排查。

理解了这一点，下图中的每一条横向箭头，其实都只是在描述同一条链路的不同观察角度。

---

### 流程分解

**① 用户 → LLM：自然语言需求**
用户提出目标，例如"把 logs 目录下 7 天前的日志打包备份"。用户只描述意图，不接触任何指令语法。

**② LLM → AIP：发送 AIP 指令**
LLM 先拆解为有序的原子子任务，再逐条生成符合语法的指令，格式为 `command#id:主参数`，多行内容用 sentry 哨兵包裹。可单条发送，也可在同一轮输出多条无依赖的原子指令。生成过程可反复推敲，直到指令合法完整。

**③ AIP → LLM：返回执行回执**
引擎对每条指令依次完成语法解析、id 唯一性校验、sentry 边界校验、白名单校验、参数范围与权限校验，全部通过后执行实际操作（文件、命令、网络等），最后以 AIP 数据格式封装回执，固定字段 `cmd / id / code / text / data`。

**④ LLM → AIP：未完成则继续下发指令**
LLM 根据 code 与 text 判断下一步：
- code=20：成功，推进下一原子任务
- code=21：成功但被截断，按 read / total 分段补读
- code=40~49：客户端错误（参数、路径、权限等），修正指令后重试
- code=50~59：服务端异常（超时、外部程序失败等），更换方法或暂停

未完成则继续下发指令，形成"发指令 → 收回执 → 评估 → 再发指令"的闭环。同一方法最多重试 3 次，仍失败必须更换方法。

**⑤ AIP → LLM：再次返回回执**
继续下发的指令同样以回执形式返回，LLM 再次评估，直到全部原子子任务完成。

**⑥ LLM → 用户：自然语言回复**
全部完成后，LLM 汇总结果，用户收到自然语言回复，对话结束。

> 补充：引擎在执行过程中还会通过独立通道向 LLM 推送 `status` 生命周期事件，与最终回执分属两条通道。回执代表执行结果，status 代表过程状态，两者不要混淆。完整事件字段与状态枚举见 API.md。

---

● 与常见方案的定位对比

AIP 面向"LLM 直接生成文本指令、由本地或远程引擎解析执行"这一具体场景。下表比较的是各方案的设计定位与典型特征，不构成优劣判定。每种方案都有其明确的适用边界，选型应结合场景需求，而非简单替代关系。

| 方案 | 设计定位 | 表达形式 | 与 AIP 的差异 |
|------|----------|----------|----------------|
| AIP | LLM 与设备/系统之间的文本指令协议 | 纯文本，`command#id:参数` | 自身定位，见上文 |
| Function Calling | 模型平台提供的结构化工具调用接口 | JSON 对象 | 由平台路由与编排，需严格 JSON 转义 |
| Shell 脚本 | 操作系统原生脚本 | bash / bat | 面向人工编写，跨平台与权限差异需自行处理 |
| Ansible | 配置管理与批量编排 | YAML playbook | 面向幂等的声明式批量任务，目标机通常需 Python 环境 |
| MCP | LLM 与外部工具、数据源的标准化连接协议 | JSON-RPC | 侧重工具发现与上下文接入，传输与执行由宿主实现 |
| REST API | 服务之间的网络接口 | HTTP + JSON | 面向服务边界，接口与鉴权需预先定义 |
| gRPC | 高性能远程过程调用 | Protobuf + HTTP/2 | 需 IDL 编译，适合强类型的服务间通信 |

各方案并非互相排斥：AIP 可以调用 REST API、gRPC 服务或 Shell 脚本，也可以作为 MCP 工具的底层执行方式。差异主要在于职责划分——AIP 只负责"把 LLM 的意图安全、可审计地落到执行层"。

在纯文本表达的紧凑性上，以 `echo hi` 为例：AIP 写作 `execute#t1:echo hi`（24 字符），等效的 JSON Function Calling 表达为 `{"tool":"execute","id":"t1","parameters":{"command":"echo hi"}}`（96 字符）。这一对比仅说明单条指令的书写成本，不代表整体能力、性能或适用范围的优劣。

### Token 消耗实测

字符数不等于 Token 数，两者的差距需要实测。以下数据用 tiktoken（cl100k_base / o200k_base）对 10 类典型指令（创建目录、读文件、写文件、执行命令、带参数执行、HTTP POST、批量删除、查找、替换、SSH 执行）逐条编码统计，JSON 侧采用紧凑格式（无空格、无缩进）。

单轮 10 条：

| 编码器 | AIP | JSON | 节省 |
|--------|-----|------|------|
| cl100k_base | 218 tok | 256 tok | 14.8% |
| o200k_base | 216 tok | 256 tok | 15.6% |

规模扩展（同一批指令重复 N 条）：

| N | cl100k_base | o200k_base |
|---|-------------|------------|
| 100 | 11.4% | 15.1% |
| 1,000 | 11.3% | 15.1% |
| 5,000 | 11.0% | 14.7% |
| 10,000 | 10.9% | 14.6% |

回执侧同一逻辑结果：AIP 20 tok，JSON 23 tok，节省 13.0%。

综合来看，AIP 相对 JSON 结构化调用的 Token 节省在 **11%~15%** 区间，随规模增大略微收敛。需要注意：多行内容场景下 AIP 需重复书写 sentry 哨兵，单条指令的 Token 可能高于 JSON 字符串转义；优势主要体现在单行参数与批量指令场景。此外 JSON 对照为紧凑格式构造，各平台真实 Function Calling 格式存在差异，实际节省比例会有浮动。

---

● AIP 的核心：指令语法规则

### 指令规则

```
namespace.command#id:主参数          ← 推荐格式（命名空间.指令名）
command#id:主参数                    ← 兼容格式（无命名空间）
command#id@sentry:                    ← 主参数多行（哨兵块开始）
多行主参数内容
sentry                                 ← 哨兵块结束
单行参数:参数值
多行参数@sentry2:
任意多行内容
sentry2
```

### 查用法

```
command#id?                          ← 查询该指令用法，不执行，仅返回说明文本
```

在不确定指令的参数与用法时，用 `command#id?` 单独占一行查询，解析器只返回该指令的用法说明，不执行任何实际操作。id 同样遵循下文的 id 规则。

### id 规则

```
事务唯一编号，长度 4~32 位，由字母、数字、-_ 组合而成。
用于事务溯源、任务排序、断点重试、多指令隔离。
每次输出的 id 必须保持唯一性。
```

### sentry 规则

```
sentry 值作为哨兵内容边界标识，长度 6~32 位，由随机字母、数字、-_ 组合。
每组 sentry 值与其他范围 sentry 保持完全不重复，
且完整包裹多行参数或文本，确保指令完整性。
每组的 sentry 必须保持唯一性且成对出现。
```

---

● 指令清单

| 指令 | 说明 |
|------|------|
| make | 创建文件或目录，可写入内容 |
| write | 覆盖性修改文件，支持局部行修改 |
| delete | 删除文件或文件夹（trash_limit>0 回收至 .trash，=0 永久删除） |
| read | 读取文件内容，支持行/字符范围 |
| list | 列出目录下所有文件 |
| tree | 查看目录树 |
| rename | 重命名文件或目录 |
| move | 移动文件或目录 |
| copy | 复制文件或文件夹 |
| append | 追加内容到文件末尾 |
| stat | 查看文件元信息 |
| find | 递归查找文件 |
| replace | 替换文件内容，支持递归和行范围 |
| insert | 插入内容到文件指定位置 |
| length | 计算子指令返回数据的长度 |
| regex | 正则检索 |
| uname | 查看当前系统信息 |
| ftp | FTP 远程文件管理 |
| ssh | SSH 远程管理 |
| pipe | 保存子指令结果到文件 |
| zip | 压缩文件或目录 |
| unzip | 解压文件 |
| execute | 执行指令（跨平台） |
| terminal | 终端执行指令（execute 兜底） |
| daemon | 后台进程管理 |
| chmod | 文件权限设置 |
| chown | 文件归属设置 |
| power | 系统电源（锁屏、睡眠、休眠、关机、重启、取消） |
| knowledge | 知识库管理 |
| task | 任务管理 |
| when | 条件触发执行 |
| fetch | 访问网络接口、网页、下载文件 |
| run | 运行 AIP 指令文件 |
| say | 消息展示（向用户输出内容） |
| config | 查看/修改运行时配置 |
| workspace | 查看/修改工作区路径 |

| help | 获取帮助文档 |
| version | 获取 AIP 版本 |

---

### 扩容规划中的新指令（13 条，按族组织，设计阶段未实现）

以下指令为规划稿，**当前引擎未注册，输出后返回 41**。随引擎实现后生效，在此之前仅供设计评审与场景推演使用。详见 [instructions/](./instructions/)。参数极简，主参数 1 个，从属参数不超过 3 个。

| 族 | 指令 | 说明 |
|----|------|------|
| data | struct | 结构化数据取值写入，json/yaml/csv/toml 合一 |
| data | hash | 摘要校验，发布比对与去重 |
| data | diff | 文本与目录比对，跨平台统一 |
| sys | sysinfo | 资源快照，含端口占用 |
| sys | process | 进程观测与终止 |
| sys | clock | 时间获取与换算 |
| net | netcheck | 连通性诊断，五模式合一 |
| ops | wait | 条件等待，once 等一次 watch 持续监听 |
| ops | schedule | 进程内轻量定时 |
| ops | logq | 日志定向查询 |
| ops | template | 模板渲染 |
| ops | notify | 结果推送 |
| ops | dbq | 数据库查询，仅 SQLite 只读 |

命名空间推进两步：当前文档与索引按族组织，注册仍扁平；引擎支持后，新增指令同时接受 族.指令#id 与 指令#id 两种写法，旧指令不改名。

> 任一指令可用 `command#id?` 查询其内置使用说明，例如 `make#q1?`、`fetch#q2?`，返回该指令的参数说明与示例；未提供内置说明的指令返回降级提示，指令不存在返回 41。

---

● 示例

### 文件创建与读取

```
make#c1:./project/
make#c2:./project/README.md
text@t2:
# My Project
This is a new project created by AIP.
t2
read#r1:./project/README.md
```

### 执行系统指令

```
execute#t1:echo hello
execute#t2:go build -o app
cwd:./demo
terminal#t3:echo world
```

### 远程管理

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

### 条件触发

```
when#w1:make#c1:./temp/
if:[c1.code]==20
then@t1:
stat#s1:./temp/
t1
```

### 网络请求

```
fetch#f1:https://api.example.com/data
mode:links
fetch#f2:https://api.example.com/data
method:post
payload:{"name":"test"}
```

---

▶ 常见问题: [AIP 是什么？](./questions/question-what-is-atp.md) · [为什么不用 JSON？](./questions/question-why-not-json.md) · [如何开始使用？](./questions/question-how-to-use.md) · [如何跨平台？](./questions/question-cross-platform.md) · [如何保证安全？](./questions/question-security.md) · [与其他方案对比](./questions/question-vs-other.md) · [如何扩展？](./questions/question-extend.md) · [实际用途？](./questions/question-practical.md) · [更多...](./questions/)

---

● 作者

| 项目 | 信息 |
|------|------|
| 作者 | Shi XIngyue |
| Gitee | [omni-kit](https://gitee.com/omni-kit) |
| AtomGit | [omni-kit](https://atomgit.com/omni-kit) |
| 邮箱 | joe_sen@yeah.net |
| 许可证 | MIT License |

---

● 许可证

MIT License - 详见 [LICENSE](./LICENSE)

Copyright (c) 2026 Shi XIngyue