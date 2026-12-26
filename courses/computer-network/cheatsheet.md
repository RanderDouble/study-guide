# 考前一张纸速查表

::: info 用法建议
融合 **朋辈辅学八讲主线** 与 **韩劲松班 HW1–HW6 必考公式**。进考场前 20 分钟把这一页完整过两遍：公式系数、端口号、IP 协议号、802.11 四地址、HTTP 时延与首部尺寸全在这里。
:::

## 全书必背公式总表

| 章节 | 考点 | 精确公式与口径 |
| :--- | :--- | :--- |
| 概述 | 时延、流水线与比特长度 | $d_{\text{trans}}=L/R$，$d_{\text{prop}}=d/v$，$\text{BDP}=R\cdot d_{\text{prop}}$，1 bit 长度 $\ell=v/R$；分组交换 $k$ 跳 $N$ 组耗时 $(k+N-1)t_p$ |
| 物理层 | **Nyquist & Shannon** | 无噪 $R_N=2B\log_2 V$；有噪 $R_S=B\log_2(1+S/N)$（$S/N=10^{\text{dB}/10}$）；**两者同时给取 $\min(R_N,R_S)$** |
| 物理层 | 编码、复用与 PCM | 曼彻斯特波特率 $=2R$；**4B/5B 符号率 $=1.25R$**；FDM $=NW+(N-1)G$；PCM 周期 $125\ \mu\text{s}$ ($64\text{ kbps}$)；T1 $1/193$，E1 $2/32$ |
| 物理层 | **CDMA 正交解码** | `0` $\to -1$，`1` $\to +1$；规格化内积 $(\mathbf{R}\cdot\mathbf{S})/m$：$+1\Rightarrow 1$，$-1\Rightarrow 0$，$0\Rightarrow$ 沉默 |
| 链路层 | **码距与海明码** | 最小距离 $d$：检错 **$d-1$** 位，纠错 **$\lfloor(d-1)/2\rfloor$** 位；海明码 $2^r \ge m+r+1$，校验位在 $1,2,4,8,\dots$（左起自 1） |
| 链路层 | **滑动窗口与利用率** | GBN $W_T \le 2^n-1,\ W_R=1$；SR $W_T=W_R \le 2^{n-1}$；**$U = \min\!\left(1,\ \dfrac{W\cdot T_D}{T_D + 2\tau + T_A}\right)$** |
| MAC | **ALOHA、CSMA/CD 与交换** | 纯 ALOHA $1/(2e)$，时隙 $1/e$；**$L_{\min}=R\cdot 2\tau$**；含 Hub 距离须先从 $\tau_{\max}$ 扣 Hub 时延；退避 $[0,2^{\min(c,10)}-1]$（上限 1023）；直通交换按 **6B 目的 MAC** 计 |
| 网络层 | **IPv4 分片与 CIDR** | 非末片载荷 $=\lfloor(\text{MTU}-\text{IHL})/8\rfloor\times 8$；**片偏移 = 首字节 / 8**；`DF=1` 禁分片；主机数 $2^{32-s}-2$；CIDR 块首地址须整除 $2^k$ |
| 传输层 | **Jacobson RTT & RFC 6298** | **先算 `RTTVAR` 再算 `SRTT`**：$\text{RTTVAR}=\beta\text{RTTVAR}+(1-\beta)\lvert \text{SRTT}-R\rvert$，$\text{SRTT}=\alpha\text{SRTT}+(1-\alpha)R$（$\alpha$ 乘旧值），$\text{RTO}=\text{SRTT}+\max(G,4\text{RTTVAR})$（建议下限 1 s） |
| 传输层 | **TCP 载荷、限速与拥塞** | 最大载荷 $65535-20-20=\mathbf{65495\text{ B}}$；序号寿命限速 $R_{\max}=\dfrac{2^n L\cdot 8}{T}$；有效发送窗口 $\min(\text{rwnd},\text{cwnd})$；超时 `ssthresh=cwnd/2, cwnd=1 MSS`；Reno 3-Dup-ACK `ssthresh=cwnd/2, cwnd=ssthresh` |
| 应用层 | **HTTP 网页时延（1 HTML + $N$ 小图）** | 非持久串行 $(2+2N)\text{RTT}$；非持久 $k$ 并行 $(2+2\lceil N/k\rceil)\text{RTT}$；持久非流水 $(2+N)\text{RTT}$；持久流水线 **$3\text{RTT}$** |
| 应用/安全 | **Base64 & RSA** | Base64 纯字符 $4\lceil N/3\rceil$（每行 `CR+LF` 另加 2 B）；RSA：$n=pq,\ z=(p-1)(q-1)$ |

## 三类端口、知名端口与底层协议速查（朋辈 P6–7 & 应用层 P77）

- **端口分类**：熟知端口 `0–1023` · 登记端口 `1024–49151` · 动态/私有端口 `49152–65535`（TCP 与 UDP 各自独立编号）。

| 协议 | 底层承载 | 默认端口 / 协议号 | 必背特点 |
| :--- | :--- | :--- | :--- |
| **FTP** | TCP | **21 (控制) / 20 (主动数据)** | 带外双连接；主动由服发数据连，被动由客发数据连 |
| **SSH / Telnet** | TCP | **22 (SSH) / 23 (Telnet)** | 切勿把 SSH 记成 21！ |
| **SMTP / POP3 / IMAP** | TCP | **25 / 110 / 143** | SMTP 推（7-bit ASCII），POP3/IMAP 拉 |
| **DNS** | **UDP**（区传送用 TCP） | **53** | 主机→本地递归，本地→根/TLD/权威迭代 |
| **DHCP / TFTP / SNMP** | **UDP** | **67,68 / 69 / 161,162** | 均为轻量化 UDP 协议 |
| **HTTP / HTTPS** | TCP（HTTP/3 走 UDP QUIC） | **80 / 443** | 无状态、Cookie、ETag / 304 |
| **BGP / RIP** | TCP (BGP) / UDP (RIP) | **179 / 520** | BGP 唯一 Inter-AS；RIP 上限 15 跳 |
| **ICMP / IGMP / OSPF** | **直接封装在 IP 中** | IP 协议号 **1 / 2 / 89** | 不经 TCP 也不经 UDP |
| **ARP** | **直接封装在以太网帧中** | EtherType `0x0806` | 不经 IP！ |

## 关键首部尺寸与 802.11 地址速查

- **固定首部长度**：UDP **8 B** · IPv4 **20 B**（IHL 单位 4B）· TCP **20 B**（偏移单位 4B）· IPv6 **40 B**（无首部校验和）。
- **以太网帧**：有效长度 **64–1518 B**（不含 7B Preamble + 1B SFD；802.1Q VLAN 标签另加 4B）。
- **802.11 常用地址**：站点 → AP（`ToDS=1, FromDS=0`）：地址 1 = AP、地址 2 = 无线源站、地址 3 = 最终目的站；AP → 站点（`ToDS=0, FromDS=1`）：地址 1 = 无线目的站、地址 2 = AP、地址 3 = 原始源站。
