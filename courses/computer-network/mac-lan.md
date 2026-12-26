# 介质访问控制、局域网与广域网

::: info 本章脉络（对齐朋辈辅学 3.2 MAC 子层 · 101 页 + 韩劲松班/HW4 补充）
IEEE 802 将数据链路层拆为 **LLC（逻辑链路控制）** 与 **MAC（介质访问控制）** 两个子层。本章按朋辈辅学四小节推进：**① 介质访问控制（静态划分/ALOHA/CSMA-CD/CSMA-CA/无冲突与有限竞争）→ ② 局域网（以太网/直通交换/802.11 四地址表/VLAN）→ ③ 广域网（PPP + 本班补充 PPPoE）→ ④ 链路层设备（交换机自学习/含 Hub 时延冲突域距离/STP 生成树）**。
:::

## 介质访问控制（朋辈 01）

> **一句话记住**：共享广播信道三大思路——**静态划分（TDM/FDM/CDM）** 适合恒定流、**随机接入（ALOHA/CSMA-CD/CSMA-CA）** 适合突发流、**无冲突受控（位图/令牌环/二进制倒计数）** 杜绝碰撞。

### 随机接入：ALOHA、CSMA 与 CSMA/CD

| 协议 | 冲突脆弱期 | 吞吐率与上限 | 核心考点 |
| :--- | :--- | :--- | :--- |
| **纯 ALOHA** | $2$ 帧时 | $S = Ge^{-2G}$，**$S_{\max} = \dfrac{1}{2e} \approx 18.4\%$** | 随时发；HW4 #1：$56\text{ kbps}$、每站 $10\text{ bps} \Rightarrow N_{\max} = \lfloor 56000/(2e)/10\rfloor = \mathbf{1030}$ |
| **分槽/时隙 ALOHA** | $1$ 帧时 | $S = Ge^{-G}$，**$S_{\max} = \dfrac{1}{e} \approx 36.8\%$** | 只能在时隙起点发，脆弱期减半使最大吞吐翻倍 |
| **三种 CSMA** | 显著缩小 | 非持续 / 1-持续 / $p$-持续 | **先听后发**，但因传播时延 $\tau$ 仍会碰撞 |
| **CSMA/CD** | 争用期 **$2\tau$** | **1-持续 + 边发边听 + 发 48-bit Jam 信号** | 经典半双工有线以太网核心，**最小帧长 $L_{\min} = R \cdot 2\tau$** |

- **朋辈高频计算 1：两台主机均检测到碰撞的最短/最长时间（2010 统考，朋辈 P22）**：
  - 设总线两端单程传播时延为 $\tau$：
    - **最短时间（同时开始发）**：信号在中点相遇再各自传到对端，双方均在 **$\tau$** 后检测到碰撞；
    - **最长时间（最不利时刻）**：甲先发，乙在甲信号即将抵达前的瞬间开发，乙几乎立刻感知冲突，甲在接近 **$2\tau$** 时才检测到碰撞！
- **CSMA/CD 截断二进制指数退避（HW4 #5–6 & 24–25 #28）**：
  - 第 $c$ 次碰撞后，从 $[0,\ 2^{\min(c, 10)} - 1]$ 随机抽 $r$，等 $r \times 2\tau$ 后重传（第 3 次碰撞上限 **7**，最大封顶 **1023**，第 16 次丢弃报错）。设计原因：**自适应网络负载（adaptive to network load）**。

### 无线接入：802.11 CSMA/CA、IFS 与 RTS/CTS

无线信号衰减快、发端强信号掩盖远端微弱信号，**无法边发边听做碰撞检测（不能用 CSMA/CD）**，且面临 **隐藏终端（Hidden Terminal：A、C 互听不到同发给 B 撞车）** 与 **暴露终端（Exposed Terminal：B 发给 A 时，C 听到 B 忙误以为不能发给远处的 D）**。

1. **帧间间隔（IFS）优先级**：**$\text{SIFS} < \text{PIFS} < \text{DIFS}$**。SIFS 最短、优先级最高，专门留给 **ACK、CTS** 立即回复防止插队；普通新数据帧必须等满更长的 **DIFS** + 随机退避再发。
2. **显式 ACK 与重试**：无线误码率高且发端不知是否撞车，每收到一帧数据必须经 SIFS 后回发 **ACK**；超时没收到 ACK 则二进制指数退避重传。
3. **RTS / CTS 与虚拟载波监听（NAV）**：
   - 发端发短帧 RTS（带持续时间 Duration），收端回 CTS（带剩余 Duration）；其他听到 RTS 或 CTS 的站设置 **NAV（网络分配向量）** 倒计时静默。
   - **MACA 核心辨析（24–25 真题 #24）**：听到 A 的 RTS 但 **没听到 B 的 CTS** $\Rightarrow$ 不在收端 B 干扰范围内，短等后 **可以发送**（缓解暴露终端）；只要听到 **CTS** $\Rightarrow$ 必须全程静默（防止隐藏终端）！
4. **CSMA/CD vs CSMA/CA 对照**：有线以太网用 **CSMA/CD**（冲突检测、无链路层 ACK、最小帧长约束）；无线 Wi-Fi 用 **CSMA/CA**（冲突避免、必发 ACK、SIFS/DIFS + 可选 RTS/CTS）。

### 无冲突接入与有限竞争

- **无冲突协议（Collision-Free，24–25 #17）**：**位图预约（Bit-Map）**、**令牌传递（Token Ring）**、**二进制倒计数（Binary Countdown）** （地址大者优先）。
- **有限竞争协议**：**自适应树搜索（Adaptive Tree Walk）** （轻载全树争用低时延，重载递归拆子树避冲突）。

## 局域网：以太网、802.11 与 VLAN（朋辈 02）

> **一句话记住**：经典以太网帧有效长度 **64–1518 字节**（前导码 7B + **SFD 1B** 不计入，SFD 标志帧正式开始）；**直通交换** 读完前 **6B 目的 MAC** 就立刻转发；**802.11 数据帧地址 1/2 管当前无线跳，地址 3 管有线侧最终端点**；**同 VLAN = 同广播域**！

### 以太网帧与直通交换时延（朋辈 P50–53）

<div class="dia"><svg viewBox="0 0 560 92" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">以太网 V2 / IEEE 802.3 帧格式（有效帧长 64 ～ 1518 字节，802.1Q 另加 4B 标签）</text>
  <rect x="12" y="28" width="56" height="36" class="cell"/><text x="40" y="44" text-anchor="middle" class="mono small">Preamble</text><text x="40" y="57" text-anchor="middle" class="small">7B</text>
  <rect x="68" y="28" width="40" height="36" class="hl"/><text x="88" y="44" text-anchor="middle" class="mono small">SFD</text><text x="88" y="57" text-anchor="middle" class="small">1B</text>
  <rect x="108" y="28" width="84" height="36" class="node"/><text x="150" y="44" text-anchor="middle" class="mono small">Dest MAC</text><text x="150" y="57" text-anchor="middle" class="small">6B</text>
  <rect x="192" y="28" width="84" height="36" class="node"/><text x="234" y="44" text-anchor="middle" class="mono small">Src MAC</text><text x="234" y="57" text-anchor="middle" class="small">6B</text>
  <rect x="276" y="28" width="66" height="36" class="cell"/><text x="309" y="44" text-anchor="middle" class="mono small">Type/Len</text><text x="309" y="57" text-anchor="middle" class="small">2B</text>
  <rect x="342" y="28" width="144" height="36" class="box"/><text x="414" y="44" text-anchor="middle" class="mono small">Data + Pad</text><text x="414" y="57" text-anchor="middle" class="small">46 – 1500 B</text>
  <rect x="486" y="28" width="62" height="36" class="wn"/><text x="517" y="44" text-anchor="middle" class="mono small wtxt">FCS(CRC)</text><text x="517" y="57" text-anchor="middle" class="small wtxt">4B</text>
  <text x="108" y="82" class="small">Type/Len ≤ 1500 表示 802.3 长度；≥ 1536 (0x0600) 表示 Ethernet II 上层协议（0x0800=IPv4, 0x0806=ARP）</text>
</svg></div>

- **直通交换（Cut-Through）最短转发时延（2013 统考，朋辈 P52–53）**：直通交换机无需收完整个帧，只要读完帧开头的 **6 字节目的 MAC 地址** 即可查表转发！在 $100\text{ Mbps}$ 端口上（略前导码），最短转发时延 $= \dfrac{6 \times 8}{100 \times 10^6} = \mathbf{0.48\ \mu\text{s}}$！（相比存储转发交换机需收完整个帧并验 FCS，时延小但可能转发坏帧。）
- **以太网速率与介质速记**：`100BASE-T` / `1000BASE-T`（双绞线）、`1000BASE-F` / `SX` / `LX`（光纤）；100M 快速以太网将最大网段缩为 $1/10$（$100\text{ m}$）以维持最短帧长仍为 64 B；万兆以太网仅支持光纤与全双工（不再用 CSMA/CD）。

### IEEE 802.11 架构与四地址对照表（朋辈 P65 · 2017 统考必背）

802.11 分为 **基础设施模式（有 AP，形成 BSS / ESS）** 与 **自组织网络（Ad-hoc，无 AP）**；接入模式分 **DCF（分布式竞争，CSMA/CA）** 与 **PCF（AP 中心轮询无竞争）**。记住数据帧最常考的三个/四个 MAC 地址（**口诀：地址 1 = 本跳无线收方 RA，地址 2 = 本跳无线发方 TA，地址 3 = 另一端真实站点或 BSSID**）：

| To DS | From DS | 传输方向 | 地址 1 (RA) | 地址 2 (TA) | 地址 3 | 地址 4 |
| :---: | :---: | :--- | :--- | :--- | :--- | :--- |
| `0` | `0` | 站点直连 (Ad-hoc) | 目的站 | 源站 | BSSID | — |
| **`1`** | **`0`** | **站点 → AP（上行）** | **AP (BSSID)** | **无线源站** | **最终目的站** | — |
| **`0`** | **`1`** | **AP → 站点（下行）** | **无线目的站** | **AP (BSSID)** | **原始源站** | — |
| `1` | `1` | AP ↔ AP 无线桥接 | 接收 AP | 发送 AP | 最终目的站 | 原始源站 |

### 虚拟局域网 VLAN（IEEE 802.1Q，朋辈 P69–72）

- **核心定位**：把一张物理局域网在逻辑上划成多个 **独立的广播域**（24–25 真题 #27：同 VLAN 站点在同一广播域）。
- **Access 端口 vs Trunk 干线**：接主机的 Access 口只属一个 VLAN，发往主机时剥除标签；交换机间互联的 **Trunk 干线** 允许多个 VLAN 帧混传，在源 MAC 后插入 **4 字节 802.1Q 标签**（2B TPID `0x8100` + 12-bit VLAN ID）。**跨 VLAN 通信必须经过路由器（单臂路由）或三层交换机**！

## 广域网：PPP 与 PPPoE（朋辈 03 + 本班补充）

> **一句话记住**：**PPP** 是远距离点对点广域网链路协议，由 **成帧 + LCP（链路控制与 PAP/CHAP 认证）+ NCP（网络层 IP 协商）** 组成，**只检错丢弃、不承诺可靠交付**；**PPPoE** 把 PPP 装进以太网帧实现宽带拨号认证。

- **PPP 帧格式**：首尾 `0x7E` + 地址 `0xFF` + 控制 `0x03` + 2B 协议字段（`0x0021`=IP，`0xC021`=LCP，`0x8021`=NCP）+ 载荷 + 2B FCS + `0x7E`（异步用字节填充，同步用零比特填充）。
- **PPP 状态阶段**：链路静止 → 链路建立（LCP）→ 鉴别（PAP/CHAP）→ 网络层协议配置（NCP）→ 链路打开 → 链路终止。
- **【本班补充】PPPoE**：经历 **发现阶段（PADI / PADO / PADR / PADS 确立会话 ID）→ 会话阶段（传 PPP 帧）→ 终止阶段**。

## 链路层设备：交换机自学习、含 Hub 时延距离与 STP（朋辈 04）

> **一句话记住**：二层交换机 = 多端口透明学习网桥—— **“逆向学源 MAC，查目的 MAC 决定转发/过滤/泛洪”**；每个端口独立成冲突域、独享全速带宽，但仍属同一广播域；多台交换机成环必须靠 **生成树协议 STP** 逻辑阻塞冗余端口！

### 交换机自学习三大动作（2014 / 2016 统考高频）

收到一帧从入端口 `in` 到达时：
1. **逆向学习**：把 `(源 MAC, in, 时间戳)` 写入/刷新到 MAC 地址表（到期自动老化）。
2. **查目的 MAC**：
   - **过滤（Discard）**：表中有目的 MAC 且出端口 == `in` $\to$ 丢弃；
   - **转发（Forward）**：表中有目的 MAC 且出端口 != `in` $\to$ 精准单播送出；
   - **泛洪（Flood）**：目的 MAC 不在表（未知单播）或为广播 `FF-FF-FF-FF-FF-FF` $\to$ 向 **除 `in` 外的所有端口** 广播。

### 朋辈重点计算：含 Hub 时延的最大冲突域距离（2016 统考，朋辈 P86–87）

若两台主机通过一台 100 Mbps **Hub** 处于同一冲突域，且 Hub 引入单向信号再生时延 $t_{\text{hub}} = 1.535\ \mu\text{s}$，求两主机最远相距多远（$v = 200\text{ m}/\mu\text{s}$）：
1. 100 Mbps 最短 64B 帧发送时间 $t_{\min} = \dfrac{64 \times 8}{100 \times 10^6} = 5.12\ \mu\text{s}$；
2. 单程总预算 $\tau_{\max} = \dfrac{5.12}{2} = 2.56\ \mu\text{s}$；
3. **先扣除 Hub 再生时延**：纯链路传播预算 $t_{\text{prop}} = 2.56 - 1.535 = 1.025\ \mu\text{s}$；
4. 最远距离 $d_{\max} = 200\text{ m}/\mu\text{s} \times 1.025\ \mu\text{s} = \mathbf{205\text{ m}}$！

### 生成树协议（STP, 802.1D）防环机制

物理环路会导致 **重复帧、广播风暴、MAC 地址表剧烈震荡**。STP 通过交换 **BPDU** 报文自动收敛出一棵覆盖所有交换机的无环树：
1. **选根桥（Root Bridge）**：全网 **Bridge ID（优先级 + MAC）最小** 的交换机胜出；
2. **选根端口（Root Port）**：每个非根桥选出到根桥路径开销最小的端口（同开销比对端 Bridge ID / 端口 ID）；
3. **选指定端口（Designated Port）**：每条局域网段选出一个离根桥最近的端口；
4. **阻塞其余端口**：未当选端口置为 **Blocked** 逻辑断环；当活动链路故障时，阻塞端口自动激活重建无环树。

::: tip 辅学回听定位（2026-11-28 MAC 子层场次 · 50:50）
按需跳转到对应讲解片段（时间从本场开头计）：`01:47` 介质访问 · `04:46` ALOHA · `06:28` CSMA · `08:07` CSMA/CD · `09:28` 最短帧长 · `15:33` 二进制指数退避 · `18:02` CSMA/CA · `23:15` 其他介质访问方式 · `26:09` 以太网帧 · `30:28` 802.11 · `35:29` PPP · `36:51` 集线器与交换机 · `43:02` 网桥和 STP · `49:26` 答疑。
:::

<SectionPractice section="mac-lan" />
