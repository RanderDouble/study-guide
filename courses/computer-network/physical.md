# 物理层与信号传输

::: info 本章脉络（对齐朋辈辅学第二部分 · 45 页 + 韩劲松班/HW2 补充）
按朋辈辅学六小节推进：**① 通信基础、四大接口特性与信道容量（奈氏 + 香农）→ ② 传输介质 → ③ 基带编码与载波调制 → ④ 多路复用（FDM/TDM/WDM/CDM）→ ⑤ 三类通信系统（PSTN-PCM/蜂窝/HFC）→ ⑥ 物理层设备（中继器与集线器）**，并融入 4B/5B、Modem vs Codec、T1/E1 开销与无噪无限电平数陷阱。
:::

## 通信基础、接口特性与信道容量（朋辈 01）

> **一句话记住**：物理层只管在介质上传输原始比特流（**传输介质位于物理层之下，俗称“0 层”，不等于物理层**）；**无噪看奈氏 $2B\log_2 V$，有噪看香农 $B\log_2(1+S/N)$，两者同时给必须取较小值！**

### 物理层四大接口特性（统考高频必背）

| 接口特性 | 英文原名 | 规定内容 | 一句话速记 |
| :--- | :--- | :--- | :--- |
| **机械特性** | Mechanical | 接线器形状、尺寸、引脚数目与排列、固定锁定装置 | **接口长什么样** |
| **电气特性** | Electrical | 电压范围、阻抗匹配、传输速率、距离限制 | **电压与传输参数** |
| **功能特性** | Functional | 某一电平代表 0 还是 1、各引脚信号线的用途 | **电平与引脚的意义** |
| **过程/规程特性** | Procedural | 不同功能事件发生的先后顺序与交互规程 | **事件先后顺序** |

### 码元速率、比特率与两大信道极限

- **波特率（Baud / Symbol Rate）** vs **比特率（Bit Rate）**：若每个码元有 $V$（或 $M$）种离散状态，则每码元携带 $\log_2 V$ 比特，$\text{Bit Rate} = \text{Baud Rate} \times \log_2 V$。
- **奈奎斯特准则（Nyquist，理想无噪低通带宽 $B\text{ Hz}$）**：最高无码间串扰码元速率为 $2B\text{ Baud}$，最大数据率为：
  $$R_{\text{Nyquist}} = 2B \log_2 V \quad (\text{bps})$$
  - **24–25 经典陷阱**：若无噪信道每隔 $1\text{ ms}$ 采样一次但 **未限制信号电平数 $V$**，则 $V \to \infty$，理论最大数据率 **Can be infinite**！
- **香农定理（Shannon，高斯白噪声信道）**：与信号电平数无关的绝对容量上限：
  $$C_{\text{Shannon}} = B \log_2\!\left(1 + \frac{S}{N}\right), \qquad \frac{S}{N} = 10^{\text{SNR}_{\text{dB}}/10}$$
  - 心算速查：$10\text{ dB}\to 10$，$20\text{ dB}\to 100$，$30\text{ dB}\to 1000$，$S/N=4095 \to \log_2 4096 = 12$。
- **双约束必做题（朋辈课程前瞻例题 & 25–26 真题 #9 & HW2 #2）**：
  - 带宽 $8\text{ kHz}$、$\text{SNR}=20\text{ dB}$ 传输 **binary signal**（$V=2$）：
    - Nyquist $= 2\times 8000\times \log_2 2 = 16{,}000\text{ bps}$；
    - Shannon $= 8000\times \log_2(101) \approx 53{,}266\text{ bps}$；
    - 取较小值 $\Rightarrow \mathbf{16\text{ kbps}}$！

## 传输介质（朋辈 02）

> **一句话记住**：双绞线靠 **绞合抵消电磁干扰**，光纤靠 **全反射** 实现高带宽低损耗免疫干扰，卫星通信在 **覆盖范围与传播时延** 之间权衡。

| 介质类型 | 关键特点与必考对应 |
| :--- | :--- |
| **双绞线 (Twisted Pair)** | 两根铜线绞合的核心目的是 **减小电磁干扰（EMI）与串扰**（不是增强抗拉！）；代表标准 `100Base-T`、`1000Base-T` |
| **同轴电缆 (Coaxial)** | 屏蔽性好、抗干扰较强；用于有线电视（HFC）与早期总线以太网 |
| **光纤 (Optical Fiber)** | 光脉冲全反射传输，极高带宽、极低衰减、**免疫电磁干扰**；**单模光纤**适合长距高速，**多模光纤**适合短距低成本；代表标准 **`1000Base-F`** |
| **无线介质与卫星** | 广播特性、易受干扰衰减；**GEO 同步卫星**（$36{,}000\text{ km}$，3 颗覆盖全球，单程约 $120\text{ ms}$） vs **LEO 低轨卫星**（约 $550\text{ km}$，低时延但需大量卫星切换） |

## 基带编码与载波调制（朋辈 03 + 4B/5B 补充）

> **一句话记住**：基带传输直接用电平跳变送数字信号，**曼彻斯特编码**自同步但波特率翻倍（$2\times$），**4B/5B** 把符号率压到 **$1.25\times$**；频带传输用载波调幅/调频/调相（**QAM = 幅度 + 相位联合**）过模拟信道。

### 常见基带线路编码对照（朋辈 P22 表 + 本班 4B/5B）

| 编码方式 | 波形规则 | 自同步能力 | 码元率 vs 比特率 | 典型应用 |
| :--- | :--- | :--- | :--- | :--- |
| **NRZ（不归零）** | 高电平表 `1`，低电平表 `0` | 无（连 0/连 1 失步） | $1:1$ | 简单短距接口 |
| **RZ（归零）** | 位中必归零 | 有 | $2:1$（开销大） | 教学对比 |
| **NRZI（反转不归零）** | 遇 `1` 跳变，遇 `0` 不变 | 仅防连 `1`，需配 4B/5B | $1:1$（配 4B/5B 为 $5:4$） | 快速以太网（与 4B/5B 联用） |
| **曼彻斯特 (Manchester)** | 位中必跳变（本班/HW4：`0` 低→高，`1` 高→低） | **强（自带时钟）** | **$2:1$**（$10\text{ Mbps}\to 20\text{ Mbaud}$） | 经典 10 Mbps 以太网 |
| **差分曼彻斯特** | 位中必跳变；位起点 **有跳变表 `0`，无跳变表 `1`** | **强且耐极性反转** | **$2:1$** | 令牌环网 (802.5) |
| **4B/5B 编码（本班补充）** | 每 4 bit 数据映成 5 bit 码元（禁连 3 个以上 `0`） | 强 | **$5:4$**（$100\text{ Mbps}\to \mathbf{125\text{ Mbaud}}$） | 100 Mbps 快速以太网 |

<div class="dia"><svg viewBox="0 0 560 155" xmlns="http://www.w3.org/2000/svg">
  <text x="16" y="20" class="ttl">线路编码波形速览（比特串：0 1 1 0 1）</text>
  <text x="16" y="54" class="mono small">比特</text>
  <text x="108" y="54" text-anchor="middle" class="mono">0</text>
  <text x="198" y="54" text-anchor="middle" class="mono">1</text>
  <text x="288" y="54" text-anchor="middle" class="mono">1</text>
  <text x="378" y="54" text-anchor="middle" class="mono">0</text>
  <text x="468" y="54" text-anchor="middle" class="mono">1</text>
  <line x1="63" y1="62" x2="63" y2="142" class="ghost"/>
  <line x1="153" y1="62" x2="153" y2="142" class="ghost"/>
  <line x1="243" y1="62" x2="243" y2="142" class="ghost"/>
  <line x1="333" y1="62" x2="333" y2="142" class="ghost"/>
  <line x1="423" y1="62" x2="423" y2="142" class="ghost"/>
  <line x1="513" y1="62" x2="513" y2="142" class="ghost"/>
  <text x="16" y="88" class="mono small">NRZ</text>
  <polyline points="63,94 153,94 153,70 333,70 333,94 423,94 423,70 513,70" fill="none" stroke="currentColor" stroke-width="2.2"/>
  <text x="16" y="130" class="mono small">Manchester</text>
  <polyline points="63,136 108,136 108,112 153,112 153,112 198,112 198,136 243,136 243,112 288,112 288,136 333,136 333,136 378,136 378,112 423,112 423,112 468,112 468,136 513,136" fill="none" stroke="#3b82f6" stroke-width="2.4"/>
  <text x="518" y="128" class="small">0:L→H 1:H→L</text>
</svg></div>

### 载波调制与 Modem / Codec 辨析

- **ASK（调幅）、FSK（调频）、PSK（调相）、QAM（正交调幅）**：16-QAM 在星座图上有 16 个点（幅度 + 相位联合），每码元携带 $\log_2 16 = 4\text{ bits}$；若波特率为 $B_d$，比特率 $= 4 B_d$。
- **Modem vs Codec（24–25 统考辨析）**：**Modem** 把数字数据调制成模拟信号走模拟信道；**Codec** 把模拟语音采样量化成数字信号（PCM）走数字干线。

## 多路复用：FDM、TDM、WDM 与 CDM（朋辈 04）

> **一句话记住**：**FDM 分频段**（记住 $N$ 路只有 **$N-1$** 个保护带），**TDM 轮流占全带宽**，**WDM 是光纤上的 FDM**，**CDM/CDMA 靠正交码片同频同时发送、接收端做规格化内积解码**（属扩频通信，码片率与频带均扩为 $m$ 倍）。

<Walkthrough
  title="CDMA 规格化内积解码步法（朋辈 P36 & 24–25 真题 #25 同款）"
  :steps="[
    '先把站 B 的二进制码片 00101110 写成双极性向量（0 换 -1，1 换 +1）：B = (-1, -1, +1, -1, +1, +1, +1, -1)。',
    '将接收到的合成向量 R = (-1, +1, -3, +1, -1, -3, +1, +1) 与 B 逐位对应相乘：+1, -1, -3, -1, -1, -3, +1, -1。',
    '全部乘积求和得 -8；因为其他站的码片与 B 正交（内积为 0），干扰项自动完全消去！',
    '除以码片长度 m = 8：(-8) / 8 = -1 ⇒ 站 B 发送了 bit 0（+1 为 bit 1，0 为沉默）。'
  ]"
>
  <div class="dia">
    <svg viewBox="0 0 560 155" role="img" aria-label="CDMA inner product decoding">
      <text x="16" y="20" class="ttl">CDMA 正交内积解码（m = 8）</text>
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
      <text x="16" y="116" class="mono small">逐位乘积 R·B</text>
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
        <rect x="115" y="130" width="412" height="22" rx="4" class="hl" data-hl="4"/>
        <text x="321" y="145" text-anchor="middle" class="mono small">总和 = -8 → 内积 = -8 / 8 = -1 ⇒ 站 B 发送 bit 0</text>
      </g>
    </svg>
  </div>
</Walkthrough>

## 三类通信系统与 PCM / T1 / E1（朋辈 05 + HW2 补充）

> **一句话记住**：电话语音限宽 $4\text{ kHz} \to$ 奈氏采样 $8000\text{ Hz}$（周期 **$125\ \mu\text{s}$**）$\times 8\text{ bit}$ 量化 $= \mathbf{64\text{ kbps}}$；蜂窝网靠小区划分与频率复用扩容；HFC 是光纤干线 + 同轴共享接入。

- **公共交换电话网（PSTN）与 PCM 数字化**：
  - 本地环路（用户到端局）常走双绞线模拟信号（或 ADSL），交换局之间的干线用数字 TDM 复用。
  - **PCM 64 kbps 由来**：语音 $4000\text{ Hz} \Rightarrow$ 采样率 $8000\text{ Hz}$（**采样周期 $125\ \mu\text{s}$**）$\times 8\text{ bit/样本} = 64\text{ kbps}$。
  - **T1 与 E1 开销（HW2 #6–7）**：T1 含 24 路（192 数据位 + 1 成帧位 = 193 位，$1.544\text{ Mbps}$），开销 $= \dfrac{1}{193} \approx \mathbf{0.518\%}$；E1 含 32 时隙（30 用户 + 2 控制，$2.048\text{ Mbps}$），开销 $= \dfrac{2}{32} = \mathbf{6.25\%}$。
- **蜂窝移动网络**：把覆盖区划分为六边形小区（Cell），不相邻小区复用相同频段（Frequency Reuse），用户移动时由基站完成越区切换（Handoff）。
- **有线电视网络（HFC）**：光纤到小区光节点 + 同轴电缆到户，共享式宽带接入、上下行非对称（下行带宽远大于上行）。

## 物理层设备：中继器与集线器（朋辈 06）

> **一句话记住**：中继器（Repeater）和集线器（Hub）都工作在 **物理层**，只对失真衰减的电信号做 **整形再生与放大**，**不看 MAC 地址、不隔离冲突域、也不隔离广播域**！

- **中继器（Repeater）**：两端口物理层设备，把衰减失真的数字脉冲还原成标准方波再送出，用于延长网段物理距离（不是单纯模拟放大器，否则噪声也会一起放大）。
- **集线器（Hub）**：本质上是 **多端口中继器**——任意一个端口收到的比特流，立刻向其余所有端口广播复制。因此接在同一台 Hub（或级联 Hub）上的全部主机 **共享同一个冲突域**、**平分总线总带宽**，且半双工工作（随时可能撞车）。

::: tip 辅学回听定位（2026-10-31 物理层场次 · 42:52）
按需跳转到对应讲解片段（时间从本场开头计）：`00:39` 物理层特性 · `04:15` 奈奎斯特与香农 · `12:59` 传输介质 · `16:41` 基带编码 · `21:03` 调制与 QAM · `23:38` 编码调制例题 · `32:38` 信道复用与设备。
:::

<SectionPractice section="physical" />
