# 小测与期末考情概览

::: info 本章核心清单
1. 明确 12 月 29 日第三次小测的形式、时长、题型与覆盖章节。
2. 掌握郑乾老师在前两次小测讲评（12 月 8 日）与期末总复习中反复强调的解题套路。
3. 区分第三次小测（纯客观题）与 1 月 12 日期末考（客观题 + 证明/构造大题）的复习侧重。
:::

## 第三次小测与期末考安排对照

> **一句话记住**：下周二小测是“20 分钟 20 道全客观题纸质闭卷”，覆盖第 1–5 章全部内容，但第 4、5 章是整门课权重最大、失分最快的核心。

根据 2026 年 12 月 15 日与 12 月 22 日智云课堂录像，本学期教学进度已经全部讲完，最后一次课（12 月 29 日第 3–4 节）安排如下：

| 环节 | 具体安排 | 备考要点 |
| :--- | :--- | :--- |
| **第一节课：第三次小测 + 当堂讲评** | 纸质发卷、闭卷（手机电脑书包放前面）；全客观题（判断 + 选择），约 20 题、约 20 分钟；考完当堂讲评 | 节奏极快（平均 1 分钟/题），必须把封闭性表、可判定性表、经典反例和归约直觉练成条件反射 |
| **第二节课：期末重点串讲** | 老师不再展开讲大量习题，只快速过一遍整门课的考试重点 | 考前先把本网站第 1–5 章主线打通，课堂上直接记录老师新圈的重点或删减范围 |
| **期末闭卷考（2027-01-12 08:00–10:00）** | 全闭卷，往年包含判断、选择、正则/非正则证明、CFG/PDA 设计、图灵机或原始递归构造、不可判定性分类与归约证明 | 小测考完到期末还有两周，先拿小测把概念辨析打牢，再用「编程与分步」标签里的证明分步题练手写证明 |

::: warning 关于权重与未知项的诚实说明
老师在 12 月 22 日课堂明确说：“第四章跟第五章花的时间没有特别多，但是这两章的考试分数占比按照往年的情况至少是一半以上”。不过，老师并未公布第三次小测精确到每章的题数或单题分值；本网站的模拟卷抽题比例（侧重第 4、5 章）是基于课堂重点做出的训练配置。
:::

## 前两次小测的出题风格复盘

> **一句话记住**：郑乾老师的客观题极少考死记硬背，专考“读懂形式化定义 + 构造最短反例 + 识别概念边界”。

结合本学期 Quiz 1（Ch1–2，20 题）与 Quiz 2（Ch3–4，20 题）的真题及 12 月 8 日课堂讲评，客观题高频套路可以归为 6 类：

```markmap
# 客观题 6 大高频套路
## 1. 构造最短反例
- 区分两个正则 / 文法 / 语言
## 2. 封闭性反推
- 假设正则或 CFL，做交/补推出矛盾
## 3. 自动机 / TM 读图追踪
- 子集构造、栈行为、纸带翻倍/进位
## 4. 形式化定义辨析
- 泵引理量词、路径 vs 可达、可数性
## 5. 有限状态空间反转
- 看似停机问题，实则鸽巢原理可判定
## 6. 归约与分类速判
- REC / R.E. 非 REC / 非 R.E.
```

老师在 12 月 8 日讲评中反复给出一条**做选择题通用法则**：
- 如果直觉足够敏锐，直接给错误选项**找一个反例串**（本该接受却拒绝，或本该拒绝却接受）立刻排除；
- 如果一时看不出反例，绝不凭语感瞎猜，而是**回到定义逐项枚举**（如列模 3 余数转移表、算 $\varepsilon$-闭包、把正则表达式翻译成自然语言）。

## 整门课的“机器—语言—局限”主线

<div class="dia"><svg viewBox="0 0 760 296" xmlns="http://www.w3.org/2000/svg">
  <defs><marker id="arr-cmp-ov" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,1 L9,5 L0,9 z" fill="currentColor"/></marker></defs>
  <rect x="12" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="121" y="35" text-anchor="middle" font-size="13" font-weight="bold">有限自动机（DFA / NFA）</text>
  <rect x="49" y="50" width="36" height="28" class="cell"/><text x="67" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="85" y="50" width="36" height="28" class="cell hl"/><text x="103" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="121" y="50" width="36" height="28" class="cell"/><text x="139" y="69" text-anchor="middle" font-size="12">b</text>
  <rect x="157" y="50" width="36" height="28" class="cell"/><text x="175" y="69" text-anchor="middle" font-size="12">a</text>
  <line x1="80" y1="90" x2="162" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="121" y="106" text-anchor="middle" font-size="10.5" class="atxt">单向只读（不能回头/改写）</text>
  <line x1="24" y1="118" x2="218" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="24" y="139" font-size="11">• 存储：仅有限状态，无外存</text>
  <text x="24" y="162" font-size="11">• 停机：读完必停，不死循环</text>
  <text x="24" y="185" font-size="11">• 确定性：DFA = NFA（等价）</text>
  <text x="24" y="208" font-size="11" font-weight="bold">• 边界：✓ 模3余数  ✗ aⁿbⁿ</text>
  <line x1="234" y1="120" x2="266" y2="120" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="250" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">+1 栈</text>
  <rect x="271" y="12" width="218" height="218" rx="10" class="box"/>
  <text x="380" y="35" text-anchor="middle" font-size="13" font-weight="bold">下推自动机（DPDA / NPDA）</text>
  <rect x="284" y="52" width="32" height="26" class="cell"/><text x="300" y="70" text-anchor="middle" font-size="12">a</text>
  <rect x="316" y="52" width="32" height="26" class="cell hl"/><text x="332" y="70" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="348" y="52" width="32" height="26" class="cell"/><text x="364" y="70" text-anchor="middle" font-size="12">b</text>
  <line x1="298" y1="90" x2="366" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="332" y="106" text-anchor="middle" font-size="10.5" class="atxt">输入单向只读</text>
  <path d="M 412 56 L 412 104 L 468 104 L 468 56" fill="none" stroke="currentColor" stroke-width="1.6"/>
  <rect x="418" y="64" width="44" height="17" class="cell hl"/><text x="440" y="77" text-anchor="middle" font-size="10.5">栈顶 a</text>
  <rect x="418" y="83" width="44" height="17" class="cell"/><text x="440" y="96" text-anchor="middle" font-size="10.5">栈底 a</text>
  <text x="440" y="50" text-anchor="middle" font-size="9.5" class="atxt">只看栈顶</text>
  <line x1="283" y1="118" x2="477" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="283" y="139" font-size="11">• 存储：状态 + 1 个无限栈</text>
  <text x="283" y="162" font-size="11">• 接受：读完 + 终态 + 栈空</text>
  <text x="283" y="185" font-size="11" font-weight="bold">• 确定性：DPDA ⊊ NPDA</text>
  <text x="283" y="208" font-size="11" font-weight="bold">• 边界：✓ aⁿbⁿ, wwᴿ  ✗ aⁿbⁿcⁿ</text>
  <line x1="493" y1="120" x2="525" y2="120" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="509" y="109" text-anchor="middle" font-size="10.5" font-weight="bold">改写</text>
  <text x="509" y="136" text-anchor="middle" font-size="10.5" font-weight="bold">回头</text>
  <rect x="530" y="12" width="218" height="218" rx="10" class="node hl"/>
  <text x="639" y="35" text-anchor="middle" font-size="13" font-weight="bold">图灵机（DTM / NTM）</text>
  <rect x="549" y="50" width="36" height="28" class="cell"/><text x="567" y="69" text-anchor="middle" font-size="12">▷</text>
  <rect x="585" y="50" width="36" height="28" class="cell"/><text x="603" y="69" text-anchor="middle" font-size="12">a</text>
  <rect x="621" y="50" width="36" height="28" class="cell hl"/><text x="639" y="69" text-anchor="middle" font-size="12" font-weight="bold">b</text>
  <rect x="657" y="50" width="36" height="28" class="cell"/><text x="675" y="69" text-anchor="middle" font-size="12">c</text>
  <rect x="693" y="50" width="36" height="28" class="cell"/><text x="711" y="69" text-anchor="middle" font-size="12">⊔</text>
  <line x1="628" y1="90" x2="588" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <line x1="650" y1="90" x2="690" y2="90" class="arrow" marker-end="url(#arr-cmp-ov)"/>
  <text x="639" y="106" text-anchor="middle" font-size="10.5" class="atxt">可读可改写、可左右反复走</text>
  <line x1="542" y1="118" x2="736" y2="118" stroke="currentColor" stroke-opacity="0.18"/>
  <text x="542" y="139" font-size="11">• 存储：无限长可读写纸带</text>
  <text x="542" y="162" font-size="11" font-weight="bold">• 停机：可能死循环（可回头）</text>
  <text x="542" y="185" font-size="11">• 确定性：DTM = NTM（等价）</text>
  <text x="542" y="208" font-size="11" font-weight="bold">• 边界：✓ aⁿbⁿcⁿ  ✗ 停机 H</text>
  <rect x="12" y="244" width="736" height="40" rx="8" class="box"/>
  <text x="196" y="268" text-anchor="middle" font-size="11.5" font-weight="bold">推论 1：给 PDA 加第 2 个栈 = 图灵机（左右栈拼出纸带）</text>
  <line x1="380" y1="252" x2="380" y2="276" stroke="currentColor" stroke-opacity="0.25"/>
  <text x="564" y="268" text-anchor="middle" font-size="11.5" font-weight="bold">推论 2：图灵机禁止左移 = 退化回 DFA（写下再也读不到）</text>
</svg></div>

理解这张三级结构图后，再对照第 1–5 章的完整语言层次：

| 语言层次 | 识别机器 | 生成文法 / 表达式 | 典型能做 | 典型做不到（证明武器） |
| :--- | :--- | :--- | :--- | :--- |
| **正则语言（RL）** | DFA / NFA（等价） | 正则表达式 / 正则文法 | 模 $k$ 余数、固定子串、偶数个 $b$ | $\{a^n b^n\}$、回文串（正则泵引理 + 封闭性） |
| **上下文无关语言（CFL）** | 下推自动机（PDA，1 个栈） | 上下文无关文法（CFG） | $\{a^n b^n\}$、回文串 $ww^R$、$x\#y\ (x\neq y)$ | $\{a^n b^n c^n\}$、$\{ww\}$（CFL 泵引理 + 交正则封闭性） |
| **递归语言（REC / Decidable）** | 总停机图灵机（Decider） | 字典序可枚举（等价于 REC） | $\{a^n b^n c^n\}$、$A_{\text{DFA}}$、$E_{\text{CFG}}$、有界步数/空间停机 | 停机问题 $H$（对角线法 / 映射归约 / Rice 定理） |
| **递归可枚举语言（R.E.）** | 半判定图灵机（Semidecider） | 无限制文法（Unrestricted Grammar） | 停机问题 $H$、空串停机 $H_e$、存在输入停机 | $\overline{H}$、$\overline{H_1}$、$L(M)$ 是否有限/正则/全集（归约自 $\overline{H}$） |
| **非 R.E. 语言（Not R.E.）** | 无任何图灵机能半判定 | 无任何有限文法可生成 | $\overline{H_1}$、$\text{ALL}_{\text{TM}}$、$\text{EQ}_{\text{TM}}$ | 由康托尔对角线可知，绝大多数语言都落在 R.E. 之外 |

::: danger 警惕往届回忆卷里的常见错误解答
往届同学整理的 PDF 回忆卷极具参考价值，但部分个人解答存在概念漏洞，复习时务必以课程定理为准：
- **误区 1**：以为“CFL 减去正则语言的子集也一定是 CFL”——**错！** $L_3 - L_1$ 本身是 CFL，但它的**任意子集**可以是任何语言（例如 $\Sigma^* - \emptyset$ 包含 $\{a^n b^n c^n\}$ 甚至非 R.E. 语言）。
- **误区 2**：以为“DFA 接受所有输入，所以接受恰 2025 个串的 DFA 语言是空集”——**错！** DFA 是对所有输入**停机**，不是全接受；但“给定 DFA 判断 $|L(M)|=2025$”确实是 **递归（可判定）** 的，因为可以通过判环检查有限性并枚举/计数路径。
- **误区 3**：把 $\{a^m b^n c^p : m=n \text{ or } n=p \text{ or } p=m\}$ 当作非 CFL——**错！** 这是三个 CFL 的**并集**，而 CFL 对并封闭，因此它是 CFL（只有把 `or` 换成 `and` 才是非 CFL）。
:::
