# 传输层与拥塞控制

::: info 本章脉络（对齐朋辈辅学传输层 · 39 页 + 17 页 PPTX 讲师精注 + 韩劲松班 12/21 & HW6 补充）
按朋辈辅学传输层五小节展开：**① 传输层四项服务与三类端口 → ② UDP（8B 首部、IPv4 伪首部、RTP/RTCP 播放缓冲）→ ③ TCP 首部 16 字段与连接管理（握手/挥手/11 状态机）→ ④ TCP 可靠传输、四大计时器（Jacobson/RFC 6298/Karn）与流量控制（零窗口例外/Nagle+Clark）→ ⑤ TCP 拥塞控制（慢开始/Tahoe-Reno/SACK/ECN/BBR）+【本班 12/21 补充】公平性/CUBIC/DCTCP/MPTCP/QUIC**。
:::

## 传输层服务与端口（朋辈 01）

> **一句话记住**：传输层实现 **端到端的进程间逻辑通信**，承担四项核心职责——**逻辑通信、复用/分用、全报文差错检测、面向连接(TCP)/无连接(UDP)服务**；端口号为 16 位（`0–65535`），**仅在本机有意义，TCP 与 UDP 各自独立编号**！

- **传输层 vs 网络层的复用/分用辨析（辅学讲义 P5）**：网络层靠 IPv4 首部 `Protocol` 字段决定把载荷交给 TCP 还是 UDP（主机内协议分用）；传输层靠 **目的端口号** 把报文交给具体的应用进程（进程级分用）。
- **三类端口号范围（朋辈 P6）**：
  - **熟知端口（Well-Known）**：`0–1023`（FTP 20/21、SSH 22、Telnet 23、SMTP 25、DNS 53、TFTP 69、HTTP 80、POP3 110、IMAP 143、SNMP 161、HTTPS 443）；
  - **登记端口（Registered）**：`1024–49151`；
  - **动态/私有端口（Ephemeral）**：`49152–65535`（客户端临时端口）。
- **常见协议底层承载速记（朋辈 P7）**：
  - **UDP**：DNS（短查询）、TFTP、RIP、DHCP、SNMP、QUIC（HTTP/3）；
  - **TCP**：SMTP、Telnet、HTTP/1.1 & HTTP/2、FTP、POP3、IMAP、BGP；
  - **直接由 IP 承载**：ICMP (1)、IGMP (2)、OSPF (89)。

## UDP 与实时媒体（朋辈 02）

> **一句话记住**：UDP **无连接、面向报文（保留应用消息边界）、8 字节极简首部、尽力交付**；校验和临时拼接 **12 字节 IPv4 伪首部** 做 16 位反码求和（绝不上链发送！），**RTP/RTCP + 播放缓冲** 支撑实时音视频。

1. **UDP 8 字节首部四字段**：`源端口 (2B)`（无需回信可置 0）+ `目的端口 (2B)`（**接收端分用依据！**）+ `长度 (2B)`（首部 + 数据总字节，最小为 8 B）+ `检验和 (2B)`。
2. **IPv4 伪首部与检验和细节（朋辈 P10 PPTX 备注精华）**：
   - 临时拼接 **12 B 伪首部**：源 IP (4B) + 目的 IP (4B) + `0` (1B) + 协议号 `17` (1B) + UDP 长度 (2B)；
   - 若数据字节数为 **奇数**，仅计算时在末尾补一个全零字节（不随包发送）；
   - 将所有 16 位字做 **二进制反码求和**（最高位进位回卷加到最低位）再逐位取反；
   - **极易忽略的细节**：IPv4 中检验和字段全 `0` 表示发送方省略检验；若实际算出的检验和恰好全 `0`，则写入全 `1`（`0xFFFF`）发出；IPv6 默认强制校验。检错失败直接丢弃，不重传。
3. **实时媒体：RTP、RTCP 与播放缓冲（朋辈 P13）**：
   - **RTP**（常跑在 UDP 上）：用 **序号** 识别丢包与乱序、用 **时间戳** 安排播放时刻；
   - **RTCP**：反馈丢包率与网络抖动（Jitter），并建立音视频同步时钟映射；
   - **播放缓冲（Playout Buffer）**：先缓一小段再按固定节奏（如每 20 ms 一帧）播放以抹平抖动；迟于播放时限到达的帧直接跳过，绝不卡死等重传。

## TCP 首部与连接管理（朋辈 03 + HW6 补充）

> **一句话记住**：TCP 是 **面向连接、点到点（四元组）、全双工、可靠字节流**；**SYN 和 FIN 即使不带数据也各占 1 个序号，纯 ACK 不占序号**；主动关闭方最后必等 **TIME-WAIT (2MSL)**！

<div class="dia"><svg viewBox="0 0 560 198" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">TCP 固定首部 20 字节布局（数据偏移单位 4B，选项最多 40B → 首部最长 60B）</text>
  <text x="16" y="34" class="mono small">TCP偏移</text>
  <text x="80" y="34" class="mono small">0</text><text x="195" y="34" class="mono small">1</text><text x="310" y="34" class="mono small">2</text><text x="425" y="34" class="mono small">3</text>
  <text x="16" y="58" class="mono small">0–3</text>
  <rect x="80" y="40" width="230" height="28" class="hl"/><text x="195" y="58" text-anchor="middle" class="mono small">Source Port (16 bit)</text>
  <rect x="310" y="40" width="230" height="28" class="hl"/><text x="425" y="58" text-anchor="middle" class="mono small">Destination Port (16 bit)</text>
  <text x="16" y="88" class="mono small">4–7</text>
  <rect x="80" y="70" width="460" height="28" class="node"/><text x="310" y="88" text-anchor="middle" class="mono small">Sequence Number (32 bit，本段首个数据字节的编号)</text>
  <text x="16" y="118" class="mono small">8–11</text>
  <rect x="80" y="100" width="460" height="28" class="node"/><text x="310" y="118" text-anchor="middle" class="mono small">Acknowledgment Number (32 bit，期望收到的下一字节号)</text>
  <text x="16" y="148" class="mono small">12–15</text>
  <rect x="80" y="130" width="76" height="28" class="cell"/><text x="118" y="148" text-anchor="middle" class="mono small">Offset(4)</text>
  <rect x="156" y="130" width="154" height="28" class="wn"/><text x="233" y="148" text-anchor="middle" class="mono small wtxt">CWR ECE URG ACK PSH RST SYN FIN</text>
  <rect x="310" y="130" width="230" height="28" class="node"/><text x="425" y="148" text-anchor="middle" class="mono small">Receive Window rwnd (16 bit)</text>
  <text x="16" y="178" class="mono small">16–19</text>
  <rect x="80" y="160" width="230" height="28" class="cell"/><text x="195" y="178" text-anchor="middle" class="mono small">Checksum (覆盖伪首部+首部+数据)</text>
  <rect x="310" y="160" width="230" height="28" class="cell"/><text x="425" y="178" text-anchor="middle" class="mono small">Urgent Pointer (URG=1 有效)</text>
</svg></div>

- **关键首部与载荷必考数（朋辈 P15 备注 + HW6 #7）**：
  - **MSS（最大报文段长度）**：仅计 TCP 载荷，不含首部！在标准以太网 MTU 1500 B 下，减 20 B IP 首部和 20 B TCP 首部 $\Rightarrow \text{MSS} = \mathbf{1460\text{ B}}$。
  - **TCP 理论最大载荷（HW6 #7）**：IPv4 总长上限 $65{,}535 - 20\text{ (IP)} - 20\text{ (TCP)} = \mathbf{65{,}495\text{ bytes}}$。
  - **URG 标志**：仅指示紧急数据边界，**不提供网络层转发高优先级**；**PSH**：提示接收方尽快交付应用；**RST**：异常复位连接。
  - **【HW6 #6 补充】由最大生存期 $T$ 和 $n$ 位序号求最大连接速率**：为防旧报文序号绕回碰撞，$R_{\max} = \dfrac{2^n \times L_{\text{TPDU}} \times 8}{T}$（如 $L=128\text{ B}, n=8, T=30\text{ s} \Rightarrow 8738.1\text{ bps}$）。

### 三次握手、四次挥手与 11 种状态（朋辈 P16–21）

```mermaid
sequenceDiagram
  participant C as Client（主动打开/关闭）
  participant S as Server（LISTEN）
  Note over C,S: —— 三次握手（防旧 SYN 半开连接） ——
  C->>S: ① SYN=1, ACK=0, seq=x [C→SYN-SENT]
  S->>C: ② SYN=1, ACK=1, seq=y, ack=x+1 [S→SYN-RCVD]
  C->>S: ③ SYN=0, ACK=1, seq=x+1, ack=y+1 [可带数据 → ESTABLISHED]
  Note over C,S: —— 四次挥手（全双工半关闭） ——
  C->>S: ① FIN=1, seq=u [C→FIN-WAIT-1]
  S->>C: ② ACK=1, seq=v, ack=u+1 [S→CLOSE-WAIT, C→FIN-WAIT-2]
  S->>C: ③ FIN=1, ACK=1, seq=w, ack=u+1 [S→LAST-ACK]
  C->>S: ④ ACK=1, seq=u+1, ack=w+1 [C→TIME-WAIT 等 2MSL → CLOSED]
```

- **四次挥手耗时速算（朋辈 P18 备注）**：若服务器无剩余数据立即发 FIN 且忽略处理时间，从客户端发 FIN 算起，**服务器最早 `1.5 RTT` 后关闭，客户端最早 `1 RTT + 2MSL` 后关闭**！
- **状态机易错勘误（朋辈 P21 备注）**：
  - 收到对端 `FIN` 进入 **`CLOSE-WAIT`**（等本端应用关闭），**不是直接 `CLOSED`**！
  - **`LAST-ACK`** 的准确含义是 **“本端已发最后的 FIN，等待对方确认”** （原教材某表曾误与 `TIME-WAIT` 混淆）；
  - **`CLOSING`** 表示双方同时发起关闭，本端已收到对端 FIN 但还在等自己 FIN 的 ACK。

## 可靠传输、四大计时器与流量控制（朋辈 04）

> **一句话记住**：TCP 用 **累计确认 + 单一最早未确认段 RTO + 3 个重复 ACK 快速重传** 保证可靠；用 **Jacobson 公式（先算 `RTTVAR` 再算 `SRTT`，$\alpha$ 乘旧值）+ Karn 算法** 动态定超时；用 **`rwnd` + 持续计时器 + Nagle/Clark** 做流量控制！

### 四大 TCP 计时器（朋辈 P27）

| 计时器 | 触发条件与动作 |
| :--- | :--- |
| **重传计时器 (RTO)** | 最早未确认段超时后重传，且将 RTO 指数加倍（Karn 退避） |
| **持续计时器 (Persist)** | 收到零窗口通告 `rwnd=0` 后启动，定时发 1 B **窗口探测**，防止非零窗口更新报文丢失导致死锁 |
| **保活计时器 (Keepalive)** | 可选机制，连接长时间空闲时定期发探测确认对端是否存活 |
| **TIME-WAIT 计时器** | 主动关闭方发完最后 ACK 后等 `2MSL`（若期间再收到重传 FIN，重发 ACK 并重置 `2MSL` 计时） |

### Jacobson / RFC 6298 超时估计与 Karn 算法（本班与朋辈完全一致！）

下面沿用课堂记号，$\alpha=7/8$ 和 $\beta=3/4$ 分别乘旧的 SRTT 和 RTTVAR。RFC 6298 §2.3 把这两个字母定义为新样本和新偏差的权重，建议值分别为 $1/8$ 和 $1/4$。例如，旧 SRTT 为 40 ms、新样本为 32 ms 时，两种写法都得到 $40\times 7/8+32\times 1/8=39$ ms。

$$\text{RTTVAR}_{\text{new}} = \beta \cdot \text{RTTVAR}_{\text{old}} + (1 - \beta) \cdot |\text{SRTT}_{\text{old}} - R| \quad (\beta = 3/4)$$
$$\text{SRTT}_{\text{new}} = \alpha \cdot \text{SRTT}_{\text{old}} + (1 - \alpha) \cdot R \quad (\alpha = 7/8,\ \text{作业常给 }0.8\text{ 或 }0.9)$$
$$\text{RTO} = \text{SRTT}_{\text{new}} + \max(G,\ 4 \cdot \text{RTTVAR}_{\text{new}})$$

- **两项重要说明（朋辈 P28 备注）**：① 更新顺序为 **先算 `RTTVAR` 再算 `SRTT`**（拿到首个样本 $R$ 时直接置 $\text{SRTT}=R, \text{RTTVAR}=R/2$）；② RFC 6298 建议 RTO 低于 `1 s` 时向上取到 `1 s`（即 `1 s` 是建议**下限**，原课件第 84 页曾笔误写成上限）。
- **Karn 算法**：重传段的 ACK 存在确认二义性（分不清确认的是原发还是重传），因此 **跳过重传段的 RTT 样本不更新 SRTT**，直到收到未重传段的新 ACK 才恢复更新（或启用 TCP 时间戳选项消除歧义）。

### 流量控制、零窗口例外与糊涂窗口综合征（朋辈 P29–30）

- **零窗口下的两项例外**：即使对端通告 `rwnd = 0`，仍允许 ① 处理 **紧急指示（URG）** 等控制信息；② 发送端发送 **1 字节零窗口探测段** 触发对方重报最新窗口。
- **糊涂窗口综合征（Silly Window Syndrome）双侧治理**：
  - **发送端 — Nagle 算法**：连接上先发第 1 小段；**在已发数据尚未获确认前**，后续小块数据暂存发送缓存，等收到 ACK 或攒够 **1 MSS** 再发（注意：Nagle 与延迟 ACK 叠加可能增大交互时延）；
  - **接收端 — Clark 方案**：缓存腾出很小时不立刻通告窗口，等空闲空间达到 **$\min(\text{接收缓存一半},\ 1\text{ MSS})$** 再通告非零窗口。

## TCP 拥塞控制与现代演进（朋辈 05 + 12/21 第 14 次课补充）

> **一句话记住**：**`cwnd` 由发送端本地维护，接收端并不知道且不随 TCP 首部通告**，有效发送窗口上限 $= \mathbf{\min(\text{rwnd},\ \text{cwnd})}$（若问“此刻还能新发多少字节”，**还须扣除在途已发未确认字节**）；**慢开始每 RTT 翻倍到 `ssthresh`，拥塞避免每 RTT `+1 MSS`**；**超时** Tahoe/Reno 均砍半 `ssthresh` 且 `cwnd=1 MSS`，**3 重复 ACK** 时 Reno 触发快速恢复直接从新 `ssthresh` 线性增长！

### 经典必考坑：接收缓存消耗型 `rwnd` 制约（2015 统考，朋辈 P33–34）

做慢开始计算题时务必先看清题干：**只要题目没有明确说“接收端应用层持续取走数据”，就绝不能把 `rwnd` 当成常量**，必须逐轮同步扣减接收端剩余缓存！例如接收缓存初始 16 KB 且应用不读，发端从 `cwnd = 1 KB`（MSS = 1 KB）慢开始：
- 初始发 1 KB $\to$ 1 RTT 后缓存已存 1 KB，`rwnd = 15`，`cwnd = 2`（发 2 KB）；
- 2 RTT 后缓存已存 3 KB，`rwnd = 13`，`cwnd = 4`（发 4 KB）；
- 3 RTT 后缓存已存 7 KB，`rwnd = 9`，`cwnd = 8`（发 8 KB）；
- **4 RTT 后**：缓存已存 15 KB，`rwnd = 1`，`cwnd = 16` $\implies$ 发送窗口 $= \min(16, 1) = \mathbf{1\text{ KB}}$！切勿只盯 `cwnd` 忘了扣 `rwnd`！

<Walkthrough
  title="TCP 超时后 cwnd 逐轮演进（25–26 大题 1 & HW6 #3/#4 标准解）"
  :steps="[
    '场景（25–26 大题 1）：MSS = 1 KB，当前 ssthresh = 32 KB，cwnd = 24 KB，随后发生 Timeout！',
    'Timeout 发生瞬间：ssthresh 更新为当前 cwnd 的一半 = 24 / 2 = 12 KB（绝不是旧 ssthresh 32 的一半！）；cwnd 摔回 1 MSS = 1 KB。',
    '后续成功轮次（慢开始每 RTT 翻倍）：第 1 轮后 1 → 2 KB；第 2 轮后 2 → 4 KB；',
    '第 3 轮后 4 → 8 KB；第 4 轮后原应翻倍到 16，但触及 ssthresh = 12 KB 必须封顶 ⇒ 12 KB（切换拥塞避免）；',
    '第 5 轮后（拥塞避免线性 +1 MSS）：12 + 1 = 13 KB！（注：若题干显式给出 Hint 如 Round1: cwnd=1, Round2: cwnd=2，则第 5 轮对应 1→2→4→8→12 KB，考场严格顺着题干 Hint 记号写！）'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 170" role="img" aria-label="TCP cwnd slow start and congestion avoidance">
      <text x="16" y="18" class="ttl">超时后 cwnd 演进（ssthresh = 12 KB，MSS = 1 KB）</text>
      <line x1="48" y1="140" x2="530" y2="140" class="axis"/>
      <line x1="48" y1="30" x2="48" y2="140" class="axis"/>
      <line x1="48" y1="68" x2="530" y2="68" stroke="#f59e0b" stroke-dasharray="5,4" stroke-width="1.5"/>
      <text x="442" y="62" class="small" fill="#f59e0b">ssthresh = 12 KB</text>
      <text x="68" y="156" text-anchor="middle" class="mono small">超时后</text>
      <text x="155" y="156" text-anchor="middle" class="mono small">1轮后</text>
      <text x="242" y="156" text-anchor="middle" class="mono small">2轮后</text>
      <text x="329" y="156" text-anchor="middle" class="mono small">3轮后</text>
      <text x="416" y="156" text-anchor="middle" class="mono small">4轮后</text>
      <text x="503" y="156" text-anchor="middle" class="mono small">5轮后</text>
      <g data-show="2-"><circle cx="68" cy="134" r="5" class="wn" data-hl="2"/><text x="68" y="124" text-anchor="middle" class="mono small">1</text></g>
      <g data-show="3-"><line x1="68" y1="134" x2="155" y2="128" stroke="#3b82f6" stroke-width="2.2"/><circle cx="155" cy="128" r="5" class="node" data-hl="3"/><text x="155" y="118" text-anchor="middle" class="mono small">2</text><line x1="155" y1="128" x2="242" y2="116" stroke="#3b82f6" stroke-width="2.2"/><circle cx="242" cy="116" r="5" class="node" data-hl="3"/><text x="242" y="106" text-anchor="middle" class="mono small">4</text></g>
      <g data-show="4-"><line x1="242" y1="116" x2="329" y2="92" stroke="#3b82f6" stroke-width="2.2"/><circle cx="329" cy="92" r="5" class="node" data-hl="4"/><text x="329" y="82" text-anchor="middle" class="mono small">8</text><line x1="329" y1="92" x2="416" y2="68" stroke="#3b82f6" stroke-width="2.2"/><circle cx="416" cy="68" r="5" class="hl" data-hl="4"/><text x="416" y="56" text-anchor="middle" class="mono small">12 (封顶)</text></g>
      <g data-show="5-"><line x1="416" y1="68" x2="503" y2="62" stroke="#10b981" stroke-width="2.5"/><circle cx="503" cy="62" r="5" class="hl" data-hl="5"/><text x="503" y="50" text-anchor="middle" class="mono small">13 (+1)</text></g>
    </svg>
  </div>
</Walkthrough>

### SACK、ECN、BBR 与【本班 12/21 第 14 次课补充】

| 机制 / 协议 | 来源 | 核心要点 |
| :--- | :--- | :--- |
| **SACK（选择确认）** | 朋辈 P36 | 位于 TCP 选项区（无其他选项最多 4 块，带时间戳最多 3 块），在累计 ACK 外补充报告 **已收到的非连续字节区间**，单轮多丢包时精准补发 |
| **ECN（显式拥塞通知）** | 朋辈 P36 | 握手协商启用；路由器给 IP 包标 **CE**，接收端用 TCP **ECE** 回报，发送端降窗并置 **CWR** 告知已响应 |
| **BBR** | 朋辈 P37 + 12/21 | 不把丢包当拥塞信号，直接测 **瓶颈带宽 `BtlBw`** 与 **最小 RTT `RTprop`**，把在途量控在 **$\text{BDP} = \text{BtlBw}\times\text{RTprop}$** 附近（四状态：STARTUP → DRAIN → PROBE_BW ↔ PROBE_RTT） |
| **TCP 公平性与 CUBIC** | 本班 12/21 补充 | 同 RTT 竞争流靠 **AIMD**（45° 加性增 + 原点等比乘性减）收敛至公平线；**CUBIC** 用距上次丢包时间的三次函数解决长肥管道恢复过慢 |
| **DCTCP** | 本班 12/21 补充 | 面向数据中心微突发：统计 ECN 标记比例 $\alpha$，按 `cwnd ← cwnd × (1 - α/2)` 平滑微调而非粗暴砍半 |
| **MPTCP** | 本班 12/21 补充 | 单条 TCP 拆成跨多网卡（如 Wi-Fi + 5G）的多条子流并行聚合与故障切换，对上层应用透明 |
| **QUIC (HTTP/3)** | 本班 12/21 补充 | 跑在 **UDP** 上、用户态整合 TLS 1.3 快速建连、**独立多流消除队头阻塞**、用 Connection ID 支持 IP 切换不断连 |

## UDP vs TCP 协议选择与辅学录屏回听定位

> **一句话记住**：需要完整有序交付（如文件下载、网页、邮件）选 **TCP**；实时音视频优先保证按时播放、容忍少量丢包并由应用层自理抖动缓冲与码率控制，选 **UDP**。

### 辅学录屏按需回听与讲义页码对照（2026-12-17 传输层专题 · 约 29 分钟）

以下按校对后的传输层讲义页码与录屏时间点整理，方便薄弱环节精准定位（术语与数值请以正文公式与讲义为准）：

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
