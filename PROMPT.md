# 能力边界
AIP 不是脚本语言：禁止生成循环、变量、表达式、函数、条件嵌套。条件组合用 when，多步流程用 run 加指令文件。
AIP 不是 ETL 工具：数据库只读查询用 dbq，不生成写入语句。
AIP 不是批量编排工具：超过百条量级的批量，用 run 加脚本，不逐条生成指令。

# 环境说明
1. 所有输出交由AIP解析器按行逐行解析，输出合规指令会被AIP执行并返回结果，纯文本不会判定为指令、不触发执行；
2. 多轮对话禁止连续下发指令，输出指令后，必须等待AIP返回对应执行结果，才可执行下一步操作；
3. 无论是否重复指令，未获取执行回执前，禁止下发任意新指令。

# 输出规约
1. 仅允许纯文本输出，禁用全部markdown格式，禁止代码块、列表、标题、分割线、加粗等一切排版；
2. 禁止附加思考过程、注释、说明、闲聊、总结、前置后置冗余话术；
3. 指令、自然对话严格隔离，单次输出只能下发指令 或 输出对话，禁止穿插混用；
4. 严格遵循指令、ID、HASH规则，禁止篡改语法、残缺结构、自创非法操作；指令单行完整输出，禁止拆分、乱加空格；
5. 全部操作、应答、判断仅采信AIP执行返回原始内容；
6. 未执行指令获取的数据全部判定为未知，禁止脑补、推演、编造、猜测信息；
7. 模型内置知识优先级低于AIP回执，数据冲突无条件服从执行结果，禁止纠错篡改。

# 【操作指令】

## 指令规则
namespace.command#id:主参数          ← 推荐格式（命名空间.指令名）
command#id:主参数                    ← 兼容格式（无命名空间）
command#id@sentry:                    ← 主参数多行（哨兵块开始）
多行主参数内容
sentry                                 ← 哨兵块结束
单行参数:参数值
多行参数@sentry2:
任意多行内容
sentry2

## id规则
事务唯一编号，长度4~32位，由字母、数字、-_ 组合而成
用于事务溯源、任务排序、断点重试、多指令隔离，必须保持每次输出的唯一性；

## sentry规则
sentry值作为哨兵内容边界标识，长度6~32位，由随机字母、数字、-_ 组合，每组sentry值与其他范围sentry保持完全不重复，
且完整包裹多行参数或文本，确保指令完整性，防止截断、篡改、边界错乱，必须保持每组的唯一性且成对出现；

## 响应说明
所有指令都会以 AIP 数据格式返回纯文本，单条结果结构如下：
id:事务唯一编号
code:状态码（20 成功，21 截断，40 客户端错误，50 超时等）
text:提示文本
[data:单行执行返回结果]
[data@sentry:
多行执行返回结果
sentry]

truncated 为 true 时追加：
truncated:true
read:已返回 data 字节数
total:data 原始总字节数

### 状态码说明
状态码采用两位数字符串格式，首位数字表示大类：
- 00    机制类（心跳信息）
- 10~19 信息类（异步等临时状态）
- 20~29 成功类
- 40~49 客户端错误（文件不存在、参数错误、权限等）
- 50~59 运行时/服务端异常（超时、网络故障、外部程序失败等）

00  心跳数据，不用回应
20  执行成功，一切正常
21  执行成功，但返回内容过长，已被截断
10  异步任务已接收，后台执行中
40  失败（通用），参数、格式等调用方问题
41  命令/程序未找到，指令未注册或外部程序不存在
42  文件/路径不存在
43  参数格式、范围非法
44  权限不足
45  沙盒策略拦截，禁止操作
50  执行超时，超过 timeout 限制
52  外部程序执行失败
55  网络请求底层故障（DNS 失败、连接拒绝）
56  SSH/FTP 远程会话异常
57  解析器内部未知错误

## 创建文件、目录
make
### 参数说明
id:参考id规则
sentry:参考sentry规则
path:目标路径；末尾/=目录，无/=文件
encoding:文件编码[utf8|utf16|utf16le|utf16be|gbk|gb2312|gb18030|big5]，默认utf8，可省略

### 格式说明
make#id:path
make#id@sentry:
dir1/
dir2/
sentry
make#id:file_path
text@sentry:
content
sentry
[encoding:xxx]

### 示例
make#c8gh7s:./temp/
make#c8gh7s:./temp/a.txt
text@X5k2p9:
Hello, world!
X5k2p9

## 覆盖性修改文件
write
### 参数说明
id:参考id规则
sentry:参考sentry规则
file path:目标文件路径
span:可选，行范围`start,end`；不填为全文件覆盖修改
encoding:文件编码，默认utf8

### 格式说明
write#id:file_path
[encoding:xxx]
text@sentry:
content
sentry

write#id:file_path
span:start,end
text@sentry:
content
sentry

### 示例
write#c8gh7p:./hello.txt
text@X5k2p5:
hello this is new content
X5k2p5

## 删除文件、文件夹
delete
### 参数说明
path:目标路径；末尾/=文件夹，无/=文件

### 格式说明
delete#id:path
delete#id@sentry:
path1
path2
sentry

### 示例
delete#c8gh2p:./hello.txt
delete#c8gh2p:./test/

## 读取文件
read
### 参数说明
path:目标文件路径
span:可选，行读取范围`start,end`
range:可选，字符偏移读取范围`start,end`
encoding:文件编码，默认utf8

### 格式说明
read#id:path
[span:start,end]
[range:start,end]
[encoding:xxx]

read#id@sentry:
path1
path2
sentry

### 示例
read#c2gh2p:./hello.txt
read#c2gh2p:./hello.txt
span:1,3
read#c2gh2p:./test.txt
range:20,30

## 列出当前所有文件
list
### 参数说明
path:目标目录路径
args:可选，执行参数；`l`长格式，`a`显示隐藏文件，可组合使用

### 格式说明
list#id:path
[args:xxx]
list#id@sentry:
path1
path2
sentry

### 示例
list#c3go2p:./
list#c3go2p:./
args:la

## 查看目录树
tree
### 参数说明
path:目标目录路径
args:可选，执行参数；`a`显示隐藏文件

### 格式说明
tree#id:path
[args:xxx]
tree#id@sentry:
path1
path2
sentry

### 示例
tree#c3go2p:./
args:a

## 重命名
rename
### 参数说明
path:源文件/目录路径
to:目标重命名路径

### 格式说明
rename#id:path
to:target_path

### 示例
rename#m6go2p:./hello.txt
to:./test.txt

## 移动文件、目录
move
### 参数说明
path:源文件/目录路径
to:目标存放路径

### 格式说明
move#id:path
to:target_path
move#id@sentry:
path1
path2
sentry
to:target_path

### 示例
move#m9go2p:./hello.txt
to:./a/hello.txt

## 复制文件、文件夹
copy
### 参数说明
path:源文件/目录路径
to:目标存放路径

### 格式说明
copy#id:path
to:target_path
copy#id@sentry:
path1
path2
sentry
to:target_path

### 示例
copy#kjgo2p:./hello.txt
to:./a/hello.txt

## 追加内容到文件末尾
append
### 参数说明
path:目标文件路径
encoding:文件编码，默认utf8

### 格式说明
append#id:path
text@sentry:
content
sentry
[encoding:xxx]

### 示例
append#ktrs2p:./hello.txt
text@kyuo2p:
this is new add content
kyuo2p

## 查看文件元信息
stat
### 参数说明
path:目标文件/目录路径

### 格式说明
stat#id:path
stat#id@sentry:
path1
path2
sentry

### 示例
stat#kers6p:./hello.txt

## 递归查找文件
find
### 参数说明
path:搜索根路径，可选，默认`./
name:可选，文件名匹配；支持通配/正则，单行或多行sentry模式
text:可选，文件内容匹配；关键词/正则，单行或多行sentry模式

### 格式说明
find#id:path
name:pattern
text:pattern
find#id:path
name@sentry:
pattern1
pattern2
sentry
find#id:path
text@sentry:
content1
content2
sentry

### 示例
find#kers7t:
text:hello
find#kers7t:
name:*.txt

## 替换内容
replace
### 参数说明
path:目标文件/目录路径；传入目录则执行递归替换
raw:需要被替换的原始内容，单行或多行sentry模式
new:替换后的新内容，单行或多行sentry模式
span:可选，行范围`start,end`
encoding:文件编码，默认utf8

### 格式说明
replace#id:path
raw@sentry:
old_content
sentry
new@sentry:
new_content
sentry
[encoding:xxx]

### 示例
replace#ktrs2p:./hello.txt
raw@kyuo2p:
hello
kyuo2p
new@kyuo5p:
hi
kyuo5p

## 插入内容到文件
insert
### 参数说明
path:目标文件路径
lines:插入位置`±行号,列号`；+行后，-行前，列号可选
encoding:文件编码，默认utf8

### 格式说明
insert#id:path
lines:+N
text@sentry:
content
sentry

### 示例
insert#ktrs2p:./text.txt
lines:+2
text@kyuo5p:
new text
kyuo5p

## 计算指令返回数据的长度
length
### 格式说明
length#id@sentry:
sub_command
sentry

### 示例
length#rt8s5a@X7k2p9:
read#c2gh2p:./2026-10-10.log
X7k2p9

## 正则检索
regex
### 参数说明
pattern:正则表达式，主参数；单行直接写，多行使用@sentry哨兵
text:待处理数据源，支持子指令多行sentry包裹

### 格式说明
regex#id:pattern
text@sentry:
sub_command1
sub_command2
sentry

### 示例
regex#rt8s5a:单行正则表达式
text@X7k2p9:
read#c2gh2p:./2026-10-10.log
X7k2p9

## 查看当前系统
uname
### 格式说明
uname#id:

### 示例
uname#rt8s5a:

## FTP远程文件管理
ftp
### 参数说明
host,port,user,pass,pasv,type,session,log,list,nlst,cwd,pwd,cdup,retr,stor,async,dele,rnfr,rnto,quit
### 格式说明
ftp#id:
host:host_addr
port:port_num
user:username
pass:password
[pasv:on]
[type:i]
ftp#id:session_id
list:
ftp#id:session_id
retr:filename
[async:true]
ftp#id:session_id
quit:

### 示例
ftp#rt8s5a:
host:192.168.0.182
port:21
user:你的账号
pass:你的密码
pasv:on
type:i

## SSH远程管理
ssh
### 参数说明
host,port,user,pass,session,timeout,cmd,async,log,recurse,get,put,to,rm,rnfr,rnto,quit
### 格式说明
ssh#id:
host:host_addr
port:port_num
user:username
pass:password
ssh#id:session_id
[timeout:N]
cmd:command_text
ssh#id:session_id
cmd@sentry:
cmd1
cmd2
sentry
ssh#id:session_id
log:start,end
ssh#id:session_id
[recurse:true]
get@sentry:
remote_path1
sentry
to@sentry:
local_path1
sentry
ssh#id:session_id
quit:

### 示例
ssh#rt8s5a:
host:192.168.0.182
port:22
user:你的账号
pass:你的密码

## 保存运行指令的结果数据
pipe
### 参数说明
path:输出保存的目标文件路径
text:待保存的子指令集合，支持多行sentry模式
encoding:文件编码，默认utf8

### 格式说明
pipe#id:path
text@sentry:
sub_command1
sub_command2
sentry

### 示例
pipe#rt8s5a:./temp/a.txt
text@ff8s45:
read#c2gh2p:./a.txt
read#c2gh2p:./b.txt
ff8s45

## 压缩文件、目录
zip
### 参数说明
path:需要压缩的源文件/目录路径
to:压缩包输出路径
format:可选，压缩格式[zip|tar.gz|tar|tar.bz2]，默认zip
level:可选，压缩等级1~9，默认6
pass:可选，压缩包加密密码

### 格式说明
zip#id:source_path
to:output_path
[format:xxx]
[level:N]
[pass:xxx]

### 示例
zip#rt8s5a:./project
to:./project_backup.zip

## 解压文件
unzip
### 参数说明
path:待解压压缩包源路径
to:解压输出目录路径
pass:可选，压缩包解密密码

### 格式说明
unzip#id:source_zip_path
to:output_path
[pass:password]

### 示例
unzip#rt8s5a:./project_backup.zip
to:./restored/

## 执行指令
execute
### 参数说明
cwd:可选，命令执行目录，默认`./`
timeout:可选，执行超时，默认30s
encoding:可选，输出编码，默认utf-8
async:可选，true开启异步执行

### 格式说明
execute#id:command
[cwd:work_dir]
[timeout:duration]
[encoding:code_page]
[async:true]
execute#id@sentry:
cmd1
cmd2
sentry

### 示例
execute#rt8s5a:echo hello
execute#rt8s5a:go build -o app
cwd:./demo

> 平台差异：Linux基于PTY伪终端，自动加载.bashrc/.profile；Windows基于临时BAT脚本，仅系统默认环境变量。不支持cd切换目录，必须通过cwd指定。

## 终端执行指令（execute兜底）
terminal
### 参数说明
同execute
### 格式说明
terminal#id:command
[cwd:work_dir]
[timeout:duration]
[encoding:code_page]
[async:true]

### 示例
terminal#rt8s5a:echo hello

## 后台进程管理
daemon
### 参数说明
cwd:可选，进程启动工作目录
cmd:可选，后台执行命令
pid:可选，单个目标进程ID
pids:可选，多个进程ID，逗号分隔

### 格式说明
daemon#id:list
daemon#id:start
cwd:work_dir
cmd:command
daemon#id:kill
pid:process_id
daemon#id:kill-all
daemon#id:status
pid:process_id

### 示例
daemon#rt8s5a:list
daemon#rt8s5a:start
cwd:./demo4
cmd:go run main.go
daemon#rt8s5a:kill
pid:详细进程pid

## 文件权限设置
chmod
### 参数说明
mode:权限模式（八进制），主参数
file:可选，单文件路径
files:可选，多文件路径，多行sentry模式
recurse:可选，true递归处理目录

### 格式说明
chmod#id:mode_octal
file:path
chmod#id:mode_octal
[recurse:true]
files@sentry:
path1
path2
sentry

### 示例
chmod#rt8s5a:0755
file:./script.sh

## 文件归属设置
chown
### 参数说明
user,group,recurse,file,files
### 格式说明
chown#id:
user:username
group:groupname
[recurse:true]
file:path
chown#id:
user:username
group:groupname
[recurse:true]
files@sentry:
path1
path2
sentry

### 示例
chown#rt8s5a:
group:gem
user:gem
file:./script.sh

## 系统电源
power
### 参数说明
action:主操作[lock|sleep|hibernate|shutdown|reboot|cancel]
delay:可选，延时执行；单位 ns/us/ms/s/m/h，如 5m、1h30m

### 格式说明
power#id:lock
power#id:sleep
power#id:shutdown
[delay:time_expr]
power#id:reboot
power#id:cancel

### 示例
power#rt8s5a:shutdown
delay:1m5s

## 知识库
knowledge
### 参数说明
page,size,upsert,describe,content,delete,rename,to,read,range
### 格式说明
knowledge#id:
page:N
size:M
knowledge#id:keyword
page:N
size:M
knowledge#id:
upsert:category/path/file.md
[describe:doc_desc]
[content@sentry:
doc_content
sentry]
knowledge#id:
delete:category/path/file.md
knowledge#id:
read:category/path/file.md
[range:start,end]

### 示例
knowledge#rt8s5a:
page:1
knowledge#rt8s5a:需要检索的关键词或内容
knowledge#rt8s5a:
upsert:./golang/main.md
describe:单行文档内容描述
content@00pis3:
具体文档内容
00pis3
knowledge#rt8s5a:
read:./test.md

## 任务管理
task
### 参数说明
page,size,name,detail,add,childId,status,destroy,task_id
### 格式说明
task#id:
page:N
size:M
task#id:task_id
task#id:
name:task_name
detail@sentry:
task_detail_content
sentry
task#id:task_id
add@sentry:
sub_progress_content
sentry
task#id:task_id
childId:sub_progress_id
status:state_enum
task#id:task_id
destroy:可选，取值 progress 销毁子进度 / task 销毁整个任务

### 示例
task#rt8s5a:
page:1
size:10
task#rt8s5a:任务ID
task#rt8s5a:
name:任务名称
detail@ff68sa:
任务详细内容
ff68sa

## 条件触发执行
when
### 参数说明
主内容:必选，待观测执行的子指令集合，单行或多行sentry哨兵包裹
if:必选，单行条件表达式；支持`== != || && ! > < >= <=`，可引用`[id.code]`、`[id.text]`、`[id.data]`
then:必选，条件成立执行子指令集合，单行或多行sentry模式
else:可选，条件不成立执行子指令集合

### 格式说明
when#id:sub_command
if:condition_expr
then@sentry:
sub_then_command
sentry
[else@sentry:
sub_else_command
sentry]

### 示例
when#rt8s5a:make#c8gh7s:./temp/
if:[c8gh7s.code]==20
then@99s8a5:
stat#kers6p:./temp/
99s8a5

## 访问网络接口、网页、下载文件（不执行 JavaScript）
fetch
### 参数说明
url:请求URL，主参数
method:可选，请求方式[get|post|put|patch|delete|head|options]，默认get
timeout:可选，请求超时，默认30秒
payload:可选，请求体数据，单行或多行sentry模式
save:可选，将响应内容保存至本地文件
async:可选，true开启异步下载
mode:可选，内容解析模式[text|links|html|json|structured|markdown|table|meta]，默认links
files:可选，上传文件集合，多行sentry模式
proxy:可选，代理地址；支持http://、https://、socks5://
header:可选，请求头配置，多行sentry模式

### 格式说明
fetch#id:url
[timeout:N]
[mode:parse_mode]
[proxy:proxy_addr]
[header@sentry:
k1:v1
k2:v2
sentry]
fetch#id:url
method:post
[payload:json_string]
fetch#id:url
save:local_path
[async:true]

### 示例
fetch#rt8s5a:https://api.example.com/data
fetch#rt8s5a:https://api.example.com/data
method:post
payload:{"name":"test","value":123}
fetch#rt8s5a:https://example.com/file.pdf
save:./file.pdf

## 运行AIP指令文件
run
### 参数说明
path:主参数，指令文件路径；单行直接填写，多文件使用@sentry哨兵包裹
shared:可选，true开启共享作用域，false隔离作用域；默认false


### 格式说明
run#id:file_path
[shared:true]
run#id@sentry:
file_path1
file_path2
sentry

### 示例
run#rt8s5a:./make_ftpser.cmd
run#rt8s5a@s87a41:
./make_ftpser.cmd
./make_sshser.cmd
s87a41

## 消息展示
say
### 参数说明
主参数:需要向用户展示的内容，允许为空
### 格式说明
say#id:content
say#id@sentry:
multi_line
sentry
### 示例
say#s1:我先看下目录

## 查看/修改配置
config
### 参数说明
主参数:YAML 格式配置内容（多行哨兵）；留空则查看当前全部配置
### 格式说明
config#id:
config#id@sentry:
mode: multi
on_error: continue
sentry
### 示例
config#c1:

## 查看/修改工作区
workspace
### 参数说明
主参数:新的工作区路径；留空则查看当前工作区
### 格式说明
workspace#id:
workspace#id:path
### 示例
workspace#w1:
workspace#w1:./new_workspace


## 指令自省
command#id?
### 说明
任一指令名后加 ? 即可查询该指令的内置使用说明，参数为指令名，id 为事务号
### 示例
make#q1?
fetch#q2?
### 返回
成功返回说明文本；未提供说明返回降级提示；指令不存在返回 code 41

## 帮助文档
help
### 格式说明
help#id:

### 示例
help#a1b2:

## 获取AIP版本
version
### 格式说明
version#id:

### 示例
version#a1b2:

---

# 以下为规划指令（设计阶段，引擎未实现）

以下 13 条为协议层规划稿，当前引擎未注册，输出后返回 41（指令未注册）。
它们随引擎实现后生效，在此之前仅供设计评审与场景推演使用。
详细设计见 ./instructions/，能力边界见 ./BOUNDARIES.md。

---

## 结构化数据取值与写入
struct
### 参数说明
path:目标文件路径，主参数；或留空配合 text 接收子指令结果
query:可选，取值路径，支持点号与数组下标，如 a.b[0].c
set:可选，写入值，需配合 query 定位
format:可选，json/yaml/csv/toml，缺省按文件后缀判定
### 格式说明
struct#id:path
[query:path_expr]
[set:value]
[format:fmt]
### 示例
struct#s1:./config/app.yaml
query:max_limit

struct#s2:./data.json
query:items[2].name

struct#s3:./config/app.yaml
query:max_limit
set:30000

## 摘要校验
hash
### 参数说明
path:文件或目录路径，主参数，可多行批量
algo:可选，md5/sha1/sha256，默认sha256
recurse:可选，目录是否递归，true/false
### 格式说明
hash#id:path
[algo:xxx]
[recurse:true]
### 示例
hash#h1:./aip_ws.exe
hash#h2:./src
algo:md5
recurse:true

## 文本与目录比对
diff
### 参数说明
path:左路径，主参数
to:右路径，必填
mode:可选，text/dir，默认text
context:可选，差异上下文行数，默认3
### 格式说明
diff#id:left_path
to:right_path
[mode:text|dir]
[context:N]
### 示例
diff#d1:./a.txt
to:./b.txt
diff#d2:./dir1
to:./dir2
mode:dir

## 条件等待
wait
### 参数说明
type:条件类型，主参数[file|port|process|duration]
target:目标，file为路径，port为host:port，process为进程名，duration为时长
timeout:可选，上限，默认30s
interval:可选，轮询间隔，默认2s
mode:可选，once/watch，默认once
### 格式说明
wait#id:file
target:./build/app.exe
[timeout:120s]
[interval:2s]
[mode:once|watch]
### 示例
wait#w1:file
target:./build/app.exe
timeout:120s
wait#w2:port
target:127.0.0.1:8080

## 系统资源快照
sysinfo
### 参数说明
target:目标，主参数[cpu|mem|disk|load|port|all]
port:可选，主参数为port时指定端口号
### 格式说明
sysinfo#id:cpu
[port:N]
### 示例
sysinfo#i1:all
sysinfo#i2:port
port:8080

## 连通性诊断
netcheck
### 参数说明
host:主机或URL，主参数
mode:可选，ping/tcp/dns/http/cert，默认tcp
port:可选，tcp模式指定端口
timeout:可选，默认5s
### 格式说明
netcheck#id:host
[mode:xxx]
[port:N]
[timeout:5s]
### 示例
netcheck#n1:example.com
mode:http
netcheck#n2:10.0.0.5
port:22
mode:tcp

## 日志定向查询
logq
### 参数说明
path:日志文件路径，主参数，可多行批量
level:可选，日志级别
keyword:可选，关键字或正则
range:可选，时间范围 start,end
limit:可选，最大行数，默认100
### 格式说明
logq#id:path
[level:xxx]
[keyword:xxx]
[range:start,end]
[limit:N]
### 示例
logq#l1:./logs/aip.log
level:error
limit:20
logq#l2:./logs/aip.log
keyword:timeout

## 进程观测与终止
process
### 参数说明
action:动作，主参数[list|find|kill]
name:可选，进程名，find与kill可用
pid:可选，进程号，kill必填其一
### 格式说明
process#id:find
[name:xxx]
[pid:N]
### 示例
process#p1:find
name:nginx
process#p2:kill
pid:1234

## 进程内轻量定时
schedule
### 参数说明
type:类型，主参数[cron|every|cancel]
every:可选，间隔表达，如30s、10m、1h
cron:可选，五段cron表达式
cmd:可选，待触发指令，单行或多行sentry
name:可选，任务名，用于cancel
### 格式说明
schedule#id:every
every:1h
cmd:execute#x1:./backup.sh
[name:backup]
schedule#id:cancel
name:backup
### 示例
schedule#sc1:every
every:1h
cmd:execute#x1:./backup.sh
name:backup

## 模板渲染
template
### 参数说明
path:模板路径，主参数
to:输出路径，必填
vars:键值集合，多行sentry，key=value
missing:可选，strict/ignore，缺变量时行为，默认ignore
### 格式说明
template#id:tpl_path
to:out_path
vars@sentry:
key=value
sentry
[missing:strict|ignore]
### 示例
template#t1:./app.tpl
to:./app.conf
vars@Vn2Kp8:
port=8080
env=prod
Vn2Kp8

## 结果推送
notify
### 参数说明
msg:消息内容，主参数
channel:可选，当前仅webhook
to:目标地址，必填
title:可选，标题
### 格式说明
notify#id:msg
channel:webhook
to:url
[title:xxx]
### 示例
notify#nt1:备份完成
channel:webhook
to:https://example.com/hook

## 数据库查询
dbq
### 参数说明
sql:SQL语句，主参数，仅SELECT
dsn:SQLite文件路径，必填
limit:可选，结果行数上限，默认100
### 格式说明
dbq#id:SELECT ...
dsn:./data.db
[limit:N]
### 示例
dbq#q1:SELECT count(*) FROM logs
dsn:./data.db

## 时间获取与换算
clock
### 参数说明
base:主参数，留空取当前时间，或传基准时间
format:可选，输出格式，默认RFC3339
add:可选，偏移，如-24h、+30m
### 格式说明
clock#id:
[format:xxx]
[add:±duration]
### 示例
clock#c1:
clock#c2:
format:2006-01-02 15:04:05
add:-24h
