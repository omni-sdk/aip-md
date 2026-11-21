# 如何使用 LEP？

## 问题

我该如何开始使用 LEP？

---

## 解答

### 一、准备提示词

将 [PROMPT.md](../PROMPT.md) 的内容完整复制到大模型的系统提示（system prompt）中。提示词包含环境说明、输出规约、指令语法、id 与 sentry 规则、状态码说明以及全部指令的参数定义，模型读完后即可稳定生成合规的 LEP 指令。

### 二、启动 LEP 引擎

LEP 引擎以 WebSocket 服务形态运行（lep_ws.exe），对外提供指令服务。引擎负责解析、预检、执行，并把结果以 LEP 数据格式回传。

### 三、发送指令并读取回执

AI 生成指令 → 发送至引擎 → 引擎执行 → 回执返回 → AI 评估回执 → 决定下一步。每一轮必须等待回执，未收到回执前不得下发新指令。

---

## 完整示例

用户：帮我在桌面上创建一个名为 photos 的文件夹。

AI 生成 LEP 指令：

```
make#c1:./photos/
```

引擎返回：

```
cmd:make
id:c1
code:20
text:success
data:./photos/
```

其中 code 为 20 表示成功；若是 42 表示路径不存在，40~49 表示调用方问题，50~59 表示运行时异常。

---

## 更多示例

创建文件并写入内容：

```
make#c2:./photos/index.txt
text@t1:
hello lep
t1
```

执行系统命令：

```
execute#t2:go build -o app
cwd:./demo
timeout:60s
```

批量无依赖指令可在同一轮输出，由引擎串行执行：

```
make#c3:./logs/
list#c4:./
```

---

## 查询指令用法

任意指令名后加 `?` 即可查询该指令的内置使用说明，不需要额外查文档：

```
make#q1?
fetch#q2?
```

返回该指令的参数说明与示例；指令未提供内置说明时返回降级提示；指令名不存在返回 code 41。

---

## 常见问题

1. 指令没有执行：确认指令独占一行、结构完整，且带有合法 id（4~32 位字母数字-_）。
2. 多行内容被截断：多行参数必须用成对 sentry 包裹，sentry 长度 6~32 位且全局不重复。
3. 回执 code 为 21：内容被截断，按回执中的 read 与 total 字段分段补读。
4. 回执 code 为 40/43：检查参数格式、路径与取值是否合法。
5. 回执 code 为 50：执行超时，可调整 timeout 参数或改用异步 async:true。

---

## 相关文档

- [PROMPT.md](../PROMPT.md)：提示词全文
- [LEP 是什么？](./question-what-is-atp.md)
- [为什么不用 JSON？](./question-why-not-json.md)
- [如何保证安全？](./question-security.md)
- [如何扩展自定义指令？](./question-extend.md)