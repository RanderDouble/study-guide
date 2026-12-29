# 介质访问控制、局域网与广域网

IEEE 802 将数据链路层细分为 **LLC（逻辑链路控制）** 与 **MAC（介质访问控制）** 两个子层。MAC 子层解决多个站点共享同一广播信道时的接入协调问题。

## 介质访问控制（MAC）协议

> **考题示例 1（HW4 #1）**
> A group of $N$ stations share a $56\text{-kbps}$ pure ALOHA channel. Each station outputs a $1000\text{-bit}$ frame on average once every $100\text{ s}$ (stations can buffer outgoing frames). What is the maximum value of $N$?
>
> **考题示例 2（HW4 #3）**
> Consider building a CSMA/CD network running at $1\text{ Gbps}$ over a $1\text{-km}$ cable with no repeaters. The signal speed in the cable is $200{,}000\text{ km/s}$. What is the minimum frame size in bytes?

### ALOHA、CSMA 与 CSMA/CD

在固定帧长、泊松到达的理想随机接入模型中，记 **每帧时间（frame time）内全网平均尝试发送的总帧数（含重传）为 $G$**，**每帧时间内成功送达的平均帧数为吞吐率 $S$**。
- **纯 ALOHA**：任意时刻均可发送。若帧 $A$ 在 $[t_0, t_0 + T]$ 发出，任何在 $(t_0 - T, t_0 + T)$ 内开始发送的帧都会与其重叠碰撞，故冲突脆弱期为 **$2$ 帧时**，吞吐率 $S = G e^{-2G}$，在 $G = 0.5$ 时取得上限 $S_{\max} = \dfrac{1}{2e} \approx \mathbf{18.4\%}$。
  - **解 HW4 #1**：信道最大有效吞吐率为 $56{,}000 \times \dfrac{1}{2e} \approx 10{,}300.62\text{ bit/s}$；每站平均产生速率为 $\dfrac{1000\text{ bit}}{100\text{ s}} = 10\text{ bit/s}$；最大站点数 $N_{\max} = \left\lfloor \dfrac{10{,}300.62}{10} \right\rfloor = \mathbf{1030}$。
- **时隙 ALOHA（Slotted ALOHA）**：时间划分为等长时隙，站点只能在时隙起点发送，脆弱期缩减为 **$1$ 帧时**，吞吐率 $S = G e^{-G}$，在 $G = 1$ 时取得上限 $S_{\max} = \dfrac{1}{e} \approx \mathbf{36.8\%}$。
- **三种 CSMA（先听后发）**：当站点有数据待发且监听到信道由忙转闲时：
  - **1-持续（1-persistent）**：持续监听，一检测到空闲立即以概率 $1$ 发送；
  - **非持续（Non-persistent）**：检测到忙就放弃监听、随机等待一段时间再重新监听；
  - **$p$-持续（$p$-persistent，用于时隙信道）**：检测到空闲时以概率 $p$ 在当前时隙发送、以概率 $1 - p$ 推迟到下一时隙再监听。
- **CSMA/CD（带碰撞检测的载波监听，半双工有线以太网）**：采用 1-持续并边发边听；检测到碰撞后发送 **`32 bit` 干扰信号（jam signal）** 通知全网并中止本次发送。
  - **最短帧长约束**：为确保发端在整帧发完前就能感知最远端的碰撞，需满足 $L / R \ge 2\tau$，按整数个字节向上取整得：
    $$L_{\min,\text{B}} = \left\lceil \frac{2 R \tau}{8} \right\rceil$$
    **解 HW4 #3**：$2\tau = 2 \times \dfrac{1\text{ km}}{200{,}000\text{ km/s}} = 10^{-5}\text{ s}$，$L_{\min} = 10^9 \times 10^{-5} = 10{,}000\text{ bits} = \mathbf{1250\text{ B}}$。
  - **两站均检测到碰撞的时间范围（从最早发送端开始计时）**：设总线两端单程传播时延为 $\tau$。两站同时发送时，信号在中点相遇再传回两端，均在 **$\tau$** 后检测到碰撞（最短）；甲先发、乙在甲信号即将到达时开始发送，乙几乎立刻感知冲突，甲在接近 **$2\tau$** 时才检测到碰撞（最坏）。
  - **截断二进制指数退避（HW4 #5–6 & 24–25 #28）**：第 $c$ 次碰撞后，从 $[0,\ 2^{\min(c, 10)} - 1]$ 随机抽整数 $r$，等待 $r \cdot T_{\text{slot}}$ 后重传（第 3 次碰撞上限为 `7`，第 10 次起截断上限为 `1023`，第 16 次失败则放弃报错）。在 IEEE 802.3 中，10/100 Mbps 半双工标准时间片 `slotTime` 为 `512 bit times`（10 Mbps 下为 $51.2\ \mu\text{s}$），千兆半双工为 `4096 bit times`；理论模型题以争用期为单位时则代入 $T_{\text{slot}} = 2\tau$。设计目的是 **自适应网络负载（adaptive to network load）**。

### 无线局域网接入：IEEE 802.11 CSMA/CA 与 MACA

> **考题示例（24–25 回忆卷 #24 改编）**
> In MACA, station A sends an RTS to station B, and station C hears A's RTS but does **not** hear B's CTS. Under the simplified MACA range model, what may station C do?
>
> - A. Remain silent for the entire data transmission
> - B. Transmit to another station after waiting long enough for B's CTS to finish
> - C. Immediately send a Jam signal
> - D. Send a CTS back to A

无线信道信号衰减快，发端自身发射功率远大于远端来波，无法边发边听执行碰撞检测，同时面临两类空间问题：
- **隐藏终端（Hidden Terminal）**：A 与 C 彼此超出对方监听范围，同时向中间的 B 发送帧，两路信号在 B 处发生碰撞。
- **暴露终端（Exposed Terminal）**：B 向 A 发送时，邻近的 C 听到 B 在发送而误判信道忙，推迟了本可以发给远处 D 的帧。

802.11 DCF 采用 **CSMA/CA（冲突避免）**，核心规则如下：
1. **帧间间隔（IFS）优先级**：$\text{SIFS} < \text{PIFS} < \text{DIFS}$。**SIFS** 最短，用于 **ACK、CTS、连续分片及对 AP 轮询的响应**，让这些控制或续传帧先于其他站的新数据帧发送；**PIFS** 用于集中式无竞争轮询（PCF）；普通新数据帧须等待 **DIFS**。
2. **退避与冻结条件**：在课程简化 DCF 模型中，若站点首次发送且检测到信道已空闲满 DIFS，可直接发送；若信道忙、需要重传或连续发送下一帧，则进入二进制指数随机退避。**倒计时期间若信道变忙则冻结计数值**，待信道再次空闲满 DIFS 后继续倒数。例如退避计数从 `3 → 2 → 1` 时信道变忙，计数冻结在 `1`，恢复空闲满 DIFS 后继续 `1 → 0` 随即发送。
3. **显式确认适用范围**：接收端正确收到 **需要确认的单播数据帧** 后，间隔 SIFS 回发 **ACK**；若发端超时未收到 ACK 则指数退避重传。传统无线广播与组播帧不逐帧回发 ACK。
4. **RTS/CTS 与虚拟载波监听（NAV）**：
   - 在 **802.11 DCF** 中，RTS 与 CTS 帧首部均携带 **Duration（持续时间）** 字段，听到的其他站据此设置 **NAV（网络分配向量）** 倒计时静默，完整交互顺序为 `DIFS (+ 退避) → RTS → SIFS → CTS → SIFS → DATA → SIFS → ACK`。
   - 在 **MACA 简化模型（24–25 #24）** 中，只要听到收端 B 的 **CTS** 就说明位于 B 的干扰范围内，必须全程静默（防隐藏终端）；若只听到发端 A 的 RTS 而未听到 B 的 CTS，在理想无线范围假设下说明 C 不在 B 的接收干扰区内，等待足够让 CTS 结束的时间后即可发送（缓解暴露终端），因此上题选 **B**。

### 无冲突接入与有限竞争

- **无冲突协议（Collision-Free，24–25 #17）**：**位图预约（Bit-Map）**、**令牌传递（Token Passing）**、**二进制倒计数（Binary Countdown）**。
  - **二进制倒计数逐位仲裁示例**：设 4 个待发站点地址分别为 `0010`、`0100`、`1001`、`1010`，从最高位依次广播各自比特（信道执行按位或，读到 `1` 而自身发 `0` 的站点立刻退出）：第 3 位 `1001` 与 `1010` 发 `1`，淘汰 `0010`、`0100`；第 2 位两者均为 `0`；第 1 位 `1010` 发 `1`，淘汰 `1001`，最终 **`1010`** 胜出并发送。
- **有限竞争协议**：**自适应树搜索（Adaptive Tree Walk）**，轻载时全树共同争用降低时延，发生碰撞时递归拆分子树减少竞争者。

## 局域网：以太网、IEEE 802.11 与 VLAN

> **考题示例（24–25 回忆卷 #26 & #27 改编）**
> 1. In an Ethernet frame, which field immediately precedes the Destination MAC address and marks the actual start of the frame?
> 2. Which statement about VLANs (IEEE 802.1Q) is correct?
>    - A. Stations in the same VLAN belong to the same broadcast domain
>    - B. Stations in different VLANs can exchange frames directly at Layer 2 without a router
>    - C. Each VLAN tag adds 8 bytes after the FCS
>    - D. A Layer-2 switch without VLAN configuration splits every port into a separate broadcast domain

### 以太网帧格式、直通交换与速率标准

常规无标签以太网帧有效长度为 **64–1518 字节**（计长范围从 **Dest MAC** 到 **FCS**，不含物理层的 7 B Preamble 与 1 B SFD；**SFD `10101011`** 标志着帧正式开始）。

<div class="dia"><svg viewBox="0 0 560 80" role="img" aria-label="Ethernet V2 and IEEE 802.3 frame layout" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">以太网 V2 / IEEE 802.3 帧格式（无标签 64–1518 B，单标签 ≤ 1522 B）</text>
  <rect x="12" y="28" width="64" height="38" class="cell"/><text x="44" y="45" text-anchor="middle" class="mono small">Preamble</text><text x="44" y="59" text-anchor="middle" class="small">7 B</text>
  <rect x="76" y="28" width="38" height="38" class="cell hl"/><text x="95" y="45" text-anchor="middle" class="mono small">SFD</text><text x="95" y="59" text-anchor="middle" class="small">1 B</text>
  <rect x="114" y="28" width="80" height="38" class="node"/><text x="154" y="45" text-anchor="middle" class="mono small">Dest MAC</text><text x="154" y="59" text-anchor="middle" class="small">6 B</text>
  <rect x="194" y="28" width="76" height="38" class="node"/><text x="232" y="45" text-anchor="middle" class="mono small">Src MAC</text><text x="232" y="59" text-anchor="middle" class="small">6 B</text>
  <rect x="270" y="28" width="66" height="38" class="cell"/><text x="303" y="45" text-anchor="middle" class="mono small">Type/Len</text><text x="303" y="59" text-anchor="middle" class="small">2 B</text>
  <rect x="336" y="28" width="142" height="38" class="box"/><text x="407" y="45" text-anchor="middle" class="mono small">Data + Pad</text><text x="407" y="59" text-anchor="middle" class="small">46–1500 B</text>
  <rect x="478" y="28" width="70" height="38" class="cell wn"/><text x="513" y="45" text-anchor="middle" class="mono small wtxt">FCS(CRC)</text><text x="513" y="59" text-anchor="middle" class="small wtxt">4 B</text>
</svg></div>

- **Type/Length 字段分界**：值 $\le 1500$ 表示 IEEE 802.3 载荷长度；值 $\ge 1536$（`0x0600`）表示 Ethernet II 上层协议类型（`0x0800` = IPv4，`0x0806` = ARP）；**`1501–1535` 为保留区间**，不作常规合法取值。
- **直通交换（Cut-Through）最短转发时延（2013 统考）**：在忽略前导码、查表处理时间及输出端口排队的前提下，直通交换机读完帧首 **6 字节目的 MAC 地址** 即可开始转发；在 $100\text{ Mbps}$ 端口上最短转发时延为 $\dfrac{6 \times 8}{100 \times 10^6} = \mathbf{0.48\ \mu\text{s}}$（相比存储转发交换机，时延更低但无法先验 FCS 过滤坏帧）。
- **常见以太网标准与介质对照**：

| 标准 | 速率 | 介质 | 典型距离 / 双工模式 |
| :--- | :--- | :--- | :--- |
| `100BASE-TX` | 100 Mbps | 双绞线 | 约 100 m（支持半/全双工；半双工下受 $L_{\min} \ge 2R\tau$ 约束，距离较 10 Mbps 缩减） |
| `100BASE-FX` | 100 Mbps | 光纤 | 全双工可达 2000 m |
| `1000BASE-T` / `1000BASE-F` | 1 Gbps | 双绞线 / 光纤 | 100 m（双绞线）/ 光纤视单多模可达数百米至数公里 |
| `10GBASE-SR/LR`、`10GBASE-CX4`、`10GBASE-T` | 10 Gbps | 光纤、双轴铜缆、双绞线 | **仅全双工**，不再使用 CSMA/CD |

### IEEE 802.11 架构与四地址对照

先明确五个术语：**AP（Access Point，无线接入点）**、**BSS（Basic Service Set，基本服务集）**、**BSSID（标识该 BSS，基础设施模式下通常为 AP 的无线接口 MAC）**、**DS（Distribution System，连接各 AP 的分布式系统）**、**RA / TA（本跳无线接收端 / 发送端 MAC）**。

以无线主机 `H` 经 `AP` 向同局域网默认网关路由器 `R` 发帧上网为例（`To DS = 1, From DS = 0`）：无线跳上接收者 `Address 1 = AP (BSSID)`，发送者 `Address 2 = H`，而 `Address 3 = R`（本次局域网二层交付的目标网关 MAC，而非远端互联网服务器的 MAC）。四种组合如下：

| To DS | From DS | 场景 | Address 1 (RA) | Address 2 (TA) | Address 3 | Address 4 |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| `0` | `0` | 站点直连 (Ad-hoc) | 目的站 | 源站 | BSSID | — |
| `1` | `0` | 站点 → AP（上行） | AP (BSSID) | 无线源站 | 本次局域网交付目的站 | — |
| `0` | `1` | AP → 站点（下行） | 无线目的站 | AP (BSSID) | 原始局域网源站 | — |
| `1` | `1` | AP ↔ AP 无线桥接 | 接收 AP | 发送 AP | 最终目的站 | 原始源站 |

### 虚拟局域网 VLAN（IEEE 802.1Q）

VLAN 把一台或多台物理交换机在逻辑上划分为多个 **独立的广播域**（因此开头第 2 题选 **A**）。
- **Access 端口**连接终端主机，归属单一 VLAN，出站时剥除标签；**Trunk 干线**连接交换机，允许多个 VLAN 帧复用同一链路，在源 MAC 后插入 **4 字节 802.1Q 标签**：`TPID (16 bit, 0x8100)` + `TCI (16 bit)`，其中 TCI 包含 **`PCP (3 bit 优先级) + DEI (1 bit 丢弃资格) + VID (12 bit VLAN ID)`**（普通可用 VID 为 `1–4094`）。
- 插入单层 802.1Q 标签后，最大帧长扩至 `1522 B`，合法最小帧长仍可为 `64 B`。**不同 VLAN 之间的通信必须经过路由器（如单臂路由）或三层交换机**。

## 广域网：PPP 与 PPPoE

> **考题示例（朋辈 MAC P74–75 改编）**
> In the Point-to-Point Protocol (PPP), which protocol field value identifies IPCP (the network control protocol for IPv4), and is authentication mandatory?
>
> - A. `0x0021`, mandatory
> - B. `0x8021`, optional
> - C. `0xC021`, mandatory
> - D. `0x8021`, mandatory

**PPP（点对点协议）** 用于点对点广域网链路，仅执行差错检测与丢弃，不提供可靠重传：
- **PPP 帧格式（常规 HDLC-like）**：首尾标志 `0x7E` + 地址 `0xFF` + 控制 `0x03` + 2 B 协议字段（`0x0021` = IPv4 数据报，`0xC021` = LCP 链路控制协议，**`0x8021` = IPCP**，即配置 IPv4 的网络控制协议；其他网络层协议对应各自的 NCP）+ 载荷 + 2 B FCS + `0x7E`。异步链路使用字节填充，同步链路使用零比特填充。
- **PPP 状态转换**：链路静止 → **链路建立（LCP，协商链参数及是否鉴别）** → 若要求鉴别则进入 **鉴别阶段（PAP/CHAP）**（鉴别失败直接终止；若无须鉴别则直接跳过）→ **网络层协议配置（NCP，如 IPCP 分配 IP）** → 链路打开 → 链路终止。上题选 **B**。
- **PPPoE（RFC 2516，以太网承载 PPP）**：包含两个阶段及随时可发的终止报文：
  1. **发现阶段（Discovery）**：客户端广播 `PADI` → 接入集中器单播回 `PADO` → 客户端单播发 `PADR` → 接入集中器单播回 `PADS` 并分配 Session ID；
  2. **会话阶段（PPP Session）**：使用已分配的 Session ID 封装传输 PPP 帧；
  3. **会话终止**：任一方发送 **`PADT`** 立即终止当前 PPPoE 会话。

## 链路层设备：交换机自学习、含 Hub 时延距离与 STP

> **考题示例（HW4 #8 & #9）**
> 1. A $10\text{-Mbps}$ Ethernet switch has $10$ ports, each connected to a single computer. What is each computer's dedicated link data rate?
> 2. Which is **not** a function provided by bridges?
>    - A. Reducing the collision domain
>    - B. Increasing the aggregate data rate
>    - C. Increasing the physical span of a LAN
>    - D. Reducing the broadcast domain

二层交换机是多端口透明学习网桥：每个端口独立构成一个冲突域并独享全速带宽（HW4 #8 选 `10 Mbps`），但未划分 VLAN 时所有端口仍同属一个广播域（HW4 #9 选 **D**）。

### 交换机自学习与 VLAN / STP 转发边界

先在 **单 VLAN、无阻塞端口** 的基础模型中理解交换机动作：从端口 `in` 收到帧后，先学习 `(Src MAC → in)` 并刷新老化计时器，再查 `Dst MAC`——出端口等于 `in` 则过滤丢弃；查到其他端口则单播转发；未查到（未知单播）或为广播 `FF-FF-FF-FF-FF-FF` 则 **泛洪（复制原帧而不修改目的 MAC）** 至除 `in` 外的其余转发端口。
- **推广到多 VLAN 与 STP 环境**：地址表按 **`(VLAN ID, MAC) → 端口`** 维护，未知单播与广播 **只在所属 VLAN 内且处于 STP 转发状态的其余端口泛洪**，绝不跨越 VLAN 也不送往 STP 阻塞端口。
- **逐帧示例**：设交换机初始表空，H2（口 2）与 H3（口 3）属 VLAN 10，H4（口 4）属 VLAN 20：
  1. `H2 → H3`：写入 `(VLAN 10, H2) → 口 2`，未知目的 `H3`，只在 VLAN 10 内除口 2 外的转发口泛洪（口 3 收到，**VLAN 20 的口 4 不收到**）；
  2. `H3 → H2`：写入 `(VLAN 10, H3) → 口 3`，查表命中 `(VLAN 10, H2) → 口 2`，直接单播从口 2 送出。

### 含 Hub 再生时延的最大冲突域距离

若两台主机经一台 $100\text{ Mbps}$ **Hub** 处于同一冲突域，Hub 单向信号再生时延为 $t_{\text{hub}} = 1.535\ \mu\text{s}$，信号传播速度 $v = 200\text{ m}/\mu\text{s}$，不考虑前导码时求最大理论距离（2016 统考，朋辈 P86–87）：
1. 最短 64 B 帧发送时间 $t_{\min} = \dfrac{64 \times 8}{100 \times 10^6} = 5.12\ \mu\text{s}$；
2. 冲突检测允许的单程总时延上限 $\tau_{\max} = \dfrac{5.12}{2} = 2.56\ \mu\text{s}$；
3. 扣除 Hub 单向再生时延，纯链路传播时延预算 $t_{\text{prop}} = 2.56 - 1.535 = 1.025\ \mu\text{s}$；
4. 两主机间最大理论距离 $d_{\max} = 200\text{ m}/\mu\text{s} \times 1.025\ \mu\text{s} = \mathbf{205\text{ m}}$。

### 生成树协议（STP, IEEE 802.1D）选路与平局规则

二层物理环路会引发重复帧、广播风暴与 MAC 地址表震荡。STP 通过交换 BPDU 收敛出无环逻辑树，所有比较均按严格优先级打破平局：**① 到根桥路径开销最小 → ② 对端（或本端）Bridge ID 最小（优先级 + MAC）→ ③ 发送端 Port ID 最小 → ④ 本端 Port ID 最小**。
- **三桥等代价三角形推演**：设三台交换机 `A, B, C` 组成环路，各链路开销相等，且 Bridge ID 满足 $A < B < C$：
  1. **选根桥（Root Bridge）**：全网 Bridge ID 最小的 `A` 成为根桥，其所有端口均为指定端口；
  2. **选根端口（Root Port）**：非根桥 `B`、`C` 各自选出到 `A` 开销最小的端口（即各自直连 `A` 的端口）；
  3. **选指定端口（Designated Port）**：在 `B–C` 网段两端，`B` 与 `C` 到根桥 `A` 的路径开销相等，按平局规则比较 Bridge ID，$B < C$，故 **`B` 端端口成为指定端口**，**`C` 端连接 `B` 的端口置为 Blocked（阻塞）**，逻辑断环；
  4. **链路故障重选**：若活动链路 `A–C` 故障，`C` 失去原根端口，各桥重新交换 BPDU 计算拓扑，原阻塞的 `C–B` 端口转入转发状态，恢复全网连通。

::: tip 辅学回听定位（2026-11-28 MAC 子层场次 · 50:50）
按需跳转到对应讲解片段（时间从本场开头计）：`01:47` 介质访问 · `04:46` ALOHA · `06:28` CSMA · `08:07` CSMA/CD · `09:28` 最短帧长 · `15:33` 二进制指数退避 · `18:02` CSMA/CA · `23:15` 其他介质访问方式 · `26:09` 以太网帧 · `30:28` 802.11 · `35:29` PPP · `36:51` 集线器与交换机 · `43:02` 网桥和 STP · `49:26` 答疑。
:::

<SectionPractice section="mac-lan" />
