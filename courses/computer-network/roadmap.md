# 全书脉络与朋辈辅学导图

## 全书知识结构思维导图

```markmap
# 计算机网络（朋辈辅学主线 + 课程补充）
## 1. 概述与网络体系结构
- 网络边缘（Host vs Router）/ 核心 / 拓扑计数 / 三种模型（OSI 七层、TCP/IP 四层、教学五层）
- 协议水平、服务与接口垂直、封装解封装与首部开销占比
- 四大时延、RTT、电路/报文/分组交换流水线、BDP
- Socket API（未连接 UDP 二元组 / 已建连 TCP 四元组）、1 bit 空间长度
## 2. 物理层与信号传输
- 四大接口特性（机械/电气/功能/过程）、Nyquist 与 Shannon 双约束取小
- 传输介质（双绞线/同轴/光纤/无线/GEO-MEO-LEO 卫星）
- 基带编码（NRZ/RZ/NRZI/Manchester/差分/AMI/4B5B）与载波调制（ASK/FSK/PSK/QAM）
- 多路复用（FDM/TDM/WDM/OFDM/CDM）、三类系统（PSTN-PCM/蜂窝/HFC）、Repeater 与 Hub
## 3.1 数据链路层与可靠传输
- 四种成帧（字节计数/字节填充/零比特填充 0x7E/违规编码）
- 奇偶校验与 CRC（生成帧补 r 个 0 vs 直接求余）、最小海明距离与海明码编解码
- 停等 / GBN / SR（ACK 两种编号约定、窗口上限、重传规则）
- 信道利用率（含计入 ACK 发送时间 $T_A$）与窗口吞吐率
## 3.2 MAC 子层、局域网与广域网
- 随机接入（ALOHA / CSMA / CSMA-CD / CSMA-CA + RTS-CTS/NAV）、无冲突与有限竞争
- 以太网帧（64–1518 B）、直通交换时延、802.11 四地址表、VLAN (802.1Q)
- 广域网 PPP（LCP/可选鉴别/IPCP）与 PPPoE
- 交换机自学习与 VLAN 泛洪边界、含 Hub 时延冲突域距离、STP 生成树选路与防环
## 4. 网络层与路由协议
- 虚电路 vs 数据报、SDN 三层架构（控制面与数据面分离）
- IPv4 首部（十六进制读包、DF=1 禁分片、TTL 归零）、非末片载荷按 8 B 对齐分片与再分片
- 子网划分（FLSM/VLSM）、CIDR 路由聚合、块大小整除起始地址与 LPM
- 私有地址 (RFC 1918) / NAT、ARP、DHCP (DORA)、ICMP (ping / traceroute)
- IPv6（40 B 基本首部/文本压缩/过渡）、DV(RIP)/LS(OSPF)/BGP、多播/两域计数/MPLS/QoS
## 5. 传输层与拥塞控制
- 四项服务与三类端口（0–1023 / 1024–49151 / 49152–65535）
- UDP（8 B 首部、12 B IPv4 伪首部反码求和）、RTP/RTCP 与播放缓冲
- TCP 16 字段、三次握手、四次挥手（立即关闭时：服务器 1.5 RTT、客户端 1 RTT+2MSL）、11 状态机
- 四大计时器、Jacobson & RFC 6298 / Karn 样本过滤、零窗口例外、Nagle 与 Clark
- 慢开始/拥塞避免/Tahoe vs Reno/SACK/ECN/BBR/CUBIC/DCTCP/MPTCP/QUIC
## 6. 应用层与网页访问全链路
- C/S vs P2P 与常用端口、DNS 四类服务器 / 委派级数与查询次数 / 缓存时延
- HTTP 报文/状态码/Cookie、网页访问时延（非持久/并行/持久非流水/流水线）与 ETag 缓存
- 电子邮件（SMTP/POP3/IMAP）、Wireshark 过滤器、MIME 与 Base64 长度
- FTP 主被动模式、CDN、空缓存访问远端网页全链路
## 7. 网络安全基础
- 对称 vs 公钥密码（收方公钥加密）、RSA ($n, z$)、消息摘要 / MAC / 数字签名
- CA 证书链验签（CA 公钥）、SSL/TLS 九步握手与密钥切换、DH 与重放/反射攻击辨析
```

## 分层封装与解封装路径

发送端自顶向下逐层添加本层控制信息（首部 `Header`，链路层在末尾另加帧尾 `Trailer` / FCS），在物理介质上传输原始比特流；接收端自底向上逐层校验并剥除对应首部与帧尾，将应用数据还原给目标进程。

<div class="dia"><svg viewBox="0 0 560 190" role="img" aria-label="Layered encapsulation and decapsulation path" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="20" class="ttl">五层协议栈封装流程（发送端自顶向下加首部/帧尾，接收端反向剥除）</text>
  <text x="16" y="48" class="mono small">应用层</text>
  <rect x="260" y="32" width="180" height="24" class="node"/><text x="350" y="48" text-anchor="middle" class="mono small">Application Data</text>
  <text x="16" y="80" class="mono small">传输层</text>
  <rect x="200" y="64" width="60" height="24" class="cell hl"/><text x="230" y="80" text-anchor="middle" class="mono small">TCP/UDP</text>
  <rect x="260" y="64" width="180" height="24" class="node"/><text x="350" y="80" text-anchor="middle" class="mono small">Application Data</text>
  <text x="16" y="112" class="mono small">网络层</text>
  <rect x="145" y="96" width="55" height="24" class="cell hl"/><text x="172" y="112" text-anchor="middle" class="mono small">IP Hdr</text>
  <rect x="200" y="96" width="60" height="24" class="cell"/><text x="230" y="112" text-anchor="middle" class="mono small">TCP/UDP</text>
  <rect x="260" y="96" width="180" height="24" class="node"/><text x="350" y="112" text-anchor="middle" class="mono small">Application Data</text>
  <text x="16" y="144" class="mono small">链路层</text>
  <rect x="85" y="128" width="60" height="24" class="cell hl"/><text x="115" y="144" text-anchor="middle" class="mono small">MAC Hdr</text>
  <rect x="145" y="128" width="55" height="24" class="cell"/><text x="172" y="144" text-anchor="middle" class="mono small">IP Hdr</text>
  <rect x="200" y="128" width="60" height="24" class="cell"/><text x="230" y="144" text-anchor="middle" class="mono small">TCP/UDP</text>
  <rect x="260" y="128" width="180" height="24" class="node"/><text x="350" y="144" text-anchor="middle" class="mono small">Application Data</text>
  <rect x="440" y="128" width="55" height="24" class="cell wn"/><text x="467" y="144" text-anchor="middle" class="mono small wtxt">FCS</text>
  <text x="16" y="176" class="mono small">物理层</text>
  <rect x="85" y="160" width="410" height="22" class="box"/><text x="290" y="175" text-anchor="middle" class="mono small">010101... 物理介质上的比特流（经信号编码/调制传输）</text>
</svg></div>

## 跨层串联：空缓存访问远端网页

设主机已配置 IPv4 地址、子网掩码、默认网关地址与本地 DNS 服务器地址；主机、本地 DNS 与默认网关位于同一以太网子网（且本地 DNS 与网关是两台不同设备），远端 Web 服务器位于另一子网。主机的 ARP 缓存、DNS 缓存与网页缓存均为空，不存在现成 TCP 连接，不涉及 NAT、TLS 或重定向。

```mermaid
sequenceDiagram
  participant H as 主机 Host
  participant DNS as 本地 DNS（同子网）
  participant GW as 默认网关（同子网）
  participant WEB as 远端 Web 服务器（异子网）
  H->>DNS: ① ARP Request 广播（查本地 DNS 的 MAC）
  DNS-->>H: ARP Reply 单播（返回 DNS MAC）
  H->>DNS: ② UDP 53 DNS Query（目的 IP=DNS，目的 MAC=DNS）
  DNS-->>H: DNS Response（返回 Web IP；本地未命中时经根/TLD/权威迭代）
  H->>GW: ③ ARP Request 广播（Web 在异子网，查默认网关 MAC）
  GW-->>H: ARP Reply 单播（返回 GW MAC）
  H->>WEB: ④ 经 GW 发 TCP 三次握手（目的 IP=Web，目的 MAC=GW）
  H->>WEB: ⑤ 经 GW 发 HTTP GET（目的 IP=Web，目的 MAC=GW）
  WEB-->>H: HTTP 200 OK + HTML（末跳帧源 MAC=GW，源 IP=Web）
```

### 五层职责、PDU、寻址标识与典型设备对照

| 层次（自顶向下） | 英文原名与 PDU | 核心职责 | 寻址或标识方式 | 典型协议 | 典型设备 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **应用层** | Application (`Message`) | 面向应用的交互规则与网络服务 | 域名、URL、邮箱 | HTTP、DNS、SMTP、POP3、IMAP、FTP、DHCP、SNMP | 主机、代理服务器、CDN 节点 |
| **传输层** | Transport (`Segment` / `Datagram`) | 端到端（进程到进程）复用/分用、差错检测、可靠传输、流控与拥塞控制 | 16 位端口号（本机有效，TCP/UDP 各自独立编号） | TCP、UDP、QUIC、RTP/RTCP | 主机（NAT/防火墙会读取端口） |
| **网络层** | Network (`Packet` / `IP Datagram`) | 主机到主机逻辑寻址、路由选择、分组转发、分片 | IP 地址（IPv4 32 位 / IPv6 128 位） | IPv4、IPv6、ICMP、OSPF、RIP、BGP、IGMP | 路由器、三层交换机 |
| **数据链路层** | Data Link (`Frame`) | 相邻一跳成帧、差错控制、可靠链路传输、介质访问控制 (MAC) | 48 位 MAC 地址 | Ethernet (802.3)、Wi-Fi (802.11)、PPP、ARP、STP、VLAN | 网桥、二层交换机、网卡 (NIC) |
| **物理层** | Physical (`Bit`) | 在物理介质上传输原始比特流、规定机械/电气/功能/过程特性与编码调制 | 无统一端系统地址（使用电平、频率、时隙、码片等物理信号表示） | 100BASE-T、1000BASE-F、SONET、OFDM | 中继器 (Repeater)、集线器 (Hub)、网卡物理部分 |

## 概念辨析示例：主机与路由器

> **考题示例（25–26 回忆卷评论区补充 · 朋辈前瞻）**
> Which of the following devices is **not** an Internet host under the course definition?
>
> - A. A smartphone
> - B. A network printer
> - C. An Internet-connected toaster
> - D. A router

- **术语说明**：在网络组成划分中，**主机（host / end system）** 指位于网络边缘、运行网络应用程序的终端设备，不限于传统电脑或手机，也包括联网打印机与智能家电等物联网终端；**路由器（router）** 位于网络核心，负责分组转发与路由计算。
- **答案**：**D**。
