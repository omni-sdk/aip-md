# 更新说明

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