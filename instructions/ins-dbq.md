# dbq —— 数据库查询

状态：P2 立项通过（仅 SQLite）

## 一句话定义
对 SQLite 单文件执行查询，返回行数据。

## 痛点场景
本地工具与小型服务常用 SQLite 存数据。现在只能 execute 调 sqlite3，Windows 默认不预装，回执格式也不统一。

## 语法与参数
dbq#id:SELECT * FROM t LIMIT 5
dsn:./data.db

- 主参数：SQL 语句
- dsn：SQLite 文件路径
- limit：可选，结果行数上限，默认 100

## 正例
dbq#q1:SELECT count(*) FROM logs
dsn:./data.db

dbq#q2:SELECT id,name FROM user LIMIT 10
dsn:./data.db

## 反例
dbq#q3:（空 SQL，返回 43）
dbq#q4:SELECT 1
dsn:./no.db（文件不存在，返回 42）

## 回执样例
cmd:dbq
id:q1
code:20
data@Dq7Kp2:
count:1280
Dq7Kp2

## 跨平台
纯 Go 的 SQLite 实现，两平台一致。

## 边界与结论
只支持 SQLite 单文件。不做 MySQL/PG，方言差异大、密码进指令文本、回执难归一。禁止写操作，仅 SELECT。立项通过。