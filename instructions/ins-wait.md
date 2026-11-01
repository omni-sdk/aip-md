# wait —— 条件等待

状态：P0 立项通过

## 一句话定义
等待文件、端口、进程或时长条件满足，once 等一次，watch 持续监听。

## 痛点场景
execute async 之后等构建产物出现、等服务端口起来、等文件改动后热重载。现在模型只能空转猜，既耗 token 又不准。

## 语法与参数
wait#id:file
target:./build/app.exe
timeout:120s
interval:2s
mode:once

- 主参数：条件类型 file/port/process/duration
- target：目标，file 为路径，port 为 host:port，process 为进程名，duration 为时长
- timeout：上限，默认 30s
- interval：轮询间隔，默认 2s
- mode：可选 once/watch，默认 once
- direction：可选 up/down，仅 port 模式，默认 up。up 等端口可连接，down 等端口不可连接（重启前等端口释放）

## 正例
wait#w1:file
target:./build/app.exe
timeout:120s

wait#w2:port
target:127.0.0.1:8080

## 反例
wait#w3:unknown（类型非法，返回 43）
wait#w4:file（缺 target，返回 43）

## 回执样例
cmd:wait
id:w1
code:50
text:timeout

## 跨平台
file/duration 两平台一致；port/process 平台探测不同但字段统一。

## 边界与结论
不做多条件组合，组合交给 when。watch 模式返回首个变更事件后结束，不常驻。立项通过。