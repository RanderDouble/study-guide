# 网络层与路由协议

## 网络层服务、转发与 SDN

> **考题示例（24–25 回忆卷判断 #1 改编）**
> Compare datagram networks and virtual-circuit (VC) networks in terms of connection setup, packet forwarding basis, delivery order, and fault resilience.

网络层负责实现 **主机到主机（host-to-host）** 的跨网络分组交付。两类经典网络层服务模型对照如下：

| 对比维度 | 数据报网络 (Datagram，如 IP) | 虚电路网络 (Virtual Circuit，如 ATM) |
| :--- | :--- | :--- |
| **建连阶段** | 无需建连，各分组独立转发 | 传输前先建立虚电路，沿途路由器维护 VC 状态表 |
| **转发依据** | 每个分组携带完整源/目的 IP，路由器查转发表 | 查「入端口 + 局部虚电路号 (VCI)」并执行标签交换 |
| **到达顺序** | 不同分组可能走不同路径，可能乱序到达 | 沿固定虚电路按序到达 |
| **故障恢复** | 路由重新收敛后，后续分组可经其他可达路径转发 | 路径上任一路由器故障时，该条虚电路中断并需重建 |

- **软件定义网络（SDN, Software-Defined Networking）**：将传统路由器中耦合的“路由计算（控制面）”与“分组转发（数据面）”分离，构成三层架构——**应用层**（流量工程与安全策略）经北向 API 下发意图给集中式 **控制层**（逻辑集中控制器），控制器再经南向 API（如 OpenFlow）向底层 **转发设备（数据面）** 下发流表，转发设备按「匹配 + 动作」高速转发。

## IPv4 首部、十六进制读包与 MTU 分片

> **考题示例 1（HW5 #5）**
> Host A connects to router R1, R1 connects to router R2, and R2 connects to host B. A TCP segment with $900\text{ B}$ of data and $20\text{ B}$ of TCP header is passed to IP at host A. Link maximum frame sizes (including link headers) are: A–R1: $1024\text{ B}$ ($14\text{ B}$ header); R1–R2: $512\text{ B}$ ($8\text{ B}$ header); R2–B: $512\text{ B}$ ($12\text{ B}$ header). Find `Total Length`, `MF`, and `Fragment Offset` for every IP packet on each link.
>
> **考题示例 2（十六进制读包改编）**
> The first $24$ bytes of a captured IPv4 packet are `45 00 05 DC 1A 2B 40 00 40 06 00 00 C0 A8 01 0A 0A 00 02 14 01 BB C3 50`. Determine the IPv4 header length, total length, DF flag, TTL, upper-layer protocol, and whether bytes `20–23` can be read as TCP ports.

读十六进制报文前先明确三条约定：字节偏移从 **`0`** 开始编号；每 2 位十六进制数表示 1 字节；多字节整数采用 **网络字节序（network byte order，大端，高字节在前）**。

<div class="dia"><svg viewBox="0 0 560 198" role="img" aria-label="IPv4 fixed 20-byte header layout with exact bit proportions" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">IPv4 固定首部 20 字节精确位宽布局（每行 32 bit = 4 B）</text>
  <text x="16" y="34" class="mono small">字节偏移</text>
  <text x="80" y="34" class="mono small">0</text><text x="195" y="34" class="mono small">1</text><text x="310" y="34" class="mono small">2</text><text x="425" y="34" class="mono small">3</text>
  <text x="16" y="58" class="mono small">0–3</text>
  <rect x="80" y="40" width="57.5" height="28" class="cell"/><text x="108.75" y="58" text-anchor="middle" class="mono small">Ver(4)</text>
  <rect x="137.5" y="40" width="57.5" height="28" class="cell"/><text x="166.25" y="58" text-anchor="middle" class="mono small">IHL(4)</text>
  <rect x="195" y="40" width="115" height="28" class="cell"/><text x="252.5" y="58" text-anchor="middle" class="mono small">TOS / DS(8)</text>
  <rect x="310" y="40" width="230" height="28" class="node"/><text x="425" y="58" text-anchor="middle" class="mono small">Total Length (16 bit, ×1 B)</text>
  <text x="16" y="88" class="mono small">4–7</text>
  <rect x="80" y="70" width="230" height="28" class="cell"/><text x="195" y="88" text-anchor="middle" class="mono small">Identification (16 bit)</text>
  <rect x="310" y="70" width="43.125" height="28" class="cell hl"/><text x="331.56" y="88" text-anchor="middle" class="mono small">Flg</text>
  <rect x="353.125" y="70" width="186.875" height="28" class="cell hl"/><text x="446.56" y="88" text-anchor="middle" class="mono small">Offset (13 bit, ×8 B)</text>
  <text x="16" y="118" class="mono small">8–11</text>
  <rect x="80" y="100" width="115" height="28" class="cell wn"/><text x="137.5" y="118" text-anchor="middle" class="mono small wtxt">TTL (8 bit)</text>
  <rect x="195" y="100" width="115" height="28" class="node"/><text x="252.5" y="118" text-anchor="middle" class="mono small">Proto (8)</text>
  <rect x="310" y="100" width="230" height="28" class="cell"/><text x="425" y="118" text-anchor="middle" class="mono small">Header Checksum (16 bit)</text>
  <text x="16" y="148" class="mono small">12–15</text>
  <rect x="80" y="130" width="460" height="28" class="node"/><text x="310" y="148" text-anchor="middle" class="mono small">Source IP Address (32 bit / 4 B)</text>
  <text x="16" y="178" class="mono small">16–19</text>
  <rect x="80" y="160" width="460" height="28" class="cell hl"/><text x="310" y="178" text-anchor="middle" class="mono small">Destination IP Address (32 bit / 4 B)</text>
</svg></div>

注：第 6–7 字节中，高 3 位 `Flg` 依次为 `保留位 0 | DF | MF`，低 13 位为 `Fragment Offset`（单位 8 B）。

### 十六进制读包四项核对要点

1. **首字节 `Ver` 与 `IHL`**：无选项的常见 IPv4 分组首字节为 `0x45`（`Ver=4`，`IHL=5`，首部字节数 $H = 4 \times 5 = 20\text{ B}$）。若首字节为 `0x46`，则带 4 B 选项，$H = 4 \times 6 = \mathbf{24\text{ B}}$。
2. **第 6–7 字节 `Flags` 与 `Offset`**：上例 `0x4000` 展开为二进制 `010 | 0000000000000`，即 `DF = 1`（禁止分片）、`MF = 0`、`Offset = 0`。当 `DF = 1` 且分组总长大于出链路 IP MTU 时，路由器不能分片而直接丢弃，符合 ICMP 差错条件时回发 ICMP 终点不可达（需分片，Type 3 Code 4）。
3. **第 8 字节 `TTL`**：路由器转发非本机分组前先将 TTL 减 1；若减至 0（或到达时已 $\le 1$）则直接丢弃，符合 ICMP 差错条件时回发 ICMP 超时报文（Type 11 Code 0）。朋辈例题 2 中，同一分组在点 B 测得 `TTL = 0x40`（64），到达点 A 时测得 `TTL = 0x31`（49），则两抓包点间经过 $64 - 49 = \mathbf{15}$ 台三层路由器（二层交换机不减 TTL）。
4. **第 9 字节 `Protocol` 与内嵌 TCP 端口读取条件**：`01` = ICMP，`06` = TCP，`11` (17) = UDP，`59` (89) = OSPF；`Header Checksum` 仅校验 IP 首部，不包含数据区。**端口号不在 IP 首部内**；只有同时满足 **`Protocol = 6`、`Fragment Offset == 0`（首片）且载荷不少于 4 B** 时，IP 首部后的字节 `[H .. H+3]` 才是 TCP 源/目的端口（上例 `Offset = 0`、`H = 20`，故 `0x01BB = 443`、`0xC350 = 50000`）。非首分片（`Offset > 0`）虽然仍带有 `Protocol = 6`，但其数据区是原 TCP 段的中间切片，直接按端口解析前 4 字节是错误的。

### IPv4 分片与再分片 {#ipv4-分片铁律-允许分片-df-0-且仅在最终目的主机重组}

先用 **HW5 #5** 的具体多跳过程建立分片流程，再归纳一般公式与途中再分片。

<Walkthrough
  title="跨链多跳 IPv4 分片演练（HW5 #5 原题精解）"
  :steps="[
    '构造原始 IP 分组：TCP 载荷 900 B + TCP 首部 20 B = IP 载荷 920 B；加 20 B IP 首部，原总长 940 B（MF=0, Offset=0）。',
    '经过链路 A→R1：最大帧长 1024 B 减 14 B 帧头 = IP MTU 1010 B ≥ 940 B，无需分片直接转发。',
    '经过链路 R1→R2：最大帧长 512 B 减 8 B 帧头 = IP MTU 504 B；减 20 B 首部得 484 B，向下取 8 的倍数 ⇒ 非末片最大载荷 480 B。',
    '在 R1 切分 920 B：片 1 装 0..479（480 B，Total=500, MF=1, Off=0）；片 2 装 480..919（440 B，Total=460, MF=0, Off=480/8=60）。',
    '经过链路 R2→B：最大帧长 512 B 减 12 B 帧头 = IP MTU 500 B；两片总长 500 B 与 460 B 均不超限，直接转发至目的主机 B 重组。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 156" role="img" aria-label="IPv4 fragmentation across 3 links in HW5 Q5">
      <text x="16" y="18" class="ttl">原始 IP 载荷 920 B（总长 940 B）在 R1 处切为两片</text>
      <g data-show="1-">
        <rect x="20" y="30" width="44" height="30" class="cell" data-hl="1"/><text x="42" y="49" text-anchor="middle" class="mono small">IP 20</text>
        <rect x="64" y="30" width="472" height="30" class="node" data-hl="1-2"/><text x="300" y="49" text-anchor="middle" class="mono small">IP 载荷 920 B（TCP 20 B + Data 900 B）</text>
      </g>
      <g data-show="2-3">
        <text x="20" y="74" class="small">A→R1：IP MTU = 1010 B（不分片，Total = 940, MF = 0, Off = 0）</text>
        <text x="20" y="88" class="small">R1→R2：IP MTU = 504 B ⇒ 非末片载荷上限 floor((504-20)/8)×8 = 480 B</text>
      </g>
      <g data-show="4-">
        <rect x="20" y="96" width="40" height="36" class="cell" data-hl="4"/><text x="40" y="118" text-anchor="middle" class="mono small">20</text>
        <rect x="60" y="96" width="224" height="36" class="cell hl" data-hl="4-5"/><text x="172" y="112" text-anchor="middle" class="mono small">片 1：480 B (0..479)</text><text x="172" y="126" text-anchor="middle" class="small">Total=500, MF=1, Off=0</text>
        <rect x="300" y="96" width="40" height="36" class="cell" data-hl="4"/><text x="320" y="118" text-anchor="middle" class="mono small">20</text>
        <rect x="340" y="96" width="196" height="36" class="cell wn" data-hl="4-5"/><text x="438" y="112" text-anchor="middle" class="mono small wtxt">片 2：440 B (480..919)</text><text x="438" y="126" text-anchor="middle" class="small wtxt">Total=460, MF=0, Off=60</text>
      </g>
      <g data-show="5-">
        <text x="20" y="149" class="small">R2→B：MTU = 500 B，两片 (500 B / 460 B) 均不超限，直接转发并在 B 重组</text>
      </g>
    </svg>
  </div>
</Walkthrough>

一般规则（允许分片 `DF = 0`，仅在最终目的主机重组；若 IPv4 选项仅保留在首片，则各片分别按自身首部字节数 $H = 4 \cdot \text{IHL}$ 计算）：
1. 若题干给出含帧头的最大帧长，先减二层帧头得链路 IP MTU；
2. 非末子片载荷上限按 **8 字节对齐**：$P_{\max} = \lfloor (\text{MTU} - H) / 8 \rfloor \times 8$；
   - **完整 8 B 对齐算例（朋辈例题 5）**：原分组总长 `1536 B`（$H = 20\text{ B}$，载荷 `1516 B`），过 `MTU = 800 B` 链路。$800 - 20 = 780$ 不能被 8 整除，向下取 **$776\text{ B}$**：

   | 分片 | 载荷 | 总长 | MF | Fragment Offset |
   | :---: | ---: | ---: | :---: | ---: |
   | 片 1 | `776 B` | `796 B` | `1` | `0` |
   | 片 2 | `740 B` | `760 B` | `0` | `776 / 8 = 97` |

3. 每子片保留相同重组四元组 `(源 IP, 目的 IP, 协议号 Protocol, 标识 Identification)` 且保持 `DF = 0`；**非末子片置 `MF = 1`，最后一个子片继承父片的 `MF` 值**；**`新片偏移 = 原片偏移 + 局部起始字节 / 8`**（首次分片时原偏移为 0、原 `MF = 0`）。
   - **途中再分片算例**：若某父片（载荷 `576 B`、`DF = 0`、`MF = 1`、`Offset = 72`）继续经过 `MTU = 400 B` 链路（$H = 20\text{ B}$），则 $P_{\max} = \lfloor 380 / 8 \rfloor \times 8 = 376\text{ B}$，切为两片：① 子片 2a（载荷 `376 B`、`Total = 396`、`MF = 1`、`Offset = 72 + 0/8 = 72`）；② 子片 2b（载荷 `200 B`、`Total = 220`、**`MF = 1` 继承父片 `MF`**、**`Offset = 72 + 376/8 = 119`**），与后续 `Offset = 144` 的片 3 无缝衔接。

## IPv4 地址、子网划分、路由聚合与 LPM

> **考题示例 1（HW5 #4）**
> A network on the Internet has a subnet mask of `255.255.240.0`. What is the maximum number of addresses that can be assigned to individual hosts?
>
> **考题示例 2（HW5 #6）**
> Consecutive IP addresses are available starting at `198.16.0.0`. Four organizations A, B, C, and D request `4000`, `2000`, `4000`, and `8000` addresses in that order. Give the first IP, last IP, and `w.x.y.z/s` block for each.

### 特殊 IPv4 地址与可用主机数公式

- **`0.0.0.0`**：仅在主机初始化（如 DHCP Discover）等特定情形作源地址；路由表中 `0.0.0.0/0` 表示默认路由。
- **`127.0.0.0/8`**（如 `127.0.0.1`）：环回地址（Loopback），环回分组由本机协议栈处理，不经过物理网络。
- **`255.255.255.255`**：本网有限广播地址，仅作目的地址，路由器不跨网转发。
- **可用主机数**：掩码 `/s` 留出 $h = 32 - s$ 个主机位。在保留全 0 网络地址和全 1 定向广播地址的普通 IPv4 子网中，可用主机数为 **$2^h - 2$**（注：`/31` 点到点链路按 RFC 3021 可将两个地址都用作端点，`/32` 表示单个主机路由）。解 HW5 #4：`255.255.240.0` 第 3 字节 `240 = 1111 0000`，故为 `/20`，$h = 12$，可用主机数为 $2^{12} - 2 = \mathbf{4094}$。

### 定长子网划分（FLSM）与变长子网划分（VLSM）

- **FLSM（定长）**：将母网等分为大小相同的子网。例如将 `192.168.5.0/24` 划分为每子网至少 5 台主机（需 $h = 3 \Rightarrow 2^3 - 2 = 6$ 台），可借 5 位划出 $2^5 = \mathbf{32}$ 个 `/29` 子网。又如 `/30`（`192.168.2.4/30`）共 4 个地址：`.4` 网络号、`.5` 与 `.6` 两台可用主机、`.7` 定向广播地址。
- **VLSM（变长）**：按各子网实际需求分别选最小 $2^k$ 块，遵守 **按需求由大到小或按题设顺序、对齐块大小、互不重叠、不超出母网** 四条原则（注意审题确认路由器网关接口是否已计入需求数）。例如将 `192.168.10.0/24` 依次分给需 100、50、20 个可用地址的三个子网：
  - 子网 1（需 $100 \to 128$ 个地址，`/25`）：`192.168.10.0/25`（`.0–.127`）；
  - 子网 2（需 $50 \to 64$ 个地址，`/26`）：`192.168.10.128/26`（`.128–.191`）；
  - 子网 3（需 $20 \to 32$ 个地址，`/27`）：`192.168.10.192/27`（`.192–.223`），剩余 `.224–.255`。

### CIDR 路由聚合、块对齐分配与最长前缀匹配（LPM）

1. **CIDR 路由聚合**：将若干目的前缀转为二进制，取从左起最长的公共相同位，其余主机位清零。例如 `172.18.129.0/24`、`172.18.130.0/24`、`172.18.132.0/24`、`172.18.133.0/24`，第 3 字节为 `1000 0001` ～ `1000 0101`，前 5 位相同，最小单个覆盖块为 **`172.18.128.0/21`**（覆盖 `.128–.135` 共 8 个 `/24`）。
2. **连续 CIDR 块对齐分配（解 HW5 #6）**：将起始 IPv4 地址视为 32 位无符号整数 $A$，分配大小为 $2^k$ 的地址块时，**块大小 $2^k$ 必须整除起始地址 $A$（即 $A \bmod 2^k = 0$，起始地址须为 $2^k$ 的整数倍）**。从 `198.16.0.0` 按给定顺序分配：
   - A（$4000 \to 4096 = 16 \times 256$，`/20`）：`198.16.0.0` – `198.16.15.255` (`198.16.0.0/20`)；
   - B（$2000 \to 2048 = 8 \times 256$，`/21`）：`198.16.16.0` – `198.16.23.255` (`198.16.16.0/21`)；
   - C（$4000 \to 16 \times 256$，`/20`）：第 3 字节须为 16 的倍数，跳过 `.24–.31`，分得 `198.16.32.0` – `198.16.47.255` (`198.16.32.0/20`)；
   - D（$8000 \to 8192 = 32 \times 256$，`/19`）：第 3 字节须为 32 的倍数，跳过 `.48–.63`，分得 `198.16.64.0` – `198.16.95.255` (`198.16.64.0/19`)。
3. **最长前缀匹配（LPM）**：对路由表中每条表项检验命中条件 **`(destination & mask) == network`**，在全部命中行中选取前缀长度最长的一条。
   - **重叠前缀例**：目的地址 `200.16.10.55` 同时命中 `200.16.0.0/20`（`.0–.15`）和 `200.16.8.0/21`（`.8–.15`），因 `/21 > /20` 选 `/21` 对应出接口。
   - **默认路由与丢弃**：`0.0.0.0/0` 匹配任意地址（前缀长度为 0），当所有更长前缀均未命中时生效（如 HW5 #3 中 `135.46.52.2` 走默认路由）；若路由表既无具体匹配项也未配置默认路由，路由器丢弃分组，符合条件时回发 ICMP 网络不可达。

## IPv4 配套协议：私有地址、NAT、ARP、DHCP 与 ICMP

> **考题示例（24–25 回忆卷判断 #2 & 25–26 大题 2 改编）**
> 1. True or False: ARP packets are encapsulated inside IP datagrams (`ARP → IP → Ethernet`).
> 2. Two captures of the same TCP communication taken on the private side and public side of a NAT/NAPT router show different IP addresses. Which fields change across NAT/NAPT, and does the application data payload stay the same?

- **RFC 1918 私有地址（公网不路由）**：`10.0.0.0/8`、**`172.16.0.0/12`（`172.16.0.0` ～ `172.31.255.255`）**、`192.168.0.0/16`（注意 `172.32.x.x` 属于公网地址）。
- **NAT / NAPT 各层字段变化对照**：基本 NAT 改写私有与公有 IP 地址，NAPT 同时改写 TCP/UDP 端口号，并维护内外网映射表以便回程报文将公网目的 IP/端口还原回私网主机。各层变化须区分清楚：

| 层次区域 | 经过 NAT / NAPT 后的变化 |
| :--- | :--- |
| **IPv4 首部** | 源或目的 IP 改写，IP 首部校验和重算 |
| **TCP / UDP 首部（位于 IP 数据区内）** | NAPT 改写源或目的端口；即使基本 NAT 只改 IP，因伪首部变化，**TCP/UDP 校验和仍须重算**，故两份 IP 数据报的 IP 载荷不保证逐字节相同 |
| **应用层数据载荷（Application Data Payload）** | 常规 NAT/NAPT 不修改应用数据本身，两端应用层载荷保持相同（特殊 ALG 协议除外） |

- **ARP（地址解析协议）**：已知 **选中下一跳的 IP 地址**，解析其对应的 **48 位 MAC 地址**。若本地 ARP 缓存命中则直接封装；若缓存未命中，先发送广播 **ARP Request**（目的 MAC `FF-FF-FF-FF-FF-FF`），目标节点单播回复 **ARP Reply** 并写入带老化时间的动态缓存。**ARP 直接封装在以太网帧内（`ARP → Ethernet`，EtherType `0x0806`），不经过 IP 层**，故开头第 1 题为 **False**。跨网逐跳转发时（无 NAT）：

| 转发跳段 | IP 分组目的 IP | 选中的下一跳 IP | 本跳以太网帧目的 MAC | 缓存未命中时 ARP 解析对象 |
| :--- | :--- | :--- | :--- | :--- |
| 主机 → 默认网关（异网访问） | 远端主机 IP | 默认网关 IP | 默认网关接口 MAC | 默认网关 IP 的 MAC |
| 路由器 R1 → 路由器 R2 | 远端主机 IP | 下一跳路由器 R2 接口 IP | R2 入接口 MAC | R2 接口 IP 的 MAC |
| 末跳路由器 → 直连目的主机 | 远端主机 IP | 目的主机 IP | 目的主机 MAC | 目的主机 IP 的 MAC |

- **DHCP（UDP 客户端 68 / 服务器 67）**：首次获取地址采用四步 **DORA**（`Discover` 广播 → `Offer` → `Request` 广播 → `ACK`，跨子网时需由 DHCP 中继转发），下发 IP、掩码、默认网关、本地 DNS 与租期；后续租期续约通常以单播 `Request / ACK` 完成。
- **ICMP（直接封装在 IP 中，Protocol = 1）**：
  - 分为差错报告报文（终点不可达、时间超过、参数问题、重定向）和询问报文（`ping` 使用 Echo Request Type 8 / Echo Reply Type 0；`traceroute` 递增 `TTL = 1, 2, 3...` 触发沿途路由器返回 Time Exceeded Type 11）。
  - **课程常考不发送 ICMP 差错报文的四类情形**：对 ① ICMP 差错报文自身；② 非首分片（`Offset > 0`）；③ 目的为广播或多播的分组；④ 源地址非合法单播（如 `0.0.0.0`、环回地址）的分组，路由器丢弃后不回发 ICMP 差错报文（注：是否禁止回发 ICMP 差错与路由器是否丢弃原分组是两个独立判定；完整规范 RFC 1812 还排除链路层广播/多播帧等情形）。

## IPv6

> **考题示例（24–25 回忆卷判断 #5 改编）**
> Determine whether each of the following IPv6 address notations is valid:
>
> - (a) `::10.0.1.4`
> - (b) `1382:4567:89AB:CDEF`

IPv6 采用 **128 位地址**、**固定 40 字节基本首部**，核心改动如下：
- **保留与更名**：`TTL` $\to$ **Hop Limit**；`Protocol` $\to$ **Next Header**（串联扩展头与上层协议）；`Total Length` $\to$ **Payload Length**（仅计载荷与扩展头，不含 40 B 基本首部）；新增 **Flow Label（流标签）**。
- **删除**：取消 `IHL`（固定 40 B）、取消 `Header Checksum`（省去每跳重算）、取消基本首部中的分片字段（**中间路由器不分片**，分片由源端通过扩展头完成）。
- **地址缩写合法性**：标准形式为 8 组 16 位十六进制数，每组前导 0 可省，**`::` 最多出现一次**以压缩连续全 0 组；混合 IPv4 尾部占最后 **2 组（32 bit）**。因此 `(a) ::10.0.1.4` 合法（压缩前 6 个全 0 组 + 2 组 IPv4 尾部），而 `(b) 1382:4567:89AB:CDEF` 既无 `::` 又只有 4 组，不合法。
- **地址类型与过渡**：取消传统广播，提供 **单播（Unicast）、多播（Multicast）、任播（Anycast，交付给一组节点中路由最近的一个）**；向 IPv6 过渡主要采用 **双协议栈（Dual Stack）** 与 **隧道（Tunneling，IPv6-in-IPv4）**。

## 路由算法与协议：DV/RIP、LS/OSPF 与 BGP

> **考题示例（25–26 回忆卷 #5 & #14 改编）**
> 1. Which routing protocol is used for inter-AS (exterior) routing on the Internet?
>    - A. RIP
>    - B. OSPF
>    - C. IS-IS
>    - D. BGP
> 2. A RIP router currently reaches network `N2` via neighbor `C` with distance `4`. It receives a RIP update from `C` reporting distance `6` to `N2`. What should the router update its entry to?

先明确五个路由架构术语：**自治系统（AS, Autonomous System）** 是在统一管理策略下运行的一组路由器；**域内路由协议（IGP）** 负责同一 AS 内部寻路（如 RIP、OSPF、IS-IS）；**域间路由协议（EGP）** 负责不同 AS 之间交换可达性与策略路由（互联网现行标准为 **BGP**，故上题 1 选 **D**）；**LSA（链路状态通告）** 是 OSPF 用来通告本路由器直连链路信息的报文；**ABR（区域边界路由器）** 负责连接 OSPF 骨干区域（Area 0）与非骨干区域。

### 距离矢量（DV）与 RIP 更新推演

1. **三节点 Bellman-Ford 最小算例**：设 $c(x, y) = 2,\ c(y, z) = 1,\ c(x, z) = 7$。第一轮节点 $x$ 收到邻居 $y$ 到 $z$ 的距离 $D_y(z) = 1$ 后，比较直达 $7$ 与经 $y$ 绕行 $2 + 1 = 3$，更新 $D_x(z) = 3$（下一跳 $y$）。一般形式为：

   $$D_x(y) = \min_v \{ c(x, v) + D_v(y) \}$$
2. **RIP 路由表更新三条规则**（度量跳数，最大可达 15 跳，16 表示不可达，180 s 无更新超时标 16）：收到邻居 $C$ 的距离向量后，先将每条跳数 **加 1**（封顶 16），再对照旧表：
   - **新目的网**（且候选距离 $< 16$）→ 新增表项，下一跳设 $C$；
   - **原下一跳就是 $C$** → **无条件采用新距离，即使距离增大（或变为 16）也更新**（因此上题 2 更新为 `距离 7，下一跳 C`）；
   - **原下一跳是其他邻居** → **只有候选距离严格更短才替换**，相等或更大则保留旧项。
3. **坏消息传得慢（计数到无穷 Count-to-Infinity）**：设直线链路 `A — B — N`，原 `A` 经 `B` 到 `N` 为 2 跳、`B` 直连 `N` 为 1 跳（或更一般 `B` 距 `N` 为 4、`A` 经 `B` 为 5）。当 `B` 到 `N` 链路断开（`B` 置 16）却先收到 `A` 发来的旧通告 `5` 时，`B` 误以为可经 `A` 绕达而改为 `6`；下一轮 `A` 因原下一跳是 `B` 而跟着改为 `7`，双方交替递增 `6 → 7 → 8 → … → 16` 才收敛。

### 链路状态（LS）与 OSPF 最短路径推演

OSPF 路由器在本 **区域（Area）** 内泛洪 LSA 构建一致的链路状态数据库，再运行 **Dijkstra 算法** 计算以自己为根的最短路径树（SPT）：每轮维护已确定集合 $S$、未确定节点的暂定距离与前驱，选出最小暂定距离节点加入 $S$ 并松弛其邻居，最后回溯第一跳写入转发表。
- **链路开销变动示例（朋辈网络层 P119–124）**：设 `R1` 到目的网有两条路径——经 `R2`（原总开销 $4 + 1 = 5$）与经 `R3`（总开销 $2 + 4 = 6$），原选下一跳 `R2`。当 `R1–R2` 链路开销从 `4` 升为 `9` 时，泛洪新 LSA 后 `R1` 重算 Dijkstra：经 `R2` 开销升为 `10`，经 `R3` 仍为 `6`，`R1` 将该目的网下一跳切换为 **`R3`**。

### RIP、OSPF、BGP 综合对照

| 协议 | 范围与分类 | 底层承载 | 算法与信息范围 | 核心特征 |
| :--- | :--- | :--- | :--- | :--- |
| **RIP** | AS 内部 (IGP) | UDP 520 | 距离矢量 (Bellman-Ford)，仅与直接邻居交换路由表 | 跳数度量（最大 15 跳，16 不可达），存在计数到无穷问题 |
| **OSPF** | AS 内部 (IGP) | 直接封装在 IP（协议号 89） | 链路状态 (Dijkstra)，维护所在区域的拓扑信息并按链路开销算最短路径树 | 支持多区域（Area 0 与 ABR），收敛较快（瞬态更新不同步时仍可能短暂出现环路）；同属 LS IGP 的还有 IS-IS |
| **BGP** | AS 之间 (EGP) | TCP 179 | 路径矢量 (Path Vector)，通告前缀与 **`AS_PATH`** | 互联网唯一现行 Inter-AS 协议；若收到的路由中 `AS_PATH` 已包含本 AS 号（如 AS 2 收到 `AS_PATH = [AS 3, AS 2, AS 1]`），立即丢弃以防环 |

## 多播、隔离域、MPLS 与拥塞控制 / QoS

> **考题示例（25–26 回忆卷 #6 & 24–25 判断 #4）**
> 1. Hosts A and B connect to Hub 1, hosts C and D connect to Hub 2, and Hub 1 and Hub 2 connect through a Layer-2 bridge. How many collision domains and broadcast domains exist?
> 2. True or False: MPLS forwards packets based on short fixed-length labels rather than longest-prefix IP lookup in the core.

1. **隔离域计数规则**：中继器/Hub 合并冲突域与广播域；网桥/二层交换机每个端口独立成冲突域，但同 VLAN 下仍共享同一广播域；路由器三层接口与不同 VLAN 隔开广播域。上题 1 中桥的两个端口分别连接 Hub 1 与 Hub 2，共有 **2 个冲突域、1 个广播域**。
2. **IP 多播与 RPF**：IPv4 多播使用 D 类地址 `224.0.0.0–239.255.255.255`，主机通过 **IGMP（IP 协议号 2）** 加入或离开多播组；路由器只在通往多个下游接收者的分叉点复制分组。**逆向路径转发（RPF）** 防环规则：路由器收到多播分组后，仅当其 **入接口恰好位于本路由器返回源地址的最短路径上** 才向其他接口转发，否则直接丢弃（不同于二层 STP 阻塞物理端口）。
3. **MPLS（多协议标签交换，上题 2 为 True）**：在二层与三层首部之间插入 **32-bit 标签栈项**（其中 `Label` 字段占 **20 bit**）。核心标签交换路由器查表将入标签替换为出标签（Label Swap）并送往指定出接口，无需逐跳执行 IP 最长前缀匹配，便于流量工程与 VPN。
4. **网络层拥塞控制与流量整形**：
   - **RED（随机早期检测）**：跟踪平均队列长度，设 $\min_{\text{th}}$ 与 $\max_{\text{th}}$ 两个阈值——低于 $\min_{\text{th}}$ 正常入队，介于两者之间按随队列增长的概率随机丢弃（或标记），超过 $\max_{\text{th}}$ 全部丢弃（或标记）。
   - **ECN（显式拥塞通知）**：路由器对 **支持 ECN 的分组** 置位 `CE` 标记通知端系统降速；对不支持 ECN 的分组或队列溢出时仍会丢包。
   - **漏桶（Leaky Bucket）vs 令牌桶（Token Bucket）**：漏桶在队列非空时按固定速率均匀输出，平滑突发；令牌桶容量为 $B$、以速率 $r$ 生成令牌，桶内积攒令牌时允许突发，任意时长 $t$ 内最多发送 **$B + r t$** 数据（例如 $B = 250\text{ KB},\ r = 2\text{ MB/s}$，则 $0.1\text{ s}$ 内突发上限为 $250\text{ KB} + 200\text{ KB} = 450\text{ KB}$）。

::: tip 辅学回听定位（2026-12-05 网络层场次 · 2:00:57）
按需跳转到对应讲解片段（时间从本场开头计）：`06:31` IP 服务 · `20:03` IPv4 分片 · `45:18` 子网划分 · `1:04:50` 最长前缀匹配 · `1:10:09` ARP、DHCP、ICMP · `1:26:12` IPv6 · `1:31:39` 距离向量与链路状态 · `1:53:24` 隔离域。
:::

<SectionPractice section="network" />
