# 深度推演 05：定时运维，每日健康检查与自动重启

目的：反推 schedule、wait、process、netcheck、notify、logq 是否够用于无人值守运维。

---

## 一、原始需求

"每天凌晨三点检查一次服务，挂了就重启，重启后确认起来了，然后发通知；连续两次起不来就告警。"

---

## 二、拆解

1. 每天三点触发
2. 检查服务是否存活
3. 不存活则重启
4. 等待起来
5. 连续失败计数
6. 通知或告警

---

## 三、逐任务推演

### 任务 1：定时触发

```
schedule#s1:cron
cron:0 3 * * *
cmd:run#r1:./healthcheck.cmd
name:daily-check
```

推演：
- cron 表达式够用。
- 关键问题：schedule 是进程内调度，引擎重启后任务丢失。运维场景引擎本身可能重启（升级、崩溃），任务就没了。
- 这是致命弱点：无人值守运维最怕的就是"调度器自己挂了，任务静默消失"。
- 我前面主张不持久化，理由是"持久化是重工程"。但在这个场景下，不持久化意味着运维方案不可靠。
- 折中：schedule 支持从配置文件恢复（引擎启动时读 config 里的 schedules 列表），不做运行期动态持久化。这样引擎重启后任务还在，只是运行中新加的定时会丢。成本可控，可靠性够用。

结论：需改为"配置级持久化"，与纯进程内调度不同。这是对前面结论的修正。

### 任务 2：检查存活

两条路：
```
process#p1:find
name:aip_ws
```
或
```
netcheck#k1:127.0.0.1
port:8081
mode:tcp
```

推演：
- process:find 只看进程在不在，进程在但假死（卡住不响应）查不出。
- netcheck:tcp 只看端口通不通，端口通但返回 500 也查不出。
- 真正的健康检查应该是 http 模式打到 /health，看状态码。这需要 netcheck 返回 status_code，与场景二的结论一致。
- 三个检查粒度：进程在 < 端口通 < 应用健康。运维要的是最细的那个。

结论：健康检查必须用 netcheck:http + status_code。

### 任务 3：重启

```
process#p2:kill
name:aip_ws
```
再
```
execute#b1:./aip_ws.exe
cwd:./aip
async:true
```

推演：
- kill 后立刻 start，可能撞上端口未释放（TIME_WAIT）。需要 kill 后 wait 端口关闭，再 start。
- 这是运维的实际细节：重启不是 kill + start 两条，中间要等端口释放。
- wait 支持 port 条件，但只支持"等通"，不支持"等不通"。这是 wait 的缺口：port 模式应支持 up/down 两个方向。
- 又一个待补字段。

结论：wait:port 需支持 up/down 方向。

### 任务 4：连续失败计数

推演：
- schedule 每天触发一次，计数要在多次触发之间保持。
- LEP 没有跨指令的状态存储。task 指令能存任务状态，但是人工管理用的，不适合自动计数。
- 折中：计数写文件。execute 读文件+1 写回，或 struct 读 json 计数+set 写回。可行但笨。
- 结论：连续失败计数需要状态，LEP 无状态原语。只能靠文件。这是可接受的笨办法，但要在文档写明。

### 任务 5：通知与告警

```
notify#n1:服务异常，已重启
channel:webhook
to:https://example.com/hook
```

推演：
- 可用。但"告警"与"通知"目前是同一个 channel，无法区分紧急程度。运维场景需要分级：普通通知走 webhook，告警走电话或短信。
- notify 的 channel 只有一个，不够。但加 channel 会引入外部依赖（短信网关、电话 API），违背极简。
- 折中：notify 增加 level 参数（info/warn/error），由接收端决定如何处理。指令侧只标注级别，不做投递分级。

结论：notify 增加 level 参数。

---

## 四、组合检查

链路：schedule → run(healthcheck.cmd) → netcheck:http → process:kill → wait:port(down) → execute:start → wait:port(up) → netcheck:http → notify

四个断点：
1. schedule 不持久化，引擎重启任务丢。
2. netcheck 无 status_code，健康检查判不准。
3. wait:port 无 down 方向，重启会撞端口。
4. notify 无 level，告警与通知混在一起。

---

## 五、结论

定时运维是当前 13 条指令最吃力的场景，暴露四个缺口，且其中一个推翻了前面的结论：

一、schedule 必须支持配置级持久化。前面"不做持久化"的结论在此修正：不做运行期动态持久化，但要做配置级恢复。否则运维场景不可靠。

二、netcheck 必须返回 status_code。这是第二个场景就发现的问题，在这里再次确认，优先级应提到 P0。

三、wait:port 必须支持 up/down 方向。第三个场景发现的问题（重启撞端口）在此确认。

四、notify 增加 level 参数，只标注级别不做投递分级。

这四条不是锦上添花，是"无人值守运维能不能用"的判据。尤其第一条，直接影响整个运维方案的可信度。