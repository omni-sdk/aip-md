# clock —— 时间获取与换算

状态：P2 立项通过

## 一句话定义
获取当前时间、按格式输出、按偏移换算。

## 痛点场景
Windows 与 Linux 的 date 命令参数完全不同，格式化与加减偏移的写法差异大，AI 生成易错。

## 语法与参数
clock#id:
clock#id:
format:2006-01-02
add:-24h

- 主参数：留空取当前时间，或传基准时间
- format：可选，输出格式
- add：可选，偏移，如 -24h、+30m

## 正例
clock#c1:

clock#c2:
format:2006-01-02 15:04:05
add:-24h

## 反例
clock#c3:
add:abc（非法偏移，返回 43）
clock#c4:
format:（空格式，返回 43）

## 回执样例
cmd:clock
id:c1
code:20
data:2026-11-01T18:30:00+08:00

## 跨平台
Go time 包，两平台一致。

## 边界与结论
不做时区转换表，不做 cron 解析，不做日历计算。format 缺省为 RFC3339。立项通过。