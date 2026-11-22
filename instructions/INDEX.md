# AIP 指令扩容规划总索引

状态：设计稿 v3（定稿）
基线：./aip-md/PROMPT.md 现有 35 条指令
目标：覆盖更多真实场景，同时守住"参数极简"

## 一、立项判据（全部满足才立）

1. 现有指令加一条 execute 无法稳定跨平台覆盖。
2. 主参数 1 个，从属参数尽量 ≤3 个，值为单行枚举或单行值。
3. 两平台返回同一套 code 与同一套 data 字段。
4. 能说出"哪个真实场景缺它就做不了"。
5. 与现有指令参数表重合过半者，合并而非并列。

## 二、定稿清单 13 条（全部立项通过）

### P0 刚需 7 条
| 指令 | 一句话 | 族 |
|------|--------|----|
| struct | 结构化数据取值写入，json/yaml/csv/toml 合一 | data |
| hash | 摘要校验，发布比对与去重 | data |
| diff | 文本与目录比对，Windows 无 diff 的补偿 | data |
| wait | 条件等待，once 等一次 watch 持续监听 | ops |
| sysinfo | 资源快照，含端口占用 | sys |
| netcheck | 连通性诊断，ping/tcp/dns/http/cert 五模式 | net |
| logq | 日志定向查询，按级别/时间/关键字/行数过滤 | ops |

### P1 场景 4 条
| 指令 | 一句话 | 族 |
|------|--------|----|
| process | 进程观测与终止，补 daemon 空白 | sys |
| schedule | 进程内轻量定时，不做持久化 | ops |
| template | 模板渲染，只做 {{key}} | ops |
| notify | 结果推送，仅 webhook | ops |

### P2 扩展 2 条
| 指令 | 一句话 | 族 |
|------|--------|----|
| dbq | 数据库查询，仅 SQLite 只读 | ops |
| clock | 时间获取与换算，跨平台统一 date | sys |

## 三、合并与不立项

### 合并 3 条 → struct
- ins-json.md、ins-yaml.md、ins-csv.md 已合并为 ins-struct.md。
- 判据：参数表完全同构，拆开让 PROMPT 篇幅放大四倍，语义却重复。

### 不立项 9 条
| 指令 | 处理方式 | 理由 |
|------|---------|------|
| env | 改为 execute/terminal 增加 env 参数 | 独立指令污染长驻进程环境 |
| secret | 改为 execute env 从文件注入 | 加密存储是重工程，密码进指令文本违背安全目标 |
| record | 归引擎审计能力 | 不是指令，协议层加会让每条指令背录制负担 |
| sign | 不做 | hash 已覆盖校验，非对称签名留给外部工具 |
| lock | 不做 | 引擎串行执行，单进程无并发写冲突 |
| service | 不做 | systemd 与 sc 参数结构差异过大，回执无法归一 |
| parallel | 不做 | 引擎本就串行，并行引入竞态风险 |
| retry | 不做 | 协议已规定同方法最多重试 3 次，when + timeout 可组合 |
| watch | 并入 wait 的 mode | 等一次与持续监听是同一语义的两种模式 |

## 四、命名空间规划

四族归属：
- data：struct、hash、diff
- sys：sysinfo、process、clock
- net：netcheck
- ops：wait、schedule、logq、template、notify、dbq

推进两步，不激进：
第一步（当前）：文档与索引按族组织，注册仍扁平，完全兼容现有调用。
第二步（引擎支持后）：新增指令同时接受 族.指令#id 与 指令#id 两种写法，旧指令不改名。命名空间只做组织与可读性，不引入新协议元素。

## 五、场景组合自检

每个真实场景至少被 2~3 条指令组合覆盖，否则说明切分有问题。

- 发布流水线 = struct 读版本 + hash 校验 + execute 部署 + notify 通知
- 异常排查 = logq 过滤 + sysinfo 看资源 + netcheck 探连通 + process 查进程
- 配置变更 = struct 读旧值 + template 渲染 + diff 比对
- 定时备份 = schedule 触发 + execute 打包 + hash 校验 + notify 送达

四种场景均无"缺一条就做不了"的情况，粒度合适。

## 六、数量结论

现有 35 条 + 新增 13 条 = 48 条。仍在模型单轮可完整承载范围内。上限建议 55 条：MODEL_COMPATIBILITY 已写明指令说明不遗漏是前提，说明越长遗漏风险越高，所以少而准优于多而全。

## 七、每条文档固定七段

一句话定义、痛点场景、语法与参数表、正例反例、回执样例、跨平台、边界与立项结论。
## 八、组合场景验证

已新增 usage-scenarios.md，用四个真实场景验证 13 条指令的衔接：

| 场景 | 涉及指令 | 结论 |
|------|---------|------|
| 发布流水线 | struct、hash、execute、notify | 串通，notify 不做变量插值 |
| 异常排查 | logq、sysinfo、netcheck、process | 串通，四条无依赖可同轮输出 |
| 配置变更 | struct、template、diff | 串通，不自动覆盖，人工确认后 write |
| 定时备份 | schedule、execute、hash、notify | 串通，多步流程用 run 触发 |

四个场景均无"缺一条做不了"的情况，13 条粒度合适。

## 九、文档清单

- INDEX.md 本索引
- ins-struct.md、ins-hash.md、ins-diff.md、ins-wait.md、ins-sysinfo.md、ins-netcheck.md、ins-logq.md 七条 P0
- ins-process.md、ins-schedule.md、ins-template.md、ins-notify.md 四条 P1
- ins-dbq.md、ins-clock.md 两条 P2
- ins-json.md、ins-yaml.md、ins-csv.md 三条已合并
- ins-env.md 一条不立项
- usage-scenarios.md 组合场景验证
## 十、协议层文档（./aip-md 根目录）

- NAMESPACE-SPEC.md 设备命名空间规范，承接无限设备，核心不膨胀
- SCENARIO-MAP.md 生活场景全景地图，十大门类加电脑手机专项
- instructions/GAP-ANALYSIS.md 六场推演缺口汇总与定案

所有新增指令与设备命名空间均为设计阶段，未实现。已实现与未实现必须在文档中标注清楚。
## 十一、能力边界（顶层约束）

BOUNDARIES.md 已定案，位于 ./aip-md 根目录，作为所有扩展的顶层约束。

三条边界：
一、AIP 不是 ETL 工具：dbq 只读，写入归应用层。
二、AIP 不是批量编排工具：from 参数解决百条以内，超过交 run 加脚本。
三、AIP 不是脚本语言：不加循环、变量、表达式。

摘要已同步进 README.md 与 PROMPT.md 的显眼位置，让模型与人都能第一眼看到。

新增提案先问：能不能落到 L2 设备命名空间或 L3 场景配方？能，就不动 L1 核心指令集。