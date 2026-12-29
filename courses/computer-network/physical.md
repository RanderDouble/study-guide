# 物理层与信号传输

## 通信基础、接口特性与信道容量

> **考题示例 1（25–26 回忆卷 #9 · 朋辈前瞻）**
> A channel uses a binary signal. Its bandwidth is $8\text{ kHz}$, and its signal-to-noise ratio is $20\text{ dB}$. What is the maximum achievable data rate under the textbook channel models?
>
> **考题示例 2（HW2 #2）**
> If a binary signal is sent over a $12\text{-kHz}$ channel whose signal-to-noise ratio is $30\text{ dB}$, what is the maximum achievable data rate?

先厘清题干中出现的几个物理层量：
- **带宽（Bandwidth, $B$）**：信道能通过的模拟频率范围宽度，单位为 $\text{Hz}$。
- **码元（Symbol）与码元速率（Baud Rate, $R_s$）**：表示一个离散数值的基本波形称为码元，其持续时间为码元宽度 $T_s$，每秒传送的码元数 $R_s = 1 / T_s$ 称为波特率（单位 `Baud`）。若每个码元有 $V = 2^k$ 种可区分状态并采用定长比特映射（例如 $V = 4$ 对应 `00`、`01`、`10`、`11`），则每码元携带 $k = \log_2 V$ 比特，比特率为 $R_b = R_s \log_2 V$。题中的 `binary signal` 表示 $V = 2$，每码元携带 $1\text{ bit}$。
- **信噪比（SNR）与线性比值 $S/N$**：题干常以分贝（$\text{dB}$）给出信噪比，换算为线性功率比 $S/N$ 的公式为：
  $$\text{SNR}_{\text{dB}} = 10 \log_{10}\!\left(\frac{S}{N}\right) \iff \frac{S}{N} = 10^{\text{SNR}_{\text{dB}}/10}$$
  常用心算值：$10\text{ dB} \to 10$，$20\text{ dB} \to 100$，$30\text{ dB} \to 1000$；若线性值 $S/N = 4095$，则 $\log_2(1 + 4095) = \log_2 4096 = 12$。

### 两大理论信道速率上限

1. **奈奎斯特准则（Nyquist Bit-Rate Limit，理想无噪低通信道）**：带宽为 $B\text{ Hz}$ 时，无码间串扰的最高码元速率为 $2B\text{ Baud}$；若信号电平数为 $V$，理论比特率上限为：
   $$R_{\text{Nyquist}} = 2B \log_2 V \quad (\text{bit/s})$$
   - **例（HW2 #1）**：$14\text{ MHz}$ 无噪电视信道采用 $256$ 电平数字信号，$R_{\max} = 2 \times 14 \times 10^6 \times \log_2 256 = \mathbf{224{,}000{,}000\text{ bit/s}}$。
   - **无噪未限电平数模型（24–25 回忆卷 #7）**：若无噪信道每隔 $1\text{ ms}$ 采样一次（每秒 $1000$ 次观测），但理想模型未限制信号电平数 $V$ 且允许无限测量精度，则 $V \to \infty$，理论最大数据率可为无限大（**Can be infinite**）。
2. **香农定理（Shannon Capacity，高斯白噪声信道）**：与信号电平数无关的理论容量上限：
   $$C_{\text{Shannon}} = B \log_2\!\left(1 + \frac{S}{N}\right) \quad (\text{bit/s})$$
3. **双约束同时给出时取较小值**（两者均为理想理论上限，实际系统速率不会超过二者中的较小值）：
   - **解考题示例 1（$8\text{ kHz},\ 20\text{ dB},\ V=2$）**：$R_{\text{Nyquist}} = 2 \times 8000 \times \log_2 2 = 16{,}000\text{ bit/s}$；$S/N = 100 \Rightarrow C_{\text{Shannon}} = 8000 \times \log_2 101 \approx 53{,}266\text{ bit/s}$；取小得 **$\mathbf{16\text{ kbps}}$**。
   - **解考题示例 2（HW2 #2：$12\text{ kHz},\ 30\text{ dB},\ V=2$）**：$R_{\text{Nyquist}} = 2 \times 12000 \times \log_2 2 = 24{,}000\text{ bit/s}$；$S/N = 1000 \Rightarrow C_{\text{Shannon}} = 12000 \times \log_2 1001 \approx 119{,}607\text{ bit/s}$；取小得 **$\mathbf{24\text{ kbps}}$**。

### 物理层四大接口特性

物理层负责在物理介质上传输原始比特流，**物理传输介质位于物理层之下（常称为“0 层”），本身不属于物理层**。物理层接口规定四类特性：

| 接口特性 | 英文原名 | 规定内容 |
| :--- | :--- | :--- |
| **机械特性** | Mechanical | 接线器的形状、尺寸、引脚数目与排列、固定锁定装置 |
| **电气特性** | Electrical | 接口电缆各线上的电压范围、阻抗匹配、传输速率与距离限制 |
| **功能特性** | Functional | 某一电平的电压表示 `0` 还是 `1`，以及各引脚信号线的用途 |
| **过程特性** | Procedural | 不同功能事件发生的先后顺序与交互规程 |

## 传输介质与卫星链路

> **考题示例（24–25 回忆卷 #6 改编）**
> Why are the two copper wires twisted together in a twisted-pair cable?
>
> - A. To increase the physical tensile strength of the cable
> - B. To reduce electromagnetic interference (EMI) and crosstalk
> - C. To double the propagation speed of electrical signals
> - D. To allow full-duplex optical total internal reflection

双绞线绞合是为了使两根导线受外界电磁场与相邻线对的影响尽量对称，从而减小电磁干扰（EMI）与串扰（crosstalk），上题选 **B**。常见有线与无线介质特性如下：

| 介质类型 | 核心特点与课程对应 |
| :--- | :--- |
| **双绞线 (Twisted Pair)** | 绞合减小电磁干扰与串扰；常见以太网标准 `100BASE-T`、`1000BASE-T` |
| **同轴电缆 (Coaxial Cable)** | 屏蔽结构较强、抗干扰优于普通双绞线；用于有线电视 HFC 与早期总线以太网 |
| **光纤 (Optical Fiber)** | 光脉冲经全反射传输，带宽高、衰减低且免疫电磁干扰；**单模光纤**适合长距高速，**多模光纤**适合短距低成本；以太网标准 `1000BASE-F` |
| **地球静止轨道卫星 (GEO)** | 轨道高度约 $36{,}000\text{ km}$，相对地面静止，3 颗可覆盖大部分低、中纬度地区（极区覆盖受限）。理想垂直路径下：地面至卫星约 **$120\text{ ms}$**；地面经卫星至另一地面站约 **$240\text{ ms}$**；请求与响应均经卫星的往返传播约 **$480\text{ ms}$** |
| **中地球轨道卫星 (MEO)** | 高度介于 LEO 与 GEO 之间，需要地面跟踪，常用于卫星导航系统 |
| **低地球轨道卫星 (LEO)** | 高度较低（约数百至上千公里），单程传播时延低，但单星覆盖小，需大量卫星协同跟踪与切换 |

## 基带编码与载波调制

> **考题示例（HW4 #4 & 24–25 回忆卷 #11 改编）**
> 1. What is the baud rate of standard $10\text{-Mbps}$ Ethernet using Manchester encoding?
> 2. If $100\text{-Mbps}$ Fast Ethernet uses `4B/5B` block encoding followed by a line code that sends one coded bit per signal interval, what is the resulting symbol rate?

**基带传输（Baseband）** 指信号频谱位于从零频延伸的低频范围，直接用电平或跳变表示比特；**频带传输（Passband）** 指把基带信号调制到载波频率附近的频带上传输。两者都可用于承载数字数据。

### 基带波形图与编码对照

<div class="dia"><svg viewBox="0 0 560 174" role="img" aria-label="NRZ and Manchester line coding waveforms for bit string 01101" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="20" class="ttl">线路编码波形对照（比特串：0 1 1 0 1）</text>
  <text x="16" y="38" class="small">Manchester 约定（本课 / HW4）：bit 0 = 低→高 (L→H)，bit 1 = 高→低 (H→L)</text>
  <text x="16" y="68" class="mono small">比特</text>
  <text x="140" y="68" text-anchor="middle" class="mono">0</text>
  <text x="228" y="68" text-anchor="middle" class="mono">1</text>
  <text x="316" y="68" text-anchor="middle" class="mono">1</text>
  <text x="404" y="68" text-anchor="middle" class="mono">0</text>
  <text x="492" y="68" text-anchor="middle" class="mono">1</text>
  <line x1="96" y1="76" x2="96" y2="160" stroke="var(--vp-c-divider)" stroke-dasharray="4 3" stroke-width="1"/>
  <line x1="184" y1="76" x2="184" y2="160" stroke="var(--vp-c-divider)" stroke-dasharray="4 3" stroke-width="1"/>
  <line x1="272" y1="76" x2="272" y2="160" stroke="var(--vp-c-divider)" stroke-dasharray="4 3" stroke-width="1"/>
  <line x1="360" y1="76" x2="360" y2="160" stroke="var(--vp-c-divider)" stroke-dasharray="4 3" stroke-width="1"/>
  <line x1="448" y1="76" x2="448" y2="160" stroke="var(--vp-c-divider)" stroke-dasharray="4 3" stroke-width="1"/>
  <line x1="536" y1="76" x2="536" y2="160" stroke="var(--vp-c-divider)" stroke-dasharray="4 3" stroke-width="1"/>
  <text x="16" y="102" class="mono small">NRZ</text>
  <polyline points="96,108 184,108 184,84 360,84 360,108 448,108 448,84 536,84" fill="none" stroke="currentColor" stroke-width="2.2"/>
  <text x="16" y="146" class="mono small">Manchester</text>
  <polyline points="96,152 140,152 140,128 184,128 228,128 228,152 272,152 272,128 316,128 316,152 360,152 404,152 404,128 448,128 492,128 492,152 536,152" fill="none" stroke="#3b82f6" stroke-width="2.4"/>
</svg></div>

接收端恢复时钟（自同步）依赖信号中存在足够频繁、可识别的电平跳变。常见基带编码方式对照如下：

| 编码方式 | 波形或映射规则 | 自同步能力 | 码元率与比特率关系 | 典型应用 |
| :--- | :--- | :--- | :--- | :--- |
| **NRZ（不归零）** | 高电平表 `1`，低电平表 `0` | 无（连续 `0` 或连续 `1` 无跳变） | $1:1$ | 简单短距接口 |
| **双极性 RZ（归零）** | 位中必回到零电平 | 有 | $2:1$（带宽开销大） | 教学对比 |
| **NRZI（反转不归零）** | 常见约定遇 `1` 翻转、遇 `0` 不变（部分资料约定相反） | 单独不保证；配合块编码限制长连 `0` 后可实现 | $1:1$（配 4B/5B 后编码比特率为 $5:4$） | 快速以太网（与 4B/5B 联用） |
| **AMI（交替传号反转）** | `0` 用零电平，`1` 在正负电平间交替 | 消除直流分量，但长连 `0` 仍会失步 | $1:1$ | 传统数字干线 |
| **曼彻斯特 (Manchester)** | 每位中点必跳变（本课/HW4：`0` 低→高，`1` 高→低） | 有 | **$2:1$**（$10\text{ Mbps} \to \mathbf{20\text{ Mbaud}}$） | 传统 $10\text{ Mbps}$ 以太网 |
| **差分曼彻斯特** | 每位中点必跳变；位起点有跳变表 `0`，无跳变表 `1` | 有，且抗极性反转 | $2:1$ | 令牌环网 (802.5) |
| **4B/5B 块编码** | 每 4 bit 数据映射为 5 bit 编码比特；常用数据码组拼接后最多连续出现 3 个 `0` | 配合后续线路编码可保证跳变密度 | 编码比特率为 $5:4$；若后续线路编码每编码比特占 1 信号间隔，则 $100\text{ Mbps} \to \mathbf{125\text{ Mbaud}}$ | $100\text{ Mbps}$ 快速以太网 |

### 载波调制与 Modem / Codec 辨析

- **频带调制**：**ASK**（调幅）、**FSK**（调频）、**PSK**（调相）、**QAM**（正交调幅，同时改变载波幅度与相位）。`16-QAM` 在星座图上有 16 种状态，每码元携带 $\log_2 16 = 4\text{ bits}$，波特率为 $R_s$ 时比特率 $R_b = 4 R_s$。
- **Modem vs Codec**：**Modem（调制解调器）** 将数字数据调制成模拟信号通过模拟信道传输，并在接收端解调；**Codec（编解码器）** 将模拟语音采样量化成数字比特流（如 PCM）通过数字信道传输。

## 多路复用：FDM、TDM、WDM、OFDM 与 CDM

> **考题示例 1（HW2 #3）**
> Ten signals, each requiring $4000\text{ Hz}$, are multiplexed onto a single channel using FDM. How much minimum bandwidth is required for the multiplexed channel if guard bands are $100\text{ Hz}$ wide?
>
> **考题示例 2（HW2 #4 & #5）**
> Using 8-chip orthogonal sequences $A=(-1,-1,-1,+1,+1,-1,+1,+1)$, $B=(-1,-1,+1,-1,+1,+1,+1,-1)$, $C=(-1,+1,-1,+1,+1,+1,-1,-1)$: (1) What is the combined chip sequence if A, B, and C simultaneously transmit bit `0`? (2) If a receiver gets $R=(-1,+1,-3,+1,-1,-3,+1,+1)$, which bit did station B transmit?

### FDM、TDM、WDM 与 OFDM

- **频分复用（FDM）**：各路信号同时占用互不重叠的频带，相邻两路之间插入 **保护频带（guard band）**。$3$ 路信道之间有 $2$ 个保护带；推广到 $N$ 路带宽各为 $B_s$、保护带各为 $B_g$ 时，共有 **$N - 1$ 个保护带**，最小总带宽为：
  $$B_{\min} = N \cdot B_s + (N - 1) \cdot B_g$$
  解 HW2 #3：$B_{\min} = 10 \times 4000 + 9 \times 100 = \mathbf{40{,}900\text{ Hz}}$。
- **时分复用（TDM）**：各路信号轮流占用全部频带的不同时隙，需要时间同步；固定时隙的同步 TDM 中，某路空闲时其预留时隙不会被其他路复用。
- **波分复用（WDM）**：在光纤中使用不同光波长并行传输，可视为光域的 FDM。
- **正交频分复用（OFDM）**：多个相互正交的子载波并行传输，子载波频谱允许部分重叠，依靠正交性分离信号。

### 码分复用（CDM / CDMA）：先发送叠加，再正交解码

在理想同步、幅度归一化的课程模型中，每个站点分配长度为 $m$ 的双极性码片序列 $\mathbf{c}_i$（二进制 `0` 映射为 `-1`，`1` 映射为 `+1`），不同站点码片满足正交条件 $\dfrac{\mathbf{c}_i \cdot \mathbf{c}_j}{m} = 0\ (i \ne j)$，且 $\dfrac{\mathbf{c}_i \cdot \mathbf{c}_i}{m} = 1$：
- **发送端构造**：发送 bit `1` 时发送 $+\mathbf{c}_i$；发送 bit `0` 时发送 $-\mathbf{c}_i$；不发送（沉默）时输出全零向量。多站同频同时发送时，信道中的合成信号为各站发送向量逐位相加。
  - **解 HW2 #4**：A、B、C 同时发 `0`，分别发送 $-A = (+1,+1,+1,-1,-1,+1,-1,-1)$、$-B = (+1,+1,-1,+1,-1,-1,-1,+1)$、$-C = (+1,-1,+1,-1,-1,-1,+1,+1)$，逐列相加得：

    $$(-A) + (-B) + (-C) = \mathbf{(+3,\ +1,\ +1,\ -1,\ -3,\ -1,\ -1,\ +1)}$$
- **接收端解码**：将接收向量 $\mathbf{R}$ 与目标站点码片 $\mathbf{c}_i$ 计算规格化内积 $d_i = \dfrac{\mathbf{R} \cdot \mathbf{c}_i}{m}$。由于其他站与 $\mathbf{c}_i$ 正交（内积为 $0$），结果 $+1$ 表示发 `1`，$-1$ 表示发 `0`，$0$ 表示该站沉默。

<Walkthrough
  title="CDMA 正交解码分步演示（HW2 #5 · 站 B 解码）"
  :steps="[
    '写出站 B 的双极性码片向量（0 换 -1，1 换 +1）：B = (-1, -1, +1, -1, +1, +1, +1, -1)。',
    '将接收向量 R = (-1, +1, -3, +1, -1, -3, +1, +1) 与 B 逐位相乘，得 (+1, -1, -3, -1, -1, -3, +1, -1)。',
    '对 8 项乘积求和得内积 R·B = -8；其余正交站点的分量经内积运算相互抵消为 0。',
    '除以码片长度 m = 8，得规格化内积 (-8) / 8 = -1，因此站 B 发送的是 bit 0（同理可得 A 发 1、C 沉默、D 发 1）。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 158" role="img" aria-label="CDMA normalized inner product decoding for station B">
      <text x="16" y="20" class="ttl">CDMA 正交解码（站 B，码片长度 m = 8）</text>
      <text x="16" y="48" class="mono small">B (00101110)</text>
      <g data-show="1-">
        <rect x="115" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="139" y="49" text-anchor="middle" class="mono">-1</text>
        <rect x="167" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="191" y="49" text-anchor="middle" class="mono">-1</text>
        <rect x="219" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="243" y="49" text-anchor="middle" class="mono">+1</text>
        <rect x="271" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="295" y="49" text-anchor="middle" class="mono">-1</text>
        <rect x="323" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="347" y="49" text-anchor="middle" class="mono">+1</text>
        <rect x="375" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="399" y="49" text-anchor="middle" class="mono">+1</text>
        <rect x="427" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="451" y="49" text-anchor="middle" class="mono">+1</text>
        <rect x="479" y="32" width="48" height="24" class="cell" data-hl="1"/><text x="503" y="49" text-anchor="middle" class="mono">-1</text>
      </g>
      <text x="16" y="82" class="mono small">接收向量 R</text>
      <g data-show="2-">
        <rect x="115" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="139" y="83" text-anchor="middle" class="mono">-1</text>
        <rect x="167" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="191" y="83" text-anchor="middle" class="mono">+1</text>
        <rect x="219" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="243" y="83" text-anchor="middle" class="mono">-3</text>
        <rect x="271" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="295" y="83" text-anchor="middle" class="mono">+1</text>
        <rect x="323" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="347" y="83" text-anchor="middle" class="mono">-1</text>
        <rect x="375" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="399" y="83" text-anchor="middle" class="mono">-3</text>
        <rect x="427" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="451" y="83" text-anchor="middle" class="mono">+1</text>
        <rect x="479" y="66" width="48" height="24" class="cell" data-hl="2"/><text x="503" y="83" text-anchor="middle" class="mono">+1</text>
      </g>
      <text x="16" y="116" class="mono small">逐位相乘</text>
      <g data-show="2-">
        <rect x="115" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="139" y="117" text-anchor="middle" class="mono">+1</text>
        <rect x="167" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="191" y="117" text-anchor="middle" class="mono">-1</text>
        <rect x="219" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="243" y="117" text-anchor="middle" class="mono">-3</text>
        <rect x="271" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="295" y="117" text-anchor="middle" class="mono">-1</text>
        <rect x="323" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="347" y="117" text-anchor="middle" class="mono">-1</text>
        <rect x="375" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="399" y="117" text-anchor="middle" class="mono">-3</text>
        <rect x="427" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="451" y="117" text-anchor="middle" class="mono">+1</text>
        <rect x="479" y="100" width="48" height="24" class="node" data-hl="2-3"/><text x="503" y="117" text-anchor="middle" class="mono">-1</text>
      </g>
      <g data-show="4-">
        <rect x="115" y="132" width="412" height="22" rx="4" class="cell hl" data-hl="4"/>
        <text x="321" y="147" text-anchor="middle" class="mono small">内积 = -8 → 规格化内积 = -8 / 8 = -1 ⇒ 站 B 发送 bit 0</text>
      </g>
    </svg>
  </div>
</Walkthrough>

## 三类通信系统与 PCM / T1 / E1

> **考题示例（HW2 #7 & #9）**
> 1. What is the percent overhead on an E1 carrier ($2.048\text{ Mbps}$)? (Round to one decimal place.)
> 2. Two end offices connect to a toll office via $1\text{-MHz}$ full-duplex trunks ($4\text{ kHz}$ per circuit). Each telephone makes $4$ calls of average duration $6\text{ min}$ per $8\text{-hour}$ workday, and $10\%$ of calls are long-distance. What is the maximum number of telephones one end office can support under the average-load model?

### PSTN、PCM 数字化与 T1 / E1 帧结构

公共交换电话网（PSTN）的用户本地环路常采用双绞线接入端局，交换局间的干线采用数字时分复用（TDM）。模拟语音数字化（PCM）按「限带 → 采样 → 量化 → 编码 → TDM 复用」进行：
1. **奈奎斯特采样定理**（区分于前文的码元速率上限）：将语音信号限带在 $f_{\max} = 4000\text{ Hz}$ 以内，无失真重构要求采样频率 $f_s \ge 2 f_{\max} = 8000\text{ Hz}$，故采样周期 $T_s = \dfrac{1}{8000}\text{ s} = \mathbf{125\ \mu\text{s}}$（HW2 #8）。
2. 每样本采用 $8\text{ bit}$ 量化编码，单路数字语音速率为 $8000 \times 8 = \mathbf{64\text{ kbps}}$。
3. **T1 与 E1 干线速率与开销（每秒均发 $8000$ 帧）**：
   - **T1（HW2 #6）**：每帧含 24 路 $\times 8\text{ bit} = 192$ 用户位 + $1$ 成帧位 = $193\text{ bit}$，总速率 $193 \times 8000 = 1.544\text{ Mbps}$，开销比例 $= \dfrac{1}{193} \times 100\% \approx \mathbf{0.518\%}$。
   - **E1（HW2 #7）**：每帧含 32 个 8-bit 时隙（30 路用户数据 + 2 个帧同步与信令控制时隙），总速率 $32 \times 8 \times 8000 = 2.048\text{ Mbps}$，精确开销比例 $= \dfrac{2}{32} = \mathbf{6.25\%}$，按题目要求保留一位小数为 **$\mathbf{6.3\%}$**。
4. **解 HW2 #9（端局可支持电话数）**：单条 $1\text{ MHz}$ 干线可划分 $\dfrac{1{,}000{,}000}{4000} = 250$ 条 $4\text{ kHz}$ 电路；每部电话在 8 小时（480 分钟）工作日内通话占比为 $\dfrac{4 \times 6}{480} = 0.05$，其中 $10\%$ 为长途，故单部电话平均占用干线 $0.05 \times 0.10 = 0.005$ 条电路；可支持上限为 $\dfrac{250}{0.005} = \mathbf{50{,}000}$ 部电话。

### 蜂窝移动网络与有线电视网络（HFC）

- **蜂窝网（Cellular Network）**：将覆盖区划分为小区（Cell），不相邻小区复用相同频段（Frequency Reuse）以提升总容量；移动终端跨小区时由基站协同执行越区切换（Handoff）。
- **混合光纤同轴网（HFC）**：光纤延伸至小区光节点，再经同轴电缆入户；采用共享介质接入，通常下行带宽大于上行带宽。

## 物理层设备：中继器与集线器

> **考题示例（HW4 #7）**
> `______` work at the physical layer while `______` work at the data link layer.
>
> - A. Hubs, routers
> - B. Hubs, switches
> - C. Bridges, routers
> - D. Repeaters, hubs

中继器与集线器工作在物理层，只处理比特级电信号，不解析帧格式或 MAC 地址，也不隔离冲突域或广播域（上题选 **B**）：
- **中继器（Repeater）**：两端口物理层设备，对衰减、失真的数字信号进行判决并整形再生，以延长物理网段长度。与单纯放大模拟信号（连同噪声一起放大）的模拟放大器不同，中继器重建数字脉冲。
- **集线器（Hub）**：多端口中继器，将某端口收到的比特流整形再生后，立即转发到除输入端口外的所有其余工作端口。集线器的所有端口共享一个冲突域和一个广播域；各主机以半双工方式竞争使用同一条逻辑总线，多台主机同时发送时会发生冲突，各主机实际获得的吞吐率取决于发送负载与竞争情况。

::: tip 辅学回听定位（2026-10-31 物理层场次 · 42:52）
按需跳转到对应讲解片段（时间从本场开头计）：`00:39` 物理层特性 · `04:15` 奈奎斯特与香农 · `12:59` 传输介质 · `16:41` 基带编码 · `21:03` 调制与 QAM · `23:38` 编码调制例题 · `32:38` 信道复用与设备。
:::

<SectionPractice section="physical" />
