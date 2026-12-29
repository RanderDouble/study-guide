# 概述与网络体系结构

## 网络组成、拓扑计数与分层模型

> **考题示例（25–26 回忆卷评论区补充 · 朋辈前瞻）**
> Which of the following devices is **not** an Internet host?
>
> - A. Smart Phone
> - B. Printer
> - C. Toaster
> - D. Router

题目考查网络组成部分的分类边界。按课程划分，计算机网络分为三个部分：
- **网络边缘（Network Edge）**：运行网络应用程序的端系统，称为 **主机（host / end system）**。除了个人电脑与手机，联网打印机、联网智能家电（如智能烤面包机 `Toaster`）只要运行应用协议栈、作为通信端点，都属于主机。
- **接入网（Access Network）**：把边缘主机连入第一台边缘路由器的物理链路，例如光纤到户（FTTH）、数字用户线（DSL）、混合光纤同轴网（HFC）、Wi-Fi 与蜂窝接入网。
- **网络核心（Network Core）**：相互连接的路由器网络。路由器负责两项操作：**路由选择（routing）**，即根据网络拓扑和路由信息计算可达路径并生成转发表；**转发（forwarding）**，即路由器按转发表把到达某输入接口的分组送往对应输出接口。路由器不属于主机，因此上题选 **D**。

### 点对点拓扑组合计数

> **考题示例（HW1 #8）**
> A collection of five routers is to be connected in a point-to-point subnet. Between each pair of routers, the designers may put a high-speed line, a medium-speed line, a low-speed line, or no line. If it takes $100\text{ ms}$ of computer time to generate and inspect each topology, how long will it take to inspect all of them? (Round to one decimal place.)

**点对点子网（point-to-point subnet）** 中每条链路只连接一对路由器。5 台路由器共有 $\binom{5}{2} = \dfrac{5 \times 4}{2} = 10$ 个无序路由器对；每对之间有 4 种独立选择（高速、中速、低速、无链路），因此总拓扑数为：
$$N = 4^{10} = 1{,}048{,}576$$
每检查一种拓扑耗时 $0.1\text{ s}$，全部检查需要 $1{,}048{,}576 \times 0.1 = \mathbf{104{,}857.6\text{ s}}$。

### 三类分层体系结构对照

> **考题示例（24–25 回忆卷 #3 改编）**
> Which layer of the OSI reference model is concerned with the syntax and semantics of the information transmitted?
>
> - A. Network layer
> - B. Transport layer
> - C. Session layer
> - D. Presentation layer

读题看到 `layer` 时，先确认题目采用哪一种分层模型。课程涉及三种参考框架：**OSI 七层模型**（先提出参考框架，再设计协议）、**TCP/IP 四层模型**（先有实践协议，再概括分层）和 **教学五层模型**（把 TCP/IP 的网络接口层拆回数据链路层与物理层，便于教学）：

| OSI 七层（自顶向下） | TCP/IP 四层 | 教学五层与 PDU | 核心功能与高频英文关键词 |
| :--- | :--- | :--- | :--- |
| 7. Application（应用层） | Application（应用层） | 5. Application (`Message`) | 面向用户的网络协议（HTTP、DNS、SMTP） |
| 6. Presentation（表示层） | ↑ 合并至应用层 | ↑ 合并至应用层 | 数据表示：`syntax and semantics of the information`、编码转换、压缩、加解密 |
| 5. Session（会话层） | ↑ 合并至应用层 | ↑ 合并至应用层 | 会话管理：`dialogue control`（对话控制）、`token`（令牌管理）、`synchronization point`（同步点） |
| 4. Transport（传输层） | Transport（传输层） | 4. Transport (`Segment` / `TPDU`) | 端到端进程间通信（*a true end-to-end layer, all the way from source to destination*） |
| 3. Network（网络层） | Internet（网际层） | 3. Network (`Packet` / `Datagram`) | 主机到主机逻辑寻址、路由选择与分组转发 |
| 2. Data Link（数据链路层） | Network Interface（网络接口层） | 2. Data Link (`Frame`) | 相邻节点一跳成帧、差错控制与介质访问控制（不是端到端层） |
| 1. Physical（物理层） | ↑ 合并至网络接口层 | 1. Physical (`Bit`) | 在物理介质上传输原始比特流（`raw bits`） |

上题中的 `syntax and semantics of the information` 对应 **表示层**，选 **D**。若题干出现 `dialogue control`、`token` 或 `synchronization point`，对应 **会话层**；若问哪一层是真正的端到端层，选 **传输层**。

### 协议、服务与接口

分层体系结构依赖三个区分明确的概念：
- **协议（Protocol）**：**水平的**，同一层对等实体（peer entities）之间的通信规则，包含语法（格式）、语义（控制信息含义）和时序（顺序与速率匹配）三要素。
- **服务（Service）**：**垂直的**，下层向上层提供的能力，通过一组 **服务原语（service primitives）**（如请求、指示、响应、确认等操作）暴露给上层。
- **接口（Interface）**：相邻两层之间的边界，定义下层向上层提供哪些原语操作与服务（*defines which primitive operations and services the lower layer makes available to the upper one*）。

## 封装、首部开销与通信服务

> **考题示例（HW1 #4）**
> A system has a 7-layer protocol hierarchy. Applications generate messages of length $1000\text{ bytes}$. At each of the layers, a $20\text{-byte}$ header is added. What fraction of the network bandwidth is filled with headers? (Round to one decimal place.)

发送数据时，应用报文自顶向下逐层传递，每一层把本层控制信息作为 **首部（header）** 附加到数据前端（数据链路层通常还在末尾附加 **帧尾 trailer** 用于差错校验），这一过程称为 **封装（encapsulation，headers are added）**。接收端自底向上逐层检验并剥除对应首部与帧尾，称为 **解封装（decapsulation，headers are subtracted）**。

<div class="dia"><svg viewBox="0 0 560 156" role="img" aria-label="Concrete byte encapsulation example" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="18" class="ttl">具体封装算例：320 B 应用数据经 4 层各加 20 B 首部（实际共传 400 B）</text>
  <text x="16" y="44" class="mono small">应用数据</text>
  <rect x="260" y="28" width="260" height="22" class="node"/><text x="390" y="43" text-anchor="middle" class="mono small">Message = 320 B</text>
  <text x="16" y="74" class="mono small">加 1 层头</text>
  <rect x="220" y="58" width="40" height="22" class="cell hl"/><text x="240" y="73" text-anchor="middle" class="mono small">H4</text>
  <rect x="260" y="58" width="260" height="22" class="node"/><text x="390" y="73" text-anchor="middle" class="mono small">320 B（总长 340 B）</text>
  <text x="16" y="104" class="mono small">加 2–3 层</text>
  <rect x="140" y="88" width="40" height="22" class="cell hl"/><text x="160" y="103" text-anchor="middle" class="mono small">H2</text>
  <rect x="180" y="88" width="40" height="22" class="cell hl"/><text x="200" y="103" text-anchor="middle" class="mono small">H3</text>
  <rect x="220" y="88" width="40" height="22" class="cell"/><text x="240" y="103" text-anchor="middle" class="mono small">H4</text>
  <rect x="260" y="88" width="260" height="22" class="node"/><text x="390" y="103" text-anchor="middle" class="mono small">320 B（总长 380 B）</text>
  <text x="16" y="134" class="mono small">发送总帧</text>
  <rect x="100" y="118" width="40" height="22" class="cell wn"/><text x="120" y="133" text-anchor="middle" class="mono small wtxt">H1</text>
  <rect x="140" y="118" width="40" height="22" class="cell"/><text x="160" y="133" text-anchor="middle" class="mono small">H2</text>
  <rect x="180" y="118" width="40" height="22" class="cell"/><text x="200" y="133" text-anchor="middle" class="mono small">H3</text>
  <rect x="220" y="118" width="40" height="22" class="cell"/><text x="240" y="133" text-anchor="middle" class="mono small">H4</text>
  <rect x="260" y="118" width="260" height="22" class="node"/><text x="390" y="133" text-anchor="middle" class="mono small">320 B（首部 80 B / 总长 400 B = 20%）</text>
</svg></div>

在“共 $k$ 层、每层固定加 $h$ 字节首部、应用报文长 $M$ 字节”的简化模型下，网络实际发送的总字节数为 $M + k \cdot h$，首部开销占比为：

$$\text{Overhead} = \frac{k \cdot h}{M + k \cdot h}$$
- **解 HW1 #4**：7 层共加首部 $7 \times 20 = 140\text{ B}$，实际发送总长 $1000 + 140 = 1140\text{ B}$，首部占比 $\dfrac{140}{1140} \times 100\% \approx \mathbf{12.3\%}$。常见错误是把分母写成应用数据长度 $1000\text{ B}$。
- **对比朋辈例题 6**：4 层各加 $20\text{ B}$、应用报文 $320\text{ B}$，首部占比 $\dfrac{80}{320 + 80} = \mathbf{20\%}$。实际协议栈中各层首部长度并不相同，且链路层常带帧尾，做题时按题干给出的具体字节数相加。

### 面向连接与无连接服务、路径瓶颈速率

- **面向连接服务（Connection-Oriented Service）**：传输数据前先建立连接，传输完毕后释放连接，例如 **虚电路服务（Virtual Circuit Service）** 与 TCP。
- **无连接服务（Connectionless Service）**：无需提前建连，每个分组独立携带完整目的地址发送，例如 **数据报服务（Datagram Service）**、IP 与 UDP。
- **连接方式与确认机制相互独立**：**带确认的数据报服务（Acknowledged Datagram Service）** 仍属于无连接服务，只是对单个数据报返回确认，不等同于面向连接。
- **端到端理论最高吞吐率**：若一条串行路径由速率为 $1000\text{ Mb/s}$ 的网卡、$100\text{ Mb/s}$ 的中间链路和 $10\text{ Mb/s}$ 的接收网卡组成，路径吞吐率受最低链路速率限制，上限为 $\min(1000,\ 100,\ 10) = \mathbf{10\text{ Mb/s}}$。

## 四大时延、交换方式与带宽时延积

> **考题示例（HW1 #6）**
> A client-server system uses a satellite network, with the satellite at a height of $40{,}000\text{ km}$. What is the best-case delay in response to a request? (Round to one decimal place.)

分组经过一台路由器与一段物理链路时，产生四类彼此独立的时延：
1. **处理时延（Processing Delay）**：路由器检查分组首部、校验差错并查询转发表确定输出接口所需的时间。
2. **排队时延（Queuing Delay）**：分组在路由器输出缓存中等待先前分组发送完毕、让出输出链路的时间。缓存满时新到达的分组可能被丢弃。
3. **发送时延（Transmission Delay）**：节点把整份长度 $L$（bit）的分组全部推上速率为 $R$（bit/s）的链路所需的时间，

   $$d_{\text{trans}} = \frac{L}{R}$$

4. **传播时延（Propagation Delay）**：单个电磁波信号沿长度为 $d$（m）、传播速度为 $v$（m/s）的物理介质从发送端到达接收端所需的时间（铜缆/光纤常取 $v = 2 \times 10^8\text{ m/s}$，无线/真空取 $3 \times 10^8\text{ m/s}$），

   $$d_{\text{prop}} = \frac{d}{v}$$

### 单跳传输实例、卫星往返与未压缩图像发送

- **单跳发送与传播重叠（朋辈概述 P30）**：设分组长 $L = 1000\text{ B} = 8000\text{ bit}$，链路速率 $R = 10\text{ Mb/s}$，距离 $d = 200\text{ km}$，传播速度 $v = 2 \times 10^8\text{ m/s}$。算得 $d_{\text{trans}} = \dfrac{8000}{10^7} = 0.8\text{ ms}$，$d_{\text{prop}} = \dfrac{2 \times 10^5}{2 \times 10^8} = 1.0\text{ ms}$。时刻 $t = 0$ 开始发送；$t = 0.8\text{ ms}$ 时最后一个比特刚离开发送端，此时首比特只传播了 $160\text{ km}$ 尚未到达；$t = 1.0\text{ ms}$ 时首比特抵达接收端；$t = 0.8 + 1.0 = \mathbf{1.8\text{ ms}}$ 时末比特抵达，接收端收齐整组。
- **解 HW1 #6（卫星最小响应时延）**：理想垂直路径且忽略发送与处理时间时，请求先上行至卫星再下行至服务器，响应再上行至卫星并下行回客户端，共走 4 段轨道高度 $d = 4 \times 40{,}000 = 160{,}000\text{ km}$。按真空光速 $3 \times 10^5\text{ km/s}$ 计算，最小响应时延为：
  $$t = \frac{160{,}000}{3 \times 10^5}\text{ s} \approx \mathbf{533.3\text{ ms}}$$
- **未压缩图像发送时间（HW1 #7）**：一幅 $1024 \times 768$ 像素、每像素 3 字节的未压缩图像，总比特数为 $L = 1024 \times 768 \times 3 \times 8 = 18{,}874{,}368\text{ bits}$。代入 $t = L / R$（按十进制速率换算，$1\text{ kbps} = 10^3\text{ bit/s}$，$1\text{ Mbps} = 10^6\text{ bit/s}$）：
  - $56\text{ kbps}$：$337.0\text{ s}$；$1\text{ Mbps}$：$18.9\text{ s}$；$10\text{ Mbps}$：$1.9\text{ s}$；$100\text{ Mbps}$：$0.2\text{ s}$。
- **带宽时延积（BDP, Bandwidth-Delay Product）**：$\text{BDP} = R \cdot d_{\text{prop}}$，表示发送端持续发送时，链路中同时在途传播的比特总数（例如 $10\text{ Mb/s} \times 1\text{ ms} = 10{,}000\text{ bits}$）。

### 三种交换方式与多跳流水线计算

> **考题示例（朋辈概述例题 13 · 2013 统考改编）**
> A host sends an $8\text{-Mbit}$ message to another host across $k = 2$ equal-rate $10\text{-Mb/s}$ links connected by one store-and-forward router. Ignore propagation delay, queuing delay, processing delay, and packet headers. Compare the end-to-end delivery time under message switching and under packet switching with $10\text{-kbit}$ packets.

先看一个只有 2 段等速链路、3 个等长分组（每组单跳发送时间 $t_p$）的最小时间表：

| 时间段 | 链路 1（主机 → 路由器） | 链路 2（路由器 → 目的主机） |
| :---: | :---: | :---: |
| $[0, t_p]$ | 发送分组 1 | 空闲 |
| $[t_p, 2t_p]$ | 发送分组 2 | 转发分组 1 |
| $[2t_p, 3t_p]$ | 发送分组 3 | 转发分组 2 |
| $[3t_p, 4t_p]$ | 空闲 | 转发分组 3（收齐） |

第 1 组走完 $k$ 段链路需要 $k \cdot t_p$，此后每隔 $t_p$ 再到达 1 组，共有 $N - 1$ 个后续分组。在 **各段链路速率相同、存储转发、无额外排队且忽略传播、处理与首部开销** 的条件下：
- **报文交换（Message Switching）**：整份报文逐段存储转发，$T_{\text{msg}} = k \cdot \dfrac{M}{R}$。
- **分组交换（Packet Switching）**：拆成 $N$ 个等长分组，单跳发送 $t_p = \dfrac{M/N}{R}$，总耗时为：
  $$T_{\text{pkt}} = (k + N - 1) \cdot t_p$$
  注意只有当 $k \ge 2$ 且 $N \ge 2$ 时，多跳流水线才能相对报文交换缩短总时间；若 $k = 1$ 或 $N = 1$，两者相等。
- **解上例**：$M = 8\text{ Mb}$，$R = 10\text{ Mb/s}$，$k = 2$。报文交换耗时 $2 \times \dfrac{8}{10} = \mathbf{1.6\text{ s} = 1600\text{ ms}}$；按 $10\text{ kb}$ 分组得 $N = 800$ 组，每组 $t_p = 1\text{ ms}$，分组交换耗时 $(2 + 800 - 1) \times 1 = \mathbf{801\text{ ms}}$。

| 交换方式 | 资源占用 | 转发粒度 | 适用条件与代价 |
| :--- | :--- | :--- | :--- |
| **电路交换 (Circuit)** | 通信前预留独占链路资源 | 连续比特流 | 建连后时延恒定、无排队；适合持续恒定流，突发流量在空闲期浪费预留带宽 |
| **报文交换 (Message)** | 动态共享、存储转发 | 整份报文 | 无需建连；发送大型报文期间其他报文需等待输出链路，且路由器需缓存整份报文 |
| **分组交换 (Packet)** | 动态共享、存储转发 | 固定上限的分组 | 突发流量下统计复用利用率高，多跳可流水线传输；引入分组首部开销及排队、乱序或丢包风险 |

## 套接字编程与比特空间长度

> **考题示例（HW1 #5）**
> How long was a bit on the original IEEE 802.3 standard in meters? Use a transmission speed of $10\text{ Mbps}$ and assume the propagation speed in coaxial cable is $\frac{2}{3}$ of the speed of light in vacuum. (Round to one decimal place.)

### 1 比特物理空间长度

单个比特持续发送的时间为 $t_{\text{bit}} = \dfrac{1}{R}$，在这段时间内，该比特前沿沿介质传播的距离即为 1 比特在电缆上占据的物理空间长度：
$$\ell = v \cdot t_{\text{bit}} = \frac{v}{R}$$
代入 $v = \frac{2}{3} \times 3 \times 10^8 = 2 \times 10^8\text{ m/s}$、$R = 10^7\text{ bit/s}$，得 $\ell = \dfrac{2 \times 10^8}{10^7} = \mathbf{20.0\text{ m}}$。

### Socket API 与传输层分用

操作系统向应用层提供 **套接字（Socket）** 接口以使用网络服务。一个网络端点由 **IP 地址**（标识主机或网络接口）和 **16 位端口号**（标识主机内的应用进程）共同定位。假设两台客户端 `C1`（`10.0.0.1:50001`）与 `C2`（`10.0.0.2:50002`）同时向同一服务器 `S`（`192.0.2.10:80`）发报文：
- **普通未连接 UDP 服务端套接字**：服务器调用 `socket(AF_INET, SOCK_DGRAM, 0)` 与 `bind()` 绑定本地端口后，直接循环调用 `recvfrom()` / `sendto()`（不调用 `listen()` 和 `accept()`）。在这种常见模型下，两台客户端发往 `192.0.2.10:80` 的数据报都交给同一个 UDP 套接字，分用仅看二元组 `(Dst IP, Dst Port)`。
- **TCP 服务端套接字**：服务器依次调用 `socket(AF_INET, SOCK_STREAM, 0)` → `bind()` → **`listen()`**（使监听套接字进入 `LISTEN` 状态）→ 循环调用 **`accept()`**。客户端调用 `connect()` 发起三次握手；每建立一条新连接，`accept()` 返回一个独立的已连接套接字，原监听套接字继续等待其他客户端。已建立的 TCP 连接靠四元组 `(Src IP, Src Port, Dst IP, Dst Port)` 唯一区分，因此 `C1` 与 `C2` 即使都连到 `S` 的 80 端口，也不会混流。

<SectionPractice section="intro" />
