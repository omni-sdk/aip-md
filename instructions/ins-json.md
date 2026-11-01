# json —— 已合并（原设计保留供追溯）

状态：已合并进 ins-struct.md，不单独立项
合并理由：参数表与 yaml/csv 完全同构，拆开使 PROMPT 篇幅放大四倍，语义重复

---

## 原设计（存档）

### 一句话定义
按路径读取或写入 JSON 文件的字段。

### 语法
json#id:./config.json
query:a.b[0].c
set:value
path:./config.json

- 主参数：JSON 文件路径，或留空配合 text 接子指令结果
- query：可选，取值路径，支持点号与数组下标
- set：可选，写入值，配合 query 定位
- path：可选，主参数为空时指定文件

### 正例
json#j1:./config.json
query:server.port

### 反例
json#j3:./config.json（缺 query，返回 43）
json#j4:./a.json
query:server..port（路径非法，返回 43）

### 边界
不做 schema 校验，不做完整 JSONPath，只做点号与下标。

### 去向
全部语义并入 struct，format 缺省按 .json 后缀自动判定，参数完全一致。