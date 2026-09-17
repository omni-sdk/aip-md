# AIP - Agent Interaction Protocol

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

The Universal Language for AI-OS Interaction.

[English Document](./README_EN.md)

---

你只需要几分钟就学会让 AI 生成指令来操作系统、控制设备。

AIP 适用于 AI Agent 开发、LLM 工具调用、AI 工作流编排、跨平台自动化操作、IoT 设备指令控制、远程服务器管理、教学场景等。

直接使用提示词: 将 [PROMPT.md](./PROMPT.md) 的内容复制到大模型的系统提示中，AI 即可学会生成 AIP 指令。

经过 2131 个测试用例验证，详见 [TEST_REPORT.md](./TEST_REPORT.md)。

## LLM 接入 AIP：完整交互流程

![LLM 与 AIP 交互流程图](./assets/llm_aip.png)

上图是用户、LLM、AIP 引擎三方协作的泳道图。以下文字与图中每一环节严格对应。

### 流程分解

**① 用户 → LLM：自然语言需求**
用户用自然语言描述目标任务，例如"把 logs 目录下 7 天前的日志打包备份"。

**② LLM 内部：拆解并生成指令**
LLM 将需求拆解为有序的原子子任务，逐条生成符合 AIP 语法的指令，格式为 `command#id:主参数`，多行内容用 sentry 哨兵包裹。此步位于 LLM 泳道内，属于自循环，可反复推敲直到指令合法完整。

**③ LLM → AIP：发送 AIP 指令（图中实线向下）**
LLM 通过 WebSocket 将指令文本发送至 AIP 引擎。可单条发送，也可在同一轮输出多条无依赖的原子指令，由引擎串行执行。

**④ AIP 内部：预检与执行**
引擎对每条指令依次完成语法解析、id 唯一性校验、sentry 边界校验、白名单校验、参数范围与权限校验，全部通过后执行实际操作（文件、命令、网络等）。

**⑤ AIP → LLM：返回执行回执（图中实线向上）**
引擎以 AIP 数据格式返回结构化结果，固定字段 `cmd / id / code / text / data`。code 为两位数字符串状态码，LLM 据此判断成功或失败。

**⑥ AIP → LLM：推送 status 实时状态（图中虚线向上）**
自 v1.4.2 起，引擎通过 `engine.SetStatusListener` 注册的状态监听器，把每条指令的生命周期事件实时推送给所有 WebSocket 连接，事件形如 `{type:"status", id, status, text}`。状态枚举包括 inspect_started、inspect_passed、inspect_failed、running、success、accepted、filtered、failed、not_found、not_allowed、timeout、skipped。status 反映过程，回执反映结果，两条独立通道。

**⑦ LLM 内部：评估与决策**
LLM 根据 code 与 text 判断下一步：
- code=20：成功，推进下一原子任务
- code=21：成功但被截断，按 read / total 分段补读
- code=40~49：客户端错误（参数、路径、权限等），修正指令后重试
- code=50~59：服务端异常（超时、外部程序失败等），更换方法或暂停
此步位于 LLM 泳道内，属于决策自循环。

**⑧ 循环回第 ③ 步**
任务未完成则回到第 ③ 步，形成"发指令 → 收回执 → 评估 → 再发指令"的闭环。同一方法最多重试 3 次，仍失败必须更换方法。

**⑨ LLM → 用户：自然语言回复**
所有原子子任务执行成功后，LLM 用自然语言向用户汇总结果，对话结束。

### 时序概览

```
用户  →  LLM : 自然语言需求
loop 直到任务完成
    LLM  →  AIP : AIP 指令（实线）
    AIP -->  LLM : status 实时状态（虚线）
    AIP  →  LLM : 执行回执 cmd/id/code/text/data
    LLM  →  LLM : 评估与决策
end
LLM  →  用户 : 自然语言回复
```

---

▶ 场景速览: [文件操作](./scenes/scene-file-crud.md) · [物联网控制](./scenes/scene-iot-control.md) · [系统指令](./scenes/scene-system-command.md) · [远程管理](./scenes/scene-remote-management.md) · [AI 工具调用](./scenes/scene-ai-tool-calling.md) · [代码运行](./scenes/scene-code-run.md) · [数据库](./scenes/scene-database.md) · [Docker](./scenes/scene-docker.md) · [Git](./scenes/scene-git.md) · [网络诊断](./scenes/scene-network.md) · [定时备份](./scenes/scene-cron-backup.md) · [系统监控](./scenes/scene-monitor.md) · [智能家居](./scenes/scene-smart-home.md) · [DevOps](./scenes/scene-devops.md) · [错误处理](./scenes/scene-error-handling.md) · [教学](./scenes/scene-teaching.md) · [更多...](./scenes/)

▶ 角色示例: [系统管理员](./roles/role-system-admin.md) · [DevOps](./roles/role-devops.md) · [数据科学家](./roles/role-data-scientist.md) · [家庭自动化](./roles/role-home-automation.md) · [物联网开发](./roles/role-iot-developer.md) · [后端开发](./roles/role-backend-dev.md) · [前端开发](./roles/role-frontend-dev.md) · [安全工程师](./roles/role-security-engineer.md) · [更多...](./roles/)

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

**与国家标准的契合**

本项目的设计思想与正在推进的国家标准 **GB/Z 185-2026《人工智能 智能体互联》**系列标准（特别是第 7 部分"智能体工具调用"）不谋而合。AIP 所倡导的纯文本交互、多智能体指令规范、跨平台统一调度等理念，与该标准的目标高度一致。

作为一项开源社区驱动的协议，AIP 可以作为 GB/Z 185-2026 在工具调用与自动化操作层面的一种**轻量级、纯文本化的社区实现参考**，为开发者提供从理论到实践的快速落地路径。

3. **单行优于多行**：单行指令格式简单，LLM 一次生成成功率极高
4. **事务追踪不可或缺**：每条指令需要唯一 ID，用于异步回调、错误追踪和断点重试

经过数十个版本的迭代打磨，AIP 最终形成了现在的形态：**纯文本、单行优先、sentry 哨兵边界、id 事务追踪**。它不是凭空想象，而是从真实痛点出发，吸收多种技术精华，专为 LLM 生成而生的操作指令协议。

▶ 常见问题: [AIP 是什么？](./questions/question-what-is-atp.md) · [为什么不用 JSON？](./questions/question-why-not-json.md) · [如何开始使用？](./questions/question-how-to-use.md) · [如何跨平台？](./questions/question-cross-platform.md) · [如何保证安全？](./questions/question-security.md) · [与其他方案对比](./questions/question-vs-other.md) · [如何扩展？](./questions/question-extend.md) · [实际用途？](./questions/question-practical.md) · [更多...](./questions/)

---

● 什么是 AIP？

AIP (Agent Interaction Protocol) 是一套操作指令协议，旨在为 AI、人和设备提供一套统一的操作语法。它定义了一套简洁的指令格式，让不同端之间可以通过相同的方式与操作系统交互。

**AIP 适合哪些场景？**

```
场景: AI 操作个人电脑
说明: AI 通过生成 AIP 指令来创建文件、执行命令，替代模糊的自然语言描述
示例: make#c1:./photos/  →  精确创建目录

场景: 个人日常重复任务
说明: 将一系列操作写成 AIP 指令文件，可重复执行
示例: run#r1:./daily_backup.cmd  →  一条命令完成批量操作

场景: 开发者项目初始化
说明: 用 AIP 指令文件定义项目脚手架，替代手动创建目录和文件
示例: 一条指令文件即可创建完整的目录结构和初始文件

场景: 跨平台操作
说明: AIP 的指令格式是统一的，底层根据平台自动选择 Linux PTY 或 Windows BAT 执行
注意: 指令格式统一，但执行的命令语法需根据平台编写

场景: IoT 设备控制
说明: 设备端实现 AIP 引擎后，可通过统一指令格式控制
示例: light#t1:ON  →  开灯

场景: 工业机械控制
说明: 在串口或以太网之上使用 AIP 指令层，替代私有 PLC 协议
示例: conveyor#c1:START speed:50

场景: AI 工具调用
说明: 为大模型提供统一的指令生成格式，替代各家自定义的工具调用方案
示例: execute#t1:echo hi  →  纯文本，无需 JSON 转义

场景: 远程设备管理
说明: 通过 AIP 的 SSH/FTP 指令管理远程服务器
示例: ssh#s1:192.168.0.100 + execute#t1:systemctl restart nginx
```

---

● AI 层面的对比

AIP 的纯文本设计对 AI 生成更友好，与 JSON 格式有本质区别。

| 维度 | AIP | JSON Function Calling |
|----------|-----|----------------------|
| **AI 生成方式** | 直接文本输出，无需转义 | 需要 JSON 转义（引号、换行、反斜杠） |
| **转义处理** | 不需要（纯文本 + sentry 哨兵） | 需要处理嵌套引号和特殊字符 |
| **Token 消耗** | 较少: `execute#t1:echo hi` (24 字符) | 较多: `{"name":"run_cmd","arguments":{"cmd":"echo hi"}}` (96 字符) |
| **三方校验** | 内置 id + sentry 边界 | 需要外部 schema 验证 |
| **解析容错** | Hash 哨兵防止边界错乱 | 一个未转义字符破坏整个 JSON |
| **可读性** | 人类可直接读写 | 需要理解 JSON 结构 |
| **多行支持** | 原生 sentry 哨兵模式 | 需要 `\n` 转义或数组字符串 |

**Token 消耗对比示例:**

```
# AIP (24 字符)
execute#t1:echo hi

# JSON Function Calling (96 字符)
{"tool":"execute","id":"t1","parameters":{"command":"echo hi"}}
```

**三方校验:**

```
第一方 — AI 生成:       execute#t1:echo hi
第二方 — AIP 引擎:      验证语法 + id 唯一性 + sentry 边界
第三方 — OS/设备:        执行并返回 code:0 或错误信息
```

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
│  Linux / Windows / macOS (计划中)            │
│  文件系统、进程管理、网络请求                  │
└──────────────────┬──────────────────────────┘
                   │
┌──────────────────▼──────────────────────────┐
│  硬件/设备层                                  │
│  IoT 设备、数据库、远程服务器                 │
└─────────────────────────────────────────────┘
```

---

● 与市面上各种方案的对比

| 方案 | 语法 | 跨平台 | 多行 | 事务追踪 | 权限隔离 | AI 友好 | 扩展性 |
|------|------|:------:|:----:|:--------:|:--------:|:-------:|:------:|
| **AIP** | `execute#t1:echo hi` | ✅ | ✅ 哨兵 | ✅ id | ✅ workspace | ✅ 纯文本 | ✅ 热插拔 |
| Function Calling | JSON 嵌套调用 | ❌ | ❌ | ❌ | ❌ | ❌ JSON 转义 | ❌ |
| Shell 脚本 | bash / bat 语法 | ❌ | ✅ | ❌ | ❌ | ❌ 语法复杂 | ❌ |
| Ansible | YAML playbook | ✅ | ✅ | ❌ | ❌ | ❌ YAML 繁琐 | ✅ |
| MCP | JSON-RPC | ❌ | ❌ | ✅ | ❌ | ❌ JSON 转义 | ✅ |
| REST API | HTTP + JSON | ❌ | ❌ | ❌ | ❌ | ❌ 需独立定义 | ❌ |
| gRPC | Protobuf | ❌ | ❌ | ❌ | ❌ | ❌ 编译依赖 | ❌ |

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
| delete | 删除文件或文件夹（回收至 .trash） |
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
| power | 系统电源（锁屏、休眠、关机、重启） |
| knowledge | 知识库管理 |
| task | 任务管理 |
| when | 条件触发执行 |
| fetch | 访问网络接口、网页、下载文件 |
| run | 运行 AIP 指令文件 |
| help | 获取帮助文档 |
| version | 获取 AIP 版本 |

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
at:./demo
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

● 作者

| 项目 | 信息 |
|------|------|
| 作者 | Shi XIngyue |
| GitHub | [@sinmofun](https://github.com/sinmofun) |
| 邮箱 | joe_sen@yeah.net |
| 许可证 | MIT License |

---

● 许可证

MIT License - 详见 [LICENSE](./LICENSE)

Copyright (c) 2026 Shi XIngyue