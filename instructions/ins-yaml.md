# yaml —— 已合并（原设计保留供追溯）

状态：已合并进 ins-struct.md，不单独立项
合并理由：同 ins-json.md

---

## 原设计（存档）

### 一句话定义
与 json 同构，针对 YAML 文件。

### 语法
yaml#id:./config/app.yaml
query:workspace

- 参数与 json 完全一致

### 正例
yaml#y1:./config/app.yaml
query:max_limit

### 反例
yaml#y2:./a.txt（非 YAML，解析失败，返回 52）

### 去向
并入 struct，format 缺省按 .yaml/.yml 后缀自动判定。