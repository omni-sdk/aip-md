# 新指令组合场景验证

用途：用真实场景把 13 条新指令串成可执行组合，检验指令之间的衔接是否顺畅，参数是否能覆盖实际需求。

每个场景给出完整指令序列与预期回执，指出依赖关系与失败分支。

---

## 场景一：发布流水线

目标：编译后校验产物、部署、通知。验证 struct、hash、execute、notify 四条能否串起。

### 指令序列

```
struct#v1:./go.mod
query:module
```

依赖：拿到模块名后决定产物名。

```
execute#b1:go build -o aip_ws.exe ./server/aip_ws.go
cwd:./aip
timeout:120s
```

依赖：b1 回执 code=20 才继续。

```
hash#h1:./aip/aip_ws.exe
algo:sha256
```

依赖：比对发布包摘要，人工核对或写入版本清单。

```
notify#n1:发布完成
channel:webhook
to:https://example.com/hook
title:LEP 发布
```

### 衔接检查

- v1 的 data 是单行字符串，可直接拼进后续指令的主参数。
- b1 超时返回 50，此时应停止，不执行 h1。
- h1 返回 42 表示产物不存在，说明 b1 实际失败但回执异常，需重查。
- n1 无依赖，可与 h1 同轮输出。

### 发现的问题

notify 无法携带 hash 结果作为消息内容。若需"发布完成，摘要 xxx"，当前设计必须模型先拿到 h1 回执再拼字符串。这是可接受的，但需在文档注明：notify 不做变量插值，插值由模型完成。

---

## 场景二：异常排查

目标：服务连不上，依次查日志、资源、网络、进程。验证 logq、sysinfo、netcheck、process 四条。

### 指令序列

```
logq#l1:./logs/aip.log
level:error
limit:20
```

无依赖，先看最近错误。

```
sysinfo#i1:all
```

无依赖，看资源是否吃紧。

```
netcheck#k1:127.0.0.1
port:8080
mode:tcp
```

无依赖，看端口是否通。

```
process#p1:find
name:aip_ws
```

无依赖，看进程是否活着。

### 衔接检查

四条无依赖，可同轮输出，引擎串行执行，模型一次拿到四个回执，判断更快。

### 发现的问题

sysinfo:all 的输出字段较多，可能触发截断。建议排查时按需查单项（cpu 或 mem），不要一次 all。这一点需写进文档的使用建议。

---

## 场景三：配置变更

目标：改配置前备份、渲染新配置、比对差异。验证 struct、template、diff 三条。

### 指令序列

```
struct#v1:./config/app.yaml
query:max_limit
```

先读旧值。

```
template#t1:./config/app.tpl
to:./config/app.new.yaml
vars@Us7Kp2:
max_limit=30000
mode=multi
Us7Kp2
```

渲染新配置。

```
diff#d1:./config/app.yaml
to:./config/app.new.yaml
context:2
```

比对差异，人工确认后覆盖。

### 衔接检查

- v1 回执可用于判断是否真的需要改（旧值已是 30000 则跳过）。
- t1 输出到新文件，不覆盖原文件，安全。
- d1 只读不写，确认后由人工或 write 覆盖。

### 发现的问题

缺少"确认后覆盖"的原子操作。当前需 diff 回执人工判断后再 write，这是对的——自动化覆盖风险高。但可考虑 template 增加 to 覆盖前备份，列为未来可选，不阻塞。

---

## 场景四：定时备份

目标：每小时打包、校验、通知。验证 schedule、execute、hash、notify 四条。

### 指令序列

```
schedule#s1:every
every:1h
cmd:execute#x1:./backup.sh
name:backup
```

注册定时，立即返回，不阻塞。

触发后执行：

```
execute#x1:./backup.sh
timeout:600s
```

```
hash#h1:./backup/latest.tar.gz
```

```
notify#n1:备份完成
channel:webhook
to:https://example.com/hook
```

### 衔接检查

- schedule 的 cmd 是 execute 单条，实际备份脚本内部再串联，这是合理分层：schedule 只管触发，不管流程。
- 若需备份后自动校验与通知，应把三条写进一个 .cmd 文件，由 run 指令执行，schedule 的 cmd 改为 run。这是更清晰的组合方式。

### 发现的问题

schedule 的 cmd 只能是一条指令，多步流程需借助 run 指令文件。这一点需在 ins-schedule.md 补一句：多步流程请封装为指令文件用 run 触发。已记录，待补。

---

## 结论

四个场景全部可用现有 13 条串起，没有出现"缺一条做不了"的情况。

发现三处需补文档：
一、notify 不做变量插值，插值由模型完成，需写进 ins-notify.md。
二、sysinfo:all 输出较长，排查建议按单项查，需写进 ins-sysinfo.md。
三、schedule 的 cmd 单条，多步流程用 run，需写进 ins-schedule.md。

三处均为使用建议，不涉及参数变更，不影响立项结论。