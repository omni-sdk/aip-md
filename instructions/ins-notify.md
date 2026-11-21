# notify —— 结果推送

状态：P1 立项通过

## 一句话定义
把消息推送到 webhook，把任务结果送出模型侧。

## 痛点场景
say 只回到模型侧，任务完成后人不知道。备份完成、构建失败、异常告警都需要主动送达。

## 语法与参数
notify#id:备份完成
channel:webhook
to:https://example.com/hook
title:LEP

- 主参数：消息内容
- channel：可选，当前仅 webhook
- to：目标地址
- title：可选，标题
- level：可选，info/warn/error，默认 info。仅标注紧急程度，投递分级由接收端决定

## 正例
notify#nt1:备份完成
channel:webhook
to:https://example.com/hook

## 反例
notify#nt2:（空消息，返回 43）
notify#nt3:hi
channel:webhook（缺 to，返回 43）

## 回执样例
cmd:notify
id:nt1
code:20
text:success

## 跨平台
webhook 走 fetch 同源实现，两平台一致。

## 边界与结论
不做短信、邮件、桌面通知，不做模板。desktop 渠道列为未来可选，不阻塞立项。立项通过。
## 使用建议

- notify 不做变量插值。若需在消息中携带其他指令的结果（如摘要值），由模型先取得回执，再拼成完整消息文本，作为主参数传入。
- 消息内容建议控制在单行 200 字以内，超长内容走 webhook 接收端自行处理。