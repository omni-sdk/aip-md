# process —— 进程观测与终止

状态：P1 立项通过

## 一句话定义
列出、查找、终止进程，返回统一字段。

## 痛点场景
daemon 只管理自己启动的进程。外部进程现在只能 execute 调 tasklist/kill 或 ps/kill，字段与退出码两平台不一致，模型要分别适配。

## 语法与参数
process#id:find
name:nginx
pid:1234

- 主参数：list/find/kill
- name：可选，进程名，find 与 kill 可用
- pid：可选，进程号，kill 必填其一

## 正例
process#p1:find
name:nginx

process#p2:kill
pid:1234

## 反例
process#p3:kill（既无 pid 也无 name，返回 43）
process#p4:find
name:（空值，返回 43）

## 回执样例
cmd:process
id:p1
code:20
data@Pr3Kp9:
pid:1234
name:nginx
cpu:0.3
mem:1.2
Pr3Kp9

## 跨平台
两平台分别探测，字段统一为 pid/name/cpu/mem/start。

## 边界与结论
不做进程树可视化，不做资源限制设置，不做守护重启。立项通过。