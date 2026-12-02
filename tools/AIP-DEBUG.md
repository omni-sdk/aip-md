# AIP Debug — 指令快速识别工具

## 用途

`aip-debug.html` 是一个浏览器端单文件工具，用于快速识别、校验和调试 AIP 指令，不依赖后端服务，直接打开即可使用。

![AIP Debug 使用截图](../screenshot/729fa1f6-84ce-44c2-920e-48cf0c800e2e.png)

## 功能

- 粘贴 AIP 指令文本，逐行识别指令头、参数、sentry 哨兵块
- 高亮显示指令结构，快速定位格式错误
- 校验 id 唯一性、sentry 成对匹配、参数格式
- 辅助排查“指令未被解析器执行”的常见原因

## 使用方式

1. 用浏览器打开 `tools/aip-debug.html`
2. 将待检查的 AIP 指令粘贴到输入区
3. 查看识别结果与高亮标注，按提示修正格式

## 相关文档

- [AIP 规则与指令说明](../README.md)
- [AIP 深度解析](../aip_deep_dive.md)