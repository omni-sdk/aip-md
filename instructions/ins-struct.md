# struct —— 结构化数据取值与写入

状态：P0 立项通过

## 一句话定义
按路径读取或写入结构化数据文件的字段，一条覆盖 json/yaml/csv/toml。

## 痛点场景
读 config/app.yaml 的 max_limit、读 API 回执的字段、改配置写回。现在只能整文件 read 再由模型解析，文件一长就截断，字段定位易错。execute 拼 jq 在 Windows 不可用。

## 语法与参数
struct#id:path
query:a.b[0].c
set:value
format:json

- 主参数：文件路径，或留空配合 text 接收子指令结果
- query：可选，取值路径，支持点号与数组下标；支持 .length 取数组长度，如 items.length；支持按下标取单项，如 items[0]
- set：可选，写入值，需配合 query 定位
- format：可选，json/yaml/csv/toml，缺省按文件后缀判定
- path：可选，主参数为空时指定文件

## 正例
struct#s1:./config/app.yaml
query:max_limit

struct#s2:./data.json
query:items[2].name

## 反例
struct#s3:./config.yaml（缺 query 与 set，语义不明，返回 43）
struct#s4:./a.json
query:server..port（路径非法，返回 43）

## 回执样例
cmd:struct
id:s1
code:20
text:success
data:28000

## 跨平台
纯 Go 标准库与轻量解析，两平台一致。

## 边界与结论
不做 schema 校验，不做完整 JSONPath，只支持点号与下标。不写 CSV 的多行结构。立项通过。