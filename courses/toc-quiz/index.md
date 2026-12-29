# 计算理论期末与小测冲刺（Theory of Computation Review）

按课本第 1–5 章顺序与期末总复习课件（`review-ex`）主线整理：围绕 **Problem $\to$ Sets of Symbols $\to$ Languages $\Longleftrightarrow$ Computational Models** 这条核心等价关系，依次梳理集合与证明方法（Ch 1）、Regular Languages & Finite Automata（Ch 2）、Context-Free Languages & PDA（Ch 3）、Turing Machines & Recursive / R.E. Languages（Ch 4）以及 Undecidability & Reduction（Ch 5）。

| 项目 | 说明（依据 12 月 15/22 日课堂说明与期末总复习课件） |
| :--- | :--- |
| **期末闭卷时间** | **2027-01-12（周二）08:00–10:00**，全闭卷 |
| **试卷结构与作答语言** | **英文命题，可用中文作答**；题型为 **客观题（判断 / 选择）+ 证明/构造大题（注意分值分配）** |
| **大题作答铁律** | ① 题型参考往年真题与总复习题；② **先给明确判断结论（Yes / No, Regular / Non-regular, REC / R.E. / Not R.E.），再写证明**；③ **不要空着** |
| **必考证明题提醒** | 总复习课件明确提示：**期末必有一道来自 PPT / 课本的标准证明题**（如 Right Quotient $L_1 / L_2$ 自动机构造、FA Containment $L_1 \subseteq L_2$ 可判定性、CFG $\to$ PDA、Halting Problem 对角线、Rice's Theorem、$\text{EQ}_{\text{TM}}$ / $E_{\text{TM}}$ / $\text{INF}_{\text{TM}}$ 归约） |
| **章节权重** | **Ch 4 Turing Machines 与 Ch 5 Undecidability** 往年占分一半以上 |
| **三次小测原卷** | Quiz 1（Ch 1–2，20 题）、Quiz 2（Ch 3–4，20 题）、Quiz 3（期末综合，22 题）官方逐题评讲均已完整收录 |

::: tip 复习顺序建议
先看[全书导图与题型框架](./roadmap)掌握总复习课件的 **Language $\Longleftrightarrow$ Model** 主线和每章固定考法，再按第 1–5 章顺序精读并做页底练习；最后对照[速查表](./cheatsheet)与[陷阱清单](./traps)过一遍两套小测原卷。
:::

## 目录导航（按课本 Ch 1–Ch 5 顺序排列） {#章节导航}

- [课程前瞻与全书导图（Overview & Roadmap）](./roadmap) — 总复习课件主线 `Languages ⇔ Models`、四大语言类封闭性总表、各章考题清单与思维导图
- [小测与期末考情概览（Exam Overview）](./exam-overview) — 期末作答建议、PPT/书本必看证明题清单、客观题 6 类套路与往届回忆卷避坑
- [Ch 1 · Foundations: Sets, Relations & Countability](./foundations) — Definitions, Finite vs. Countable/Uncountable, Three Proof Techniques & Diagonalization
- [Ch 2 · Regular Languages & Finite Automata](./regular) — DFA/NFA/RE Equivalence, Minimization, Closure Properties (incl. Right Quotient $L_1/L_2$), Pumping Theorem
- [Ch 3 · Context-Free Languages & Pushdown Automata](./cfl) — CFG, Parse Trees & Ambiguity, PDA, CFG $\Leftrightarrow$ PDA, Closure Properties & Pumping Theorem
- [Ch 4 · Turing Machines & Computable Functions](./turing) — DTM, Combined TMs ($ww^R$, Copy, Shift), Unrestricted Grammars ($a^{n^2}$), REC/R.E., Primitive & $\mu$-Recursive Functions, Extensions
- [Ch 5 · Undecidability, Reductions & Complexity](./undecidability) — Church–Turing Thesis, UTM, Halting Problem, Mapping Reduction ($A \le_\tau B$), Rice & Rice–Shapiro, Decidability of FA/CFG/TM, $P/NP$
- [考前一张纸速查表（Cheatsheet）](./cheatsheet) — 五大总表 + 五大高频解题与证明模板
- [高频客观题陷阱清单（Traps）](./traps) — 历年小测、总复习课件与回忆卷高频真假判断

## 整卷练习与讲评

三次小测均按原题顺序排列，先独立作答，再按题号查阅课堂 / 官方评讲。

- [第一次小测原卷与讲评（Quiz 1）](./quiz1) — 20 题，覆盖 Ch 1–Ch 2（Countability, DFA/NFA, Regular Expressions）
- [第二次小测原卷与讲评（Quiz 2）](./quiz2) — 20 题，覆盖 Ch 3–Ch 4（CFG, PDA, Turing Machines）
- [第三次小测原卷与讲评（Quiz 3）](./quiz3) — 22 题，期末综合覆盖 Ch 1–Ch 5（PDA↔CFG、LBA 有界空间、泵引理量词、Rice、NTM 模拟时空、$P/NP/\text{NPC}$、右线性文法）
- [本专题刷题与错题（Practice Center）](./practice) — 随堂与三次小测客观题（167 题）、分步证明大题（18 题）、独立模拟题、错题本与星标
