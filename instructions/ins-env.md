# env —— 不立项（原设计保留供追溯）

状态：不立项，改为 execute 与 terminal 的参数扩展提案

---

## 不立项理由
独立 env 指令只能改长驻引擎进程的环境，一改影响后续所有指令，风险大且难回滚。改为 execute 与 terminal 增加 env 参数（多行 sentry，key=value），作用域随命令生命周期结束而消失，更安全。

---

## 原设计（存档）

### 一句话定义
查看、设置进程环境变量。

### 语法
env#id:
env#id:set
key:APP_ENV
value:prod

- 主参数：留空查全部，set 设置
- key/value：设置时使用
- unset：可选，删除

### 正例
env#e1:
env#e2:set
key:APP_ENV
value:prod

### 反例
env#e3:set（缺 key，返回 43）

### 边界
只影响引擎进程，不持久化。

---

## 替代方案（提案）

给 execute 与 terminal 增加 env 参数：

execute#x1:./run.sh
env@sentry:
APP_ENV=prod
PORT=8080
sentry

作用域限于该次执行，随命令结束消失。此提案待引擎侧评估，尚未实现。