# 概述与网络体系结构

::: info 本章脉络（对齐朋辈辅学第一部分 · 51 页 + 韩劲松班补充）
按朋辈辅学顺序分为四段：**① 网络组成与分层（OSI 表示层/会话层、三核心概念）→ ② 封装、首部开销与通信服务 → ③ 四大时延、RTT、三种交换流水线与 BDP → ④【本班补充】Socket API 与 1 bit 空间长度**。
:::

## 网络组成与分层（朋辈 01）

> **一句话记住**：联网运行应用程序的终端全是 **主机（Host / End System）** （包括智能打印机、联网烤面包机），而负责转发分组的 **路由器（Router）** 属于网络核心；OSI 三大核心概念是 **Services（服务）、Interfaces（接口）、Protocols（协议）**。

### 网络边缘、接入网与网络核心

- **网络边缘（Network Edge）**：运行网络应用程序的端系统（Host / End System）。注意 25–26 期末回忆题：`Smart Phone`、`Printer`、`Toaster`（联网智能终端）都属于 Host，只有 **`Router` 不是 Host**！
- **接入网（Access Network）**：把边缘主机连入边缘路由器的物理链路，如 FTTH（光纤到户）、DSL、HFC（有线电视网）、Wi-Fi、蜂窝网。
- **网络核心（Network Core）**：互联的路由器网络，执行 **路由（Routing，全局算表）** 与 **转发（Forwarding，局部按表送出下一跳）**。

### OSI 七层、TCP/IP 与五层混合模型

```mermaid
flowchart LR
  subgraph OSI["OSI 七层参考模型"]
    O7["7. Application 应用层"]
    O6["6. Presentation 表示层\n(syntax & semantics / 编码压缩加密)"]
    O5["5. Session 会话层\n(dialogue control / token / sync point)"]
    O4["4. Transport 传输层 (端到端)"]
    O3["3. Network 网络层 (路由转发)"]
    O2["2. Data Link 数据链路层 (相邻一跳)"]
    O1["1. Physical 物理层 (raw bits)"]
  end
  subgraph HYBRID["本课程 TCP/IP 五层模型"]
    H5["5. Application (Message)"]
    H4["4. Transport (Segment / TPDU)"]
    H3["3. Network (Packet / Datagram)"]
    H2["2. Data Link (Frame)"]
    H1["1. Physical (Bit)"]
  end
  O7 --- H5
  O6 --- H5
  O5 --- H5
  O4 --- H4
  O3 --- H3
  O2 --- H2
  O1 --- H1
```

**朋辈重点辨析：表示层 vs 会话层（LKJ100 高频考法）**：
- **表示层（Presentation Layer）**：解决“双方怎样表示数据”——字符编码/格式转换、压缩、加解密。看到英文关键词 **`syntax and semantics of the information`** 秒选表示层！
- **会话层（Session Layer）**：解决“双方怎样组织对话”——建立/管理/释放会话、令牌管理（谁先发言）、同步检查点（断线续传）。看到 **`dialogue control`、`token`、`synchronization point`** 秒选会话层！
- **真正端到端层辨析**：**传输层（Transport Layer）** 才是 *a true end-to-end layer, all the way from source to destination*；数据链路层只管相邻节点的一跳交付，不是端到端层！

### 协议、服务与接口（OSI 三核心概念）

- **协议（Protocol）**：**水平的**，同一层对等实体（Peer Entities）之间的通信规则（三要素：语法、语义、时序）。
- **服务（Service）**：**垂直的**，下层向上层提供的能力（通过服务原语暴露）。
- **接口（Interface）**：相邻两层之间的边界，定义下层向上层提供哪些原语操作与服务（*defines which primitive operations and services the lower layer makes available to the upper one*）。

## 封装、首部开销与通信服务（朋辈 02）

> **一句话记住**：发送端自顶向下 **加首部（headers are added）**，接收端自底向上 **剥首部（headers are subtracted）**；算首部开销占比时，**分母必须是实际传出的总字节数（首部 + 数据）**！

1. **封装与首部开销占比（HW1 #4 & LKJ100 #5）**：
   - 若 $k$ 层协议每层各加 $h$ 字节首部，应用层数据长 $M$ 字节，则首部占比为：
     $\displaystyle \text{Overhead} = \frac{k \cdot h}{M + k \cdot h}$
   - **例 1（HW1）**：7 层各加 20 B，应用报文 1000 B $\Rightarrow \dfrac{140}{1140} \approx \mathbf{12.3\%}$。
   - **例 2（朋辈例题 6）**：4 层各加 20 B，应用报文 320 B $\Rightarrow \dfrac{80}{400} = \mathbf{20\%}$。
2. **面向连接 vs 无连接服务**：
   - **面向连接（Connection-Oriented）**：先建连 → 传数据 → 拆连接，如 **虚电路服务（Virtual Circuit Service）**、TCP。
   - **无连接（Connectionless）**：无需建连，如 **数据报服务（Datagram Service）**、IP、UDP。
   - **朋辈核心提醒**：连接方式与是否可靠/带确认是两个独立维度！**带确认的数据报服务（Acknowledged Datagram Service）** 依然是无连接服务，切勿当成面向连接！
3. **端到端理论最高速率（木桶效应，朋辈例题 8）**：
   - 一条路径上若网卡 A 为 1000 Mb/s、中间链路为 100 Mb/s、网卡 B 为 10 Mb/s，则最高理论吞吐率受最慢瓶颈限制：$\min(1000,\ 100,\ 10) = \mathbf{10\text{ Mb/s}}$。

## 时延、RTT、交换方式与 BDP（朋辈 03）

> **一句话记住**：单跳总时延 = 处理 + 排队 + **发送 $L/R$** + **传播 $d/v$**；分组交换通过切块实现多跳 **流水线并行**，大幅压低端到端总时间！

### 四大时延、RTT 与带宽时延积（BDP）

- **发送时延（Transmission Delay）**：$d_{\text{trans}} = \dfrac{L}{R}$（路由器把分组全部比特推上链路的时间，取决于分组长 $L$ 和接口速率 $R$）。
- **传播时延（Propagation Delay）**：$d_{\text{prop}} = \dfrac{d}{v}$（电磁波在物理介质上传播的时间，铜缆/光纤常取 $v = 2\times 10^8\text{ m/s}$，无线/真空 $3\times 10^8\text{ m/s}$）。
- **排队时延（Queuing）** 与 **处理时延（Processing）**：均发生在路由器缓存与查表阶段。
- **往返时间 RTT 与卫星响应时延（HW1 #6 & 朋辈例题 10）**：客户端经高度 $H$ 的卫星访问服务器并收到响应，一共走 **4 段卫星高度**（上行 → 下行 → 上行 → 下行）：若 $H = 40{,}000\text{ km}$，最小响应时延 $= \dfrac{4\times 40{,}000}{3\times 10^5} \approx \mathbf{533.3\text{ ms}}$。
- **带宽时延积（BDP, Bandwidth-Delay Product）**：$\text{BDP} = R \cdot d_{\text{prop}}$，表示发送端持续发送时，**正在物理链路中传播的在途比特总数**（例如 $10\text{ Mb/s} \times 1\text{ ms} = 10{,}000\text{ bits}$）。

### 三种交换方式与流水线总时延计算（朋辈例题 13 · 2013 统考）

| 交换方式 | 资源占用 | 转发粒度 | 核心优缺点 |
| :--- | :--- | :--- | :--- |
| **电路交换 (Circuit)** | 通信前独占整条电路 | 连续比特流 | 时延恒定、无排队；但建连耗时、静音期浪费带宽 |
| **报文交换 (Message)** | 动态共享、存储转发 | 整份报文 | 无需建连；但大报文堵死链路且路由器缓存压力大 |
| **分组交换 (Packet)** | 动态共享、存储转发 | 固定上限的分组 | **支持多跳流水线并行**，统计复用效率最高；有首部开销与排队丢包风险 |

**必会流水线公式（忽略传播与首部）**：设报文总长 $M$，经过 $k$ 段等速链路（速率 $R$，中间有 $k-1$ 个路由器）：
- **报文交换**：整份报文逐段存储转发，耗时 $T_{\text{msg}} = k \cdot \dfrac{M}{R}$。
- **分组交换（分成 $N$ 个等长分组，每组单跳发送 $t_p = \dfrac{M/N}{R}$）**：第 1 组走完 $k$ 段耗时 $k \cdot t_p$，此后每隔 $t_p$ 再到达 1 组，总耗时：
  $$T_{\text{pkt}} = (k + N - 1) \cdot t_p$$
- **朋辈例题 13 实算**：$M = 8\text{ Mb}$，$k = 2$ 段（1 台路由器），$R = 10\text{ Mb/s}$。报文交换 $= 2 \times 800 = \mathbf{1600\text{ ms}}$；切成 $10\text{ kb}$ 分组共 $N = 800$ 组（每组 $t_p = 1\text{ ms}$），分组交换 $= (2 + 800 - 1) \times 1 = \mathbf{801\text{ ms}}$！

## 【本班课件补充】Socket API 与 1 bit 空间长度

> **一句话记住**：操作系统把传输层封装成 **Socket（套接字）** 接口——**UDP 靠二元组 `(Dst IP, Dst Port)`**，**TCP 靠四元组 `(Src IP, Src Port, Dst IP, Dst Port)`**；1 比特在电缆上的空间长度等于 $\ell = v / R$。

- **UDP 服务端流程**：`socket(AF_INET, SOCK_DGRAM, 0)` → `bind()` → 直接循环 `recvfrom()` / `sendto()`，无需 `listen()` 与 `accept()`。
- **TCP 服务端流程**：`socket(AF_INET, SOCK_STREAM, 0)` → `bind()` → **`listen()`（进入 `LISTEN` 状态）** → 循环 `accept()` 为每个新客户返回独立的已连接套接字；客户端调用 `connect()` 触发三次握手。
- **1 比特物理空间长度（HW1 #5）**：$\ell = v \cdot t_{\text{bit}} = \dfrac{v}{R}$。在 $10\text{ Mbps}$ 同轴电缆（$v = 2\times 10^8\text{ m/s}$）中，$\ell = \dfrac{2\times 10^8}{10^7} = \mathbf{20\text{ m}}$。

<SectionPractice section="intro" />
