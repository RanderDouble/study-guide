# 网络安全基础

本节对应朋辈辅学《课程前瞻》第 7 模块，并涵盖 24–25 回忆卷 #40–46、25–26 部分回忆 #8 以及本学期第 1 章 1.6 节的网络安全基础考点。

## 对称加密、公钥密码与 RSA 参数

> **考题示例 1（25–26 回忆卷 #8）**
> Alice wants to send a confidential encrypted message to Bob using public-key cryptography. Which key must Alice use to encrypt the message?
>
> - A. Alice's public key
> - B. Alice's private key
> - C. Bob's public key
> - D. Bob's private key
>
> **考题示例 2（24–25 回忆卷 #41）**
> In RSA key generation, let $p = 5$ and $q = 13$. Compute the modulus $n$ and Euler's totient $z = \varphi(n)$.

1. **对称密码（Symmetric-Key，如 AES / DES）**：通信双方共享同一把密钥完成加解密，加解密速度快，适合批量传输业务数据，难点在于密钥的安全分发。
2. **公钥密码（Public-Key / Asymmetric，24–25 #44）**：加解密使用 **不同的密钥**（公钥公开、私钥严密保管），在安全参数与常规计算假设下，从公钥推导出私钥在计算上不可行。
   - **保密通信方向（示例 1 选 C）**：发送方使用 **接收方（Bob）的公钥** 加密明文；只有持有对应私钥的 Bob 才能解密读取。
   - **身份认证与数字签名方向**：发送方使用 **自己的私钥对消息（或消息摘要）签名（sign）**，接收方使用已确认归属的 **发送方公钥验证签名（verify）**。
3. **RSA 密钥参数计算（教材双素数模型）**：
   - 选取两个 **互异奇素数** $p \ne q$，计算：
     $$n = p \cdot q, \qquad z = \varphi(n) = (p - 1)(q - 1)$$
   - 选取满足 $1 < e < z$ 且 $\gcd(e, z) = 1$ 的公钥指数 $e$，求私钥指数 $d$ 满足 $e \cdot d \equiv 1 \pmod{z}$；
   - 对满足 $0 \le M < n$ 的明文整数，加密 $C = M^e \bmod n$，解密 $M = C^d \bmod n$。
   - **解示例 2（24–25 #41）**：$p = 5,\ q = 13 \implies n = 5 \times 13 = \mathbf{65},\ z = 4 \times 12 = \mathbf{48}$。
   - **变式算例**：$p = 7,\ q = 11 \implies n = \mathbf{77},\ z = 6 \times 10 = \mathbf{60}$。

## 消息摘要、MAC、数字签名与 CA 证书

> **考题示例（24–25 回忆卷 #42 & #45 改编）**
> 1. What is the fixed-length output produced by applying a cryptographic hash function to a message called?
> 2. When a browser receives a website's digital certificate issued by a Certificate Authority (CA), which key does the browser use to verify the certificate's signature?
>    - A. The website's private key
>    - B. The website's public key
>    - C. The CA's private key
>    - D. The CA's public key

先分清密码学哈希、消息认证码（MAC）和数字签名三者的角色与参与者：

| 机制 | 参与者持有的密钥 | 执行的操作与验证目标 |
| :--- | :--- | :--- |
| **哈希函数 / 消息摘要 (Message Digest, MD)** | **无密钥** | 将任意长消息映射为固定长度摘要（示例 1 答案）。接收方可将重算摘要与可信参考摘要比对以检验完整性；**普通消息摘要本身不能独立证明发送者身份** |
| **消息认证码 (MAC / HMAC)** | 收发双方共享对称密钥 $K$ | 用共享密钥与消息共同生成认证标签，同时验证 **完整性与来源认证**（不提供第三方不可否认性） |
| **数字签名 (Digital Signature)** | 发方私钥签名、发方公钥验签 | 发方用私钥对消息摘要签名，任何人用经核实的发方公钥验证签名，提供 **完整性、来源认证与不可否认性** |

- **哈希算法安全性区分**：现代哈希函数（如 **SHA-256**）以单向性（不可逆）、雪崩效应与抗碰撞性为设计目标；**MD5** 作为历史算法已被攻破，不再适用于要求抗碰撞性的数字签名与证书等场景（RFC 6151）。
- **CA 数字证书与信任链（示例 2 选 D）**：
  - 为防止中间人冒充网站发送假公钥，受信任的 **证书颁发机构（CA）** 核验网站身份后，用 **CA 的私钥** 对「域名 + 网站公钥 + 有效期」签名生成数字证书（常见多级信任链：`受信任根 CA → 中间 CA → 网站证书`）。
  - 浏览器访问 HTTPS 站点时，使用操作系统/浏览器预置信任锚中的 **CA 公钥（the public key of CA）** 逐级验证证书签名链，同时核对证书中的 **访问域名** 与 **有效期**，确认无误后才信任其中的网站公钥。

## SSL / TLS 握手与密钥切换

> **考题示例（24–25 回忆卷 #40，对照课程 SSL 九步握手原图）**
> In the 9-step SSL handshake diagram between client Alice and server Bob (where step 5 sends the `premaster key`, step 8 is Bob's `Change cipher`, and step 9 is Bob's `Finished`), which key protects the premaster key in step 5, and how do cipher switching and session-key protection work in steps 6–9?

```mermaid
sequenceDiagram
  participant A as Alice (Client)
  participant B as Bob (Server)
  A->>B: 1. SSL version, preferences, RA
  B->>A: 2. SSL version, choices, RB
  B->>A: 3. X.509 certificate chain
  B->>A: 4. Server done
  A->>B: 5. Premaster key (encrypted with Bob public key)
  A->>B: 6. Change cipher
  A->>B: 7. Finished
  B->>A: 8. Change cipher
  B->>A: 9. Finished
```

- **九步握手的关键细节与协议差异**：
  1. **第 1–4 步**：双方交换 SSL/TLS 版本、密码套件偏好及随机数 $R_A, R_B$；Bob 出示 X.509 证书链（Alice 用受信任 CA 公钥验证并提取 Bob 公钥 $E_B$），并以 `Server done` 结束服务端问候。
  2. **第 5 步（密钥传输）**：在传统静态 RSA 密钥传输模式中，Alice 生成 `premaster key`，使用 **Bob 的公钥 $E_B$** 加密后发给 Bob；Bob 用自己的私钥 $D_B$ 解密，随后双方由 `premaster key` 与 $R_A, R_B$ 派生出对称会话密钥 $K_S$。
  3. **第 6–9 步（切换密码规范与 Finished 验证）**：第 6 步（Alice → Bob）和第 8 步（Bob → Alice）的 `Change cipher` 通知对方“接下来的报文将启用刚协商的新密钥与算法”；第 7 步和第 9 步的 `Finished` 使用新派生密钥 $K_S$ 加密并校验全部握手摘要。
  4. **课程简化题与标准规范对照**：24–25 回忆卷 #40 针对第 5、8、9 步给出了 $E_B, K_S, K_S$ 的简化表示（注：按 RFC 5246 §7.1，`ChangeCipherSpec` 本身仍按当前旧连接状态发出，发出后才切换写状态保护 `Finished`；实际 TLS 还会为客户端→服务器和服务器→客户端分别派生独立方向的流量密钥；**TLS 1.3** 已移除静态 RSA 密钥传输，全面改用临时 Diffie-Hellman 协商以提供前向保密）。

## 密码学原则、Diffie-Hellman 与攻击辨析

> **考题示例（24–25 回忆卷 #46 改编）**
> An attacker intercepts a challenge sent by a target during mutual authentication and sends that exact challenge back to the target in a parallel session, tricking the target into computing the answer to its own challenge. What is this attack called?
>
> - A. Replay attack
> - B. Reflection attack
> - C. Traffic analysis
> - D. Denial-of-service attack

- **密码学协议的两大设计原则**：
  - **冗余（Redundancy）**：消息中包含收发双方约定的结构化校验信息；接收方解密后检查该结构是否成立，以识别并拒绝攻击者随意伪造的随机密文。
  - **新鲜度（Freshness）**：消息中携带受认证保护的时间戳或本次会话的一次性随机数（Nonce）；接收方核验时间有效性或随机挑战匹配，以拒绝攻击者重放的过期旧报文。
- **Diffie-Hellman 密钥交换**：允许未预先共享秘密的双方在公开信道上协商出相同的对称密钥，但 **未附加身份认证的纯 DH 协议无法确认通信对端身份**，容易遭受 **中间人攻击（Man-in-the-Middle Attack）**。
- **量子密码（Quantum Cryptography）**：可用于在信道上分发一次一密（One-Time Pad）密钥，目前设备成本和部署复杂度较高。
- **重放攻击 vs 反射攻击（上题选 B）**：
  - **重放攻击（Replay Attack）**：截获合法旧报文后原样重新发送，试图冒充合法用户重复执行操作。
  - **反射攻击（Reflection Attack）**：在双向挑战-应答认证中，攻击者把目标发出的挑战原样反射回目标，诱骗目标亲自算出自己挑战的正确应答（*tricking the target into providing the answer to its own challenge*）。
- **常见网络威胁与国内核心法规（第 1 章 1.6 节）**：
  - **数据包嗅探（Packet Sniffing）**：在广播介质上将网卡置为混杂模式（Promiscuous Mode）截获链路上的全部帧；**僵尸网络（Botnet）** 常被用来发动分布式拒绝服务攻击（**DDoS**）；账号安全常见术语包括拖库、洗库、撞库。
  - 国内核心法规：《网络安全法》（2017.6 施行）、《数据安全法》（2021.9 施行）、《个人信息保护法》（2021.11 施行）。

<SectionPractice section="security" />
