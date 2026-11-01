# hash —— 摘要校验

状态：P0 立项通过

## 一句话定义
计算文件或目录的摘要，用于校验、去重、发布比对。

## 痛点场景
发布前比对 aip_ws.exe、批量去重、完整性校验。现在只能 execute 调 certutil 或 sha256sum，两平台命令与输出格式不同，回执难归一。aip 自身发布就依赖 SHA256。

## 语法与参数
hash#id:path
algo:sha256
recurse:false

- 主参数：文件或目录路径，可多行批量
- algo：可选，md5/sha1/sha256，默认 sha256
- recurse：可选，目录是否递归

## 正例
hash#h1:./aip_ws.exe

hash#h2:./src
algo:md5
recurse:true

## 反例
hash#h3:./not_exist（返回 42）
hash#h4:./a.txt
algo:sha512（未支持，返回 43）

## 回执样例
cmd:hash
id:h1
code:20
data@Hk2Pq8:
<hex>
Hk2Pq8

## 跨平台
纯 Go 标准库 crypto，两平台一致。

## 边界与结论
不做 HMAC，不做签名，不做目录树合并哈希，逐文件返回。立项通过。