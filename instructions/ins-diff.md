# diff —— 文本与目录比对

状态：P0 立项通过

## 一句话定义
比对两个文件或两个目录，返回差异摘要。

## 痛点场景
配置改动前后核对、版本差异、部署后文件核对。Windows 默认无 diff，Linux 的 diff 输出格式与退出码又需额外解析。

## 语法与参数
diff#id:./a.txt
to:./b.txt
mode:text
context:3

- 主参数：左路径
- to：右路径
- mode：可选 text/dir，默认 text
- context：可选，差异上下文行数，默认 3

## 正例
diff#d1:./a.txt
to:./b.txt

diff#d2:./dir1
to:./dir2
mode:dir

## 反例
diff#d3:./a.txt（缺 to，返回 43）
diff#d4:./no1
to:./no2（路径不存在，返回 42）

## 回执样例
cmd:diff
id:d1
code:20
data@Df9Lp3:
+ added line
- removed line
Df9Lp3

## 跨平台
纯 Go 实现，两平台一致。

## 边界与结论
不做三方合并，不做二进制比对，dir 模式只报增删改文件名不报内容差异。立项通过。