# 全书脉络与朋辈辅学导图

::: info 本页用途
本页以 **2026 秋冬计算机网络朋辈辅学** 的完整知识树为主线，把整门计算机网络压缩成一张互动思维导图、一张分层封装图，以及一张贯穿全书七层的「空缓存访问远端网页」终极串联图。先花 5 分钟把骨架搭牢，再逐章填空。
:::

## 朋辈辅学全书思维导图（主线 + 本班补充）

> **一句话记住**：整门课按“自底向上逐层抽象 + 顶层业务落地”展开——先建分层与时延观（概述），再修物理通道（物理层），接着管好一跳链路与共享接入（3.1 链路层 + 3.2 MAC/LAN/WAN），再跨网寻路（网络层），接着端到端可靠控速（传输层），最后落到 DNS/HTTP/邮件/文件与安全（应用层 + 网络安全）。

```markmap
# 计算机网络（朋辈辅学脉络 + 本班补充）
## 1. 概述与网络体系结构
- 网络边缘（Host vs Router）/ 核心 / 三种模型（OSI 7 vs 五层）
- 协议水平、服务与接口垂直、封装与首部开销占比
- 四大时延、RTT、电路/报文/分组交换流水线、BDP
- 【本班补充】Socket API（TCP 四元组 / UDP 两元组）、1 bit 空间长度
## 2. 物理层与信号传输
- 四大接口特性（机械/电气/功能/过程）、奈氏准则 & 香农定理（双约束取小）
- 传输介质（双绞线/同轴/光纤/无线/卫星）
- 基带编码（NRZ/Manchester/差分/4B5B）与载波调制（ASK/FSK/PSK/QAM）
- 复用（FDM/TDM/WDM/CDM 正交解码）、三类系统（PSTN-PCM/蜂窝/HFC）、Repeater/Hub
## 3.1 数据链路层与可靠传输
- 四种成帧（字节计数/字节填充/零比特填充 0x7E/违规编码）
- 奇偶校验与 CRC（生成补零 vs 直接求余）、最小海明距离与海明码
- 停等 / GBN / SR（ACK 两种编号约定、窗口上限、重传规则）
- 信道利用率（含计入 ACK 发送时间 $T_A$）
## 3.2 MAC 子层、局域网与广域网
- 随机接入（ALOHA / CSMA / CSMA-CD / CSMA-CA + RTS-CTS/NAV）、无冲突接入
- 以太网帧（64–1518B）、直通交换时延、802.11 四地址表、VLAN (802.1Q)
- 广域网 PPP（LCP/NCP/不保可靠）+【补充】PPPoE
- 交换机自学习、含 Hub 时延冲突域距离、STP 生成树逐轮收敛
## 4. 网络层与路由协议
- 虚电路 vs 数据报、SDN 三层架构（控制面与数据面分离）
- IPv4 首部（16 进制读包、DF=1 禁止分片）、MTU 8B 对齐分片
- 子网划分（FLSM/VLSM）、CIDR 路由聚合与最长前缀匹配 LPM
- 私有地址(RFC 1918)/NAT、ARP 五步、DHCP(DORA)、ICMP(ping/traceroute)
- IPv6（40B 固定首部/文本压缩/过渡）、DV(RIP)/LS(OSPF)/BGP、多播/两域计数/MPLS
## 5. 传输层与拥塞控制
- 四项服务与三类端口（0–1023 / 1024–49151 / 49152–65535）
- UDP（8B 首部、IPv4 伪首部反码求和）、RTP/RTCP 与播放缓冲
- TCP 16 字段、三次握手、四次挥手（1.5 RTT / 1 RTT+2MSL）、11 状态机
- 四大计时器、Jacobson & RFC 6298 / Karn、零窗口例外、Nagle+Clark
- 慢开始/拥塞避免/Tahoe vs Reno/SACK/ECN/BBR +【本班补充】CUBIC/DCTCP/MPTCP/QUIC
## 6. 应用层与网页访问全链路
- C/S vs P2P 与常用端口、DNS 四类服务器 / 递归迭代查询次数 / 缓存时延
- HTTP 报文/状态码/Cookie、网页访问时延（非持久/并行/持久非流水/流水线）与 ETag 缓存
- 电子邮件（SMTP/POP3/IMAP）、Wireshark 过滤器、MIME 与 Base64 长度
- FTP 主动/被动模式、CDN、空缓存访问远端网页全链路
## 7. 网络安全基础（前瞻第 7 模块 + 统考高频）
- 对称 vs 公钥密码（收方公钥加密）、RSA ($n, z$)、消息摘要 MD 与数字签名
- CA 证书验签（CA 公钥）、SSL/TLS 握手密钥切换、DH 与反射/重放攻击辨析
```

## 贯穿全书的一条线：空缓存访问远端网页（朋辈应用层例题 22）

> **一句话记住**：如果你能顺畅讲清楚“浏览器输入网址到网页渲染完毕，主机发出的每一帧都填了什么地址、走了哪一层协议”，说明你已经彻底打通了整门计算机网络！

假设主机已有 IP、掩码、默认网关和本地 DNS 地址（主机、本地 DNS、默认网关在同一子网），但 **ARP 缓存、DNS 缓存、网页缓存均为空**。完整五步串联了全书第 2–7 章：

```mermaid
sequenceDiagram
  participant H as 主机 Host（空缓存）
  participant DNS as 本地 DNS（同子网）
  participant GW as 默认网关 Router（同子网）
  participant WEB as 远端 Web 服务器（异子网）
  Note over H,DNS: ① ARP 广播查本地 DNS 的 MAC（同子网直达）
  H->>DNS: ② UDP 53 查 www.example.com IP（目的IP=DNS, 目的MAC=DNS）
  DNS-->>H: 返回远端 Web 服务器 IP（经根→TLD→权威迭代）
  Note over H,GW: ③ 目标 Web 在异子网 ⇒ ARP 广播查默认网关 MAC！
  H->>WEB: ④ 经 GW 发 TCP 三次握手（目的IP=Web, 目的MAC=GW）
  H->>WEB: ⑤ 经 GW 发 HTTP GET 请求（目的IP=Web, 目的MAC=GW）
  WEB-->>H: 返回 HTTP 200 OK + HTML（末跳帧源MAC=GW, 源IP=Web）
```

### 各层“职责、PDU、地址与设备”对照总表

| 层次（自顶向下） | 英文原名与 PDU | 核心职责 | 寻址标识 | 典型协议 | 典型设备 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **应用层** | Application (`Message`) | 面向用户的网络服务与交互规则 | 域名、URL、邮箱 | HTTP、DNS、SMTP、POP3、IMAP、FTP、DHCP、SNMP | 主机、代理服务器、CDN 节点 |
| **传输层** | Transport (`Segment` / `Datagram`) | **端到端（进程到进程）** 复用/分用、差错检测、可靠传输、流控与拥塞控制 | **16 位端口号**（本机有效，TCP/UDP 各自编号） | TCP、UDP、QUIC、RTP/RTCP | 主机（NAT/防火墙窥探端口） |
| **网络层** | Network (`Packet` / `IP Datagram`) | **主机到主机**逻辑寻址、路由选择、分组转发、分片 | **IP 地址**（IPv4 32b / IPv6 128b） | IPv4、IPv6、ICMP、OSPF、RIP、BGP、IGMP | 路由器、三层交换机 |
| **数据链路层** | Data Link (`Frame`) | **相邻一跳**成帧、差错控制、可靠链路传输、介质访问控制 (MAC) | **MAC 地址**（48 bit） | Ethernet (802.3)、Wi-Fi (802.11)、PPP、ARP、STP、VLAN | 网桥、二层交换机、网卡 (NIC) |
| **物理层** | Physical (`Bit`) | 在物理介质上传输比特流、规定机械/电气/功能/过程特性、编码调制 | 电平、频率、时隙、码片 | 100Base-T、1000Base-F、SONET、OFDM | 中继器 (Repeater)、集线器 (Hub)、网卡物理部分 |

::: danger 朋辈首课必考题：哪一项不是 Internet 主机（Host）？
25–26 期末回忆题：`Which is NOT a host of the Internet?` 选项：A. Smart Phone / B. Printer / C. Toaster / D. Router。
- **答案：D. Router**！按课程定义，联网终端设备（含联网打印机、智能烤面包机 Toaster 等 IoT 终端）运行应用程序，属于**主机（Host / End System）**；而 **Router（路由器）** 是网络核心的分组转发设备，不属于主机！
:::
