# sysinfo —— 资源快照

状态：P0 立项通过

## 一句话定义
返回 CPU、内存、磁盘、负载、端口占用的统一字段快照。

## 痛点场景
排查卡顿看 cpu/mem/disk、查端口被谁占用。现在靠 execute 调 top/df/wmic/netstat，平台不同、字段不同、解析不稳。

## 语法与参数
sysinfo#id:cpu
target:8080

- 主参数：cpu/mem/disk/load/port/all
- target：可选，主参数为 port 时指定端口号

## 正例
sysinfo#i1:all

sysinfo#i2:port
target:8080

## 反例
sysinfo#i3:gpu（未支持，返回 43）
sysinfo#i4:port（缺 target，返回 43）

## 回执样例
cmd:sysinfo
id:i1
code:20
data@Si8Kp2:
cpu_usage:12.5
mem_total:16384
mem_used:9312
disk_used:62
Si8Kp2

## port 模式回执字段
port:8080
pid:1234
name:lep_ws
state:LISTEN

## 跨平台
字段名统一，取值来自各自平台 API。port 模式必须返回占用进程的 pid 与名称，补上进程与端口的关联。

## 边界与结论
不做历史曲线，不做阈值告警，告警交给 when。port 只查单端口。立项通过。
## 使用建议

- sysinfo:all 输出字段较多，可能触发截断。排查时建议按需查单项（cpu、mem、disk、load 之一），不要一次取 all。
- port 模式每次只查一个端口，多端口排查分多次调用。