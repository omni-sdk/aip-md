# 生活场景全景地图

状态：设计阶段，全部未实现
定位：把"完全覆盖生活各方面"落到可查的清单，每类标明落在哪一层、用哪些原语或设备命名空间

---

## 分层说明

- L1 核心原语：struct、hash、wait、sysinfo、netcheck、logq、process、clock、diff、zip、execute、read、write 等（13 条新指令 + 现有 35 条）
- L2 设备命名空间：light、ac、car、phone 等，见 NAMESPACE-SPEC.md，未实现
- L3 场景配方：本文件，由 L1 与 L2 组合而成

---

## 一、家居

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 回家模式 | L2 | light.living:ON、ac.bedroom:ON、curtain:OPEN |
| 离家模式 | L2 | light:OFF、ac:OFF、lock.door:LOCK |
| 温湿度调节 | L2 | sensor:READ、ac:SET |
| 漏水告警 | L2+L1 | sensor:READ、notify:level=error |
| 能耗统计 | L1 | sysinfo、struct、clock |
| 安防布防 | L2 | camera:RECORD、lock:STATUS |

## 二、出行

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 汽车故障码读取 | L2 | car.obd:READ |
| 车况自检 | L2 | car.status:、car.battery: |
| 行程记录导出 | L1+L2 | car.trip:、zip、hash |
| 电动车充电监控 | L2 | car.charge:STATUS |
| 导航与路况 | L2 | nav.route:、fetch |

## 三、健康

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 血压心率记录 | L2 | medical:READ |
| 用药提醒 | L1+L2 | schedule、notify |
| 睡眠数据汇总 | L1+L2 | phone.sleep:、struct、clock |
| 运动数据同步 | L2+L1 | watch.fit:、zip、hash |
| 体征异常告警 | L2+L1 | medical:ALERT、notify:level=error |

## 四、办公

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 文档批量转换 | L1 | execute（调转换工具）、find |
| 项目构建部署 | L1 | execute、hash、netcheck、notify |
| 配置管理 | L1 | struct、template、diff |
| 日志排查 | L1 | logq、sysinfo、netcheck、process |
| 会议纪要归档 | L1 | make、write、zip、hash |
| 邮件批量整理 | L1 | execute、fetch |

## 五、娱乐

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 影音媒体整理 | L1 | find、zip、execute（ffmpeg） |
| 电视投屏控制 | L2 | tv:PLAY、tv:INPUT |
| 游戏存档备份 | L1 | find、zip、hash |
| 照片去重归档 | L1 | hash、find、zip |
| 音乐播放控制 | L2 | speaker:PLAY、speaker:VOLUME |

## 六、教育

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 课程表提醒 | L1 | schedule、notify |
| 作业提交归档 | L1 | find、zip、hash、notify |
| 学习资料检索 | L1 | find、logq、struct |
| 考试倒计时 | L1 | clock |
| 在线课程下载 | L1 | fetch:save、zip |

## 七、金融

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 账单自动下载 | L1 | fetch:save、struct、dbq |
| 支出统计 | L1 | dbq、struct、clock |
| 对账与校验 | L1 | hash、diff、dbq |
| 到期提醒 | L1 | schedule、notify |
| 汇率查询 | L1 | fetch、struct |

## 八、安防

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 入侵检测告警 | L2+L1 | sensor:READ、camera:SNAP、notify:level=error |
| 门锁状态巡检 | L2 | lock:STATUS |
| 摄像头回放检索 | L2+L1 | camera:、logq、find |
| 访问日志审计 | L1 | logq、struct、hash |
| 异常登录告警 | L1 | logq、netcheck、notify |

## 九、工业

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| PLC 状态读写 | L2 | plc:READ、plc:WRITE |
| 产线数据采集 | L2+L1 | plc:、struct、dbq |
| 设备预测维护 | L1+L2 | sensor:READ、sysinfo、clock |
| 固件版本核对 | L1 | hash、diff |
| 工单记录 | L1 | make、write、zip |

## 十、公共服务

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 政务材料上传 | L1 | fetch、zip、hash |
| 医疗预约查询 | L1 | fetch、struct |
| 交通违章查询 | L1 | fetch、struct |
| 社保进度跟踪 | L1 | fetch、schedule、notify |
| 公共服务通知推送 | L1 | notify |

---

## 电脑与手机的专项（跨门类，单列）

| 场景 | 层 | 用到的指令 |
|------|----|-----------|
| 电脑磁盘清理 | L1 | sysinfo:disk、find、delete |
| 电脑启动项检查 | L1 | process:list、logq |
| 电脑病毒扫描 | L1 | execute、logq、notify |
| 电脑备份 | L1 | zip、hash、clock |
| 电脑配置核对 | L1 | struct、diff、hash |
| 手机备份 | L2+L1 | phone:BACKUP、zip、hash |
| 手机定位查找 | L2 | phone:LOCATE |
| 手机应用数据清理 | L2+L1 | phone:、execute（adb） |
| 手机照片导出 | L2+L1 | phone:、find、zip、hash |
| 手机电量与存储 | L2 | phone:STATUS |

---

## 边界说明

一、本表可无限扩，每加一行不影响核心指令集。

二、L1 场景已由六场深度推演验证可行性，暴露的 11 个缺口已分三类处理（见 GAP-ANALYSIS.md）。

三、L2 场景全部为设计阶段，未实现。引擎实现 namespace 路由前，输出设备指令会返回 41。

四、L3 为本文件，是场景索引，不是实现清单。每条场景的具体指令序列按需展开为独立配方文档，不占 PROMPT 篇幅。

五、明确不做：把每个场景都变成核心指令。核心指令数封顶约 50 条，场景覆盖靠 L2 与 L3 扩展。