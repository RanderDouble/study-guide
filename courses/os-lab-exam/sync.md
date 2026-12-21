# 同步与互斥

来源：信号量应用课堂、24–25 笔试 Q17 与大题二。

::: info 本章核心清单
1. 掌握 **Semaphore（信号量）**`wait(P)` 与 `signal(V)` 的精确语义、计数公式与非忙等阻塞队列的 C 实现。
2. 按需求定初值：**互斥锁 = 1**、**先后顺序同步 = 0**、**可用资源数 = N**。
3. 分析前驱图依赖，避免冗余 `wait` 导致的死锁。
4. 默写三大经典模型骨架：**Bounded Buffer**、**First Readers-Writers**、**Dining Philosophers**。
:::

## 非忙等信号量（Blocking Semaphore）语义与 C 实现

> **一句话记住**：带阻塞队列的信号量允许 `value` 为负；当 `value < 0` 时，`|value|` 恰好等于阻塞队列中等待的进程数。

```mermaid
flowchart LR
    subgraph W["wait(S) / P(S)"]
      W1["S.value--"] --> W2{"S.value < 0 ?"}
      W2 -->|是| W3["加入 S.list / BLOCKED / 调度"]
      W2 -->|否| W4["直接继续执行"]
    end
    subgraph V["signal(S) / V(S)"]
      V1["S.value++"] --> V2{"S.value <= 0 ?"}
      V2 -->|是| V3["出队唤醒 / 设为 READY"]
      V2 -->|否| V4["队列为空 / 直接返回"]
    end
```

| 同步场景 | 信号量初值 | 核心逻辑 |
| :--- | :---: | :--- |
| 临界区互斥（Mutual Exclusion） | `1` | 进入前 `wait(mutex)`，离开后 `signal(mutex)` |
| 先后执行顺序（A 在 B 前） | `0` | A 结束后 `signal(done)`，B 开始前 `wait(done)` |
| 有限同质资源（如 N 个空槽） | `N` | 申请前 `wait(empty)`，归还后 `signal(empty)` |

> **真题校验（24–25 Q17）**：计数信号量初值 `10`，经 `28` 次 `wait` 和 `18` 次 `signal` 后为 `0`；再做 `3` 次 `wait` 后为 `-3`，当前有 **3 个**等待进程。

::: danger 最易写错的两个符号
`signal(S)` 里如果把 `if (S->value <= 0)` 错写成 `< 0`，当阻塞队列只剩最后 1 个进程（`value` 从 `-1` 变为 `0`）时不会唤醒它，造成永久丢失唤醒（Lost Wakeup）。
:::

## 前驱依赖图与“冗余 wait”死锁

> **一句话记住**：用初值为 0 的信号量表达先后关系时，只对**直接前驱**执行 `wait`；两个进程争抢同一个只有 1 次 `signal` 的信号量必致死锁。

```mermaid
flowchart LR
    P1["P1: print(P1) / signal(P1_done)"] -->|P1_done 初值0| P2["P2: wait(P1_done) / print(P2) / signal(P2_done)"]
    P2 -->|P2_done 初值0| P3["P3: wait(P2_done) / print(P3) / signal(P3_done)"]
    P3 -->|P3_done 初值0| P4["P4: wait(P3_done) / print(P4)"]
```

::: danger 死锁反例构造
若 P3 错写成先 `wait(P1_done)` 再 `wait(P2_done)`：P1 发出唯一一次 `signal(P1_done)` 后若调度器先运行 P3，P3 抢走 `P1_done` 并在 `wait(P2_done)` 处阻塞；P2 执行 `wait(P1_done)` 也阻塞，P4 继续等 P3——P2、P3、P4 全部永久死锁。
:::

## 三大经典同步问题模板

> **一句话记住**：写任何同步题固定确认三点：需要哪几个信号量、各自初值是多少、**同步 `wait` 永远写在互斥 `wait(mutex)` 外面**。

### Bounded Buffer（生产者-消费者）

初值：`mutex = 1`，`empty = N`，`full = 0`。

```c
// Producer                          // Consumer
wait(empty); // 先等空槽（同步）       wait(full);  // 先等有货（同步）
wait(mutex); // 再锁缓冲区（互斥）     wait(mutex); // 再锁缓冲区（互斥）
put_item();                          get_item();
signal(mutex);                       signal(mutex);
signal(full);                        signal(empty);
```

**课堂高频变式（一生产两消费：P2 只统计奇数，P3 只统计偶数）**：保留 `mutex = 1`、`empty = N`，把 `full` 拆成 `full_odd = 0` 与 `full_even = 0`。生产者放入 `x` 后按奇偶分别 `signal(full_odd)` 或 `signal(full_even)`；P2 开头 `wait(full_odd)`，P3 开头 `wait(full_even)`，其余加解锁与 `signal(empty)` 不变。

### First Readers-Writers（读者优先）

变量：`int read_count = 0`；初值：`mutex = 1`（保护 `read_count`），`rw_mutex = 1`（写锁）。

```c
// Writer                            // Reader
wait(rw_mutex);                      wait(mutex);
write_data();                        read_count++;
signal(rw_mutex);                    if (read_count == 1) wait(rw_mutex);
                                     signal(mutex);
                                     read_data();
                                     wait(mutex);
                                     read_count--;
                                     if (read_count == 0) signal(rw_mutex);
                                     signal(mutex);
```

### Dining Philosophers（哲学家就餐防死锁 3 种解法）

1. **限流法**：增加 `room = 4`（5 个座位最多 4 人同时拿筷子），必然至少 1 人拿到一双。
2. **编号有序 / 奇偶反序**：所有人先拿编号小的筷子（或至少 1 人先右后左），破坏循环等待。
3. **原子拿取**：用全局 `mutex` 保护同时检查并拿起左右两根筷子。

::: danger Bounded Buffer 经典死锁
生产者若把顺序写反成 `wait(mutex)` → `wait(empty)`：缓冲区满时生产者拿着 `mutex` 阻塞在 `wait(empty)` 上，消费者随后阻塞在 `wait(mutex)` 上，双方死锁；两个 `signal` 交换顺序不会死锁。
:::

<SectionPractice section="sync" />
