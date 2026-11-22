# logq —— 日志定向查询

状态：P0 立项通过

## 一句话定义
在日志文件中按级别、时间范围、关键字、行数过滤，返回匹配行。

## 痛点场景
logs 按小时切割，排查只能整文件 read，容易截断且浪费上下文。需要一条指令直接拿到 error 级别的最近若干行。

## 语法与参数
logq#id:./logs/aip.log
level:error
keyword:timeout
range:2026-11-01T00:00,2026-11-01T12:00
limit:50

- 主参数：日志文件路径，可多行批量
- level：可选，日志级别
- keyword：可选，关键字或正则
- range：可选，时间范围 start,end，格式固定为 RFC3339（如 2026-11-01T00:00:00+08:00），与 clock 默认输出对齐，不得使用其他格式
- limit：可选，最大行数，默认 100

## 正例
logq#l1:./logs/aip.log
level:error
limit:20

logq#l2:./logs/aip.log
keyword:timeout

## 反例
logq#l3:./none.log（返回 42）
logq#l4:./logs/aip.log
limit:abc（非法，返回 43）

## 回执样例
cmd:logq
id:l1
code:20
data@Lq5Kp7:
2026-11-01 10:00:00 error ...
Lq5Kp7

## 多文件模式
主参数为多行 sentry 时，每条结果前加 `file:<路径>` 前缀，结果按时间戳升序排列。单文件模式不加前缀。

## 跨平台
纯 Go 实现。

## 边界与结论
不做日志聚合，不做多文件合并排序。range 为可选第四参数，其余三个参数封顶。立项通过。