# 全英文与朋辈高频陷阱清单

::: info 本页用途
融合 **2026 秋冬朋辈辅学讲师反复强调的易错辨析** 与 **近三年计院全英文回忆卷真题陷阱**，共 24 条排雷清单，考前逐条扫一遍可至少挽回 10–15 分冤枉分！
:::

## 概述、物理与链路层高频陷阱（1–10）

1. **Router 不是 Host，联网 Toaster 可以是 Host**
   - 25–26 回忆题（朋辈首课例题）：`Smart Phone`、`Printer`、`Toaster` 均属运行应用的端系统（Host）；只有 **`Router`** 是核心转发设备，不是主机。
2. **Data Link Layer ≠ End-to-End Layer；表示层 ≠ 会话层**
   - 真正的端到端层（*true end-to-end layer*）是 **传输层（Transport Layer）**，负责增强网络层可靠性；看到 *syntax and semantics of the information* 选 **表示层**，看到 *dialogue control / token / sync point* 选 **会话层**。
3. **Headers Added vs Subtracted；首部开销分母是总量**
   - Lower → Upper（解封装）是 **subtracted**；算首部开销占比分母必须是 `应用数据 + 全部首部`，不是只除以应用数据！
4. **Acknowledged Datagram Service 仍是无连接服务**
   - 是否面向连接与是否带确认无关，面向连接选 **Virtual circuit service**。
5. **传输介质 ≠ 物理层；同时给 dB 和 Binary Signal 必须取 $\min$**
   - 传输介质在物理层之下（“0 层”）。给 8 kHz + 20 dB + binary signal 必须同时算 Nyquist (16 kbps) 与 Shannon (53.3 kbps) 取较小值 **16 kbps**；无噪采样未限制电平数 $V$ 时最大速率 **Can be infinite**！
6. **FDM 保护带个数是 $N-1$；4B/5B 符号率是 $1.25\times$**
   - 13 路信号只有 **12 个**保护带；100 Mbps 用 4B/5B 符号率为 **125 Mbaud**（曼彻斯特才是 200 Mbaud）。
7. **CRC 补不补零看题目在问什么！（朋辈 3.1 P22）**
   - **生成 CRC 编码帧**：先在数据后 **补 $r$ 个 `0`** 再模 2 除；**直接求多项式 $A(x)$ 除以 $G(x)$ 的余式**：直接除，**不要多补零**！
8. **GBN 收到跳号 ACK 别忘累计确认，且辨清 ACK 两种编号约定**
   - 浙大考题“receives ACKs for frame 0, 2 and 3”表示 `0..3` 已全部按序收妥，只需重传 `4..7` 共 **4 帧**！
9. **以太网起点是 SFD（非 Preamble）；Bridge / Switch 不隔离广播域**
   - 帧定界靠 **SFD (`10101011`)**；网桥/二层交换机隔离冲突域但 **不缩小广播域**（需靠 VLAN 或路由器）。
10. **MACA 听到 RTS 没听到 CTS 可以发；802.11 SIFS 短于 DIFS**
    - 听不到 CTS 说明不在收端干扰区，短等后可发（救暴露终端）；SIFS 最短优先级最高留给 ACK/CTS。

## 网络层与传输层高频陷阱（11–18）

11. **Port 不在 IP 首部；ARP 不走 IP（`ARP → Ethernet`）**
    - 24–25 双考：`Port` 在 TCP/UDP 首部；`ARP → IP → Ethernet` 为 **False**！同理 `DNS → IP → Ethernet` 缺了传输层也是非法栈。
12. **读十六进制 IPv4 首部先看 `IHL` 和 `DF` 标志！（朋辈网络层 P32）**
    - 首字节 `0x46` 首部是 24 B 不是 20 B；第 6–7 字节 `0x4000` 表示 **`DF = 1`（禁止分片）**，遇小 MTU 必须直接丢弃而不是强行分片！
13. **RFC 1918 私有地址 `172.16–31` 止于 31；CIDR 分配须按 $2^k$ 对齐**
    - `172.32.x.x` 是公网地址！申请 4000 (`/20`) 或 8000 (`/19`) 连续块时，起始地址必须整除块大小（跳过不能对齐的空洞）。
14. **RIP 收到原下一跳邻居的新距离，哪怕变差（变大/16）也必须更新！**
    - 只有当旧下一跳是 **其他邻居** 时才“更短才替换”；若本来就靠它转发，路断了也必须跟着改大！
15. **Inter-AS 只有 BGP；BGP 是 Path Vector 不是传统距离矢量 IGP**
    - RIP、OSPF、IS-IS 全是 Intra-AS（IGP）；24–25 判断“BGP is one of distance vector routing protocols”选 **False**。
16. **Jacobson RTT 中 $\alpha$ 乘旧值，且先算 `RTTVAR` 再算 `SRTT`**
    - 本班与朋辈完全一致：$\text{SRTT}=\alpha\cdot\text{SRTT}+(1-\alpha)R$；RFC 6298 的 `1 s` 是 RTO 建议 **下限**（非上限）。
17. **TCP 第 3 次握手 `SYN=0, ACK=1`；收到 `FIN` 进 `CLOSE-WAIT`；`LAST-ACK` 等对方 ACK**
    - 绝不是收到 FIN 就进 `CLOSED`！另注意 **2015 统考坑**：当接收方一直不读缓存时，有效发送窗口 $\min(\text{rwnd},\text{cwnd})$ 会迅速被消耗殆尽的 `rwnd` 卡死！
18. **UDP 伪首部不随包发送；IPv4 算得全 0 检验和发全 1**
    - 伪首部只做本地反码求和临时拼接；IPv4 下检验和全 `0` 保留给“省略校验”，所以真实算得全 `0` 必须写成 `0xFFFF` 发出。

## 应用层与网络安全高频陷阱（19–24）

19. **DNS 本地服务器做递归、发查询最少 0 次（缓存命中）**
    - 主机静态配置填的是 **Local Name Server**；迭代查询全网总数也是 4 次（主机 1 + 本地 3），与全递归的区别在于由谁发出后续查询。
20. **HTTP/1.1 看到 `Connection: close` 不能复用；持久流水线 1 HTML + 7 图只需 3 RTT**
    - 非持久串行 `16 RTT`，3 并发非持久 `8 RTT`，持久非流水 `9 RTT`，持久流水线 `3 RTT`！
21. **Wireshark 捕获过滤器写 `tcp port 25`，不是 `tcp.port == 25`**
    - 18–19 期末真题（朋辈例题 16）：`tcp port 25` 是 Capture Filter，`tcp.port == 25` 是 Display Filter！
22. **FTP 主动 vs 被动区别在“谁发起数据连接”，控制连接都在 21**
    - 主动模式服务器从 20 发起数据连；被动模式客户端连服务器临时端口；下载方向两种模式都是服务器 → 客户端。
23. **SSH 端口是 22、POP3 是 110、PDF 的 MIME 是 `Application/pdf`、客户端动态是 JavaScript**
    - 别和 FTP 21 混！
24. **保密用收方公钥、验签证书用 CA 公钥、诱骗自答叫反射攻击**
    - Alice 发密文给 Bob 用 **Bob's public key**；浏览器验服务器证书用 **CA's public key**；诱骗目标解答自己挑战是 **Reflection Attack**（不是 Replay Attack）。
