# schedule —— 进程内轻量定时

状态：P1 立项通过（不做持久化）

## 一句话定义
按固定间隔或 cron 表达式在引擎进程内触发指令，可取消。

## 痛点场景
crontab 与 Windows 计划任务语法完全不同，AI 生成两类命令易错。需要引擎内的轻量定时，用于周期性备份、健康检查。

## 语法与参数
schedule#id:every
every:1h
cmd:execute#x1:./backup.sh
name:backup

- 主参数：cron 或 every
- every：间隔表达，如 30s、10m、1h
- cron：五段 cron 表达式
- cmd：待触发指令，单行或多行 sentry
- name：可选，任务名，用于 cancel

## 正例
schedule#sc1:every
every:1h
cmd:execute#x1:./backup.sh

schedule#sc2:cancel
name:backup

## 反例
schedule#sc3:cron
cron:61 * * * *（非法，返回 43）
schedule#sc4:every（缺 every 与 cmd，返回 43）

## 回执样例
cmd:schedule
id:sc1
code:20
text:success
data:backup

## 跨平台
引擎进程内调度，两平台一致。

## 边界与结论
不做运行期动态持久化：运行中新注册的定时任务重启后丢失。
做配置级持久化：引擎启动时从 config 读取 schedules 列表并恢复，保证升级或崩溃重启后运维任务不静默消失。
不做分布式调度。立项通过。
## 使用建议

- schedule 的 cmd 只接受一条指令。多步流程（如备份后校验再通知）应封装为 .cmd 指令文件，cmd 改为 run#id:./backup.cmd 触发。
- schedule 返回的是注册结果，不是任务执行结果。任务执行回执需通过引擎日志或 notify 送达。