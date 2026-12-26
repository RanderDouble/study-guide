# 网络层与路由协议

::: info 本章脉络（对齐朋辈辅学第四部分 · 143 页 + HW5/本班补充）
网络层是全书体量最大、最易出压轴综合大题的章节。本章严格按朋辈辅学七大板块推进：**① 网络层服务与转发（虚电路/数据报/SDN）→ ② IPv4 首部（十六进制读包与 DF=1）与 MTU 分片 → ③ 地址、子网、路由聚合与 LPM → ④ IPv4 转发与配套协议（私有地址/NAT/ARP/DHCP/ICMP）→ ⑤ IPv6 → ⑥ 路由算法与协议（DV/RIP、LS/OSPF、BGP）→ ⑦ 多播、两域计数、MPLS 与【本班补充】拥塞控制/QoS**。
:::

## 网络层服务、转发与 SDN（朋辈 01）

> **一句话记住**：网络层提供 **主机到主机** 的跨网逻辑交付；互联网采用 **无连接、尽力而为的数据报（Datagram）** 服务，而 **SDN（软件定义网络）** 把全局选路的控制面从路由器硬件中抽离到集中式控制器。

| 对比维度 | 数据报网络 (Datagram，如 IP) | 虚电路网络 (Virtual Circuit，如 ATM) |
| :--- | :--- | :--- |
| **建连阶段** | 无需建连，随发随走 | 必须先建虚电路，路由器维护 VC 状态表 |
| **转发依据** | 每个分组携带 **完整源/目的 IP**，路由器查路由表 | 查 **入端口 + 局部短虚电路号 (VCI)** 并做标签交换 |
| **到达顺序** | 可能走不同路径、**可能乱序** | 沿固定路径 **按序到达** |
| **故障容错** | 路由器宕机可动态绕路，容错极强 | 路径上任一路由器故障，整条虚电路中断 |

- **SDN（Software-Defined Networking，朋辈 P11–12）**：三层架构——**应用层**（流量工程策略）→ **控制层**（集中式逻辑控制器，通过北向 API 接应用、南向 API 如 OpenFlow 下发流表）→ **数据面/转发设备**（只按流表执行「匹配 + 动作」高速转发）。优势：灵活可编程（例如实时把视频流切到空闲路径）。

## IPv4 首部（十六进制读包）与 MTU 分片（朋辈 02）

> **一句话记住**：IPv4 固定首部 **20 字节**（`0x45` 开头，首部字节数 $H = 4\cdot\text{IHL}$，总长单位 **1B**，片偏移单位 **8B**），**端口号不在 IP 首部**；转发前 `TTL` 减至 0 或遇 **`DF = 1` 且总长 > MTU** 时路由器均直接丢弃（符合 ICMP 差错条件时回发相应差错报文）！

<div class="dia"><svg viewBox="0 0 560 198" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">IPv4 固定首部 20 字节精确坐标（十六进制抓包大题必背）</text>
  <text x="16" y="34" class="mono small">字节偏移</text>
  <text x="80" y="34" class="mono small">0</text><text x="195" y="34" class="mono small">1</text><text x="310" y="34" class="mono small">2</text><text x="425" y="34" class="mono small">3</text>
  <text x="16" y="58" class="mono small">0–3</text>
  <rect x="80" y="40" width="58" height="28" class="cell"/><text x="109" y="58" text-anchor="middle" class="mono small">Ver(4)</text>
  <rect x="138" y="40" width="57" height="28" class="cell"/><text x="166" y="58" text-anchor="middle" class="mono small">IHL(4)</text>
  <rect x="195" y="40" width="115" height="28" class="cell"/><text x="252" y="58" text-anchor="middle" class="mono small">TOS / DiffServ(8)</text>
  <rect x="310" y="40" width="230" height="28" class="node"/><text x="425" y="58" text-anchor="middle" class="mono small">Total Length (16 bit, ×1B)</text>
  <text x="16" y="88" class="mono small">4–7</text>
  <rect x="80" y="70" width="230" height="28" class="cell"/><text x="195" y="88" text-anchor="middle" class="mono small">Identification (16 bit)</text>
  <rect x="310" y="70" width="60" height="28" class="hl"/><text x="340" y="88" text-anchor="middle" class="mono small">0|DF|MF</text>
  <rect x="370" y="70" width="170" height="28" class="hl"/><text x="455" y="88" text-anchor="middle" class="mono small">Fragment Offset (13 bit, ×8B)</text>
  <text x="16" y="118" class="mono small">8–11</text>
  <rect x="80" y="100" width="115" height="28" class="wn"/><text x="137" y="118" text-anchor="middle" class="mono small wtxt">TTL (8 bit)</text>
  <rect x="195" y="100" width="115" height="28" class="node"/><text x="252" y="118" text-anchor="middle" class="mono small">Protocol (8 bit)</text>
  <rect x="310" y="100" width="230" height="28" class="cell"/><text x="425" y="118" text-anchor="middle" class="mono small">Header Checksum (16 bit)</text>
  <text x="16" y="148" class="mono small">12–15</text>
  <rect x="80" y="130" width="460" height="28" class="node"/><text x="310" y="148" text-anchor="middle" class="mono small">Source IP Address (32 bit / 4 Bytes)</text>
  <text x="16" y="178" class="mono small">16–19</text>
  <rect x="80" y="160" width="460" height="28" class="hl"/><text x="310" y="178" text-anchor="middle" class="mono small">Destination IP Address (32 bit / 4 Bytes)</text>
</svg></div>

- **十六进制快速读包四要点（朋辈例题 1–2、4 & 25–26 大题 2）**：
  1. **首字节 `0x46`**：高 4 位 `4` = IPv4，低 4 位 `6` = 首部长度 $6 \times 4 = \mathbf{24\text{ B}}$（若有选项就不一定是 20 B！）；常规 `0x45` 表示 20 B。
  2. **第 6–7 字节标志与偏移**：如 `0x4000` 展开二进制为 `010 | 0000000000000`，即 **`DF = 1`（禁止分片）**、`MF = 0`、`Offset = 0`！此时若总长超过下一跳 MTU（如 1536 B 遇 800 B 链路），路由器 **不能分片、必须丢弃**，符合 ICMP 差错条件时回复 ICMP 终点不可达（需分片，Type 3 Code 4）。
  3. **第 8 字节 TTL 算路由器跳数与归零丢弃**：路由器转发非本机分组前先将 TTL 减 1；若减至 0（或到达时已 $\le 1$）则 **直接丢弃**，符合 ICMP 差错条件时向源 IP 回发 ICMP 超时报文（Type 11 Code 0）。同一报文在抓包点 A 测得 TTL 为 `0x40`（64），在抓包点 B 测得 `0x3D`（61），则两点间恰好经过 $64 - 61 = \mathbf{3}$ 台三层路由器（二层交换机不减 TTL）！
  4. **第 9 字节 Protocol**：`01`=ICMP，`06`=TCP，`11`(17)=UDP，`59`(89)=OSPF；**Header Checksum 仅校验 IP 首部**，不覆盖数据部分；内嵌 TCP 端口紧跟在 IP 首部之后（`IHL=5` 时为第 20–23 字节）。

### IPv4 分片与再分片（允许分片 `DF=0`，仅在最终目的主机重组） {#ipv4-分片铁律-允许分片-df-0-且仅在最终目的主机重组}

以下按各片首部等长计算。若 IPv4 选项只保留在首片，后续分片要按各自的首部长度计算可用载荷。

1. 先算链路的 IP MTU（若题干给“最大帧长含链路帧头”，**先减帧头**）；
2. 非末片最大载荷必须按 **8 字节对齐**（设首部字节数 $H = 4\cdot\text{IHL}$）：$P_{\max} = \lfloor (\text{MTU} - H) / 8 \rfloor \times 8$；
   - **朋辈例题 5 陷阱**：总长 1536 B（首部 20 B，载荷 1516 B），过 `MTU = 800 B` 链路。$800 - 20 = 780\text{ B}$ 不能被 8 整除，必须向下取 **$776\text{ B}$**（首片总长 796 B 而非 800 B！）。
3. 每子片各自加 $H$ 字节首部，继承相同 `(源 IP, 目的 IP, 协议号 Protocol, 标识 Identification)` **重组四元组** 且保持 `DF = 0`；**非末子片置 `MF = 1`，最后一个子片继承父片的 `MF` 值**；**`新片偏移 = 原片偏移 + 局部起始字节 / 8`**（首次分片时原偏移为 0、原 `MF = 0`）。
   - **途中再分片示例**：若一片已分片的分组（载荷 `576 B`、`DF = 0`、`MF = 1`、`Offset = 72`）继续经过 `MTU = 400 B` 链路（$H = 20\text{ B}$），每子片最大载荷 $\lfloor 380/8\rfloor \times 8 = 376\text{ B}$，被切为两片：① 子片 2a（载荷 376 B、`Total = 396`、`MF = 1`、`Offset = 72 + 0/8 = 72`）；② 子片 2b（载荷 200 B、`Total = 220`、**`MF = 1` 继承父片 `MF`**、**`Offset = 72 + 376/8 = 119`**），正好与后续 `Offset = 144` 的片 3 衔接。

<Walkthrough
  title="跨链多跳 IPv4 分片演练（HW5 #5 原题精解）"
  :steps="[
    '原始分组：TCP 载荷 900B + TCP 首部 20B = IP 载荷 920B；加上 IP 首部 20B，原 IP 总长 940B。',
    '链路 A→R1：最大帧长 1024B，帧头 14B ⇒ 最大 IP 分组 = 1010B ≥ 940B，不分片！(Total=940, MF=0, Off=0)',
    '链路 R1→R2：最大帧长 512B，帧头 8B ⇒ 最大 IP 分组 = 504B。减去 20B 首部得 484B，向下取 8 的倍数 ⇒ 每片最大载荷 480B！',
    '切分 920B：片 1 载荷 [0..479] 共 480B（Total=500, MF=1, Off=0）；片 2 载荷 [480..919] 共 440B（Total=460, MF=0, Off=480/8=60）。',
    '链路 R2→B：最大帧长 512B，帧头 12B ⇒ 最大 IP 分组 = 500B。两片 500B 与 460B 均不超限，直接转发不再分片！'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 140" role="img" aria-label="IPv4 fragmentation across 3 links">
      <text x="16" y="20" class="ttl">原始 IP 载荷 920B（总长 940B）在 R1 处被切为两片</text>
      <g data-show="1-">
        <rect x="20" y="34" width="38" height="30" class="cell" data-hl="1"/><text x="39" y="53" text-anchor="middle" class="mono small">IP 20</text>
        <rect x="58" y="34" width="460" height="30" class="node" data-hl="1-2"/><text x="288" y="53" text-anchor="middle" class="mono small">IP 载荷：920 Bytes (TCP 20B + Data 900B)  [A→R1: Total=940, MF=0, Off=0]</text>
      </g>
      <g data-show="4-">
        <rect x="20" y="84" width="38" height="34" class="cell" data-hl="4"/><text x="39" y="105" text-anchor="middle" class="mono small">20</text>
        <rect x="58" y="84" width="225" height="34" class="hl" data-hl="4-5"/><text x="170" y="99" text-anchor="middle" class="mono small">片 1：载荷 480B (0..479)</text><text x="170" y="113" text-anchor="middle" class="small">Total=500, MF=1, Off=0</text>
        <rect x="298" y="84" width="38" height="34" class="cell" data-hl="4"/><text x="317" y="105" text-anchor="middle" class="mono small">20</text>
        <rect x="336" y="84" width="204" height="34" class="wn" data-hl="4-5"/><text x="438" y="99" text-anchor="middle" class="mono small wtxt">片 2：载荷 440B (480..919)</text><text x="438" y="113" text-anchor="middle" class="small wtxt">Total=460, MF=0, Off=60</text>
      </g>
    </svg>
  </div>
</Walkthrough>

## 地址、子网划分、路由聚合与 LPM（朋辈 03 + HW5 补充）

> **一句话记住**：掩码 `/s` 留出 $h = 32 - s$ 个主机位，可用主机数为 **$2^h - 2$**；**路由聚合**找所有前缀的最长公共二进制位；**查路由表**永远执行 **最长前缀匹配（LPM）**；**连续 CIDR 块分配**起始地址必须整除块大小 $2^k$！

1. **特殊 IPv4 地址（朋辈例题 6）**：
   - **`0.0.0.0`**：只能在主机初始化（如 DHCP Discover）等特定情形作 **源地址**，绝不能作普通目的地址（路由表中 `0.0.0.0/0` 表示默认路由）；
   - **`127.0.0.0/8`**（如 `127.0.0.1`）：环回地址（Loopback），仅作本机自测，不离网卡；
   - **`255.255.255.255`**：本网有限广播地址（只作目的地址，路由器不转发）。
2. **定长子网划分（FLSM）vs 变长子网划分（VLSM）**：
   - 如 `192.168.5.0/24` 定长划分为子网，每子网需至少 5 台主机（留 3 位主机位得 $2^3 - 2 = 6$ 台），则可借 5 位划出 $2^5 = \mathbf{32}$ 个 `/29` 子网（朋辈例题 13）。
   - 如 `/30`（例 `192.168.2.4/30`）：4 个地址各司其职——`.4` 网络号、`.5`/`.6` 仅 **2 台可用主机**、`.7` 定向广播地址（发给 `.7` 时该子网全部 2 台主机均可收到，朋辈例题 9！）。
3. **CIDR 路由聚合（Route Aggregation，朋辈例题 10）**：
   - 把若干目的网络写成二进制，找出 **从左起完全相同的公共前缀位数**。例如把 `172.18.129.0/24`、`172.18.130.0/24`、`172.18.132.0/24`、`172.18.133.0/24` 聚合成一条最小单个覆盖块：第三字节 `129..133` 二进制分别为 `1000 0001` ～ `1000 0101`，前 **5 位** 相同 $\Rightarrow$ 聚合为 **`172.18.128.0/21`**（注意：该块覆盖 `.128`～`.135` 共 8 个 `/24`，比原 4 个更大，这是单个覆盖块的必然代价）。
4. **【HW5 #6 补充】连续 CIDR 块 $2^k$ 对齐分配**：从 `198.16.0.0` 按序分 4000(`/20`)、2000(`/21`)、4000(`/20`)、8000(`/19`)：
   - A：`198.16.0.0/20`（`.0–.15`）；B：`198.16.16.0/21`（`.16–.23`）；C 需要 16 的倍数对齐，**跳过 `.24–.31` 从 `.32.0/20` 开始**；D 需要 32 的倍数对齐，**跳过 `.48–.63` 从 `.64.0/19` 开始**！
5. **最长前缀匹配（Longest Prefix Match, LPM）**：先用每个表项掩码与目的 IP 按位与，**筛选出所有命中的行**，再在命中行中挑 **掩码前缀最长** 的那条；全部不中才走默认路由 `0.0.0.0/0`。

## IPv4 转发与配套协议：私有地址、NAT、ARP、DHCP、ICMP（朋辈 04）

> **一句话记住**：**RFC 1918 私有地址 `172.16–31` 止于 31**（`172.32.x.x` 是公网！）；**ARP 跨网段查的是默认网关 MAC 且直接封装在以太网帧里**；无 NAT 时跨网逐跳转发 **IP 全程不变、MAC 逐跳重填、TTL 每跳减 1**！

- **RFC 1918 私有地址（公网不路由，朋辈例题 14）**：`10.0.0.0/8`、**`172.16.0.0/12`（`172.16.0.0` ～ `172.31.255.255`）**、`192.168.0.0/16`。
- **NAT / NAPT**：路由器在内外网边界重写源/目的 IP 与端口号并维护映射表。**25–26 大题 2 核心**：同一报文在 NAT 两侧被抓包时 IP 地址不同是因为 NAT 改写，但 **应用层数据载荷完全相同**！
- **ARP（地址解析协议，朋辈 P77–81 五步核心）**：
  - 已知下一跳 IP 求 MAC：**广播 ARP Request**（目的 MAC `FF-FF-FF-FF-FF-FF`）→ 目标主机 **单播回复 ARP Reply** → 写入 ARP 缓存（动态表项会老化）。
  - **关键分工**：同子网（直接交付）ARP 查 **目的主机 IP**；异子网（间接交付）ARP 查 **默认网关 IP**！
  - **封装陷阱（24–25 判断 #2）**：ARP 直接封装在以太网帧内（`ARP → Ethernet`），**不经过 IP 层**！
- **DHCP（UDP 67/68）**：四步 **DORA**（**D**iscover 广播 → **O**ffer → **R**equest 广播 → **A**CK），一次性下发 IP、掩码、默认网关、本地 DNS 地址与租期（Lease）。
- **ICMP（直接封装在 IP 中，Protocol = 1）**：
  - 差错报告报文（终点不可达、时间超过、参数问题、改变路由）与询问报文（回送请求/回答）。
  - **ICMP 差错报文不发送的四类适用条件（防风暴）**：对 **ICMP 差错报文自身**、**非首分片（`Offset > 0`）**、**目的为广播或多播的分组**、以及 **源地址非合法单播（如 `0.0.0.0`、环回地址）** 的分组，路由器丢弃后一律不回发 ICMP 差错报文。
  - **`ping`**：发 ICMP Echo Request (Type 8) / 收 Echo Reply (Type 0)；**`traceroute`**：发 `TTL = 1, 2, 3...` 探针，沿途路由器 TTL 归零丢弃并返回 ICMP Time Exceeded (Type 11) 暴露自身 IP。

## IPv6（朋辈 05）

> **一句话记住**：IPv6 **128 位地址**、**固定 40 字节基本首部**、**取消首部校验和**、**中间路由器绝不分片**（分片移至扩展头由源主机做）、**取消广播改用多播与任播**！

- **IPv4 → IPv6 首部关键改动对照（朋辈 P92 & 11/23 课堂重点）**：
  - 保留/更名：`TTL` $\to$ **Hop Limit**；`Protocol` $\to$ **Next Header**（串联扩展头与上层协议）；`Total Length` $\to$ **Payload Length**（仅计载荷，不含 40B 基本首部）；新增 **Flow Label（流标签）**。
  - 删除：**IHL（固定 40B 不再需要）**、**Identification / Flags / Fragment Offset（路由器途中不分片）**、**Header Checksum（省去每跳重算开销）**。
- **地址文本合法性规则（朋辈例题 18 & 24–25 判断 #5）**：
  - 标准 8 组 16 位十六进制数；每组前导 0 可省；**`::` 最多只能出现一次**（代表若干连续全 0 组）；
  - 混合 IPv4 尾部占最后 **2 组（32 bit）**，因此 **`::10.0.1.4` 合法**；而 `1382:4567:89AB:CDEF` 既没有 `::` 又只有 4 组，**不合法**！
- **地址类型与过渡**：**单播（Unicast）、多播（Multicast）、任播（Anycast，送到一组节点中路由最近的一个）**；向 IPv6 过渡靠 **双协议栈（Dual Stack）** 与 **隧道（Tunneling，IPv6-in-IPv4）**。

## 路由算法与三大路由协议（朋辈 06）

> **一句话记住**：AS 内部（**IGP**）选最短路——**RIP 是距离矢量（Bellman-Ford、UDP 520、最大 15 跳，原来靠某邻居变坏也得更新！）**，**OSPF 是链路状态（Dijkstra、直接装在 IP 协议号 89、全区完整拓扑）**；AS 之间（**EGP**）讲政策——**BGP 是路径矢量（TCP 179、靠 `AS-PATH` 防环）**！

### RIP 路由表更新三条铁律（朋辈 P107 必背！）

收到邻居 $C$ 发来的距离向量后，先将 $C$ 表中所有跳数 **加 1**（封顶 16），再逐条对照本机旧表：
1. **新目的网**且新距离 $< 16$ $\to$ 新增表项，下一跳设为 $C$；
2. **原有目的网，且原下一跳就是 $C$** $\to$ **无条件采用 $C$ 报来的新距离，哪怕距离变大（甚至变为 16 不可达）也要更新！**
3. **原有目的网，原下一跳是其他邻居** $\to$ **只有候选距离严格更短才替换**，相等或更大则保留旧项！
- 180 秒收不到更新则超时标为 16（不可达）。缺点：**好消息传得快、坏消息传得慢（计数到无穷 Count-to-Infinity）**。

### RIP、OSPF、BGP 总对照（朋辈 P126）

| 协议 | 范围与分类 | 底层承载 | 算法与视野 | 核心特征 |
| :--- | :--- | :--- | :--- | :--- |
| **RIP** | AS 内部 (IGP) | **UDP 520** | 距离矢量 (Bellman-Ford)，仅与直接邻居换表 | 度量为跳数（最大 15 跳，16 不可达）；易计数到无穷 |
| **OSPF** | AS 内部 (IGP) | **直接封装在 IP (协议号 89)** | 链路状态 (Dijkstra)，全区洪泛 LSA，**每节点握有完整拓扑** | 支持分区域（主干区 Area 0 与区域边界路由器 ABR），无环、收敛快；同属 LS IGP 的还有 **IS-IS** |
| **BGP** | **AS 之间 (EGP)** | **TCP 179** | **路径矢量 (Path Vector)**，交换前缀 + **`AS-PATH`** | 互联网唯一现行 Inter-AS 协议；检查 `AS-PATH` 防环、支持商业策略路由 |

## 多播、两域计数、MPLS 与【本班补充】拥塞控制（朋辈 07 + 11/23 课堂补充）

> **一句话记住**：**Hub 不隔两域，Switch 隔冲突域不隔广播域，VLAN 和 Router 隔离广播域**；**MPLS** 靠 2.5 层短标签查表转发；**令牌桶允许突发，漏桶恒速平滑**！

1. **IP 多播与 IGMP**：D 类地址 `224.0.0.0–239.255.255.255`；主机用 **IGMP（直接由 IP 承载，协议号 2）** 加入/离开多播组；组播/广播防环用 **逆向路径转发（RPF）**。
2. **数冲突域与广播域口诀（朋辈 P131–133）**：
   - **冲突域**：中继器/Hub 合并冲突域；**网桥/交换机/路由器的每个端口各是一个独立冲突域**。
   - **广播域**：Hub/网桥/同 VLAN 交换机合并广播域；**路由器三层接口与不同 VLAN 隔开广播域**。
   - 25–26 真题 #6：A、B 连 Hub1，C、D 连 Hub2，两 Hub 经 Bridge 相连 $\Rightarrow$ **2 个冲突域，1 个广播域**。
3. **MPLS（多协议标签交换，24–25 判断 #4 True）**：在二、三层之间插 32-bit 短标签，核心路由器 **按固定长度标签而非最长前缀 IP 查表转发**，支持流量工程与 VPN。
4. **【本班 11/23 补充】网络层拥塞与 QoS**：
   - **RED（随机早期检测）**：队列平均长度越过阈值按概率随机丢包预警；**ECN（显式拥塞通知）**：不丢包直接打 CE 标记通知端系统降速；
   - **漏桶（Leaky Bucket）vs 令牌桶（Token Bucket）**：漏桶强制恒速输出（不允许突发）；令牌桶攒够令牌时 **允许在桶容量内短时突发**。

::: tip 辅学回听定位（2026-12-05 网络层场次 · 2:00:57）
按需跳转到对应讲解片段（时间从本场开头计）：`06:31` IP 服务 · `20:03` IPv4 分片 · `45:18` 子网划分 · `1:04:50` 最长前缀匹配 · `1:10:09` ARP、DHCP、ICMP · `1:26:12` IPv6 · `1:31:39` 距离向量与链路状态 · `1:53:24` 隔离域。
:::

<SectionPractice section="network" />
