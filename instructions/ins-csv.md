# csv —— 已合并（原设计保留供追溯）

状态：已合并进 ins-struct.md，不单独立项
合并理由：列筛选可由 struct 的 query 按列名表达

---

## 原设计（存档）

### 一句话定义
按列名筛选 CSV，返回行数据。

### 语法
csv#id:./data.csv
query:name,age
limit:20
header:true

- 主参数：CSV 路径
- query：可选，列名列表
- limit：可选，行数上限
- header：可选，是否有表头

### 正例
csv#c1:./data.csv
query:name,age
limit:10

### 反例
csv#c2:./no.csv（返回 42）

### 边界
不做写入，不做多表关联。

### 去向
并入 struct。format 缺省按 .csv 后缀判定。列筛选语义由 struct 补充定义：query 返回数组长度用 .length，按索引取单行用 [N]。