import type { KnowledgeArticle } from '../knowledgeTypes';

/**
 * 知识百科第 1 部分：领域 01 ~ 04
 * 01. 操作系统、内核与硬件底层
 * 02. 域名、SSL/TLS 证书与 CDN 实战
 * 03. 现代网络与负载均衡
 * 04. 编程、Java / Python 微服务底座
 */
export const ARTICLES_PART_1: KnowledgeArticle[] = [
  // ==================== 01. 操作系统、内核与硬件底层 ====================
  {
    id: 'os-kernel-hardware',
    domainNumber: '01',
    category: 'os-kernel',
    categoryLabel: '操作系统与内核',
    title: '操作系统、内核与硬件底层',
    shortDesc: '深入 Linux 内核参数调优基线、USE 性能分析与火焰图、ext4/XFS 与 NVMe 存储底层，以及 eBPF 动态追踪机制。',
    keywords: ['sysctl', 'perf', '火焰图', 'PageCache', 'eBPF', 'XDP'],
    stars: 5,
    isPublished: true,
    updatedAt: '2026-12 精编版',
    readingMinutes: 24,
    overview: {
      lead: '几乎所有高并发延迟毛刺、容器突然 OOM、数据库写入抖动与偶发丢包，最终都会落到 Linux 内核与物理硬件拓扑上。如果只停留在监控大盘上“看 CPU 飙高就重启”，面对真正的底层瓶颈只能盲人摸象。资深 SRE 必须建立从用户态进程、系统调用、内核调度/内存/VFS/网络协议栈一直到 NUMA/NVMe/NIC 的完整心智模型。',
      whySreMatters: [
        '排障终局能力：应用层与中间件监控能帮你缩小范围，但真正定位 D 状态进程堆积、软中断打满单核、脏页刷盘 STW 或跨 NUMA 访存退化，只能依靠内核视角。',
        '防止“盲调 sysctl”引发次生事故：网上流传的万金油内核参数模板里包含大量已废弃甚至在 NAT 环境下丢包的参数（如 `tcp_tw_recycle`），懂原理才敢调优。',
        '云原生底层基座：容器的 Namespace/Cgroups 隔离、Cilium 网络、Falco/Tetragon 运行时安全以及零侵入观测，底层全部运行在 Linux 内核与 eBPF 之上。',
      ],
      painPoints: [
        { title: 'Load High 但 CPU 很空', desc: '大量处于 D 状态（不可中断磁盘/NFS 等待）的进程把 Linux Load Average 拉到几十，误导值班人员疯狂扩容计算节点。' },
        { title: '脏页刷盘突发卡顿', desc: '默认 `vm.dirty_ratio` 过大导致内存积累数 GB 脏页后触发同步回写，业务写请求瞬间阻塞数秒。' },
        { title: 'df 有空间却报磁盘满', desc: '海量小文件耗尽 ext4 inode，或大日志文件被 `rm` 删除但仍被进程打开占用句柄，导致新请求写入报错 `No space left on device`。' },
        { title: '云盘突发带宽/IOPS 限速', desc: '未识别云主机虚拟化边界（CPU Steal、NVMe Burst Credit 耗尽、ENI  PPS 上限），误判为代码性能退化。' },
      ],
      productionRole: '在生产体系中，操作系统内核处于物理机/虚拟机与容器运行时/数据库/微服务之间，直接决定单机资源上限、调度延迟下限与隔离可靠性。',
    },
    principles: [
      {
        title: 'Linux sysctl 调优基线：TCP 队列、内存脏页与句柄三层限制',
        badge: '调优原理',
        body: '所有调优必须遵循「先有基线 → 压测对照 → 灰度验证 → 可回滚」原则。最常见的连接建立失败源于队列上限取小关系，而文件句柄报错则受 `nr_open`（单进程硬上限）、`file-max`（系统总上限）与进程/systemd `LimitNOFILE` 三层约束。',
        keyPoints: [
          '全连接队列真实上限 = `min(net.core.somaxconn, app listen backlog)`；高短连接场景需同步调大 Nginx/Tomcat 的 backlog。',
          '内存参数：`vm.swappiness=1`（数据库/K8s 节点推荐关闭 Swap）；`vm.dirty_background_ratio=5` 与 `vm.dirty_ratio=10` 让脏页更早平滑异步刷盘，避免尖峰抖动。',
          'TIME_WAIT 治理：客户端出向连接可安全开启 `tcp_tw_reuse=1`；绝不开启已在 Linux 4.12 移除的 `tcp_tw_recycle`（在 NAT 网关后会导致大量丢包）。',
        ],
        snippet: {
          label: '一线快速排查全连接队列溢出与文件句柄使用情况',
          code: `# 1. 查看监听队列 Recv-Q / Send-Q（若 Recv-Q 接近 Send-Q 即发生溢出）
ss -lnt

# 2. 查看内核 TCP 丢包与全连接队列溢出累计计数
nstat -az | grep -E 'TcpExtListenOverflows|TcpExtListenDrops|TcpRetransSegs'

# 3. 排查“已删除但仍占空间”的大文件句柄
lsof +L1 | sort -k7 -nr | head -n 20`,
        },
      },
      {
        title: 'USE 方法论与火焰图（On-CPU / Off-CPU）性能剖析',
        badge: '排障核心',
        body: 'Brendan Gregg 提出的 USE 方法论针对每一项硬件/软件资源依次检查利用率（Utilization）、饱和度（Saturation）和错误率（Errors），能避免毫无头绪地乱敲命令。定位到 CPU 或阻塞热点后，使用 perf/async-profiler 生成火焰图——纵轴表示调用栈深度，横轴宽度表示采样命中占比，重点找宽而平的“平顶山”。',
        keyPoints: [
          '宏观下钻路径：`uptime` → `dmesg -T` → `vmstat 1` → `mpstat -P ALL 1` → `pidstat 1` → `iostat -xz 1` → `sar -n DEV 1`。',
          'On-CPU 火焰图看热点函数（如序列化、正则回溯、GC、加解密）；Off-CPU 火焰图抓“不耗 CPU 但耗时很长”的锁等待、磁盘 IO 与网络阻塞。',
          '注意解释 NVMe 的 `%util`：现代 SSD 支持高并发多队列，即使 `%util` 接近 100% 仍可能有余量，更应盯紧 `await` 与 `r_await/w_await` 延迟曲线。',
        ],
        snippet: {
          label: '使用 perf 采样生成 CPU 热点火焰图（对生产开销极低）',
          code: `# 1. 以 99Hz 采样目标 PID 的调用栈，持续 30 秒（避免整数倍 100Hz 产生锁步误差）
perf record -F 99 -p <PID> -g -- sleep 30

# 2. 导出并折叠调用栈，生成交互式 SVG 火焰图
perf script > out.perf
./stackcollapse-perf.pl out.perf > out.folded
./flamegraph.pl out.folded > cpu_flame.svg`,
        },
      },
      {
        title: '文件系统底层（ext4 / XFS）、PageCache 与 NVMe IO 路径',
        badge: '存储原理',
        body: '数据库（MySQL InnoDB）与消息队列（Kafka）对 IO 模式的取舍截然不同：MySQL 常选 `O_DIRECT` 绕过 OS PageCache 避免双份缓存并自行管理 Buffer Pool；Kafka 则极度依赖顺序写与 PageCache + `sendfile` 零拷贝实现极高吞吐。',
        keyPoints: [
          'ext4 vs XFS：大文件高并发顺序写与 TB 级分区推荐 XFS（注意 XFS 不支持在线缩容！）；小文件通用系统盘 ext4 成熟稳妥。',
          '容器 OverlayFS 代价：高频小文件原地修改会触发 Copy-Up 把文件整份从 `lowerdir` 拷贝到 `upperdir`，日志/数据库目录必须挂载独立 Volume。',
          'SSD IO 调度器：NVMe SSD 建议设置为 `none` 或 `mq-deadline`，避免老式旋转磁盘调度器引入多余队列锁开销。',
        ],
      },
      {
        title: 'eBPF 内核动态编程与 XDP 线速网络加速',
        badge: '云原生新基建',
        body: 'eBPF 允许工程师把通过 Verifier 安全校验的字节码挂载到内核的 `kprobe`、`tracepoint`、`uprobe` 与网卡驱动 `XDP` 钩子上，无需重编译内核或重启业务进程即可完成零侵入观测、流量转发与安全阻断。',
        keyPoints: [
          'CO-RE（一次编译到处运行）结合内核 BTF 类型信息，彻底告别以往换个内核小版本就得装 gcc 重编内核模块的噩梦。',
          '一线高频工具：`execsnoop` 抓短命进程风暴、`biolatency` 看块设备延迟分布、`tcpdrop` 抓异常 RST/丢包内核堆栈。',
          'XDP 在 sk_buff 分配之前直接于网卡驱动层丢弃攻击包或做四层转发，吞吐比传统 iptables 高出数倍。',
        ],
        snippet: {
          label: '用 bpftrace 一行脚本统计全机慢 read 系统调用耗时直方图',
          code: `bpftrace -e '
  tracepoint:syscalls:sys_enter_read { @start[tid] = nsecs; }
  tracepoint:syscalls:sys_exit_read /@start[tid]/ {
    @read_us = hist((nsecs - @start[tid]) / 1000);
    delete(@start[tid]);
  }'`,
        },
      },
    ],
    architecture: {
      diagramId: 'os-kernel-hardware',
      title: 'Linux 用户态、内核子系统、eBPF 与硬件分层架构图',
      caption: '清晰展示系统调用穿透路径、eBPF 内核旁路观测点以及 NUMA/NVMe/NIC 物理拓扑边界。',
      flowNotes: [
        { step: '01 系统调用路径', detail: 'JVM/Python 业务进程通过 syscall 陷入内核态，经调度器、虚拟内存与 VFS/协议栈访问硬件资源，产生上下文切换开销。' },
        { step: '02 动态观测挂载', detail: 'bpftrace/libbpf 将安全验证后的探针挂接在 tracepoint 与 socket 上，将聚合结果写入 BPF Map 异步拉取至用户态。' },
        { step: '03 存储写回机制', detail: '普通写先落入 PageCache 成为脏页并由 pdflush 异步刷盘；O_DIRECT 或 fsync 则强制落入 NVMe 控制器保证掉电持久性。' },
        { step: '04 硬件拓扑边界', detail: '跨 NUMA 访问远端内存会显著拉高延迟；网卡软中断集中在单核时需开启 RSS/RPS 将流量打散至多核。' },
      ],
    },
    timeline: [
      { year: '1991', title: 'Linux 0.01 内核诞生', description: '类 UNIX 自由操作系统内核起步，逐步演进为支撑全球云服务器与超级计算的绝对底座。' },
      { year: '2007', title: 'CFS 调度器与 Cgroups 合入主线', description: '为多核公平调度与后来的 Docker/Kubernetes 容器资源隔离奠定核心基石。', milestoneTag: '容器基石' },
      { year: '2014', title: 'eBPF 框架合入 Linux 3.18', description: '突破经典 BPF 仅能过滤网络包的限制，开启安全可编程内核时代。', milestoneTag: '范式革命' },
      { year: '2019–2021', title: 'Cgroups v2、io_uring 与 CO-RE 成熟', description: '统一容器内存账本并暴露 PSI 指标；io_uring 大幅压低异步磁盘/网络 syscall 损耗。' },
      { year: '2023–2026', title: 'EEVDF 调度器与 eBPF 全面接管安全/可观测', description: 'Linux 6.6 引入 EEVDF 优化交互延迟；Cilium、Tetragon、Pyroscope 全面基于 eBPF 落地生产。', milestoneTag: '当下前沿' },
    ],
    comparison: {
      intro: '针对生产排障、文件系统与内核追踪三大常见选型，对比各自性能、开销与适用边界。',
      columns: ['工具 / 技术', '所属类别', '核心优势', '局限 / 风险', '最适用场景'],
      rows: [
        { option: 'ext4', category: '本地文件系统', pros: '极度稳定、小文件元数据操作快、支持在线扩容与离线缩容', cons: '超大单文件与高并发大目录扩展性略逊于 XFS', bestFor: '系统根分区、通用微服务日志盘、中小数据库' },
        { option: 'XFS', category: '本地文件系统', pros: 'TB 级高并发顺序写吞吐强、动态 inode 不会轻易耗尽', cons: '不支持在线或离线缩容，只能重建迁移', bestFor: 'Kafka/ClickHouse/大型 MySQL 数据盘、对象存储网关' },
        { option: 'perf / async-profiler', category: '采样剖析器', pros: '低开销生成 On-CPU/Wall-clock 火焰图，精确到函数行', cons: '需调试符号表（debuginfo）才能还原完整可读栈帧', bestFor: '定位高 CPU 热点、Java/Python 慢序列化或锁争用' },
        { option: 'bpftrace', category: '动态内核追踪', pros: '一行脚本快速验证内核事件、无需重启进程、可定制强', cons: '生产环境需留意 Verifier 限制与高频 tracepoint 开销', bestFor: '偶发丢包、慢 syscall、未知进程频繁 exec/kill 溯源' },
      ],
    },
    bestPractices: [
      {
        groupTitle: '新主机初始化与基线加固',
        items: [
          { title: '用 Ansible/Packer 固化统一 sysctl 与 limits 基线', detail: '杜绝手工改 `/etc/sysctl.conf` 导致机器漂移；所有关键参数附带变更理由与来源工单。', priority: '必做' },
          { title: 'K8s 节点与数据库主机关闭 Swap 与透明大页 (THP)', detail: '数据库与 Redis 开启 Transparent Huge Pages 会诱发延迟尖刺，建议设为 `never` 或 `madvise`。', priority: '必做' },
          { title: '独立挂载数据盘与容器 `/var/lib/containerd` 目录', detail: '防止业务日志爆盘拖死 SSH 与 systemd 核心控制进程。', priority: '必做' },
        ],
      },
      {
        groupTitle: '性能排查纪律',
        items: [
          { title: '优先开启 PSI（Pressure Stall Information）监控', detail: '通过 `/proc/pressure/{cpu,memory,io}` 直接度量任务因资源不足被真正阻塞的时间百分比，远比 Load Average 精准。', priority: '推荐' },
          { title: '在压测环境留存火焰图黄金基线', detail: '重大版本或升级 JDK/内核后做 Differential FlameGraph 差值火焰图对比，一眼看出回归函数。', priority: '进阶' },
        ],
      },
    ],
    metricsAndTriage: {
      intro: '线上主机级故障最核心的 5 组观测指标与第一响应动作速查表：',
      rows: [
        { metric: 'node_cpu_seconds_total{mode="steal"}', meaning: '宿主机被云虚拟化层抢占的 CPU 占比', healthyRange: '< 2%', alertThreshold: '> 5% 持续 5m', firstAction: '排查同物理宿主机吵闹邻居，联系云厂商迁移宿主机或升配独享实例' },
        { metric: 'node_pressure_io_waiting_seconds', meaning: 'Cgroups v2 / PSI IO 等待饱和度', healthyRange: '< 1%', alertThreshold: '> 10% 持续 5m', firstAction: '跑 `iostat -xz 1` 与 `iotop -o` 找出高刷盘进程与 `await` 飙高磁盘' },
        { metric: 'node_filesystem_files_free', meaning: '剩余可用 inode 数量占比', healthyRange: '> 20%', alertThreshold: '< 10%', firstAction: '用 `find` 按目录统计小文件数，清理过期 session/临时缓存文件' },
        { metric: 'TcpExtListenOverflows', meaning: 'TCP 全连接队列溢出丢包计数', healthyRange: '0/s', alertThreshold: '> 0 持续增加', firstAction: '对比 `somaxconn` 与应用 backlog，检查后端线程是否阻塞导致 accept 过慢' },
        { metric: 'node_vmstat_oom_kill', meaning: '内核 OOM Killer 触发杀进程次数', healthyRange: '0', alertThreshold: '≥ 1 立即告警', firstAction: '查 `dmesg -T | grep -i oom` 与 `/proc/meminfo`，核对内存泄漏或 Limit 过小' },
      ],
    },
    trends: [
      { horizon: '近期 1~2 年', title: 'eBPF + CO-RE 全面取代传统内核模块与 Agent', summary: '内核态无侵入采样与网络/安全一体栈成为标准，排障不再依赖往容器里塞 debug 工具。' },
      { horizon: '中期 2~3 年', title: 'io_uring 与异步零拷贝普及高性能中间件', summary: '新一代代理、数据库与存储引擎普遍利用 io_uring 削减系统调用切换开销，榨干 NVMe 百万 IOPS 潜能。' },
      { horizon: '中长期 3~5 年', title: '异构算力（GPU/CXL 内存池化）重塑内核调度', summary: 'Linux 内核将更深度感知 CXL 扩展内存与 GPU/PCIe 拓扑，统一管理 AI 训练推理与通用计算。' },
    ],
    related: [
      { targetId: 'container-runtime-isolation', title: '容器运行时与底层隔离技术', relation: '下游演进', reason: 'Namespace 与 Cgroups v2 直接构建在 Linux 内核之上。' },
      { targetId: 'modern-network-lb', title: '现代网络与负载均衡', relation: '横向协同', reason: 'TCP BBR、软中断与网卡多队列直接决定四七层网关转发上限。' },
      { targetId: 'observability-stack', title: '可观测性全栈 (Observability)', relation: '横向协同', reason: 'node_exporter、PSI 指标与持续火焰图剖析（Pyroscope）依赖内核暴露的数据。' },
    ],
    glossary: [
      { term: 'Load Average', fullName: '系统平均负载', definition: '过去 1/5/15 分钟内处于可运行（R）和不可中断睡眠（D）状态的平均任务数，包含磁盘 IO 等待进程。' },
      { term: 'PSI', fullName: 'Pressure Stall Information', definition: 'Linux 4.20+ 内核提供的资源争用度量接口，精确反映因 CPU/内存/IO 短缺导致的任务停顿比例。' },
      { term: 'PageCache', fullName: '页缓存', definition: '内核利用空闲物理内存缓存文件读写数据，显著加速热文件与顺序写（如 Kafka 零拷贝）。' },
      { term: 'softirq', fullName: '软中断', definition: '网卡收发包等高频异步事件被下半部机制推迟到软中断上下文处理，打满单核会导致整机网络抖动。' },
      { term: 'NUMA', fullName: '非统一内存访问架构', definition: '多路 CPU 各自挂载本地内存条，跨 Socket 访问远端内存会增加几十纳秒延迟并争抢互连总线。' },
      { term: 'inode', fullName: '索引节点', definition: '记录文件权限、大小、数据块指针的元数据结构；海量 1KB 小文件可能在磁盘空间剩余一半时先耗尽 inode。' },
      { term: 'O_DIRECT', fullName: '直接 IO', definition: '绕过 OS PageCache 在用户态缓冲区与磁盘间直接传输，常用于 InnoDB 等自管缓存池的数据库。' },
      { term: 'XDP', fullName: 'eXpress Data Path', definition: '挂接在网卡驱动接收路径的 eBPF 高速数据面，在内核分配 sk_buff 前即可线速丢包或转发。' },
    ],
    faq: [
      {
        question: '服务器 `free -h` 显示可用内存（available）只剩 5%，业务会不会马上 OOM？',
        symptom: '新手监控告警把 `free` 当成真实剩余内存，半夜频繁误报。',
        answer: '不要只看 `free`，Linux 会尽可能把空闲内存用来充当 `buff/cache`（PageCache）加速文件访问，并在应用真正需要内存时自动回收。只有当 `available`（含可回收缓存与 SReclaimable）逼近 0 时才会触发 OOM。',
        steps: [
          '监控与告警一律使用 `MemAvailable / MemTotal`（即 node_exporter 的 `node_memory_MemAvailable_bytes`）。',
          '若 `available` 与 `free` 同时极低且 `cached` 很小，重点排查进程 AnonPages 泄漏或 `Slab(SUnreclaim)` 内核对象膨胀。',
        ],
      },
      {
        question: '为什么执行 `rm -rf huge.log` 后，`df -h` 显示磁盘使用率依然是 100%？',
        symptom: '大文件明明删了，新请求仍报错 No space left on device。',
        answer: '在 Linux 中 `rm` 只是解除了目录项链接（unlink）；只要还有存活进程持有该文件的打开句柄（fd），内核就不会释放其磁盘数据块。',
        steps: [
          '运行 `lsof +L1` 找出仍占着 `(deleted)` 大文件的进程 PID 与句柄编号。',
          '在线无损释放：用 `> /proc/<PID>/fd/<FD>` 截断清空，或通知应用重新打开日志（`kill -USR1` / logrotate copytruncate）。',
        ],
      },
      {
        question: '网卡总流量才跑到千兆的 30%，但业务接口延迟已经大幅波动且出现丢包？',
        symptom: '`sar -n DEV` 带宽不高，但 `top` 中 `%si`（软中断）单个 CPU 核心跑满 100%。',
        answer: '常见于云虚拟机或老驱动仅启用了单队列网卡中断，或小包 PPS 过高导致所有网络软中断全砸在 CPU0 上，引发 RingBuffer 溢出丢包。',
        steps: [
          '查看 `/proc/interrupts` 确认网卡 IRQ 是否集中在单一核心。',
          '启用网卡多队列 RSS，运行 `irqbalance` 或手动绑定 `smp_affinity` 将软中断分散至多核；小包高并发场景评估开启 RPS。',
        ],
      },
      {
        question: '为什么说 `vm.overcommit_memory` 在 Redis 主机和普通 Web 机器上的建议不一样？',
        symptom: 'Redis 执行 BGSAVE / AOF rewrite 时偶发失败报错 `Cannot allocate memory`。',
        answer: 'Redis 持久化需要 `fork()` 子进程。默认 `overcommit_memory=0` 会做启发式内存校验，若宿主机已用 60% 内存就会保守拒绝 `fork()`，即便写时复制实际上并不会立刻翻倍消耗内存。',
        steps: [
          'Redis 专用机建议设置 `vm.overcommit_memory=1` 允许合理超分配，并预留 30%~40% 内存缓冲给 fork CoW。',
          '监控 `latest_fork_usec` 与主机内存水位，避免大内存实例在业务写高峰同时触发 rewrite。',
        ],
      },
    ],
    interviews: [
      { id: 'os-q1', level: '高频核心', question: 'Linux Load Average 飙高但 CPU 使用率只有 15%，可能是什么原因？你会如何一步步排查？', keyPoints: ['R 状态 vs D 状态', 'IO 阻塞', 'NFS 挂载卡死', '进程数排队'], answer: 'Linux 的 Load Average 统计的是处于可运行（R）和不可中断睡眠（D，通常在等待磁盘或网络存储返回）的平均任务数。因此 CPU 低而 Load 高，90% 是因为大量进程卡在 D 状态等待块设备 IO、僵死的 NFS/NAS 挂载点或内核锁。排查步骤：① `vmstat 1` 看 `r`、`b`（阻塞队列）与 `wa`（IO wait）；② `ps -eo stat,pid,cmd | awk "$1 ~ /D/"` 找出 D 状态进程；③ `iostat -xz 1` 看设备 `await` 与吞吐是否打满；④ 用 `cat /proc/<pid>/stack` 查看内核阻塞栈定位具体驱动或锁。' },
      { id: 'os-q2', level: '高频核心', question: '描述 TCP 三次握手时服务端内核涉及哪两个队列？溢出后分别有什么现象？', keyPoints: ['SYN 半连接队列', 'Accept 全连接队列', 'somaxconn', 'syncookies'], answer: '① **SYN 半连接队列（sync queue）**：存放收到 SYN 并回复 SYN+ACK 但尚未收到最后 ACK 的连接，长度受 `tcp_max_syn_backlog` 控制，遭受 SYN Flood 易打满（可开启 `tcp_syncookies` 应急防御）；② **Accept 全连接队列（accept queue）**：存放已完成三次握手等待应用调用 `accept()` 取走的连接，上限取 `min(somaxconn, listen backlog)`。溢出后可通过 `nstat` 看到 `ListenOverflows` 持续增长，默认直接丢弃客户端最后的 ACK 导致建连超时或 Reset。' },
      { id: 'os-q3', level: '高频核心', question: '解释 PageCache、Buffer 与 O_DIRECT 的区别，并说明为什么 MySQL 与 Kafka 的选择不同。', keyPoints: ['块元数据 vs 文件页', '双份缓存开销', 'sendfile 零拷贝'], answer: 'Buffer 缓存的是块设备裸扇区/元数据（如 superblock、inode），PageCache 缓存的是文件内容页。MySQL（InnoDB）选择 `O_DIRECT` 绕过 PageCache，因为它自带更懂数据库语义的 Buffer Pool（LRU/预读/刷盘算法），走 PageCache 反而会导致双份内存浪费和不可控脏页刷盘抖动；Kafka 则主要做顺序追加写和批量拉取消费，直接依赖 PageCache 配合 `sendfile` 系统调用实现“磁盘 → 内核页缓存 → 网卡”零拷贝，避免数据在用户态和内核态间反复拷贝。' },
      { id: 'os-q4', level: '资深进阶', question: '为什么很多老博客推荐设置 `tcp_tw_recycle=1` 来回收 TIME_WAIT，但现代生产环境严禁开启？', keyPoints: ['PAWS 时间戳校验', 'NAT 多终端共享 IP', 'Linux 4.12 移除'], answer: '`tcp_tw_recycle` 结合 `tcp_timestamps` 会按客户端源 IP 记录最后一次收到数据包的时间戳。在现代互联网中，大量手机或办公网用户通过 NAT 网关共享同一个公网 IP 访问服务端，不同终端的系统启动时间戳各不相同，较慢时间戳的新建 SYN 包会被服务端误判为过期回绕包直接静默丢弃，造成极难排查的间歇性连不上。Linux 4.12 已彻底移除了该参数。' },
      { id: 'os-q5', level: '资深进阶', question: '什么是 On-CPU 火焰图和 Off-CPU 火焰图？遇到接口慢但 CPU 只有 20% 应该抓哪一种？', keyPoints: ['采样 CPU 执行栈', '睡眠/等待阻塞栈', '宽度=占比'], answer: 'On-CPU 火焰图按固定频率（如 99Hz）采样正在占用 CPU 的调用栈，适合解决计算密集型瓶颈；Off-CPU 火焰图则在进程被切出 CPU 进入睡眠/阻塞及重新唤醒时记录时长与堆栈，适合解决“CPU 很低但接口慢”（锁等待、慢 SQL、上游 RPC 阻塞、磁盘 IO 等待）。火焰图横轴宽度代表耗时占比（不代表时间先后），纵轴是调用深度，重点盯住宽大平坦的顶部函数。' },
      { id: 'os-q6', level: '高频核心', question: 'Linux OOM Killer 触发时依据什么规则选择先杀哪个进程？', keyPoints: ['oom_score', 'oom_score_adj', '物理内存占比'], answer: '内核根据每个进程的综合得分 `oom_score`（核心参考物理内存及交换空间占比）加上管理员可调权重 `oom_score_adj`（范围 -1000 到 1000，设为 -1000 表示免疫 OOM）决定牺牲者。在 K8s 中，Guaranteed Pod 会被赋予较低的调整分（如 -997），BestEffort 则为 1000，从而保证核心系统守护进程和关键服务最后被杀。' },
      { id: 'os-q7', level: '资深进阶', question: '解释 eBPF 的核心工作机制及为什么它比传统内核模块（LKM）安全得多。', keyPoints: ['Verifier 校验器', '无死循环/越界', 'BPF Map', 'JIT 编译'], answer: '用户态编译的 eBPF 字节码加载进内核前必须经过严格的 **Verifier 静态校验**：验证不存在越界指针访问、未初始化读取、无限循环和栈溢出，保证绝对不会引发 Kernel Panic；通过后经 JIT 编译为原生机器码运行在特定安全钩子（kprobe/tracepoint/XDP/TC），并通过 BPF Map 与用户态异步交换结构化统计数据，因此既拥有接近原生内核的速度，又杜绝了传统 LKM 写错一行指针直接拖崩整机的风险。' },
      { id: 'os-q8', level: '高频核心', question: '简述进程、线程与协程在 Linux 调度视角下的主要区别。', keyPoints: ['独立地址空间', 'task_struct 轻量进程', '用户态协作切换'], answer: 'Linux 内核并没有严格的“线程”实体，线程是共享同一地址空间与文件描述符表的轻量级进程（均对应 `task_struct`），调度与上下文切换都需要陷入内核态保存寄存器并可能导致 CPU 缓存抖动。协程（如 Go goroutine、Python asyncio）由用户态运行时管理调度，切换无需陷入内核，栈空间按 KB 级弹性增长，因此单机轻松支撑数十万并发 IO 等待。' },
      { id: 'os-q9', level: '资深进阶', question: '遇到“磁盘显示只用了 60%，但业务写入报错 No space left on device”，有哪些可能原因？', keyPoints: ['inode 耗尽', '已删未释放句柄', '保留块 5%', '子挂载点掩盖'], answer: '高频原因有四类：① 大量小文件耗尽了 inode（用 `df -i` 确认）；② 大文件被 `rm` 但进程未关闭 fd 句柄（用 `lsof +L1` 确认）；③ ext4 默认保留 5% 空间给 root 进程防崩溃，非 root 应用写入在 95% 就会提前报错；④ 容器或挂载目录配额（Project Quota）达到上限。' },
      { id: 'os-q10', level: '架构专家', question: '多路 CPU 的 NUMA 架构对高并发数据库或 Redis 有哪些隐性性能杀手？', keyPoints: ['远端内存延迟', 'zone_reclaim_mode', '绑核 numactl'], answer: '当进程在一个 NUMA Node 上申请的内存跨界落到另一个 Node 时，每次内存读写都要经过 QPI/UPI 互连总线，延迟显著升高且带宽减半；更隐蔽的是如果开启了不当的本地内存回收策略，系统会在全机仍有大量空闲内存时突然触发激进回收卡死数据库（经典 MySQL Swap Insanity）。生产上应按需使用 `numactl --interleave=all`（数据库）或将关键实例严格绑核到单一 NUMA 节点（Redis/DPDK）。' },
    ],
  },

  // ==================== 02. 域名、SSL/TLS 证书与 CDN 实战 ====================
  {
    id: 'dns-tls-cdn',
    domainNumber: '02',
    category: 'network-dns-cdn',
    categoryLabel: '网络 / 域名 / CDN',
    title: '域名、SSL/TLS 证书与 CDN 实战',
    shortDesc: '贯通公网流量入口第一道防线：DNSSEC 与 Anycast 智能调度、ACME 短周期证书全自动续期、CDN 回源防击穿与边缘 WAF 治理。',
    keywords: ['DNSSEC', 'Anycast', 'TLS 1.3', 'ACME', 'Origin Shield'],
    stars: 5,
    isPublished: true,
    updatedAt: '2026-12 精编版',
    readingMinutes: 25,
    overview: {
      lead: '绝大多数用户感知到的“网站打不开、白屏、证书报错、海外访问巨慢”，根因并不在 Spring Boot 或 Kubernetes Pod 内部，而发生在请求抵达机房之前的公网边缘链路：DNS 解析污染或 TTL 配置失误、通配符证书漏续期、CDN 缓存键设计错误引发回源雪崩，或某地区 ISP 节点线路拥塞。',
      whySreMatters: [
        '爆炸半径极大：一次根域名解析错误或主域名证书过期，会在数分钟内让全站所有微服务（哪怕内部 SLO 100%）同时对外不可用。',
        '短周期证书已成必然趋势：行业正全面迈向 47 天甚至更短的 TLS 证书有效期，依赖人工工单申请与粘贴私钥必然导致生产事故。',
        '成本与性能的双重杠杆：将 CDN 缓存命中率从 85% 提升到 98%，意味着源站带宽与计算成本骤降 7 倍以上，且首屏 TTFB 显著降低。',
      ],
      painPoints: [
        { title: '解析生效慢与容灾僵死', desc: '平峰期 TTL 设得过长（如 86400s），一旦某机房或云厂商故障需要切流，用户端与 ISP 递归缓存仍长时间指向故障 IP。' },
        { title: '证书碎片化与遗漏到期', desc: '证书散落在多云 CDN、自建 Nginx、K8s Secret 与老旧负载均衡器上，换签时极易漏掉某个边缘节点或缺失中间证书链。' },
        { title: '缓存碎片化击穿源站', desc: '未忽略营销追踪 Query 参数（utm_*、随机时间戳）或携带无用 Cookie，导致 CDN 命中率暴跌，大促流量直接打穿源站数据库。' },
        { title: 'K8s 内网 DNS 延迟毛刺', desc: '默认 ndots:5 搜索域膨胀与 Linux conntrack UDP 竞态，造成微服务调用偶发精确 5 秒超时（容易被误判为代码卡顿）。' },
      ],
      productionRole: '在真实生产链路中，该层处于「用户终端 → 全球边缘网络 → 源站网关」的最前端，承担就近接入、加密卸载、DDoS/CC 抗攻击、静态资源卸载与跨地域容灾切流五大职责。',
    },
    principles: [
      {
        title: 'DNS 分层递归、Anycast 与 GSLB 切流原理',
        badge: '核心机制',
        body: 'DNS 并非点对点直连，而是由客户端 Stub、运营商/公共递归服务器、根域名 → 顶级域（TLD）→ 权威 DNS 组成的全球多级分布式缓存。为了防范单一权威托管商被 DDoS 打瘫，企业常采用双权威提供商同步解析记录，并搭配 Anycast BGP 让全球任意用户路由至最近的解析/边缘 PoP。',
        keyPoints: [
          'CNAME 扁平化：RFC 规范禁止在根域名（example.com）直接挂 CNAME，否则会吞掉 MX/TXT/NS 记录；云厂商通过 ALIAS / CNAME Flattening 规避。',
          'TTL 黄金权衡：静态入口建议 300~600s；需要分钟级容灾切流的域名设为 60~120s（警惕部分国内小运营商无视短 TTL 强行缓存）。',
          'Negative Caching（否定缓存）：NXDOMAIN 也会被缓存，时长取 SOA minimum 与自身 TTL 的较小值，误改记录后务必清理递归缓存。',
          'K8s CoreDNS 治理：将业务 Pod 的 ndots 从默认 5 调整为 2，可削减 60%+ 无效 A/AAAA 解析包。',
        ],
        snippet: {
          label: '常用一线排障命令组合（查看完整委派链路与各阶段耗时）',
          code: `# 1. 逐级追踪权威 NS 委派与 DNSSEC 签名链
dig +trace +dnssec api.example.com

# 2. 拆解 DNS / TCP / TLS 握手 / 首字节 TTFB 耗时
curl -sS -o /dev/null -w \\
  "dns=%{time_namelookup}s tcp=%{time_connect}s tls=%{time_appconnect}s ttfb=%{time_starttransfer}s total=%{time_total}s\\n" \\
  https://api.example.com/healthz`,
        },
      },
      {
        title: 'TLS 1.3 握手优化、PKI 信任链与 ACME 自动化',
        badge: '安全与延迟',
        body: 'TLS 1.3 精简了废弃弱加密套件，强制采用 ECDHE 实现前向安全性（PFS），并将标准握手压缩至 1-RTT。生产上签发与轮换应全面基于 ACME 协议自动化：HTTP-01 适合单域名公网服务，DNS-01 支持通配符证书（*.example.com）与内网私有域。',
        keyPoints: [
          '完整证书链原则：服务端必须返回「站点叶子证书 + 所有中间 CA 证书」拼接的 fullchain.pem，否则会导致 Android/Java 客户端直接报错 PKIX path building failed。',
          'OCSP Stapling：由服务端定时缓存签名后的吊销状态证明，在握手时捎带给客户端，消除跨国查 OCSP 的数百毫秒阻塞。',
          '防重放警示（0-RTT）：TLS 1.3 Early Data 存在重放风险，禁止对 POST 下单、扣款、鉴权变更类非幂等接口开启。',
        ],
        snippet: {
          label: '检查线上证书链完整性、SAN 扩展域名与真实过期时间',
          code: `openssl s_client -connect api.example.com:443 -servername api.example.com -showcerts </dev/null 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates -ext subjectAltName`,
        },
      },
      {
        title: 'CDN 缓存键设计、回源收敛与三大雪崩防护',
        badge: '性能与成本',
        body: '边缘缓存失效时，若数万并发同时直穿透源站即发生缓存击穿；必须依赖请求合并（Collapsed Forwarding）与二级回源盾（Origin Shield）把并发收敛为 1 次回源请求。',
        keyPoints: [
          'Cache-Control 精细分工：带内容哈希的 JS/CSS 设为 `public, max-age=31536000, immutable`；SPA 入口 `index.html` 必须设为 `no-cache`。',
          'stale-while-revalidate：缓存刚过期时先毫秒级返回旧副本，同时后台异步回源刷新，消除长尾毛刺。',
          '源站防绕过：源站仅放行 CDN 回源 IP 段并校验自定义回源密钥头或双向 mTLS，防止黑客直打源站绕过 WAF。',
        ],
      },
    ],
    architecture: {
      diagramId: 'dns-tls-cdn',
      title: 'HTTPS 全链路：DNS 解析 → 边缘 CDN/WAF → 证书自动化 → 源站网关',
      caption: '清晰拆分「解析平面」「HTTPS 数据面」「证书自动化控制面」三层，确保流量就近接入且证书全自动闭环轮换。',
      flowNotes: [
        { step: '01 解析路由', detail: '客户端经递归 DNS 查询双活权威 DNS（校验 DNSSEC/CAA）结合 GSLB 返回最近且健康的边缘 PoP IP。' },
        { step: '02 边缘卸载', detail: '边缘 PoP 完成 TLS 1.3 / HTTP/3 握手卸载、DDoS 清洗与 WAF 检测；命中缓存直接毫秒级返回。' },
        { step: '03 回源防护', detail: 'Cache Miss 时经请求合并与 Origin Shield 二级汇聚，通过长连接池转发至源站网关。' },
        { step: '04 证书闭环', detail: 'cert-manager 通过 ACME DNS-01 自动续签通配符证书并推送热更新，blackbox_exporter 独立拨测剩余天数。' },
      ],
    },
    timeline: [
      { year: '1983', title: 'DNS 协议诞生（RFC 882/883 → RFC 1035）', description: '替代集中式 HOSTS.TXT，建立层级分布式域名解析体系。' },
      { year: '1998', title: '商业 CDN 兴起（Akamai 成立）', description: '通过全球边缘 PoP 缓存静态内容，解决早期跨洋传输拥塞。' },
      { year: '2014–2016', title: 'Let’s Encrypt 与 ACME 自动化普及', description: '免费自动化 90 天证书打破手工续签格局，推动全网 HTTPS 普及。', milestoneTag: '关键拐点' },
      { year: '2018', title: 'TLS 1.3（RFC 8446）正式定稿', description: '握手延迟腰斩至 1-RTT，强制前向安全性。' },
      { year: '2022', title: 'HTTP/3（QUIC / RFC 9114）标准化', description: '基于 UDP 彻底解决 TCP 队头阻塞并支持连接迁移。' },
      { year: '2025–2026', title: '短周期证书加速（向 47 天演进）与后量子 TLS', description: '引入混合后量子密钥交换（X25519MLKEM768），手工运维彻底退场。', milestoneTag: '当下前沿' },
    ],
    comparison: {
      intro: '公网入口组件应结合业务覆盖地域（国内备案/出海全球）、DDoS 防护强度与成本预算务实选型。',
      columns: ['方案 / 工具', '核心定位', '核心优势', '主要局限 / 坑点', '最适用场景'],
      rows: [
        { option: 'Cloudflare', category: '全球边缘 CDN / DNS / WAF', pros: '全球 Anycast 极密、解析极速、内置强 DDoS 防护与 Workers', cons: '中国大陆无标准节点，高级 WAF/回源盾需付费', bestFor: '出海业务、SaaS、API 防护' },
        { option: '阿里云 / 腾讯云 CDN', category: '国内合规边缘加速', pros: '三大运营商下沉 PoP 极密、延迟低、备案支持完善', cons: '多云证书统一编排需自研或接 cert-manager', bestFor: '面向中国大陆用户的电商、音视频' },
        { option: 'AWS CloudFront + Route 53', category: '云原生深度集成入口', pros: '与 S3/ALB/ACM 免费自动续签打通，IaC 生态成熟', cons: '高流量出网单价需配合储蓄计划议价', bestFor: '核心负载运行在 AWS 的全球业务' },
        { option: 'CoreDNS + cert-manager', category: '自建 / K8s 原生组件', pros: '开源可控、支持声明式 GitOps 与内网 Split-DNS', cons: '不能替代公网大带宽抗 DDoS 与全球 PoP', bestFor: 'K8s 内网解析与自动化证书底座' },
      ],
    },
    bestPractices: [
      {
        groupTitle: '域名与证书防事故基线',
        items: [
          { title: '核心主域名启用 CAA 记录与双权威 DNS 托管', detail: '防止误签伪证书与单家 DNS 服务商遭遇 DDoS 全站失联。', priority: '必做' },
          { title: '按证书剩余 1/3 生命周期动态触发自动续期与告警', detail: '适应 90 天 → 47 天短周期演进，杜绝写死“提前 30 天续期”。', priority: '必做' },
          { title: 'WAF 新规则一律先跑 Log-only（仅观测）灰度一周', detail: '防止正则规则误杀正常下单或支付回调请求。', priority: '推荐' },
        ],
      },
      {
        groupTitle: 'CDN 性能与安全加固',
        items: [
          { title: '静态哈希资源长缓存 + SPA index.html 禁用强缓存', detail: '且对象存储保留最近 3~5 个历史版本 chunk，消除发版白屏。', priority: '必做' },
          { title: '源站安全组仅放行 CDN 官方回源段并校验秘密头/mTLS', detail: '彻底杜绝攻击者获取真实 IP 后绕过 WAF 直打源站。', priority: '必做' },
        ],
      },
    ],
    metricsAndTriage: {
      intro: '公网入口与边缘链路必配的 5 个黄金监控指标：',
      rows: [
        { metric: 'probe_ssl_earliest_cert_expiry', meaning: '黑盒拨测真实端口证书剩余到期时间', healthyRange: '> 30 天', alertThreshold: '< 15 天 Warn / < 7 天 P1', firstAction: '排查 cert-manager Challenge 日志与 CDN 证书同步任务是否失败' },
        { metric: 'cdn_cache_hit_ratio', meaning: '边缘节点请求缓存命中率', healthyRange: '静态 ≥ 95%', alertThreshold: '骤降 > 10% 或 < 80%', firstAction: '抽样分析回源日志 Top URL，排查新增随机 Query 或 Cookie 碎片化' },
        { metric: 'origin_5xx_rate', meaning: 'CDN 回源源站返回 5xx 错误比例', healthyRange: '< 0.05%', alertThreshold: '> 0.5% 持续 2m', firstAction: '立即区分 502/504（源站网关 Keepalive/超时）还是 500（应用异常）' },
        { metric: 'probe_dns_lookup_time_seconds', meaning: '外部拨测域名解析耗时', healthyRange: '< 50ms', alertThreshold: '> 200ms 持续 3m', firstAction: '检查权威托管商状态与特定省份 ISP 链路是否波动' },
        { metric: 'coredns_dns_requests_total{rcode="SERVFAIL"}', meaning: 'K8s 内部 DNS 解析失败率', healthyRange: '< 0.01%', alertThreshold: '> 1% 持续 2m', firstAction: '检查 CoreDNS 副本 CPU 限流、上游 VPC DNS 限速与 conntrack 表满' },
      ],
    },
    trends: [
      { horizon: '近期 1~2 年', title: '47 天短周期证书全面落地无人值守', summary: '手工工单续期彻底淘汰，统一收口到 ACME + KMS + 黑盒双路拨测。' },
      { horizon: '中期 2~3 年', title: '边缘计算（Workers）承接鉴权与 AI 响应缓存', summary: 'JWT 校验、Bot 识别与语义缓存前移至全球 PoP 节点执行。' },
      { horizon: '中长期 3~5 年', title: 'HTTP/3、DoH/DoT 加密解析与后量子 TLS', summary: '弱网移动体验和隐私合规推动明文 DNS/53 逐步退场，边缘率先部署后量子混合加密。' },
    ],
    related: [
      { targetId: 'modern-network-lb', title: '现代网络与负载均衡', relation: '下游演进', reason: 'CDN 回源流量直接进入源站 LVS/HAProxy/Nginx/Envoy 四七层转发体系。' },
      { targetId: 'k8s-core-architecture', title: 'Kubernetes 核心架构与深度调优', relation: '下游演进', reason: 'cert-manager、CoreDNS 与 Gateway API 深度运行在 Kubernetes 之上。' },
      { targetId: 'security-devsecops', title: '安全、合规与 DevSecOps', relation: '横向协同', reason: 'WAF、mTLS 零信任身份与私钥 KMS 同属安全治理防线。' },
    ],
    glossary: [
      { term: 'Anycast', fullName: '任播路由', definition: '多个 PoP 广播同一 IP，由 BGP 自动将用户路由至拓扑最近健康节点，兼具就近接入与抗 DDoS 能力。' },
      { term: 'DNSSEC', fullName: 'DNS Security Extensions', definition: '通过数字签名链防 DNS 缓存投毒与篡改（不加密查询内容）。' },
      { term: 'CAA', fullName: 'CA 授权记录', definition: '在 DNS 中声明仅允许白名单 CA 签发本域名证书，防越权盗签。' },
      { term: 'ACME', fullName: '自动证书管理环境协议', definition: 'RFC 8555 标准协议，经 HTTP-01 或 DNS-01 自动校验并续签 TLS 证书。' },
      { term: 'OCSP Stapling', fullName: '吊销状态装订', definition: '服务端缓存吊销签名并在握手时捎带返回，省去客户端查 CA 的跨国延迟。' },
      { term: 'Origin Shield', fullName: '二级回源盾', definition: '在边缘 PoP 与源站间增加集中汇聚缓存层，防止百路 PoP 并发回源击穿源站。' },
      { term: 'Split-DNS', fullName: '内外网分流解析', definition: '同一域名外网返公网 CDN IP、内网返 VPC 私网 IP，省去公网绕行费用与延迟。' },
      { term: 'ndots:5', fullName: '搜索域解析阈值', definition: '点号少于 5 时先遍历 search 后缀，容易造成 K8s 外部短域名解析放大。' },
    ],
    faq: [
      {
        question: '续期证书后浏览器正常，但 Android App 或 Java 服务报 PKIX path building failed？',
        symptom: '桌面端绿锁正常，移动端/Java HttpClient 握手失败。',
        answer: '服务端漏配中间 CA 证书（Intermediate CA），桌面浏览器靠缓存侥幸补全，严格校验的客户端直接拒连。',
        steps: ['运行 `openssl s_client -connect 域名:443 -servername 域名` 检查 Verify return code。', '将叶子证书与中间 CA 按顺序拼成完整 `fullchain.pem` 后 reload。'],
      },
      {
        question: '大促时 CDN 命中率从 97% 暴跌至 75%，源站瞬间被压垮？',
        symptom: '边缘总带宽波动不大，但回源 QPS 和源站 5xx 暴增。',
        answer: '营销链接带入随机 Query 参数或无用 Cookie，使每个请求生成独立 Cache Key 击穿源站。',
        steps: ['分析回源日志 Top URL 识别冗余参数。', '紧急配置参数白名单忽略 + 开启请求合并与 Origin Shield。'],
      },
      {
        question: 'K8s 内请求外部域名偶发精确 5 秒超时？',
        symptom: 'P50 正常仅 20ms，但隔几分钟冒出一条 5020ms 超时。',
        answer: '并发发送 A 与 AAAA 查询共享源端口引发 Linux conntrack UDP 竞争丢包，触发 glibc 5s 重传等待。',
        steps: ['在 Pod dnsConfig 增加 `single-request-reopen` 与 `ndots: "2"`。', '部署 NodeLocal DNSCache 改走 TCP 直连。'],
      },
    ],
    interviews: [
      { id: 'dns-q1', level: '高频核心', question: '输入 https://www.example.com 到首屏渲染，边缘链路依次经历了哪些关键步骤？', keyPoints: ['DNS 缓存', 'TCP/QUIC', 'TLS 1.3 1-RTT', 'CDN 命中/回源'], answer: '依次经本地/递归/权威 DNS（校验 DNSSEC/GSLB）拿到边缘 PoP IP → 建连 TCP（或 QUIC）→ TLS 1.3 1-RTT 握手校验完整证书链 → WAF 检测并查缓存（HIT 返回 / MISS 经 Origin Shield 回源 L4/L7 网关）→ 浏览器渲染。' },
      { id: 'dns-q2', level: '高频核心', question: '为什么根域名（Apex）不能直接挂 CNAME？生产上怎么解决？', keyPoints: ['排他性', 'SOA/NS/MX', 'ALIAS / CNAME Flattening'], answer: 'RFC 规定 CNAME 具排他性，不能与 SOA/NS/MX 共存；生产需使用支持 ALIAS/ANAME 或 CNAME Flattening 的权威 DNS 在底层动态返回 A/AAAA。' },
      { id: 'dns-q3', level: '资深进阶', question: 'TLS 1.3 相比 1.2 有哪些核心改进？为何 0-RTT 不能用于下单接口？', keyPoints: ['1-RTT', '强制 PFS', '0-RTT 重放攻击'], answer: '砍掉弱算法与静态 RSA，强制 ECDHE 前向安全，首包带 key_share 实现 1-RTT；0-RTT 缺乏服务端新随机数防重放，截获重发会导致重复下单扣款。' },
      { id: 'dns-q4', level: '高频核心', question: '如何防止黑客查到源站真实 IP 后绕过 CDN/WAF 直打源站？', keyPoints: ['回源 IP 白名单', '自定义秘密头/mTLS', '更换 IP'], answer: '源站安全组仅放行 CDN 官方回源段，网关强校验双向 mTLS（Authenticated Origin Pulls）或秘密 Header，并在变更窗更换已泄露源站公网 IP。' },
      { id: 'dns-q5', level: '资深进阶', question: 'DNSSEC 能不能加密用户访问的域名隐私？', keyPoints: ['防篡改不加密', 'DoH/DoT'], answer: '不能。DNSSEC 只靠非对称签名防投毒篡改，报文仍是明文；隐藏查询内容需要依靠 DoH（HTTPS）或 DoT（TLS）。' },
      { id: 'dns-q6', level: '架构专家', question: '如何协同使用 Request Coalescing 与 Origin Shield 防御热点突发？', keyPoints: ['单 PoP 合并', '全局二次汇聚'], answer: '单 PoP 内请求合并把同节点 5000 并发压成 1 次回源；Origin Shield 在全球上百个 PoP 与源站间再汇聚一次，彻底保住源站。' },
      { id: 'dns-q7', level: '高频核心', question: '设计数百个域名的零人工干预证书轮换体系应包含哪些闭环？', keyPoints: ['ACME DNS-01', '通配符收敛', 'API 分发', '黑盒拨测'], answer: '收敛通配符证书 → cert-manager DNS-01 自动签发（剩余 1/3 周期续期）→ 私钥存 KMS 并 API 同步 CDN/LB 热加载 → 独立 blackbox_exporter 拨测 15/7 天分级告警。' },
      { id: 'dns-q8', level: '架构专家', question: '两地三中心切流时，Anycast 与 GSLB（智能 DNS）各自优缺点是什么？', keyPoints: ['BGP 秒级收敛', 'DNS TTL 滞后', '调度粒度'], answer: 'Anycast 秒级收敛且抗 DDoS 强但精细按运营商分流弱；GSLB 策略灵活但受 TTL 缓存影响存在分钟级滞后。最佳实践是外层边缘用 Anycast、业务中心切流用 GSLB + 主动健康剔除。' },
    ],
  },

  // ==================== 03. 现代网络与负载均衡 ====================
  {
    id: 'modern-network-lb',
    domainNumber: '03',
    category: 'network-dns-cdn',
    categoryLabel: '网络 / 域名 / CDN',
    title: '现代网络与负载均衡',
    shortDesc: 'TCP/IP 拥塞控制与抓包定位、LVS/HAProxy/Nginx/Envoy 四七层协同架构、Keepalive 502 防护与多云 VPC CIDR 规划。',
    keywords: ['TCP BBR', 'LVS DR', 'Envoy', 'Keepalive', 'VPC/BGP'],
    stars: 5,
    isPublished: true,
    updatedAt: '2026-12 精编版',
    readingMinutes: 22,
    overview: {
      lead: '穿透边缘 CDN 后，高并发流量进入机房与云上 VPC 的核心转发底座：四层负载均衡扛百万级并发吞吐，七层代理完成 TLS 卸载、动态路由、熔断灰度与长连接池复用。这一层任何一个超时参数错配或 MTU 黑洞，都会被放大为全站随机 502 与跨区账单暴涨。',
      whySreMatters: [
        '根治间歇性 502 / Connection Reset：生产中绝大多数莫名其妙的 502 源于上下游 Keepalive 空闲超时大小倒挂，与代码 Bug 无关。',
        '弱网与跨洋性能倍增：将拥塞控制从传统丢包驱动的 Cubic 切换为带宽/RTT 模型驱动的 TCP BBR，跨洋传输吞吐往往提升数倍。',
        '跨云/专线互联前提：如果早期各团队随便拍脑袋建 VPC（全用 `10.0.0.0/16`），未来打通混合云或并购融合时将面临灾难性网段冲突。',
      ],
      painPoints: [
        { title: 'Keepalive 超时倒挂引发 502', desc: '上游 LB 保持 65s 空闲连接，下游 Tomcat/Nginx 60s 就主动发 FIN 关闭，恰逢上游复用同一连接发请求即报 502。' },
        { title: '源站真实 IP 丢失', desc: '多层代理未正确透传 `X-Forwarded-For` 或 Proxy Protocol，导致风控限流把网关 IP 误封成恶意刷子。' },
        { title: 'PMTU 黑洞大包超时', desc: '小包 ping/健康检查全通，但 POST 上传大 JSON 或 TLS 握手 Certificate 报文因隧道封装超 MTU（1500）被静默丢弃。' },
        { title: 'VPC CIDR 网段重叠', desc: '测试/生产/海外云区网段撞车，导致专线 BGP 路由冲突无法直连。' },
      ],
      productionRole: '承接公网回源与内网东西向 RPC 转发，是连接基础设施网络（BGP/VPC/专线）与应用层微服务（Gateway/Pod）的中枢管道。',
    },
    principles: [
      {
        title: 'TCP 拥塞控制（Cubic vs BBR）与抓包核心判据',
        badge: '传输层深度',
        body: '传统 Cubic 算法只要看到偶发丢包就认定网络拥塞并直接把发送窗口砍半，在高延迟跨洋或移动弱网上吞吐极低；Google BBR 则主动持续测量真实瓶颈带宽与最小 RTT，在轻度丢包下依然保持高管道利用率。',
        keyPoints: [
          'Wireshark / tcpdump 经典异常指纹：`TCP ZeroWindow` 表示接收方应用读得太慢缓冲区已满；`Dup ACK / Fast Retransmit` 表示中间链路丢包；`RST` 表示端口未监听或防火墙拦截。',
          '对齐 Keepalive 铁律：永远保证 **上游客户端/LB 的空闲连接超时 < 下游服务端的 keepalive_timeout**（例如 Upstream 设 55s，Nginx/Tomcat 设 65s）。',
        ],
        snippet: {
          label: '开启 TCP BBR 与一线抓包定位 502 / RST 常用指令',
          code: `# 1. 开启 BBR 拥塞控制（Linux 4.9+）
sysctl -w net.core.default_qdisc=fq
sysctl -w net.ipv4.tcp_congestion_control=bbr

# 2. 抓取指定端口的 TCP RST 或 SYN 包，定位哪一侧主动断开连接
tcpdump -i any -nn 'tcp port 8080 and (tcp[tcpflags] & (tcp-rst|tcp-fin) != 0)' -c 50`,
        },
      },
      {
        title: '四层（LVS/NLB）与七层（Nginx/HAProxy/Envoy）协同架构',
        badge: '高可用转发',
        body: '四层负载均衡工作在传输层（TCP/UDP），仅修改 IP/MAC/端口转发数据包，无需终止 TLS 与解析 HTTP 报文，单机轻松支撑百万级并发；七层代理需要完整解包应用层协议以执行 URL 路由、JWT 鉴权、Header 灰度和重试，CPU 开销更高但业务语义极强。',
        keyPoints: [
          'LVS 三种模式对比：DR（三角路由，回包不经 LVS 吞吐最强，但要求同二层网段与 RS 配 lo VIP）；NAT（简单易懂但回包易成瓶颈）；FullNAT（支持跨网段，云厂商 SLB 常用）。',
          'Envoy 成为云原生事实标准：支持 xDS 动态热更新（无需 reload 进程）、熔断、异常实例驱逐（Outlier Detection）与原生 OpenTelemetry 追踪。',
        ],
      },
      {
        title: '多云/混合云 VPC 网段规划与 NAT 出口治理',
        badge: '架构规范',
        body: '在大中型企业中，跨机房专线（Direct Connect / ExpressRoute / 高速通道）与多云互联是常态。前期预留不重叠的地址空间与集中式 Egress NAT，可省去后期无数推倒重来的网络割接痛苦。',
        keyPoints: [
          'RFC1918 私网预留建议：按「云厂商/环境/Region」切分大块 `/16`，K8s Pod CIDR 与 Node Subnet 提前分离规划。',
          '警惕 NAT Gateway 带宽与按 GB 流量费：S3/OSS 对象存储、容器镜像仓库等大流量访问务必配置 VPC Endpoint（PrivateLink）走私网免费通道。',
        ],
      },
    ],
    architecture: {
      diagramId: 'modern-network-lb',
      title: '现代网络：BGP Anycast → 四层 LVS/NLB → 七层 Envoy/Nginx → 多可用区后端',
      caption: '四层承担抗突发高吞吐与 ECMP 分流，七层负责 TLS 卸载、动态路由与长连接池保活。',
      flowNotes: [
        { step: '01 ECMP 多路分发', detail: '上游路由器通过 BGP 等成本多路径把流量均匀分散到多台 LVS/NLB 节点，消除单机带宽瓶颈。' },
        { step: '02 七层卸载与路由', detail: 'Envoy/Nginx 终止 TLS 1.3，根据 Path/Header/Cookie 执行灰度权重分流与限流。' },
        { step: '03 平滑下线保护', detail: '健康探测剔除故障节点并留出 Connection Draining 窗口，存量长连接处理完再关闭。' },
        { step: '04 跨区专线互联', detail: '通过无冲突 CIDR 的 BGP 专线打通多云与本地 IDC，同 AZ 优先就近访问压降跨区费用。' },
      ],
    },
    timeline: [
      { year: '1998', title: 'LVS（Linux Virtual Server）开源', description: '章文嵩主导开发的内核态四层负载均衡，支撑早期互联网海量并发。' },
      { year: '2004–2006', title: 'Nginx 与 HAProxy 奠定七层代理双雄', description: '基于 epoll 事件驱动模型彻底取代 Apache prefork 高内存阻塞模式。', milestoneTag: '并发革命' },
      { year: '2016', title: 'Google 发布 TCP BBR 与 Lyft 开源 Envoy', description: '重新定义广域网拥塞控制与云原生动态配置代理（xDS）标准。', milestoneTag: '现代底座' },
      { year: '2022–2026', title: 'Gateway API 统一规范与 eBPF 四层转发', description: 'Cilium/Katran 用 XDP 加速四层 LB，Gateway API 取代碎片化 Ingress 注解。', milestoneTag: '当下前沿' },
    ],
    comparison: {
      intro: '四七层负载均衡常见主流组件横向对比：',
      columns: ['组件', '转发层级', '核心优势', '主要短板', '适用场景'],
      rows: [
        { option: 'LVS (IPVS)', category: '四层内核态', pros: '极低开销、DR 模式单机吞吐极强、稳定二十年', cons: '无 HTTP 语义、排障需懂 ARP 抑制与内核路由', bestFor: 'IDC 入口集群、高吞吐四层入口' },
        { option: 'HAProxy', category: '四/七层', pros: '健康检查与排队限流机制极其精细、统计页直观', cons: '动态配置生态不如 Envoy/APISIX 灵活', bestFor: '数据库读写分离代理、金融级稳健接入' },
        { option: 'Nginx / OpenResty', category: '七层', pros: '静态托管与反向代理普及度最高、Lua 扩展极强', cons: '原生配置热更新靠 reload，长连接场景需谨慎', bestFor: 'SPA 托管、传统 Web 网关与缓存' },
        { option: 'Envoy / APISIX', category: '云原生七层', pros: 'API 全动态热更新、原生 mTLS/OTel/熔断/金丝雀', cons: '架构组件略重，需配合控制面维护', bestFor: 'K8s Gateway API、微服务 API 网关、Service Mesh' },
      ],
    },
    bestPractices: [
      {
        groupTitle: '消除线上 502 与连接抖动',
        items: [
          { title: '严格遵守上游空闲超时 < 下游 Keepalive 超时', detail: '逐跳排查 CDN → 云 LB → Nginx/Envoy → Tomcat/Gunicorn 四层超时对齐。', priority: '必做' },
          { title: '打开 Proxy Protocol 或校验可信代理头链', detail: '确保后端拿到真实客户端 IP 同时防客户端伪造 `X-Forwarded-For`。', priority: '必做' },
        ],
      },
      {
        groupTitle: 'VPC 与流量成本控制',
        items: [
          { title: '所有对象存储与镜像仓流量走 VPC Endpoint 私网通道', detail: '避免拉取数 GB 镜像白交高额 NAT Gateway 出网流量费。', priority: '推荐' },
          { title: '启用 BBR 提升跨城专线/海外链路吞吐', detail: '先在小流量集群 AB 验证 RTT 与重传率再全量推广。', priority: '进阶' },
        ],
      },
    ],
    metricsAndTriage: {
      intro: '网络与负载均衡关键排查指标：',
      rows: [
        { metric: 'nginx_http_requests_total{status="502"}', meaning: '上游网关返回 502 数量', healthyRange: '0/s', alertThreshold: '> 0.1% 持续 1m', firstAction: '查 error.log 是 `upstream prematurely closed`（Keepalive）还是 `connection refused`（挂掉）' },
        { metric: 'tcp_retrans_rate', meaning: 'TCP 数据包重传比例', healthyRange: '< 0.2%', alertThreshold: '> 1% 持续 3m', firstAction: '结合 `mtr` 与 `ethtool -S` 判断物理丢包、拥塞还是软中断打满' },
        { metric: 'conntrack_entries_ratio', meaning: '内核连接追踪表使用率', healthyRange: '< 60%', alertThreshold: '> 80%', firstAction: '调大 `nf_conntrack_max` 并同步加大 hashsize，检查短连接泄漏' },
        { metric: 'nat_port_allocation_errors', meaning: 'NAT 网关 SNAT 端口耗尽错误', healthyRange: '0', alertThreshold: '≥ 1 立即告警', firstAction: '扩充公网 EIP 池或改造应用开启长连接复用' },
      ],
    },
    trends: [
      { horizon: '近期 1~2 年', title: 'Gateway API 成为 K8s 南北向标准入口', summary: '按角色分离运维基础设施与开发路由规则，逐步淘汰冗长 Ingress Annotation。' },
      { horizon: '中期 2~3 年', title: 'eBPF/XDP 加速 L4 转发与无 Sidecar 代理', summary: '减少跨协议栈内存拷贝，把微秒级转发带入普通云服务器。' },
      { horizon: '中长期 3~5 年', title: 'RDMA/RoCEv2 普及支撑跨机 AI 推理通信', summary: '传统以太网向无损低延迟网络演进，成为多机大模型必备底座。' },
    ],
    related: [
      { targetId: 'dns-tls-cdn', title: '域名、SSL/TLS 证书与 CDN 实战', relation: '上游依赖', reason: '公网流量先过 DNS/CDN 再进入源站四七层网关。' },
      { targetId: 'ha-dr-chaos', title: '高可用、容灾与混沌工程', relation: '下游演进', reason: '限流熔断、多活切流与服务网格直接构建在 Envoy 代理之上。' },
    ],
    glossary: [
      { term: 'BBR', fullName: 'Bottleneck Bandwidth and RTT', definition: 'Google 提出的 TCP 拥塞控制算法，通过实时测量带宽与 RTT 避免传统丢包误降速。' },
      { term: 'ECMP', fullName: '等价多路径路由', definition: '当到达同一目的地存在多条同开销路径时，路由器按五元组哈希分担流量实现横向扩展。' },
      { term: 'DR 模式', fullName: 'LVS Direct Routing', definition: 'LVS 仅改写目标 MAC 地址把包发给后端，后端直接把响应包回给客户端，绕开 LVS 回程瓶颈。' },
      { term: 'PMTU 黑洞', fullName: '路径最大传输单元丢失', definition: '中间设备禁用了 ICMP Fragmentation Needed 报文，导致超长包被静默丢弃且连接卡死。' },
      { term: 'SNAT 端口耗尽', fullName: '源地址转换端口枯竭', definition: '单公网 IP 到同一目标最多约 6.5 万并发短连接，耗尽后新出向请求直接建连失败。' },
      { term: 'Connection Draining', fullName: '优雅排空连接', definition: '实例下线时停止分发新请求，等待存量在途请求完成或超时后再断开连接。' },
    ],
    faq: [
      {
        question: '为什么小包 curl 正常，但上传稍大文件或 TLS 握手直接卡死超时？',
        symptom: 'ping 通、简单健康检查全绿，稍大请求直接挂起。',
        answer: '典型的 PMTU（路径最大传输单元）黑洞：走了 VXLAN/IPSec/GRE 隧道导致实际可用 MTU 小于 1500，而防火墙误封了 ICMP Type 3 Code 4 协商包。',
        steps: ['使用 `ping -M do -s 1472 <目标>` 逐级二分探测真实最大不分片字节数。', '在网关/隧道口配置 `TCPMSS clamping` 自动修正握手 MSS 大小。'],
      },
      {
        question: '后端明明还有 CPU 余量，Nginx 却周期性出现 `upstream prematurely closed connection` 502？',
        symptom: '低峰期反而比高峰期更容易出现零星 502。',
        answer: '低峰期连接容易变成空闲长连接，恰逢后端服务达到 keepalive_timeout 发起挥手瞬间被 Nginx 再次复用。',
        steps: ['将 Nginx/LB 的 `keepalive_timeout` 调得比后端小至少 5~10 秒。', '开启合理的幂等 GET `proxy_next_upstream` 安全重试。'],
      },
    ],
    interviews: [
      { id: 'net-q1', level: '高频核心', question: '解释四层负载均衡与七层负载均衡的核心区别及各自的适用场景。', keyPoints: ['传输层 vs 应用层', 'TLS 卸载', '吞吐与灵活性'], answer: '四层（LVS/NLB）仅基于 IP+端口转发，不解包 HTTP、不终止 TLS，转发吞吐极高且开销极低；七层（Nginx/Envoy/ALB）完整终止连接并解析 HTTP/gRPC，可基于 URL/Header/Cookie 灰度路由、注入鉴权与限流。生产通常“外层四层扛大流量 + 内层七层做精细路由”。' },
      { id: 'net-q2', level: '高频核心', question: '什么是 TCP 队头阻塞（Head-of-Line Blocking）？HTTP/2 和 HTTP/3 分别如何应对？', keyPoints: ['字节流有序', '多路复用', 'QUIC 独立流'], answer: 'TCP 要求内核按严格字节序递交应用层，一旦中间丢 1 个包，后续已到达的数据都得在接收缓冲区干等重传。HTTP/2 虽在应用层多路复用但仍共用一条 TCP，依然受 TCP 队头阻塞影响；HTTP/3 基于 QUIC (UDP) 在协议层实现各 Stream 独立重传，彻底根除了跨流队头阻塞。' },
      { id: 'net-q3', level: '资深进阶', question: '线上出现大量偶发 502，如何快速分辨是 Nginx、Keepalive 倒挂还是后端应用崩溃？', keyPoints: ['查 error.log', 'tcpdump 看 RST/FIN', '对照超时配置'], answer: '先看网关 error.log：若为 `connection refused` 说明后端端口未监听/崩溃重启；若为 `upstream timed out` 说明后端处理慢超过 read_timeout；若为 `upstream prematurely closed connection` 且集中于低峰期，重点核查上游空闲超时是否大于后端 keepalive_timeout，配合 tcpdump 确认由哪一侧先发 FIN/RST。' },
      { id: 'net-q4', level: '资深进阶', question: 'LVS DR 模式下为什么要求后端真实服务器（RS）在 lo 回环网卡上配置 VIP 并抑制 ARP 响应？', keyPoints: ['目的 IP 匹配', '防 ARP 抢答', '同二层回包'], answer: 'LVS DR 只改写目标 MAC 不改写目标 IP，包送到 RS 时目的 IP 仍是 VIP，RS 的 lo 上没有 VIP 就会丢包；但如果 RS 对外响应了 VIP 的 ARP 广播，客户端流量就会跳过 LVS 直接全打给某一台 RS 破坏均衡，因此必须配置 `arp_ignore=1` 与 `arp_announce=2`。' },
      { id: 'net-q5', level: '架构专家', question: '如何为一家快速发展且计划多云+出海的企业规划 VPC CIDR 网段？', keyPoints: ['RFC1918 分段', '预留 Pod/Service 段', '禁重叠', 'Transit GW'], answer: '使用统一 IPAM 表格按「云厂商 → 业务域/环境 → Region」切分不重叠大块（如 AWS 美东 `/16`、阿里云华东 `/16`），预留未来 3~5 年扩容倍数；K8s VPC 内提前规划独立的 Node Subnet 与 Pod CIDR，禁止 Dev/Prod 网段重复以便日后通过专线/Transit Gateway 互联。' },
    ],
  },

  // ==================== 04. 编程、Java / Python 微服务底座 ====================
  {
    id: 'programming-microservices',
    domainNumber: '04',
    category: 'devops-microservices',
    categoryLabel: 'DevOps 与微服务',
    title: '编程、Java / Python 微服务底座',
    shortDesc: '从“会救火的运维”进阶为“能造平台的工程化 SRE”：Spring Boot/JVM GC 与 Arthas 线上排障、FastAPI 工程化与 Go/Shell 脚本。',
    keywords: ['JVM GC', 'Arthas', 'FastAPI', 'Go Exporter', 'Bash'],
    stars: 4,
    isPublished: true,
    updatedAt: '2026-12 精编版',
    readingMinutes: 23,
    overview: {
      lead: '资深 SRE 不只是写 YAML 和点重启。面对核心 Java 微服务 OOM、Full GC STW 假死或线程死锁，能直接看懂代码与栈帧才能一针见血；而日常重复的巡检、报表、自愈与 AI 集成，必须依靠工程化的 Python、Go 与防御性 Shell 沉淀为可复用的平台工具。',
      whySreMatters: [
        '直达业务故障根因：结合你的 Java Spring Boot/Cloud 与 Python 背景，能够跨越“运维研发甩锅墙”，直接用 Arthas/MAT/async-profiler 锁定慢方法与内存泄漏对象。',
        '容器化 JVM 踩坑重灾区：传统物理机时代 `-Xmx` 经验搬进 K8s 后极易触发堆外溢出被秒杀，或缺乏优雅停机引发滚动发布 502。',
        '打造高杠杆工具：把手工巡检脚本工程化为带 OpenAPI、类型校验、并发退避与审计日志的 FastAPI 服务或 Go Prometheus Exporter。',
      ],
      painPoints: [
        { title: 'JVM 堆内外失配 OOMKilled', desc: '只关注堆内存 `-Xmx` 忽略 Metaspace、线程栈与 Netty 堆外内存，容器内存瞬时撞墙被内核 Exit 137。' },
        { title: '连接池配置失衡级联雪崩', desc: 'HikariCP 连接池开得太大反压垮数据库，或 Tomcat 线程池与 Feign 超时未对齐导致大量僵尸重试。' },
        { title: '脆皮 Shell 脚本误删生产', desc: '缺少 `set -euo pipefail` 与变量引号保护，某个变量为空时 `rm -rf /$DIR/*` 直接演变成灾难事故。' },
        { title: 'Python 依赖地狱', desc: '线上机器 `pip install` 没锁版本导致不同节点依赖飘移，偶发报错难以复现。' },
      ],
      productionRole: '连接业务代码视角与底层基础设施视角，是 SRE 团队开展性能调优、自定义平台研发及 AI/LLMOps 脚本集成的能力核心。',
    },
    principles: [
      {
        title: '容器化 Java 微服务 JVM 调优与 Arthas 热诊断',
        badge: 'Java 必会',
        body: '现代 JDK 17/21 默认支持容器 Cgroups 感知。生产上推荐放弃死板的 `-Xmx`，改用比例参数 `MaxRAMPercentage` 为堆外内存留足缓冲；遇到线上卡顿优先用 Arthas 无重启诊断，重大泄漏保留 Heap Dump 用 Eclipse MAT 定位 GC Roots 引用链。',
        keyPoints: [
          'G1GC vs ZGC：4GB~16GB 常规堆首选 G1GC（吞吐稳定、默认开启）；若对百毫秒 GC 停顿零容忍且内存充裕（JDK 21 分代 ZGC），可将 STW 压到亚毫秒级。',
          '超时链铁律：网关超时 > 上游 Feign/RestTemplate 读超时 > 下游方法处理/SQL 超时，且严禁对写接口盲目自动重试。',
        ],
        snippet: {
          label: 'JDK 21 容器化生产启动参数参考模板与 Arthas 常用排查',
          code: `# 生产容器推荐 JVM 参数（按 4GiB 容器为例）
java -XX:MaxRAMPercentage=65.0 \\
     -XX:MaxMetaspaceSize=384m \\
     -XX:MaxDirectMemorySize=256m \\
     -XX:+UseG1GC -XX:MaxGCPauseMillis=100 \\
     -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps/heap.hprof \\
     -jar app.jar

# Arthas 线上无入侵追踪慢接口与内部子调用耗时
trace com.example.order.OrderService createOrder '#cost > 100'`,
        },
      },
      {
        title: 'Python 工程化与 Go 轻量级云原生工具开发',
        badge: '自动化工程',
        body: '写运维平台接口和 AI/数据分析管道首选 Python（uv + Pydantic + FastAPI + asyncio）；写需要常驻每台节点的低内存 Exporter 或 K8s Operator 时优先选 Go 单二进制静态编译，消除环境依赖。',
        keyPoints: [
          '任何自动化脚本必须内置四件套：显式超时、指数退避重试、幂等防重入保护、结构化 JSON 日志。',
          '使用 `uv` 锁定 `uv.lock` 实现毫秒级可复现构建，CI 里接入 `ruff` 与 `pytest`。',
        ],
      },
      {
        title: '防御性 Shell 编写与千万级日志流处理',
        badge: '救火利器',
        body: '在紧急故障现场，组合 `grep / awk / sed / sort / uniq / jq` 往往比等待 ELK 索引延迟更管用；而任何落盘复用的 Shell 脚本必须过一遍 `shellcheck`。',
        keyPoints: [
          '脚本黄金开头：`set -euo pipefail` 配合 `trap cleanup EXIT`，遇错即停绝不带病继续执行危险步骤。',
        ],
        snippet: {
          label: '秒级统计 Nginx JSON 访问日志中 5xx 最多的 Top 10 接口',
          code: `jq -r 'select(.status >= 500) | .uri' /var/log/nginx/access.log \\
  | sort | uniq -c | sort -rn | head -n 10`,
        },
      },
    ],
    architecture: {
      diagramId: 'programming-microservices',
      title: 'Java / Python 微服务底座与 SRE 工程化诊断闭环架构图',
      caption: '串联应用运行时、优雅停机探针隔离、在线诊断工具（Arthas/MAT）与自动化工程规范。',
      flowNotes: [
        { step: '01 契约与入口', detail: 'SPA 静态产物经 Nginx 托管并配 history fallback，API 遵循 OpenAPI 契约与幂等设计。' },
        { step: '02 探针与停机', detail: 'Spring Actuator 严格拆分 readiness/liveness，禁止将外部 DB 检查塞进 liveness。' },
        { step: '03 热诊断闭环', detail: '慢请求先用 Arthas trace 缩小到方法，内存异常用 Heap Dump + MAT 查找泄漏对象引用链。' },
        { step: '04 自动化沉淀', detail: '高频人工操作用 FastAPI 或 Go Exporter 固化为带审计与单测的服务。' },
      ],
    },
    timeline: [
      { year: '2014', title: 'Spring Boot 开启 Java 微服务简化时代', description: '约定优于配置、内嵌容器与 Actuator 监控端点大幅降低部署门槛。' },
      { year: '2018', title: 'Arthas 开源与 Go 云原生生态崛起', description: '线上 Java 热诊断告别盲目加日志重启；Prometheus/K8s 全线采用 Go 打造。', milestoneTag: '效能飞跃' },
      { year: '2019–2023', title: 'JDK 17/21 LTS 分代 ZGC 与 FastAPI 爆发', description: 'Java 停顿进入亚毫秒时代；FastAPI 成为 Python 运维与 AI 服务首选框架。' },
      { year: '2024–2026', title: 'uv 极速包管理与 AI 辅助诊断工程化', description: 'Python 工具链彻底现代化，SRE 借助 SDK 与 MCP 快速搭建运维自助平台。', milestoneTag: '当下前沿' },
    ],
    comparison: {
      intro: 'SRE 编写自动化工具与平台后端的常见语言选型建议：',
      columns: ['语言 / 框架', '主要优势', '明显短板', '最适用 SRE 场景'],
      rows: [
        { option: 'Python (FastAPI)', category: '胶水与平台后端', pros: '开发速度极快、AI/云 SDK 最全、Pydantic 自动校验', cons: '单进程高 CPU 并发受限、镜像需控体积', bestFor: '运维 Portal API、巡检脚本、成本报表、LLMOps 集成' },
        { option: 'Java (Spring Boot)', category: '核心业务底座', pros: '生态极其完善、强类型稳定、团队人才最丰富', cons: '冷启动较慢、堆内外内存占比较高', bestFor: '高并发核心事务服务、企业级中台与内部平台' },
        { option: 'Go (client_golang)', category: '系统与云原生', pros: '单二进制零依赖、高并发内存占用极低', cons: '业务胶水开发略慢于 Python', bestFor: 'Prometheus Exporter、K8s Operator、轻量级代理' },
        { option: 'Bash / Awk / jq', category: '临时命令行管道', pros: '任意 Linux 机器开箱即用、文本流分析极快', cons: '超过 150 行极难维护测试与处理复杂 JSON', bestFor: '紧急现场日志分析、极简初始化包装脚本' },
      ],
    },
    bestPractices: [
      {
        groupTitle: 'Java 微服务上云保命规范',
        items: [
          { title: '开启 Spring Boot Graceful Shutdown 并拆分探针', detail: '用 `server.shutdown=graceful` 配合 K8s `preStop` sleep 彻底告别发布 502。', priority: '必做' },
          { title: 'HikariCP 与 Tomcat 线程数压测后按需定容', detail: '避免盲目把 DB 连接池开到 200 导致数据库上下文切换雪崩（推荐公式参考 CPU 核心数）。', priority: '必做' },
        ],
      },
      {
        groupTitle: '脚本与工程化质量',
        items: [
          { title: '超过 150 行的 Bash 脚本强制重构为 Python/Go', detail: '配套 `ruff`/`shellcheck` 静态检查与单元测试，避免“前任离职没人敢动”。', priority: '推荐' },
          { title: '所有 HTTP/DB 外部调用显式设置超时与连接池上限', detail: '防止一个慢接口把所有工作线程耗死造成雪崩。', priority: '必做' },
        ],
      },
    ],
    metricsAndTriage: {
      intro: 'Java / Python 微服务运行时必盯指标：',
      rows: [
        { metric: 'jvm_gc_pause_seconds_max', meaning: 'JVM GC 最大 STW 停顿时间', healthyRange: '< 100ms', alertThreshold: '> 500ms 持续发生', firstAction: '拉取 GC 日志分析是 Young/Mixed 频繁还是 Full GC 退化' },
        { metric: 'hikaricp_connections_pending', meaning: '等待数据库连接的阻塞线程数', healthyRange: '0', alertThreshold: '> 5 持续 30s', firstAction: '排查慢 SQL 占住连接或未加事务超时，而非盲目加大池上限' },
        { metric: 'tomcat_threads_busy_threads', meaning: 'Tomcat 活跃处理线程数', healthyRange: '< 70% max', alertThreshold: '> 90% 持续 1m', firstAction: '导出线程栈 `jcmd <pid> Thread.print` 看线程卡在下游 RPC 还是锁' },
        { metric: 'python_asyncio_loop_lag_ms', meaning: 'Python 异步事件循环延迟', healthyRange: '< 20ms', alertThreshold: '> 200ms', firstAction: '检查是否误在 `async def` 中调用了同步阻塞 IO 或重 CPU 计算' },
      ],
    },
    trends: [
      { horizon: '近期 1~2 年', title: 'JDK 21 虚拟线程（Virtual Threads）重塑高并发', summary: '无需改写复杂响应式 WebFlux 代码即可大幅提升 IO 密集微服务吞吐。' },
      { horizon: '中期 2~3 年', title: 'GraalVM Native / CRaC 缩短 Java 冷启动', summary: '使 Spring Boot 更友好地适配 Serverless 与秒级弹性扩缩容场景。' },
      { horizon: '中长期 3~5 年', title: 'AI 编程助手深度融入运维平台与脚本研发', summary: 'SRE 从手写样板代码解放出来，更专注于架构边界、幂等与安全护栏。' },
    ],
    related: [
      { targetId: 'k8s-core-architecture', title: 'Kubernetes 核心架构与深度调优', relation: '下游演进', reason: 'Java 堆内外内存配比与优雅停机直接决定 K8s Pod 稳定性。' },
      { targetId: 'devops-middleware', title: 'DevOps 工程中间件与交付流水线', relation: '横向协同', reason: 'Maven/PyPI 依赖缓存、CI 门禁与镜像构建均服务于研发底座。' },
    ],
    glossary: [
      { term: 'STW', fullName: 'Stop-The-World', definition: 'GC 某阶段暂停所有业务应用线程，过长停顿会直接表现为心跳超时与接口毛刺。' },
      { term: 'Arthas', fullName: 'Java 在线诊断工具', definition: '基于 JVM Instrumentation 字节码增强，无需改代码重启即可在线 trace 方法耗时、watch 入参返回值。' },
      { term: 'GC Roots', fullName: '垃圾回收根对象', definition: '判定对象是否存活的起点集合；内存泄漏分析的核心就是找出大对象被哪条 GC Roots 强引用着。' },
      { term: 'Graceful Shutdown', fullName: '优雅停机', definition: '收到 SIGTERM 后立即拒绝新请求，等待存量在途请求处理完毕再退出进程。' },
      { term: 'idempotency', fullName: '幂等性', definition: '同一操作执行 1 次与执行 N 次产生完全相同的系统状态，是自动化脚本可安全重试的前提。' },
      { term: 'Pydantic', fullName: 'Python 运行时类型校验', definition: '基于 Python Type Hints 自动验证 JSON 请求体与配置 Schema，极大降低脚本静默脏数据故障。' },
    ],
    faq: [
      {
        question: '为什么在容器里给 Java 配了 `-Xmx2g` 和 `limits.memory: 2Gi` 必死无疑？',
        symptom: '刚启动运行没多久就被 K8s OOMKilled (Exit Code 137)。',
        answer: 'JVM 总内存 = 堆（Heap）+ Metaspace + DirectMemory + 线程栈 + CodeCache + Native 分配。堆占满 2GiB 后必然超限。',
        steps: ['改用 `-XX:MaxRAMPercentage=65.0` 为非堆区域留出至少 30%~35% 安全余量。', '限制 `-XX:MaxDirectMemorySize` 并开启堆外监控。'],
      },
      {
        question: 'FastAPI 用了 `async def` 并发反倒比普通同步接口卡死更慢？',
        symptom: '单请求快，但 20 并发上来所有接口（含 `/healthz`）全部超时。',
        answer: '开发者在 `async def` 协程里误调用了 `requests.get()`、`time.sleep()` 或同步数据库驱动，直接阻塞了整个单线程事件循环！',
        steps: ['IO 请求统一改用异步库（`httpx.AsyncClient` / `asyncpg`）。', '若底层库仅支持同步，直接改为普通 `def` 让 FastAPI 自动扔进线程池执行。'],
      },
    ],
    interviews: [
      { id: 'code-q1', level: '高频核心', question: '线上 Java 服务 CPU 突然飙升到 100%，在不重启的前提下怎么快速定位到哪一行代码？', keyPoints: ['top -Hp', 'jstack/printf 16进制', 'Arthas thread -n 3'], answer: '传统方式：`top -Hp <pid>` 找到最耗 CPU 的线程 TID，转为十六进制后在 `jstack <pid>` 中检索对应线程调用栈；高效方式：直接 attach **Arthas** 执行 `thread -n 3` 秒级打印最忙的三个线程与热点行，或运行 `profiler start` 生成 30 秒火焰图精准定位。' },
      { id: 'code-q2', level: '高频核心', question: '为什么写 Shell 运维脚本强烈建议开头加 `set -euo pipefail`？', keyPoints: ['报错即停', '未定义变量报错', '管道失败传播'], answer: '`-e` 让任何命令非 0 退出时立即终止脚本；`-u` 在引用未定义变量时直接报错（防止 `$DIR` 为空误删根目录）；`-o pipefail` 确保管道 `cmd1 | cmd2` 中哪怕前置命令失败也会把非 0 状态码透传出来，防止静默吞错。' },
      { id: 'code-q3', level: '资深进阶', question: 'HikariCP 数据库连接池是不是越大越好？为什么？', keyPoints: ['CPU 上下文切换', '锁争用', '磁盘 IO 并发上限'], answer: '不是。数据库能同时高效执行的活动线程数受 CPU 核心与磁盘 IO 制约；连接池开得越大，反而造成大量事务在数据库内部争抢行锁/锁表与高频上下文切换，吞吐暴跌。官方经验公式推荐从 `核心数 * 2 + 有效磁盘数` 起步并配合压测调整。' },
      { id: 'code-q4', level: '资深进阶', question: '简述一次内存泄漏（Memory Leak）的标准排查闭环。', keyPoints: ['GC 后堆水位抬升', 'Heap Dump', 'MAT Dominator Tree', 'GC Roots'], answer: '① 观察 Old Gen 在每次 Full GC 后最低水位是否呈阶梯式只升不降；② 配置或通过 `jcmd GC.heap_dump` 抓取现场快照（警惕 Dump 期间短暂停顿影响业务，先摘流）；③ 用 Eclipse MAT 打开查看 Dominator Tree 和 Leak Suspects 找到最大可疑对象与 Path to GC Roots，常见元凶是未设上限的静态 Map 缓存、未关闭流或 ThreadLocal 未 remove。' },
    ],
  },
];
