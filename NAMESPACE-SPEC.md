# 设备命名空间规范

状态：设计阶段，未实现
定位：承接生活场景中无限多的设备控制，核心指令集不因此膨胀

---

## 一、为什么需要设备命名空间

核心指令集只描述"怎么操作"（读、写、算、等、测），不描述"操作什么业务对象"。
设备是无限增长的：灯、空调、车、手机、电视、门锁、摄像头、打印机、传感器、医疗设备、工业 PLC……
若每个设备都进核心指令集，PROMPT.md 会无限膨胀，模型生成准确率随之崩掉。

解法：设备指令不注册到核心，而以命名空间形式由设备端实现，引擎只做路由与回执归一。

---

## 二、命令格式

设备指令遵循与核心指令相同的语法，命令名带点号表示命名空间：

```
设备名.动作#id:主参数
设备名.设备实例.动作#id:主参数
```

示例：
```
light#l1:ON
light.living#l2:ON
ac.bedroom#a1:ON
mode:cool
temp:26
car.engine#c1:status
phone#p1:backup
```

规则：
- 设备名：小写字母与数字，不带点
- 设备实例：可选，同一类设备的多个实例，如 living、bedroom、car1
- 动作：大写为主（ON/OFF/OPEN/STATUS），与设备协议对齐；也可小写（status/backup）
- id 与 sentry 规则与核心指令完全一致

---

## 三、注册机制

设备命名空间由实现方注册，不进核心注册表：

```
engine.RegisterNamespace("light", lightHandler)
engine.RegisterNamespace("car", carHandler)
```

引擎收到 `light#l1:ON` 时，按点号前段路由到对应 handler；无 handler 则返回 41（指令未注册）。

未实现任何命名空间时，引擎行为与现在完全一致，零影响。

---

## 四、回执字段

设备命名空间必须返回与核心指令相同的结果结构：

```
cmd:light.living
id:l2
code:20
text:success
data:ON
```

强制约定：
- cmd 回填完整命令名，含命名空间
- code 复用核心状态码体系：20 成功、40 参数错、41 未注册、42 设备不存在、44 权限、50 超时、52 设备执行失败、55 网络不通、56 会话异常
- data 为设备端返回的归一化结果，字段由设备类型规范定义

---

## 五、设备类型规范（按需扩展）

每个设备类型应有一份规范，定义动作集与参数字段。规范不占 PROMPT 篇幅，按需加载。

### 已规划的设备类型（设计阶段，未实现）

| 命名空间 | 动作示例 | 关键参数 |
|---------|---------|---------|
| light | ON/OFF/TOGGLE/SET | bright、color |
| ac | ON/OFF/SET | mode、temp、fan |
| curtain | OPEN/CLOSE/SET | percent |
| lock | LOCK/UNLOCK/STATUS | — |
| camera | SNAP/RECORD/STREAM | duration、quality |
| sensor | READ | type（temp/humi/pm25） |
| tv | ON/OFF/PLAY/INPUT | source、volume |
| printer | PRINT/STATUS/CANCEL | file、copies |
| car | STATUS/READ/DIAG/LOCK | module（engine/battery/tire） |
| phone | STATUS/BACKUP/RESTORE/LOCATE | target |
| medical | READ/ALERT | type（bp/hr/spo2） |
| plc | READ/WRITE/RUN/STOP | addr、value |

这份表可无限扩，每加一行不影响核心指令。

---

## 六、安全边界

设备命名空间天然涉及物理世界，风险高于文件操作。三条硬约束：

一、权限隔离。命名空间注册时声明所需权限等级，引擎按 workspace 与白名单校验。未授权返回 44。

二、危险动作二次确认。shutdown、unlock、open_door、power_off 这类动作，引擎要求 id 前缀带 confirm（如 `lock.door#confirm_l1:UNLOCK`），否则返回 45 拦截。具体机制待讨论。

三、审计留痕。设备指令全部落日志，含命名空间、实例、动作、id、时间、回执码。这是可回放可追溯的基础。

---

## 七、与核心指令的关系

| 维度 | 核心指令 | 设备命名空间 |
|------|---------|-------------|
| 数量 | 收敛，封顶约 50 条 | 开放，无限 |
| 注册 | 引擎内置 | 实现方注册 |
| 实现 | Go 代码 | 设备网关、家庭中枢、车机、手机 App |
| 进 PROMPT | 是，全量 | 否，按需加载规范 |
| 回执结构 | 统一 | 统一，复用状态码 |
| 安全 | workspace 沙盒 | 权限 + 二次确认 + 审计 |

一句话：核心管"怎么动"，命名空间管"动什么"。二者共用同一套语法、id、sentry、状态码，不引入任何新协议元素。

---

## 八、设计阶段声明

本文档为设计阶段产物，引擎侧未实现 namespace 路由。
在实现之前：
- 设备指令不会被引擎执行，输出后返回 41
- 核心 13 条新指令同样处于设计阶段，未实现

落地顺序建议：先实现核心 13 条（有真实引擎价值），再实现 namespace 路由（需设备端配合）。