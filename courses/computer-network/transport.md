# 传输层与拥塞控制

## 传输层服务与端口

> **考题示例（朋辈传输层 P6 & HW6 #10 改编）**
> A client host at `192.168.1.10` opens ephemeral port `53000` to query a DNS server at `192.168.1.53` on port `53`. What are the source and destination ports in the query and in the reply? How can a single HTTPS server serve multiple clients concurrently on TCP port `443`?

传输层提供 **端到端（进程到进程）** 的逻辑通信，承担四项核心职责：逻辑通信、复用/分用、全报文差错检测、提供面向连接（TCP）或无连接（UDP）服务。网络层按 IP 首部 `Protocol` 字段决定把载荷交给哪个传输层协议，传输层再按 **16 位端口号（`0–65535`，仅在本机有效，TCP 与 UDP 各自独立编号）** 交付给目标进程：
- **请求与应答的端口交换**：上例查询报文的端口为 `Src = 53000, Dst = 53`；DNS 服务器回复时对调端口，`Src = 53, Dst = 53000`，客户端据此把回复交给等待响应的查询进程。
- **TCP 四元组分用**：普通未连接 UDP 套接字可按目的 IP 和目的端口接收多方报文；而 **已建立的 TCP 连接由四元组 `(Src IP, Src Port, Dst IP, Dst Port)` 唯一标识**，因此服务器即使所有连接都使用本机端口 `443`，只要客户端 IP 或客户端临时端口不同，也能准确区分到各自的已连接套接字。
- **IANA 端口号分类**：熟知端口 `0–1023`（端口 `0` 为保留值；常见 FTP 20/21、SSH 22、Telnet 23、SMTP 25、DNS 53、TFTP 69、HTTP 80、POP3 110、IMAP 143、SNMP 161、HTTPS 443）；登记端口 `1024–49151`；动态/临时端口 `49152–65535`。
- **常见协议承载速查**：UDP（DNS 短查询、TFTP、RIP、DHCP、SNMP、QUIC/HTTP3）；TCP（SMTP、Telnet、HTTP/1.1 & HTTP/2、FTP、POP3、IMAP、BGP）；直接封装在 IP 中（ICMP 1、IGMP 2、OSPF 89）。

## UDP 与实时媒体

> **考题示例（朋辈传输层 P10 & P13 改编）**
> 1. What fields belong to the $12\text{-byte}$ IPv4 pseudo-header used when computing the UDP checksum, and how does the receiver verify the checksum?
> 2. A VoIP sender emits one audio frame every $20\text{ ms}$ (at $0, 20, 40\text{ ms}$), which arrive at $0, 12, 40\text{ ms}$ due to network jitter. How does a playout buffer smooth playback?

### UDP 首部与检验和两阶段计算

UDP 无连接、面向报文（保留应用消息边界）、尽力交付，固定首部仅 **8 字节**：`源端口 (2 B)`（无需回复时可置 0）、`目的端口 (2 B)`、`长度 (2 B)`（首部 + 数据总字节，最小为 8 B）、`检验和 (2 B)`。

1. **发送端计算**：先把 UDP 检验和字段置 `0`；临时拼接 **12 B IPv4 伪首部**（源 IP 4 B + 目的 IP 4 B + `0` 1 B + 协议号 `17` 1 B + UDP 长度 2 B；**伪首部仅参与检验和计算，发送的数据报中没有这 12 字节**）；若数据长度为奇数，计算时在末尾补一个 `0x00` 字节；将所有 16 位字做 **二进制反码求和**（最高位进位回卷加到最低位，例如 `0x8001 + 0x8002 = 0x10003 → 0x0004`）后逐位取反（得 `0xFFFB`）。IPv4 中字段全 `0` 表示省略校验，若实际算得全 `0`，发送方写入全 `1`（`0xFFFF`）；IPv6 默认强制启用 UDP 校验和。
2. **接收端验算**：按同样规则拼接伪首部，将收到的检验和字段 **一并加入** 16 位反码求和；若总和为 `0xFFFF` 则判定通过，否则直接丢弃不重传。

### 实时媒体：RTP、RTCP 与播放缓冲

- **RTP**（常基于 UDP）用 **序号** 检测丢包与乱序、用 **时间戳** 恢复采样与播放时刻；**RTCP** 周期性反馈丢包率与抖动（Jitter），并建立音视频时钟同步映射。
- **播放缓冲（Playout Buffer）**：上例三帧分别在 `0、12、40 ms` 到达，间隔在 `12 ms` 与 `28 ms` 之间波动。接收端在收到首帧后设置一段初始缓冲延迟（如延迟 `25 ms` 再开播），使三帧分别在 `25、45、65 ms` 按固定 `20 ms` 节奏平滑播放；若某帧迟于预定播放时刻才到达，则按实时应用的播放策略处理（通常直接跳过，不阻塞等待重传）。

## TCP 首部与连接管理

> **考题示例（HW6 #7 & #6）**
> 1. What is the maximum payload size (in bytes) of a TCP segment encapsulated in an IPv4 packet without IP or TCP options?
> 2. A transport protocol assigns one sequence number per $128\text{-byte}$ TPDU using $8\text{-bit}$ sequence numbers, and maximum packet lifetime is $T = 30\text{ s}$. What is the maximum safe data rate (in bit/s) to avoid sequence-number wraparound?

TCP 是面向连接、点到点（四元组）、全双工、可靠的 **字节流** 协议，固定首部 **20 字节**，带选项最长 **60 字节**（`Data Offset` 单位 4 B，选项需填充至 4 B 倍数）。

<div class="dia"><svg viewBox="0 0 560 198" role="img" aria-label="TCP 20-byte fixed header with 4-bit offset, 4-bit reserved, and 8-bit flags" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">TCP 固定首部 20 字节精确位宽布局（Data Offset 单位 4 B）</text>
  <text x="16" y="34" class="mono small">TCP偏移</text>
  <text x="80" y="34" class="mono small">0</text><text x="195" y="34" class="mono small">1</text><text x="310" y="34" class="mono small">2</text><text x="425" y="34" class="mono small">3</text>
  <text x="16" y="58" class="mono small">0–3</text>
  <rect x="80" y="40" width="230" height="28" class="cell hl"/><text x="195" y="58" text-anchor="middle" class="mono small">Source Port (16 bit)</text>
  <rect x="310" y="40" width="230" height="28" class="cell hl"/><text x="425" y="58" text-anchor="middle" class="mono small">Destination Port (16 bit)</text>
  <text x="16" y="88" class="mono small">4–7</text>
  <rect x="80" y="70" width="460" height="28" class="node"/><text x="310" y="88" text-anchor="middle" class="mono small">Sequence Number (32 bit，本段首个字节编号)</text>
  <text x="16" y="118" class="mono small">8–11</text>
  <rect x="80" y="100" width="460" height="28" class="node"/><text x="310" y="118" text-anchor="middle" class="mono small">Acknowledgment Number (32 bit，ACK=1 时有效)</text>
  <text x="16" y="148" class="mono small">12–15</text>
  <rect x="80" y="130" width="57.5" height="28" class="cell"/><text x="108.75" y="148" text-anchor="middle" class="mono small">Off(4)</text>
  <rect x="137.5" y="130" width="57.5" height="28" class="cell"/><text x="166.25" y="148" text-anchor="middle" class="mono small">Res(4)</text>
  <rect x="195" y="130" width="115" height="28" class="cell wn"/><text x="252.5" y="148" text-anchor="middle" class="mono small wtxt">Flags (8)</text>
  <rect x="310" y="130" width="230" height="28" class="node"/><text x="425" y="148" text-anchor="middle" class="mono small">Receive Window rwnd (16 bit)</text>
  <text x="16" y="178" class="mono small">16–19</text>
  <rect x="80" y="160" width="230" height="28" class="cell"/><text x="195" y="178" text-anchor="middle" class="mono small">Checksum (伪首部协议号 6)</text>
  <rect x="310" y="160" width="230" height="28" class="cell"/><text x="425" y="178" text-anchor="middle" class="mono small">Urgent Pointer (URG=1 有效)</text>
</svg></div>

注：第 13 字节的 8 位控制标志依次为 **`CWR | ECE | URG | ACK | PSH | RST | SYN | FIN`**（Data Offset 4 bit + Reserved 4 bit + Flags 8 bit = 16 bit）。

- **关键字段语义与算例**：
  - **字节序号与控制位消耗**：普通数据段 `seq = 301`、载荷 `100 B` 覆盖字节 `301..400`，下一段 `seq = 401`。`SYN = 1` 和 `FIN = 1` 即使不携带应用数据也各占 1 个序号；无载荷纯 `ACK` 不占序号。`Acknowledgment Number` 仅在 `ACK = 1` 时有效。
  - **窗口字段与窗口扩大**：首部 `rwnd` 占 16 bit（不启用选项时最大通告 `65,535 B`）；启用 TCP 窗口扩大选项（Window Scale）可通告更大有效窗口（如 HW6 #8 的 `100 KB` 有效接收窗口）。
  - **MSS 与最大载荷（解 HW6 #7）**：标准以太网 MTU `1500 B` 下无选项 $\text{MSS} = 1500 - 20 - 20 = \mathbf{1460\text{ B}}$（仅计 TCP 载荷）。IPv4 总长上限 `65,535 B`，减去 20 B IP 首部和 20 B TCP 首部，TCP 理论最大载荷为 **`65,495 B`**。
  - **URG / PSH / RST**：`URG` 仅配合紧急指针指示紧急数据边界，不提高网络层转发优先级；`PSH` 提示接收端尽快交付应用；`RST` 异常复位连接。
  - **解 HW6 #6（每 TPDU 分配 1 个序号的抽象模型，切勿直接套用于 TCP 字节编号）**：8 位序号共可编号 $2^8 = 256$ 个 TPDU，在最大生存期 $T = 30\text{ s}$ 内不能绕回，故 $R_{\max} = \dfrac{256 \times 128 \times 8}{30} \approx \mathbf{8738.1\text{ bit/s}}$。

### 三次握手、四次挥手与 11 种状态

三次握手交换双方初始序号 $x, y$ 并防止滞留的旧 `SYN` 建立半开连接；四次挥手实现全双工两个方向的独立关闭（设客户端关闭前待发字节号为 $u$，服务器此前已发至 $v - 1$，服务器在 `CLOSE-WAIT` 期间可能继续发数据至 $w - 1$ 再发自己的 `FIN`）。

```mermaid
sequenceDiagram
  participant C as Client（主动打开）
  participant S as Server（LISTEN）
  C->>S: ① SYN=1, ACK=0, seq=x [C→SYN-SENT]
  S->>C: ② SYN=1, ACK=1, seq=y, ack=x+1 [S→SYN-RCVD]
  C->>S: ③ SYN=0, ACK=1, seq=x+1, ack=y+1 [C→ESTABLISHED]
  Note over S: 收到有效 ACK 后 S→ESTABLISHED
```

```mermaid
sequenceDiagram
  participant C as Client（主动关闭）
  participant S as Server（被动关闭）
  C->>S: ① FIN=1, seq=u [C→FIN-WAIT-1]
  S->>C: ② ACK=1, seq=v, ack=u+1 [S→CLOSE-WAIT, C→FIN-WAIT-2]
  S->>C: ③ FIN=1, ACK=1, seq=w, ack=u+1 [S→LAST-ACK]
  C->>S: ④ ACK=1, seq=u+1, ack=w+1 [C→TIME-WAIT 等 2MSL → CLOSED]
  Note over S: 收到最后 ACK 后 S→CLOSED
```

- **四次挥手关闭时刻（前提：无丢包、双向传播时延对称、服务器无剩余数据且立即关闭）**：设 `t = 0` 客户端发 `FIN` → `0.5 RTT` 服务器收 `FIN` 并立即回 `ACK` 与自己的 `FIN` → `1.0 RTT` 客户端收 `FIN` 并发最后 `ACK`，进入 `TIME-WAIT`（等待 `2MSL`，`MSL` 为最大报文段生存时间），故客户端最早 **`1 RTT + 2MSL`** 后关闭；最后 `ACK` 再经 `0.5 RTT` 到达服务器，故服务器最早 **`1.5 RTT`** 后关闭。
- **关键状态分支（不可把“收到 FIN”一概写作进 `CLOSE-WAIT`）**：
  - `ESTABLISHED` 收到对端有效 `FIN` → 被动关闭进入 **`CLOSE-WAIT`**（等待本端应用关闭），发本端 `FIN` 后进 **`LAST-ACK`**（等待对方确认）；
  - `FIN-WAIT-1` 收到对端 `FIN` → 若自身 `FIN` 尚未获确认（同时关闭），进入 **`CLOSING`**；若自身 `FIN` 已同时获确认，进入 **`TIME-WAIT`**；
  - `FIN-WAIT-2` 收到对端 `FIN` → 回复 `ACK` 进入 **`TIME-WAIT`**。

## 可靠传输、四大计时器与流量控制

> **考题示例 1（25–26 回忆卷大题 1 前两问改编）**
> Host A sends three consecutive TCP segments to Host B with starting sequence numbers `A1 = 1200`, `A2 = 2000`, and `A3 = 2800`. What is the payload length of `A1` and `A2`? If `A2` is lost while `A1` and `A3` arrive intact, what acknowledgment number does B send after receiving `A3`?
>
> **考题示例 2（HW6 #1）**
> Using Jacobson's smoothing formula with old-value weight $\alpha = 0.9$ and initial $\text{SRTT}_0 = 30\text{ ms}$, compute $\text{SRTT}$ after three measured RTT samples: $26\text{ ms}$, $32\text{ ms}$, and $24\text{ ms}$.

### 累计确认与 3 个重复 ACK 快速重传

- **解示例 1**：`A1` 覆盖字节 `1200..1999`（长 `2000 - 1200 = 800 B`），`A2` 覆盖字节 `2000..2799`（长 `800 B`）。收到 `A1` 后 B 回复 `ack = 2000`；`A2` 丢失而 `A3` 到达时，字节 `2000` 处仍存在缺口，TCP 采用 **累计确认（cumulative acknowledgment）**，B 仍回复 **`ack = 2000`**（这是第 1 个重复 ACK）。
- **快速重传触发过程**：一次乱序到达只产生 1 个重复 ACK，不会立刻触发快速重传。设发送端连发 5 段，第 2 段丢失：第 1 段到达产生原始 `ACK`；第 3、4、5 段到达分别产生第 1、2、3 个 **重复 ACK**（均指向第 2 段起始字节），发送端收齐 **3 个重复 ACK** 后不等超时即重传第 2 段；缺口补齐后，接收端累计确认号直接推进到第 5 段之后。

### 四大 TCP 计时器、Jacobson 估计与 Karn 规则

| 计时器 | 触发条件与动作 |
| :--- | :--- |
| **重传计时器 (RTO)** | 针对最早未确认段；到期时重传该段、将 RTO 加倍，并重新启动计时器 |
| **持续计时器 (Persist)** | 收到零窗口通告 `rwnd = 0` 后启动，定时发送零窗口探测，防止后续非零窗口通告丢失导致死锁 |
| **保活计时器 (Keepalive)** | 可选机制，连接长时间空闲时定期发送探测以检测对端是否存活 |
| **TIME-WAIT 计时器** | 主动关闭方发完最后 ACK 后等待 `2MSL`；期间若再次收到重传 `FIN`，重发 `ACK` 并重置 `2MSL` |

- **Jacobson / RFC 6298 变量与公式**：`SRTT` 为平滑往返时间估计，`RTTVAR` 为往返时间偏差估计，$R$ 为最新有效 RTT 测量样本，$G$ 为系统时钟粒度（timer granularity），`RTO` 为计算出的重传超时时间。做题前先确认题干给出的平滑权重乘旧值还是乘新样本：
  - **课堂旧值权重记号**（$\alpha = 7/8,\ \beta = 3/4$，HW6 给 $\alpha = 0.9$，24–25 #34 给 $\alpha = 0.8$）：
    $$\text{RTTVAR}_{\text{new}} = \beta \cdot \text{RTTVAR}_{\text{old}} + (1 - \beta) \cdot |\text{SRTT}_{\text{old}} - R|$$
    $$\text{SRTT}_{\text{new}} = \alpha \cdot \text{SRTT}_{\text{old}} + (1 - \alpha) \cdot R$$
    $$\text{RTO} = \text{SRTT}_{\text{new}} + \max(G,\ 4 \cdot \text{RTTVAR}_{\text{new}})$$
  - **RFC 6298 §2.3 记号**将 $\alpha = 1/8,\ \beta = 1/4$ 定义为新样本权重，计算结果完全等价。更新顺序均为 **先用旧 `SRTT` 更新 `RTTVAR`，再更新 `SRTT`**；首个样本直接置 $\text{SRTT} = R,\ \text{RTTVAR} = R/2$；RFC 6298 建议 RTO 低于 `1 s` 时上调至 `1 s`（即 `1 s` 为建议 **下限**）。
  - **解 HW6 #1（保留中间小数）**：$30 \to 0.9 \times 30 + 0.1 \times 26 = 29.6 \to 0.9 \times 29.6 + 0.1 \times 32 = 29.84 \to 0.9 \times 29.84 + 0.1 \times 24 = \mathbf{29.256\text{ ms}}$。（若采用 24–25 #34 的 $\alpha = 0.8$ 及对应样本序列，同理逐次迭代计算，例如由 `30` 经 `26, 32, 24` 得 `29.2 → 29.76 → 28.608`，或按原题样本算得 `30.144 ms`。）
- **区分两类独立事件（超时退避 vs Karn 样本过滤）**：
  1. **重传计时器到期**：重传最早未确认段，将 `RTO` 指数加倍并重新计时；
  2. **收到重传段的歧义 ACK（Karn 算法）**：无法判断该 ACK 对应原始发送还是重传，因此舍弃该 RTT 样本，**`SRTT` 与 `RTTVAR` 均不更新**，直到收到未重传段的新 ACK（或启用 TCP 时间戳选项消除歧义）再恢复更新。

### 流量控制、零窗口例外与糊涂窗口综合征

- **零窗口（`rwnd = 0`）下的两类行为**：接收端仍须处理包含紧急指示（`URG`）或复位（`RST`）的控制信息（紧急指示不额外增加可发送载荷额度）；发送端在持续计时器到期后发送 1 字节零窗口探测（可携带 1 字节新数据或重传数据）以获取最新窗口通告。
- **糊涂窗口综合征（Silly Window Syndrome）双侧治理**：
  - **发送端 — Nagle 算法**：允许立即发送第一小段；之后只要仍有未确认在途数据，后续小块数据在缓存中合并，直到 **所有已发数据全部获确认** 或 **待发数据攒够 1 MSS** 时再发送（与延迟 ACK 同时启用可能增大交互时延）；
  - **接收端 — Clark 方案**：当应用读取产生少量空闲空间时，暂不推进通告窗口的右边界，直到累计新增可用空间达到 $\min(\text{接收缓存一半},\ 1\text{ MSS})$ 再更新通告窗口（即使原通告窗口尚未归零也同样适用）。

## TCP 拥塞控制与现代演进

> **考题示例 1（HW6 #5）**
> A TCP connection runs over a $1\text{-Gbps}$ link with a one-way propagation delay of $10\text{ ms}$ and a maximum window size of $65{,}535\text{ B}$. Ignoring transmission and ACK delays, what are the maximum throughput (in Mbps) and link efficiency (rounded to one decimal place)?
>
> **考题示例 2（25–26 回忆卷大题 1 改编）**
> A TCP connection has $\text{MSS} = 1\text{ KB}$, $\text{ssthresh} = 32\text{ KB}$, and $\text{cwnd} = 24\text{ KB}$ when a timeout occurs. Under the course round-by-round model (assuming full window transmission), trace `ssthresh` and `cwnd` over the next $5$ successful transmission rounds.

### 有效发送窗口、三种 `rwnd` 题设与窗口吞吐率

`cwnd`（拥塞窗口）由发送端本地维护，不随 TCP 首部通告。有效发送窗口上限为 $\min(\text{rwnd},\ \text{cwnd})$；若题目询问“此刻还能新发送多少字节”，还须减去当前在途未确认字节（`FlightSize`）。做题时按题干区分三种 `rwnd` 条件：
1. **固定通告窗口（HW6 #2）**：设 `MSS = 2 KB`、初始 `cwnd = 1 MSS = 2 KB`、接收窗口维持 `rwnd = 24 KB`、`ssthresh` 足够大、`RTT = 10 ms`。慢开始按轮翻倍：`2 → 4 → 8 → 16 → 32 KB`，经过 **4 RTT = 40 ms** 后即可首次发送满窗口 `24 KB`。
2. **明确约定应用始终不读取接收缓存（2015 统考）**：设接收缓存 `16 KB` 且题干明确说明接收应用始终不读数据，`MSS = 1 KB`：初始发 `1 KB` → 1 RTT 后存 `1 KB`（`rwnd = 15, cwnd = 2`）→ 2 RTT 后存 `3 KB`（`rwnd = 13, cwnd = 4`）→ 3 RTT 后存 `7 KB`（`rwnd = 9, cwnd = 8`）→ **4 RTT 后存 `15 KB`（`rwnd = 1, cwnd = 16`）**，有效窗口缩为 $\min(16, 1) = \mathbf{1\text{ KB}}$。
3. **应用按固定速率部分读取**：每轮先加上本轮新到达字节，再减去本轮应用读走字节，得到剩余 `rwnd`。
- **解 HW6 #5（窗口受限吞吐率与效率）**：单程时延 $10\text{ ms} \Rightarrow \text{RTT} = 20\text{ ms} = 0.020\text{ s}$。在忽略发送时延和 ACK 长度的窗口受限模型下，最大吞吐率为：

  $$R_{\max} = \frac{65{,}535 \times 8\text{ bit}}{0.020\text{ s}} = 26.214\text{ Mbps} \approx \mathbf{26.2\text{ Mbps}}, \qquad \eta = \frac{26.214}{1000} \approx \mathbf{2.6\%}$$

### 拥塞演进：课内按轮模型与 RFC 5681 标准对照

| 机制环节 | 课内按轮简化模型（习题常用） | RFC 5681 标准规定 |
| :--- | :--- | :--- |
| **新 `ssthresh`** | 假设已用满当前窗口，取 `原 cwnd / 2`（绝非旧 `ssthresh` 一半） | 首次超时或快重传时取 $\max(\text{FlightSize} / 2,\ 2 \cdot \text{SMSS})$ |
| **慢开始转拥塞避免** | 每轮翻倍；翻倍越过 `ssthresh` 时在该轮截断至 `ssthresh` 并切入拥塞避免 | 每收到新确认按确认字节增长（常约 `+1 SMSS`）；`cwnd = ssthresh` 时两种阶段均允许，超过后进入拥塞避免 |
| **超时（Timeout）** | Tahoe 与 Reno 均重置 `cwnd = 1 MSS` | 重置 `cwnd = 1 SMSS` 并执行 RTO 加倍退避 |
| **3 个重复 ACK** | Tahoe 重置 `cwnd = 1 MSS`；Reno 简化为切到新 `ssthresh` 线性 `+1 MSS/RTT` | Tahoe 回到 `1 SMSS`；Reno 快速重传并临时置 `cwnd = ssthresh + 3 SMSS`，每多收 1 个重复 ACK 再 `+1 SMSS`，收到确认新数据的 ACK 后收回 `cwnd = ssthresh` 进入拥塞避免 |

- **解示例 2（25–26 回忆题改编）**：超时瞬间置 `ssthresh = 24 / 2 = 12 KB`、`cwnd = 1 KB`。注意区分 **本轮开始时窗口** 与 **本轮 ACK 返回后窗口**：

| 轮次 | 本轮开始时 `cwnd` | 本轮 ACK 返回后 `cwnd` | 所处阶段 |
| :---: | :---: | :---: | :--- |
| Round 1 | `1 KB` | `2 KB` | 慢开始 |
| Round 2 | `2 KB` | `4 KB` | 慢开始 |
| Round 3 | `4 KB` | `8 KB` | 慢开始 |
| Round 4 | `8 KB` | `12 KB`（触及门限截断） | 慢开始 → 拥塞避免 |
| Round 5 | `12 KB` | `13 KB` | 拥塞避免（`+1 KB`） |

  若题干显式给出下标提示（如 `Round 1: cwnd = 1`），则第 5 轮对应表中「本轮开始时 `cwnd`」即 `12 KB`；若问“第 5 轮成功传输结束后”，则为 `13 KB`。
- **HW6 #3 与 #4 独立验算**：
  - **HW6 #3**（`cwnd = 128 KB` 超时，10 轮成功传输）：`ssthresh = 64 KB`；6 轮慢开始 `1→2→4→8→16→32→64 KB`，再 4 轮拥塞避免 → 10 轮后 **`68 KB`**。
  - **HW6 #4**（`cwnd = 18 KB` 超时，4 轮成功传输）：`ssthresh = 9 KB`；课内触顶截断模型下 `1→2→4→8→9 KB`，4 轮后 **`9 KB`**。

<Walkthrough
  title="TCP 超时后 cwnd 逐轮演进（25–26 回忆题改编，MSS = 1 KB）"
  :steps="[
    '超时发生前：当前 ssthresh = 32 KB，cwnd = 24 KB，随后发生 Timeout。',
    '超时发生瞬间：新 ssthresh 更新为原 cwnd 的一半 = 12 KB，cwnd 重置为 1 MSS = 1 KB。',
    '第 1 轮慢开始结束：1 KB 翻倍为 2 KB。',
    '第 2 轮慢开始结束：2 KB 翻倍为 4 KB。',
    '第 3 轮慢开始结束：4 KB 翻倍为 8 KB。',
    '第 4 轮触及门限：按课内按轮模型截断至 ssthresh = 12 KB，并转入拥塞避免。',
    '第 5 轮拥塞避免结束：线性增加 1 MSS，达到 13 KB。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 176" role="img" aria-label="TCP cwnd slow start and congestion avoidance step by step">
      <text x="16" y="18" class="ttl">超时后 cwnd 演进（原 cwnd = 24 KB, 原 ssthresh = 32 KB → 新门限 12 KB）</text>
      <line x1="48" y1="146" x2="532" y2="146" class="axis"/>
      <line x1="48" y1="32" x2="48" y2="146" class="axis"/>
      <g data-show="1">
        <rect x="64" y="32" width="286" height="22" rx="4" class="cell wn" data-hl="1"/>
        <text x="207" y="47" text-anchor="middle" class="mono small wtxt">超时前：cwnd = 24 KB, ssthresh = 32 KB</text>
      </g>
      <g data-show="2-">
        <line x1="48" y1="74" x2="532" y2="74" stroke="#f59e0b" stroke-dasharray="5,4" stroke-width="1.5"/>
        <text x="58" y="67" class="small" fill="#f59e0b">新 ssthresh = 12 KB</text>
      </g>
      <text x="72" y="162" text-anchor="middle" class="mono small">超时后</text>
      <text x="158" y="162" text-anchor="middle" class="mono small">1轮后</text>
      <text x="244" y="162" text-anchor="middle" class="mono small">2轮后</text>
      <text x="330" y="162" text-anchor="middle" class="mono small">3轮后</text>
      <text x="416" y="162" text-anchor="middle" class="mono small">4轮后</text>
      <text x="502" y="162" text-anchor="middle" class="mono small">5轮后</text>
      <g data-show="2-"><circle cx="72" cy="140" r="5" class="node wn" data-hl="2"/><text x="72" y="130" text-anchor="middle" class="mono small">1</text></g>
      <g data-show="3-"><line x1="72" y1="140" x2="158" y2="134" stroke="#3b82f6" stroke-width="2.2"/><circle cx="158" cy="134" r="5" class="node" data-hl="3"/><text x="158" y="124" text-anchor="middle" class="mono small">2</text></g>
      <g data-show="4-"><line x1="158" y1="134" x2="244" y2="122" stroke="#3b82f6" stroke-width="2.2"/><circle cx="244" cy="122" r="5" class="node" data-hl="4"/><text x="244" y="112" text-anchor="middle" class="mono small">4</text></g>
      <g data-show="5-"><line x1="244" y1="122" x2="330" y2="98" stroke="#3b82f6" stroke-width="2.2"/><circle cx="330" cy="98" r="5" class="node" data-hl="5"/><text x="330" y="88" text-anchor="middle" class="mono small">8</text></g>
      <g data-show="6-"><line x1="330" y1="98" x2="416" y2="74" stroke="#3b82f6" stroke-width="2.2"/><circle cx="416" cy="74" r="5" class="node hl" data-hl="6"/><text x="416" y="60" text-anchor="middle" class="mono small">12 (截断)</text></g>
      <g data-show="7-"><line x1="416" y1="74" x2="502" y2="68" stroke="#10b981" stroke-width="2.5"/><circle cx="502" cy="68" r="5" class="node hl" data-hl="7"/><text x="502" y="54" text-anchor="middle" class="mono small">13 (+1)</text></g>
    </svg>
  </div>
</Walkthrough>

### 现代拥塞控制与传输协议演进

| 机制 / 协议 | 核心机制与限定条件 |
| :--- | :--- |
| **SACK（选择确认）** | 位于 TCP 选项区（无其他选项最多 4 块，带时间戳最多 3 块），在累计 ACK 外报告已收到的非连续字节区间，便于单轮多丢包精准补发 |
| **ECN（显式拥塞通知）** | 握手协商启用；路由器在支持 ECN 的 IP 分组打 `CE` 标记，接收端在 TCP 置 `ECE` 回报，发送端降窗后置 `CWR` 告知已响应 |
| **BBR** | 根据交付速率（`BtlBw`）与最小往返时延（`RTprop`）估计路径容量和传播时延，将控制目标对准 BDP（四状态：`STARTUP → DRAIN → PROBE_BW ↔ PROBE_RTT`）；具体拥塞信号依版本而定（较新 IETF BBR 草案也纳入丢包信号） |
| **TCP 公平性与 CUBIC** | 同 RTT 竞争流在 AIMD 下收敛到公平线；CUBIC 以距上次丢包时间的三次函数增长 `cwnd`，解决高 BDP 长肥管道恢复过慢问题 |
| **DCTCP** | 面向数据中心低时延场景：按观察窗口统计已标记 ECN 字节比例并平滑得到 $\alpha$，按 `cwnd ← cwnd × (1 - α/2)` 温和降窗 |
| **MPTCP** | 将单条逻辑 TCP 拆分为跨多网卡（如 Wi-Fi 与蜂窝）的多条子流并行传输或故障切换，对上层应用保持兼容 |
| **QUIC (HTTP/3)** | 基于 **UDP** 在用户态整合 TLS 1.3 与可靠传输；多条独立逻辑流复用同一连接，某一流丢包时其他流仍可继续交付（缓解跨流传输层队头阻塞，同一流内仍按序交付）；借助 Connection ID 在网络路径可用时支持连接迁移 |

## UDP vs TCP 协议选择与辅学录屏回听定位

| 场景类型 | 推荐传输方案 | 选择依据 |
| :--- | :--- | :--- |
| 文件下载、邮件、HTTP/1.1 & HTTP/2 | **TCP** | 需要完整、按序、可靠字节流与内置拥塞控制 |
| 实时音视频会议、DNS 短查询 | **裸 UDP**（或配合 RTP/RTCP） | 优先低时延与按时播放，容忍少量丢包，由应用层自理播放缓冲与码率控制 |
| 现代网页访问（HTTP/3） | **QUIC（基于 UDP 的可靠传输）** | 在 UDP 之上实现可靠传输、快速加密握手与多流独立交付 |

### 辅学录屏按需回听与讲义页码对照（2026-12-17 传输层专题 · 约 29 分钟）

以下按校对后的传输层讲义页码与录屏时间点整理，方便薄弱环节按需回看（术语与数值以正文公式与讲义为准）：

| 起始时间 | 讲义页码 | 主题与真题/练习定位 |
| :---: | :---: | :--- |
| `00:00` | P2–7 | 传输层四项服务、端口分类与常见协议承载 |
| `03:09` | P8–10 | UDP 特点、8 B 首部与 12 B IPv4 伪首部反码求和 |
| `05:50` | P11–13 | 2014/2018 统考 UDP 分用真题解析 + RTP/RTCP 与播放缓冲 |
| `07:23` | P14–15 | TCP 特性与首部 16 字段（字节序号与确认号计算示例） |
| `10:36` | P16–17 | 三次握手报文标志、状态变迁与 SYN 消耗序号规则 |
| `12:17` | P18–21 | 四次挥手半关闭、1.5 RTT / 1 RTT+2MSL 与 11 种状态含义 |
| `14:47` | P20–23 | 2011/2021 统考握手与释放真题解析（独立追踪两端状态） |
| `16:09` | P24–26 | 累计确认、超时/快速重传 + 2009 统考确认号推进例题 |
| `17:39` | P27–28 | 四大计时器、Jacobson / RFC 6298 公式与 Karn 算法 |
| `20:09` | P29–30 | 接收窗口流量控制、零窗口两项例外、Nagle 与 Clark 方案 |
| `22:31` | P31–32 | 拥塞窗口与有效发送窗口（扣除在途字节）、慢开始与门限 |
| `23:54` | P33–34 | 2015 统考慢开始与缓存消耗型 `rwnd` 逐轮列表计算 |
| `25:10` | P35 | Tahoe vs Reno 曲线拐点识别与快速恢复对比 |
| `27:12` | P36–37 | SACK 选择确认区间、ECN (CE/ECE/CWR) 与 BBR 估计 |
| `28:22` | P38–39 | UDP vs TCP 综合对照与应用场景选择 |

<SectionPractice section="transport" />
