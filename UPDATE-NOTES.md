# 更新说明

## 2026-11-05 — v1.6.0

### 一、新增 ASSESSMENT.md

第三方中立评估文档，按“已取得回执验证 / 文档自述 / 本轮未验证”三类证据分开记录。

- 已回执验证的限制：workspace 未强制限制、id 未强制去重、网络故障未使用 55 码、并发写同一文件存在丢失、Windows 下 sleep 不可用、编码需显式指定、截断续读可用、异步回执存在但生命周期未完整验证。
- 仍未验证项：43/44/45 触发条件、55/56 故障码、异步完整链路、跨平台与 Big5 编码、多客户端并发语义。

### 二、新增 USE-AIP.md

面向 LLM 的入门文档，目标为“读完就想用”：职责单一、零转义、单行优先、回执驱动、最短上手路径、语法速览、常用指令、与 JSON Function Calling 对比、边界、接入、自检清单。

### 三、README 增加入口

- USE-AIP.md 入口。
- 多语言引擎链接：aip-nodejs、aip-python、aip-cpp、aip-java，源码托管于 AtomGit omni-kit。

### 四、ASSESSMENT 结论清理

删除结论中的冗余短语与未验证项列表，第五节改写为 5.1 已回执验证与 5.2 仍未验证。

## 2026-11-01

### 一、核心指令扩容规划（13 条）

在 instructions/ 下新增 13 条指令的设计文档，全部标注设计阶段、未实现：

P0 七条：struct、hash、diff、wait、sysinfo、netcheck、logq
P1 四条：process、schedule、template、notify
P2 两条：dbq、clock

合并 3 条进 struct：json、yaml、csv（原设计保留存档）。
不立项 9 条：env（转 execute 参数）、secret、record、sign、lock、service、parallel、retry、watch（并入 wait）。

详见 instructions/INDEX.md。

### 二、协议层三份文档

- BOUNDARIES.md：能力边界宪法，三条边界（不是 ETL、不是批量编排、不是脚本语言）
- NAMESPACE-SPEC.md：设备命名空间规范，承接无限设备，核心不膨胀
- SCENARIO-MAP.md：生活场景全景，十大门类加电脑手机专项

### 三、六场深度推演与缺口定案

deep-scenario-01~06.md：部署、排查、数据管道、批量、定时运维、跨机远程。
GAP-ANALYSIS.md：11 个缺口分三类，G1~G8 已修，G9、G10、G11 已定案。

G10 经实测结案：execute 执行 exit 1 返回 code 52，text 带退出状态与日志路径，语义明确。

### 四、参数更正：at → cwd

引擎实际参数为 cwd，原文档中部分示例写作 at，已全量更正。

影响文件：
- PROMPT.md：execute、terminal、daemon 的参数说明与示例，共八处
- README.md、README_EN.md：示例各一处
- scenes/：多份场景文档
- roles/：多份角色文档
- questions/：一份问答
- instructions/：三份深度推演与组合验证

PROMPT.backup.md 为历史备份，保留原样不改。

### 五、边界摘要同步

README.md 与 PROMPT.md 的显眼位置已加入三条能力边界摘要，让模型与人都能第一眼看到。

---

以上变更全部位于 ./aip-md，未触碰 ./aip 引擎仓库。所有新增指令与设备命名空间均为设计阶段，未实现。
## 2026-11-01 补充

### 新旧指令分隔标注

PROMPT.md 与 README.md 中，规划指令与现有指令之间增加分隔线与显式声明，标明"设计阶段，引擎未注册，输出后返回 41"，避免新旧混淆。

涉及文件：PROMPT.md、README.md。
## 2026-12-08 — v2.0.0

### 一、指令改名（破坏性变更）

- `execute` 指令更名为 `run`。
- 原 `run` 指令更名为 `start`。
- 旧写法 `execute#id:...` 与旧 `run#id:...`（运行指令文件语义）不再可用，需按新名称改写。

### 二、参数改名（破坏性变更）

- `run`（原 execute）的工作目录参数由 `cwd` 更名为 `at`。
- `terminal`、`daemon`、`search`、`ftp` 的 `cwd` 参数保持不变。

### 三、文档同步

- PROMPT.md、AIDE.md、README.md、README_EN.md、USE-AIP.md、SCENARIO-MAP.md、questions/、scenes/ 中现行可执行示例已同步新名称与参数。
- 历史记录类文档（instructions/、ASSESSMENT.md、TEST_REPORT.md、AIP深度解析.md、aip_deep_dive.md、PROMPT.backup.md）保留原貌，其中出现的 execute 为当时事实记录。
- 注：TEST_REPORT.md 与本文档早期条目曾记载"参数统一为 cwd，at 已弃用"；自 v2.0.0 起，run 指令的工作目录参数重新采用 at，其余指令仍为 cwd。
## 2026-12-08 — v2.1.0

### 一、历史清理（安全）

- 移除历史提交中的 `tmp_cpp.txt`、`tmp_node.txt`、`tmp_py.txt`，这三个文件曾包含各仓库 `git remote -v` 输出，其中有明文访问令牌。
- 已对三个远端强制推送重写后的历史。此前克隆过本仓库的副本仍可能保留旧对象，建议重新 clone。
- 该令牌应视为已泄露，请到代码托管平台吊销并更换。

### 二、新增 .gitignore

- 忽略 `tmp_*.txt`、`tmp/`、`backup-*.git/`，防止临时输出与本地备份被误提交。