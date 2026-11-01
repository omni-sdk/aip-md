# netcheck —— 连通性诊断

状态：P0 立项通过

## 一句话定义
对主机或 URL 做 ping/tcp/dns/http/cert 检查，返回统一结果。

## 痛点场景
服务连不上，需要依次确认 DNS 是否解析、端口是否通、HTTP 是否可达、证书是否过期。现在靠 execute 调 ping/curl/nslookup，两平台参数与输出完全不同。

## 语法与参数
netcheck#id:example.com
mode:http
port:443
timeout:5s

- 主参数：host 或 URL
- mode：可选 ping/tcp/dns/http/cert，默认 tcp
- port：可选，tcp 模式指定端口
- timeout：可选，默认 5s

## 正例
netcheck#n1:example.com
mode:http

netcheck#n2:10.0.0.5
port:22
mode:tcp

## 反例
netcheck#n3:（空主参数，返回 43）
netcheck#n4:example.com
mode:ftp（未支持，返回 43）

## 回执样例
cmd:netcheck
id:n1
code:20
data@Nc3Lp9:
reachable:true
status_code:200
latency_ms:38
dns_ms:2
connect_ms:12
ttfb_ms:24
Nc3Lp9

## 字段说明
- reachable：是否收到响应，404 也算 true
- status_code：http 模式返回状态码，其余模式为空
- latency_ms：总耗时
- dns_ms/connect_ms/ttfb_ms：分阶段耗时，仅 http 模式，用于定位慢在哪一段

## 跨平台
Go 标准库 net 与 tls 为主，两平台一致。

## 边界与结论
不做 traceroute，不做带宽测速，cert 只报有效期与颁发者。立项通过。