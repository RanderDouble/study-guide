# 应用层与网页访问全链路

## 应用通信模式与默认端口

> **考题示例（朋辈应用层 P6 改编）**
> Which default port numbers correspond to `SSH`, `FTP (control)`, and `POP3`, respectively?
>
> - A. `21`, `22`, `110`
> - B. `22`, `21`, `110`
> - C. `22`, `20`, `143`
> - D. `23`, `21`, `110`

应用层常见两种体系结构：**客户/服务器模式（C/S）** 中，客户端通过已知的服务地址主动联系常驻监听的服务器（服务器集群未必只对应单一固定 IP）；**对等模式（P2P）** 中，节点同时充当客户端与服务器，节点间直接交换数据，具备良好扩展性。

常用默认端口速查（上题选 **B**）：`FTP` 控制 **21** / 主动数据 **20**、`SSH` **22**、`Telnet` **23**、`SMTP` 中继 **25**（客户端提交常用 **587**）、`DNS` **53**（UDP/TCP）、`DHCP` **67/68** (UDP)、`TFTP` **69** (UDP)、`HTTP` **80**、`POP3` **110**、`IMAP` **143**、`SNMP` **161/162** (UDP)、`HTTPS` **443**。

## DNS 域名解析、查询次数与缓存时延

> **考题示例 1（24–25 回忆卷 #35 改编）**
> Which DNS resource record type maps a domain name to the hostname of its mail server?
>
> - A. `A`
> - B. `NS`
> - C. `CNAME`
> - D. `MX`
>
> **考题示例 2（朋辈应用层例题 3–4 改编）**
> A host queries its local DNS server for `www.abc.xyz.com`. (a) If all caches are empty and resolution traverses three delegated levels (`Root → .com → xyz.com`), how many queries does the local DNS server send under iterative vs full recursive resolution? (b) If initial cache state is unspecified and the domain has up to four delegated levels (ignoring CNAME/additional lookups), what are the minimum and maximum numbers of queries sent by the local DNS server?

### 四类域名服务器与常用资源记录

- **四类服务器**：**根服务器（Root）** → **顶级域服务器（TLD，如 `.com`、`.edu`）** → **权威域名服务器（Authoritative）**；以及位于本地网络中、在主机静态配置中填写的 **本地域名服务器（Local Name Server）**（充当代理与缓存）。
- **核心资源记录（RR）**：`A`（域名 → IPv4）、`AAAA`（域名 → IPv6）、`NS`（域 → 权威服务器主机名）、`CNAME`（别名 → 规范名）、**`MX`（域 → 邮件服务器主机名，示例 1 选 D）**、`SOA`（起始授权机构）。

### 迭代查询、递归查询与缓存次数辨析

主机发往本地 DNS 通常采用 **递归查询**（请求对方直接返回最终结果）；本地 DNS 向外通常采用 **迭代查询**（根与 TLD 服务器返回 **转介 referral**，告知下一级服务器地址，由本地 DNS 逐级继续查询）。注意区域委派边界由 DNS 配置决定，不能仅凭域名中的点分标签数无条件断定级数：

1. **场景 A（给定三级委派路径且缓存全空，解示例 2a）**：

| 查询模式 | 主机发出次数 | 本地 DNS 发出次数 | 全网查询总次数 |
| :--- | :---: | :---: | :---: |
| **本地 DNS 迭代查询（常见默认）** | 1 | **3**（根、`.com`、`xyz.com` 权威） | 4 |
| **各级全部递归查询** | 1 | **1**（仅发给根，由上游逐级转查） | 4 |

2. **场景 B（初始缓存状态未限定、给定最多四级独立委派且不计别名，解示例 2b）**：
   - 本地 DNS 发出的对外查询 **最少 `0` 次**（本地 DNS 缓存直接命中并回复主机）；
   - **最多 `4` 次**（依次查根 → `.com` → `xyz.com` → `abc.xyz.com` 四级权威；若主机本地缓存也允许命中，则主机无需发出查询）。
3. **缓存命中下的首次网页访问最小总耗时（2020 统考）**：在新建 TCP、明文 HTTP、忽略局域网与文件发送/处理时延的模型下，若本地 DNS 缓存命中，省去向外 DNS 往返，只需 `1 RTT（TCP 握手）+ 1 RTT（HTTP 请求-响应）= 2 RTT`；若本地 DNS 未命中，则须再加上各级 DNS 往返时延。

## HTTP 报文、状态码与 Cookie

> **考题示例（24–25 回忆卷 #38 & #39 改编）**
> 1. What does HTTP status code `500` indicate?
> 2. Among `JavaScript`, `PHP`, `JSP`, and `CGI`, which one executes on the client browser to dynamically update a web page?

HTTP 是无状态的应用层协议（HTTP/1.x 与 HTTP/2 运行在 TCP 上，默认 80/443；HTTP/3 运行在基于 UDP 的 QUIC 上）。下面是一组完整的 HTTP/1.1 请求与响应报文结构（请求行/状态行、首部行、空行、报文主体）：

```http
GET /lib/index.html?q=net HTTP/1.1
Host: www.example.com:8080
Connection: close

HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Set-Cookie: sid=9f2a

<html>...</html>
```

- **URL 与报文解析**：对于 `http://www.example.com:8080/lib/index.html?q=net#part2`，查询参数 `?q=net` 随请求目标发往服务器，而片段标识 `#part2` 仅由客户端浏览器本地定位，不发送给服务器。尽管 HTTP/1.1 默认持久连接，但上例请求显式携带 **`Connection: close`**，服务器发完本次响应后将关闭该 TCP 连接，不可复用。
- **常见状态码**：`1xx` 信息、`200 OK` 成功、`301` 永久重定向、**`304 Not Modified`**（缓存验证未变，无响应正文）、`400` 语法错、`403` 禁止访问、`404` 未找到、**`500 Internal Server Error`**（服务器内部错误）。
- **Cookie 会话维持**：服务器在响应头下发 `Set-Cookie`，浏览器存入本地并在后续同源请求头自动携带 `Cookie`，服务器据此关联后端会话状态。
- **动态网页归属（示例 2）**：在该组选项中，浏览器可执行 **`JavaScript`** 动态更新页面内容；`PHP`、`JSP`、`ASP/ASP.NET` 运行在服务器端，`CGI` 是服务器端通用网关接口规范。

## 网页访问时延与 Web 缓存

> **考题示例（朋辈应用层例题 10–11 改编）**
> A web page consists of $1$ base HTML file and $N = 7$ small images on the same server. Ignoring transmission time and DNS delay, and assuming image requests begin only after the HTML file is received, find the total RTTs and TCP connections needed under: (1) non-persistent serial; (2) non-persistent with at most $k = 3$ parallel connections; (3) persistent non-pipelined; (4) persistent pipelined.

忽略对象发送时延时，在一条新建 TCP 连接上取 1 个对象需要 `1 RTT（TCP 三次握手）+ 1 RTT（HTTP 请求-响应）= 2 RTT`；在已建立的持久 TCP 连接上每发起一轮串行请求需要 `1 RTT`。

| 连接方式 | 获取 HTML 耗时 | 获取 $N$ 幅图片耗时 | $N = 7$ 总时延 | TCP 连接数 |
| :--- | :---: | :---: | :---: | :---: |
| **非持久串行 (HTTP/1.0)** | $2\text{ RTT}$ | 每图新建连接 $2\text{ RTT} \Rightarrow 2N\text{ RTT}$ | $2 + 14 = \mathbf{16\text{ RTT}}$ | $1 + N = 8$ 条 |
| **非持久并行（最多 $k$ 条）** | $2\text{ RTT}$ | 分 $\lceil N/k \rceil$ 批，每批 $2\text{ RTT}$ | $k=3$ 分 3 批：$2 + 6 = \mathbf{8\text{ RTT}}$ | $1 + N = 8$ 条 |
| **持久、非流水线 (HTTP/1.1)** | $2\text{ RTT}$ | 复用连接逐个请求 $\Rightarrow N\text{ RTT}$ | $2 + 7 = \mathbf{9\text{ RTT}}$ | **1 条** |
| **持久、流水线 (Pipelining)** | $2\text{ RTT}$ | 复用连接连续发 $N$ 个请求 $\Rightarrow 1\text{ RTT}$ | $2 + 1 = \mathbf{3\text{ RTT}}$ | **1 条** |

- **计入发送时延 $L/R$ 与 DNS 时的处理**：若题干给出链路带宽与对象大小，串行传输直接累加各对象发送时间 $L/R$；并行传输需先判断多条连接是否共享同一瓶颈链路，再按每批完成时刻计算总耗时。若 DNS 未命中缓存，须在首个 TCP 握手前加上 DNS 查询往返时间。
- **Web 缓存与条件验证（Conditional GET）**：
  1. 首次获取资源时，服务器返回 `200 OK` 并附带验证器（如 `ETag: "v7"` 或 `Last-Modified`）；
  2. 缓存过期后，客户端凭借已有验证器发送条件 GET（携带 `If-None-Match: "v7"` 或 `If-Modified-Since`）；若本地没有验证器，通常需重新获取完整资源；
  3. 若资源未修改，服务器回 **`304 Not Modified`**（不含响应正文），客户端复用缓存；若已修改则回 `200 OK` 与新正文。
  - **`Cache-Control` 语义**：`no-cache` 允许 HTTP 缓存保存副本，但每次复用前必须向源服务器验证通过；`no-store` 禁止 HTTP 缓存存储该次请求或响应以供后续复用。

## 电子邮件、MIME 与 Base64 编码

> **考题示例（25–26 回忆卷 #4 & 24–25 回忆卷 #36、Base64 计算改编）**
> 1. Under traditional unextended SMTP, which type of content can be transmitted directly without MIME encoding?
> 2. A binary attachment of $3120\text{ B}$ is Base64-encoded, and a `CR+LF` ($2\text{ B}$) is appended after every $70$ encoded characters and at the end of the output. What is the final size in bytes?

### 邮件传输路径与 Wireshark 过滤器

- **三段路径协议**：发件人用户代理 → 发方邮件服务器使用 **SMTP**（客户端邮件提交常用 **TCP 587**，考试常规题常指定 **TCP 25**）；发方邮件服务器 → 收方邮件服务器中继使用 **SMTP（TCP 25）**；收件人代理从收方服务器读取邮件使用 **POP3（TCP 110**，三阶段：授权/事务/更新）或 **IMAP（TCP 143**，支持服务器端多文件夹同步）。
- **Wireshark 过滤器辨析（题设指定 25 端口）**：**捕获过滤器（Capture Filter，BPF 语法）** 写 **`tcp port 25`**；**显示过滤器（Display Filter）** 写 `tcp.port == 25`。

### MIME 与 Base64 精确编码步骤

按传统未扩展 SMTP 模型，报文正文只允许 **7-bit ASCII text** 直接传输（示例 1 答案；注：ESMTP 可通过 `8BITMIME` 扩展协商传输符合条件的 8 位内容）。非 ASCII 与二进制附件需经 **MIME** 标注类型（如 PDF 为 **`Application/pdf`**）并作 **Base64** 编码：
1. **编码规则**：将每 3 字节（24 bit）切分为 4 个 **6-bit 索引**（范围 `0–63`，分别映射为 4 个 ASCII 字符：`0–25 → A–Z`，`26–51 → a–z`，`52–61 → 0–9`，`62 → +`，`63 → /`）。
2. **不足 3 字节的补零与填充小例**：单字节 `'M'`（ASCII `77` = `01001101`）不足 12 bit，右侧补 4 个 `0` 得两组 6-bit 索引 `010011`（19 → `T`）和 `010000`（16 → `Q`），再用两个 `=` 补足 4 字符，得 **`TQ==`**（剩 2 字节时补 1 个 `=`）。
3. **纯 Base64 字符数公式**：$C = 4 \times \left\lceil \dfrac{N}{3} \right\rceil$。注意每处换行 `CR+LF` 共占 **2 字节**（`CR` 1 B + `LF` 1 B）：
   - **解示例 2（24–25 真题，$3120\text{ B}$，每 70 字符及末尾加 `CR+LF`）**：$C = \dfrac{3120}{3} \times 4 = 4160$ 字符；$4160 = 59 \times 70 + 30 \implies 60$ 处 `CR+LF`（$120\text{ B}$）$\implies 4160 + 120 = \mathbf{4280\text{ B}}$。
   - **18–19 真题（$3072\text{ B}$，每 80 字符换行）**：$C = 4096 = 51 \times 80 + 16$。若题干要求每 80 字符 **及末尾** 均加 `CR+LF`（52 处），总长为 $4096 + 52 \times 2 = \mathbf{4200\text{ B}}$；若仅每满 80 字符加一次（51 处），则为 `4198 B`。

## 文件传输、CDN 与空缓存访问远端网页

> **考题示例（朋辈应用层例题 20 & 22 改编）**
> 1. In FTP, what distinguishes Active mode from Passive mode, and which direction do file bytes flow during a download?
> 2. A host, its local DNS server, and its default gateway are in the same IPv4 Ethernet subnet, while a remote Web server is in another subnet. All caches on the host are empty. List the protocol sequence from entering the URL to receiving the HTML response, and identify the Ethernet destination MAC of the HTTP GET frame and the Ethernet source MAC of the HTTP 200 frame arriving at the host.

- **FTP 主动模式 vs 被动模式**：两种模式下均由 **客户端连接服务器 TCP 21** 建立持久控制连接，且下载时数据均从服务器流向客户端。区别在于 **谁发起数据连接** 及所用端口：**主动模式（Active）** 由服务器从 **TCP 20** 主动连接客户端通告的端口；**被动模式（Passive）** 由服务器打开临时监听端口，由 **客户端主动连接该端口**（更易穿透客户端防火墙与 NAT）。
- **CDN（内容分发网络）**：借助 DNS 重定向把用户请求调度到网络条件与节点负载合适的边缘缓存节点，缩短时延并分担源站负载。
- **空缓存访问远端网页全链路（前提：IPv4 以太网、主机/本地 DNS/默认网关同子网且为不同设备、远端 Web 服务器异子网、主机 ARP/DNS/Web 缓存全空）**：
  1. **ARP 解析本地 DNS 的 MAC**：本地 DNS 与主机同子网，广播 ARP Request 获取本地 DNS 的 MAC（若本地 DNS 也在异子网，则第一步先 ARP 解析默认网关 MAC）；
  2. **UDP DNS 查询**：发往本地 DNS（目的 IP = 本地 DNS，目的 MAC = 本地 DNS），获取远端 Web 服务器 IP；
  3. **ARP 解析默认网关的 MAC**：经掩码判定 Web 服务器在异子网，广播 ARP Request 获取默认网关 MAC；
  4. **TCP 三次握手与 HTTP GET（去程）**：目的 IP = 远端 Web 服务器，目的 MAC = **默认网关 MAC**；
  5. **HTTP 200 OK 抵达主机（回程）**：源 IP = 远端 Web 服务器，目的 IP = 本主机，本地以太网帧的 **源 MAC = 最后一跳路由器（默认网关）接口 MAC**，**目的 MAC = 本主机 MAC**。
- **其他应用协议**：**SNMP（UDP 161/162）** 用于网络设备管理；**TFTP（UDP 69）** 用于无认证轻量文件传输。

::: tip 辅学回听定位（2026-12-19 应用层场次 · 20:30）
按需跳转到对应讲解片段（时间从本场开头计）：`00:31` 应用通信方式 · `03:32` DNS · `08:06` HTTP · `13:06` 邮件与文件传输 · `16:26` 端口号和复习建议。
:::

<SectionPractice section="application" />
