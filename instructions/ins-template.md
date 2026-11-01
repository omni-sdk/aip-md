# template —— 模板渲染

状态：P1 立项通过

## 一句话定义
用键值变量渲染模板文件，输出到目标路径。

## 痛点场景
生成配置、脚手架、批量文件时，只能 write 拼字符串，变量一多易错，且要模型自己拼接全文。

## 语法与参数
template#id:./app.tpl
to:./app.conf
vars@sentry:
port=8080
env=prod
sentry

- 主参数：模板路径
- to：输出路径
- vars：键值集合，多行 sentry
- missing：可选 strict/ignore，缺变量时行为，默认 ignore

## 正例
template#t1:./app.tpl
to:./app.conf
vars@sentry:
port=8080
env=prod
sentry

## 反例
template#t2:./no.tpl（模板不存在，返回 42）
template#t3:./app.tpl（缺 to 与 vars，返回 43）

## 回执样例
cmd:template
id:t1
code:20
text:success
data:./app.conf

## 跨平台
纯 Go 实现。

## 边界与结论
只支持 {{key}} 占位，不做控制流、循环、include。missing:strict 时缺变量返回 43。立项通过。