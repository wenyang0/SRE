/**
 * 内联 SVG 技术架构图组件（覆盖全部 17 大 SRE 核心领域）
 *
 * 设计说明：
 * 1. Kubernetes 与 DNS/TLS/CDN 保留深度定制的手绘 SVG 拓扑图；
 * 2. 其余 15 大领域使用清晰的分层结构化矢量渲染器（LayeredDiagramSvg），
 *    每张图都拥有真实生产架构分层、组件说明、数据流箭头与浅/深色双主题对比。
 */

interface ArchitectureDiagramProps {
  diagramId: string;
}

type LayerTone = 'sky' | 'emerald' | 'amber' | 'violet' | 'slate';

interface LayerNodeSpec {
  title: string;
  subtitle: string;
  highlight?: boolean;
}

interface LayerSpec {
  label: string;
  tone: LayerTone;
  nodes: LayerNodeSpec[];
}

const LAYER_STYLES: Record<
  LayerTone,
  {
    bg: string;
    label: string;
    nodeFill: string;
    highlightFill: string;
    arrow: string;
    marker: string;
  }
> = {
  sky: {
    bg: 'fill-sky-50/75 dark:fill-sky-950/25 stroke-sky-300 dark:stroke-sky-800',
    label: 'fill-sky-800 dark:fill-sky-300',
    nodeFill: 'fill-white dark:fill-slate-900 stroke-sky-400 dark:stroke-sky-700',
    highlightFill: 'fill-sky-600 dark:fill-sky-700 stroke-sky-800 dark:stroke-sky-400',
    arrow: 'stroke-sky-600 dark:stroke-sky-400',
    marker: 'fill-sky-600 dark:fill-sky-400',
  },
  emerald: {
    bg: 'fill-emerald-50/65 dark:fill-emerald-950/20 stroke-emerald-300 dark:stroke-emerald-800',
    label: 'fill-emerald-800 dark:fill-emerald-300',
    nodeFill: 'fill-white dark:fill-slate-900 stroke-emerald-400 dark:stroke-emerald-700',
    highlightFill: 'fill-emerald-600 dark:fill-emerald-700 stroke-emerald-800 dark:stroke-emerald-400',
    arrow: 'stroke-emerald-600 dark:stroke-emerald-400',
    marker: 'fill-emerald-600 dark:fill-emerald-400',
  },
  amber: {
    bg: 'fill-amber-50/70 dark:fill-amber-950/20 stroke-amber-300 dark:stroke-amber-800',
    label: 'fill-amber-800 dark:fill-amber-300',
    nodeFill: 'fill-white dark:fill-slate-900 stroke-amber-400 dark:stroke-amber-700',
    highlightFill: 'fill-amber-600 dark:fill-amber-700 stroke-amber-800 dark:stroke-amber-400',
    arrow: 'stroke-amber-600 dark:stroke-amber-400',
    marker: 'fill-amber-600 dark:fill-amber-400',
  },
  violet: {
    bg: 'fill-violet-50/65 dark:fill-violet-950/25 stroke-violet-300 dark:stroke-violet-800',
    label: 'fill-violet-800 dark:fill-violet-300',
    nodeFill: 'fill-white dark:fill-slate-900 stroke-violet-400 dark:stroke-violet-700',
    highlightFill: 'fill-violet-600 dark:fill-violet-700 stroke-violet-800 dark:stroke-violet-400',
    arrow: 'stroke-violet-600 dark:stroke-violet-400',
    marker: 'fill-violet-600 dark:fill-violet-400',
  },
  slate: {
    bg: 'fill-slate-100/80 dark:fill-slate-900/45 stroke-slate-300 dark:stroke-slate-700',
    label: 'fill-slate-700 dark:fill-slate-300',
    nodeFill: 'fill-white dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600',
    highlightFill: 'fill-slate-800 dark:fill-slate-700 stroke-slate-950 dark:stroke-slate-400',
    arrow: 'stroke-slate-600 dark:stroke-slate-400',
    marker: 'fill-slate-600 dark:fill-slate-400',
  },
};

/** 通用多层架构图 SVG 配置表（覆盖 14 个领域） */
const LAYERED_DIAGRAMS: Record<string, { ariaLabel: string; layers: LayerSpec[] }> = {
  'os-kernel-hardware': {
    ariaLabel: 'Linux 操作系统内核、观测与硬件分层架构图',
    layers: [
      {
        label: '第一层：用户态应用与观测排障工具（User Space）',
        tone: 'sky',
        nodes: [
          { title: '业务进程 (JVM / Python)', subtitle: '系统调用 syscall 入口' },
          { title: 'perf / 火焰图', subtitle: 'On-CPU / Off-CPU 采样', highlight: true },
          { title: 'sar / iostat / ss', subtitle: 'USE 资源指标观测' },
          { title: 'bpftrace / libbpf', subtitle: '动态内核追踪与统计' },
        ],
      },
      {
        label: '第二层：Linux 内核子系统与 eBPF 虚拟机（Kernel Space）',
        tone: 'violet',
        nodes: [
          { title: 'CFS / EEVDF 调度器', subtitle: '运行队列 · 上下文切换' },
          { title: '虚拟内存与 PageCache', subtitle: '缺页 · 脏页刷盘 · OOM' },
          { title: 'VFS (ext4 / XFS)', subtitle: 'inode · O_DIRECT · 日志' },
          { title: 'TCP/IP + eBPF / XDP', subtitle: '软中断 · 驱动层线速转发', highlight: true },
        ],
      },
      {
        label: '第三层：物理硬件与虚拟化拓扑（Hardware / Bare Metal）',
        tone: 'amber',
        nodes: [
          { title: '多核 CPU & NUMA', subtitle: 'L1/L2/L3 缓存一致性' },
          { title: 'DRAM 内存通道', subtitle: '跨节点访问延迟惩罚' },
          { title: 'NVMe SSD 多队列', subtitle: 'IOPS · 吞吐 · 写放大' },
          { title: '万兆/百G 网卡 (NIC)', subtitle: 'RSS 多队列 · RingBuffer' },
        ],
      },
    ],
  },
  'modern-network-lb': {
    ariaLabel: '现代网络与四七层负载均衡架构图',
    layers: [
      {
        label: '第一层：公网接入与四层高吞吐负载均衡（L4 Transport）',
        tone: 'sky',
        nodes: [
          { title: '客户端流量', subtitle: 'TCP BBR / HTTP2 / QUIC' },
          { title: 'BGP / Anycast ECMP', subtitle: '等成本多路径路由分发' },
          { title: 'LVS (DR/FullNAT) / NLB', subtitle: '百万级并发四层转发', highlight: true },
        ],
      },
      {
        label: '第二层：七层反向代理、灰度与 TLS 卸载（L7 Proxy）',
        tone: 'emerald',
        nodes: [
          { title: 'Envoy / Nginx / HAProxy', subtitle: 'TLS 卸载 · Keepalive 池', highlight: true },
          { title: '流量路由与灰度', subtitle: 'Header/权重/金丝雀切流' },
          { title: '限流与健康检查', subtitle: '主动探测 · Connection Drain' },
          { title: 'VPC 私有网络网关', subtitle: 'NAT / Transit GW / 专线' },
        ],
      },
      {
        label: '第三层：后端服务集群与跨机房互联（Backend & DCI）',
        tone: 'slate',
        nodes: [
          { title: 'AZ-A 业务 Pod 池', subtitle: 'Topology Aware 就近路由' },
          { title: 'AZ-B 业务 Pod 池', subtitle: '同城低延迟双活' },
          { title: '跨城 BGP 专线 / VPN', subtitle: '无冲突 CIDR 互联' },
        ],
      },
    ],
  },
  'programming-microservices': {
    ariaLabel: 'Java 与 Python 微服务底座及 SRE 工程化架构图',
    layers: [
      {
        label: '第一层：入口契约与微服务运行时（Application Layer）',
        tone: 'sky',
        nodes: [
          { title: 'REST / OpenAPI / SPA', subtitle: 'Nginx 托管 · 契约校验' },
          { title: 'Spring Boot / Cloud', subtitle: 'Tomcat 池 · G1GC / ZGC', highlight: true },
          { title: 'Python FastAPI 服务', subtitle: 'uv 锁定 · asyncio 并发' },
          { title: 'Go Exporter / CLI', subtitle: '单二进制轻量常驻代理' },
        ],
      },
      {
        label: '第二层：微服务治理与线上诊断闭环（Runtime Ops）',
        tone: 'emerald',
        nodes: [
          { title: 'Actuator 健康探针', subtitle: 'Readiness / Liveness 隔离' },
          { title: '优雅停机与超时链', subtitle: 'preStop + HikariCP 管控' },
          { title: 'Arthas / MAT / Dump', subtitle: '热追踪 · 堆外内存排查', highlight: true },
        ],
      },
      {
        label: '第三层：工程规范与自动化交付（Automation）',
        tone: 'violet',
        nodes: [
          { title: 'Shell / Awk / jq 管道', subtitle: 'set -euo pipefail 防呆' },
          { title: 'pytest / JUnit / ruff', subtitle: '自动化单测与静态扫描' },
          { title: '结构化 JSON 日志', subtitle: '携带 trace_id 统一采集' },
        ],
      },
    ],
  },
  'devops-middleware': {
    ariaLabel: 'DevOps 工程中间件与软件交付流水线架构图',
    layers: [
      {
        label: '第一层：源码托管与 CI 持续集成工厂（CI Pipeline）',
        tone: 'sky',
        nodes: [
          { title: 'Git 仓库与分支保护', subtitle: 'PR Review · gitleaks 扫密钥' },
          { title: 'GitLab CI / Actions', subtitle: '复用模板 · 缓存加速构建', highlight: true },
          { title: '质量与安全门禁', subtitle: '单测 · SAST · 漏洞拦截' },
        ],
      },
      {
        label: '第二层：不可变制品晋级与私有源（Artifact Supply Chain）',
        tone: 'amber',
        nodes: [
          { title: 'Harbor 镜像仓库', subtitle: 'Tag 不可变 · Trivy · GC', highlight: true },
          { title: 'Nexus / PyPI / Maven', subtitle: '私有代理兜底公网抖动' },
          { title: '跨环境制品晋级', subtitle: 'Dev → Staging → Prod' },
        ],
      },
      {
        label: '第三层：配置中心、网关与密钥治理（Runtime Config）',
        tone: 'violet',
        nodes: [
          { title: 'Nacos / Apollo', subtitle: 'Beta 灰度 · 客户端快照兜底' },
          { title: 'API 网关 / 调度中心', subtitle: 'APISIX · XXL-JOB 监控' },
          { title: 'Vault / ESO 密钥同步', subtitle: '动态注入 · 定期轮换', highlight: true },
        ],
      },
    ],
  },
  'container-runtime-isolation': {
    ariaLabel: '容器运行时、OCI 调用链与安全沙盒隔离架构图',
    layers: [
      {
        label: '第一层：镜像构建与供应链安全（Image Pipeline）',
        tone: 'sky',
        nodes: [
          { title: 'BuildKit 多阶段构建', subtitle: '层缓存分离 · secret mount' },
          { title: 'Distroless / Wolfi', subtitle: '非 root 用户 · 极简攻击面' },
          { title: 'Cosign 镜像签名', subtitle: 'SBOM 绑定 · 准入验签', highlight: true },
        ],
      },
      {
        label: '第二层：K8s CRI 运行时调用链（Runtime Chain）',
        tone: 'emerald',
        nodes: [
          { title: 'kubelet', subtitle: 'Pod 生命周期管理' },
          { title: 'containerd / CRI-O', subtitle: '镜像拉取 · OverlayFS 层管理', highlight: true },
          { title: 'containerd-shim', subtitle: '解耦守护进程保活容器' },
          { title: 'runc / Kata / gVisor', subtitle: 'OCI 执行与微虚拟机沙盒' },
        ],
      },
      {
        label: '第三层：Linux 内核底层隔离原语（OS Isolation）',
        tone: 'amber',
        nodes: [
          { title: 'Namespaces 六大视图', subtitle: 'PID · NET · MNT · IPC · UTS' },
          { title: 'Cgroups v2 资源账本', subtitle: 'CFS Quota · memory.max · PSI', highlight: true },
          { title: 'Seccomp / AppArmor', subtitle: '最小系统调用白名单' },
        ],
      },
    ],
  },
  'serverless-event-driven': {
    ariaLabel: 'Serverless 与事件驱动架构图',
    layers: [
      {
        label: '第一层：事件源与触发器接入（Event Producers）',
        tone: 'sky',
        nodes: [
          { title: 'HTTP / Webhook 流量', subtitle: '突发波峰 · 低频回调' },
          { title: '对象存储 / DB CDC', subtitle: 'CloudEvents 标准信封' },
          { title: 'Kafka / 定时调度', subtitle: 'Lag 积压指标驱动弹性' },
        ],
      },
      {
        label: '第二层：弹性调度与冷启动控制平面（Serverless Plane）',
        tone: 'emerald',
        nodes: [
          { title: 'Knative / Cloud Run', subtitle: 'Activator · Queue-Proxy', highlight: true },
          { title: 'KEDA 事件扩缩器', subtitle: '0 → N 实例按队列伸缩' },
          { title: '冷启动加速策略', subtitle: 'SOCI 懒加载 · 预留实例' },
        ],
      },
      {
        label: '第三层：状态编排、幂等消费与兜底（Workflow & DLQ）',
        tone: 'amber',
        nodes: [
          { title: 'Temporal / 工作流', subtitle: '长流程持久化状态重试' },
          { title: '幂等消费与 PgBouncer', subtitle: '防重复写 · 连接池保护', highlight: true },
          { title: '死信队列 (DLQ)', subtitle: '毒丸消息隔离与回放告警' },
        ],
      },
    ],
  },
  'iac-gitops': {
    ariaLabel: 'IaC 基础设施即代码与 GitOps 持续交付架构图',
    layers: [
      {
        label: '第一层：唯一可信源与 PR 校验门禁（Git Source of Truth）',
        tone: 'slate',
        nodes: [
          { title: 'Infra 仓库 (HCL/Role)', subtitle: 'Terraform 模块 · Packer 镜像' },
          { title: 'GitOps 仓库 (YAML)', subtitle: 'Kustomize / Helm Overlays' },
          { title: 'PR 自动门禁检查', subtitle: 'plan diff · checkov · Infracost', highlight: true },
        ],
      },
      {
        label: '第二层：资源编排与批量配置引擎（Provisioning）',
        tone: 'violet',
        nodes: [
          { title: 'Terraform / OpenTofu', subtitle: 'State 拆分 · 远程锁 · Drift', highlight: true },
          { title: 'Ansible 幂等编排', subtitle: '动态清单 · 宿主机与裸金属' },
          { title: 'Packer 黄金镜像', subtitle: '不可变节点池滚动替换' },
        ],
      },
      {
        label: '第三层：Pull 模式调谐与渐进式交付（GitOps Runtime）',
        tone: 'emerald',
        nodes: [
          { title: 'Argo CD / Flux 控制器', subtitle: '自动 Drift 修复 · AppSet', highlight: true },
          { title: 'Argo Rollouts 金丝雀', subtitle: 'Prometheus 指标自动回滚' },
          { title: '多集群目标环境', subtitle: 'Dev / Staging / Prod 隔离' },
        ],
      },
    ],
  },
  'database-cache-mq': {
    ariaLabel: '数据库、缓存、消息队列与搜索引擎高可用架构图',
    layers: [
      {
        label: '第一层：业务读写接入与连接池保护（App & Pooling）',
        tone: 'sky',
        nodes: [
          { title: '微服务应用集群', subtitle: '读写分离 · 异步解耦' },
          { title: 'PgBouncer / ProxySQL', subtitle: '复用连接 · 防打满风暴', highlight: true },
          { title: '多级缓存策略', subtitle: '本地缓存 + 随机 TTL' },
        ],
      },
      {
        label: '第二层：核心有状态存储与消息总线（Stateful Plane）',
        tone: 'amber',
        nodes: [
          { title: 'MySQL / PostgreSQL', subtitle: 'InnoDB · GTID · Patroni HA', highlight: true },
          { title: 'Redis Cluster / Valkey', subtitle: '分片槽位 · 热 Key 防护' },
          { title: 'Kafka / RocketMQ', subtitle: 'KRaft · ISR · acks=all' },
          { title: 'ES / OpenSearch', subtitle: '20~50GB 分片 · ILM 分层' },
        ],
      },
      {
        label: '第三层：容灾备份、协调与观测闭环（Durability）',
        tone: 'emerald',
        nodes: [
          { title: '物理全备 + PITR 归档', subtitle: 'XtraBackup / pgBackRest' },
          { title: 'ZooKeeper / etcd 协调', subtitle: 'Raft/ZAB 奇数节点防脑裂' },
          { title: '慢日志与积压监控', subtitle: 'Lag · LockWait · BigKeys' },
        ],
      },
    ],
  },
  'bigdata-lakehouse': {
    ariaLabel: '大数据平台与存算分离湖仓一体架构图',
    layers: [
      {
        label: '第一层：数据接入与调度控制面（Ingestion & DAG）',
        tone: 'sky',
        nodes: [
          { title: '业务库 CDC / 日志流', subtitle: 'Debezium · Vector 采集' },
          { title: 'Kafka 实时缓冲总线', subtitle: '削峰解耦 · 多消费组复用' },
          { title: 'Airflow / Dolphin', subtitle: '幂等回填 · 血缘与 SLA 告警', highlight: true },
        ],
      },
      {
        label: '第二层：批流计算引擎与 K8s 队列调度（Compute）',
        tone: 'violet',
        nodes: [
          { title: 'Apache Flink 实时计算', subtitle: 'RocksDB 增量 Checkpoint', highlight: true },
          { title: 'Apache Spark 离线批算', subtitle: 'AQE 倾斜治理 · 远程 Shuffle' },
          { title: 'YuniKorn / Volcano', subtitle: '生产/探索队列隔离与抢占' },
        ],
      },
      {
        label: '第三层：列式 OLAP 与开放湖仓存储（Storage & Serving）',
        tone: 'amber',
        nodes: [
          { title: 'ClickHouse / Doris', subtitle: '批量写入 · 亚秒级看板查询', highlight: true },
          { title: 'Iceberg / Hudi 表格式', subtitle: 'ACID · 小文件 Compaction' },
          { title: '对象存储 (S3 / OSS)', subtitle: '存算分离 · 冷热分级降本' },
        ],
      },
    ],
  },
  'observability-stack': {
    ariaLabel: '可观测性全栈统一关联架构图',
    layers: [
      {
        label: '第一层：统一埋点与轻量采集边缘（Collection & OTel）',
        tone: 'sky',
        nodes: [
          { title: 'Metrics (Exporter)', subtitle: '四大黄金信号 · RED/USE' },
          { title: 'Logs (Vector/Fluent Bit)', subtitle: 'JSON 结构化 · 边缘脱敏' },
          { title: 'Traces (OTel SDK)', subtitle: 'W3C 上下文 · 尾采样降本', highlight: true },
          { title: 'Profiles (eBPF)', subtitle: '持续 CPU/内存火焰图' },
        ],
      },
      {
        label: '第二层：高扩展低成本存储后端（Unified Backends）',
        tone: 'emerald',
        nodes: [
          { title: 'VictoriaMetrics / Mimir', subtitle: '高基数治理 · 对象存储长留', highlight: true },
          { title: 'Loki / OpenSearch', subtitle: '低基数标签 + 冷热分级' },
          { title: 'Grafana Tempo / Jaeger', subtitle: '按 TraceID 极速回溯' },
        ],
      },
      {
        label: '第三层：关联下钻、降噪与值班闭环（Action & Alerting）',
        tone: 'amber',
        nodes: [
          { title: 'Grafana 统一看板', subtitle: 'Exemplar 一键跳转 Trace/日志' },
          { title: 'Alertmanager 分组抑制', subtitle: 'SLO 多窗口燃烧率告警', highlight: true },
          { title: 'On-Call + Runbook', subtitle: '绑手册 · 责任到人' },
        ],
      },
    ],
  },
  'ha-dr-chaos': {
    ariaLabel: '高可用多活容灾、服务网格与混沌工程架构图',
    layers: [
      {
        label: '第一层：全局切流与单元化故障域（Multi-AZ / Cell）',
        tone: 'sky',
        nodes: [
          { title: 'GSLB / DNS 健康调度', subtitle: '跨地域主动探活与切流' },
          { title: 'Cell-01 单元 (AZ-A)', subtitle: '按 user_id 哈希闭环' },
          { title: 'Cell-02 单元 (AZ-B)', subtitle: 'N+1 余量随时承接全量', highlight: true },
        ],
      },
      {
        label: '第二层：流量治理、熔断与服务网格（Resilience Plane）',
        tone: 'emerald',
        nodes: [
          { title: 'Istio Ambient Mesh', subtitle: 'ztunnel 无 Sidecar mTLS' },
          { title: '限流与熔断降级', subtitle: 'Sentinel / Resilience4j', highlight: true },
          { title: '超时与有界重试', subtitle: '退避抖动防雪崩放大' },
        ],
      },
      {
        label: '第三层：验证体系：混沌注入与全链路压测（Verification）',
        tone: 'violet',
        nodes: [
          { title: 'Chaos Mesh GameDay', subtitle: '丢包/延迟/强杀稳态验证', highlight: true },
          { title: 'k6 / Locust 影子压测', subtitle: '摸清极限 QPS 与瓶颈' },
          { title: 'HPA + Karpenter 弹性', subtitle: '防抖动窗口 · 快速扩容' },
        ],
      },
    ],
  },
  'sre-methodology': {
    ariaLabel: 'SRE 可靠性工程闭环治理模型架构图',
    layers: [
      {
        label: '第一层：量化契约层（Objectives & Budgets）',
        tone: 'sky',
        nodes: [
          { title: 'SLI 黄金指标', subtitle: '贴近用户的可用率/延迟' },
          { title: 'SLO 目标阈值', subtitle: '如 99.95% / 月 21.6m' },
          { title: 'Error Budget 错误预算', subtitle: '平衡发版速度与稳定性', highlight: true },
        ],
      },
      {
        label: '第二层：故障响应指挥层（Incident Response）',
        tone: 'amber',
        nodes: [
          { title: 'SLO 燃耗告警触发', subtitle: 'Sev-1/2/3 分级响应' },
          { title: 'War Room 分工协同', subtitle: 'IC · Comms · Scribe · Ops', highlight: true },
          { title: '止损恢复第一原则', subtitle: '回滚/切流/降级优先' },
        ],
      },
      {
        label: '第三层：学习闭环与工程减负层（Culture & Automation）',
        tone: 'emerald',
        nodes: [
          { title: '无指责复盘 Postmortem', subtitle: '5-Whys 聚焦系统防呆', highlight: true },
          { title: 'Action Items 跟踪', subtitle: '负责人 + DDL 强闭环' },
          { title: 'Toil 琐事治理 (<50%)', subtitle: '自助化/Operator 替代人工' },
        ],
      },
    ],
  },
  'security-devsecops': {
    ariaLabel: '零信任安全、供应链左移与 DevSecOps 防御纵深架构图',
    layers: [
      {
        label: '第一层：代码与供应链左移（Build & Supply Chain）',
        tone: 'sky',
        nodes: [
          { title: 'SAST / gitleaks', subtitle: '阻断硬编码密钥与漏洞' },
          { title: 'SBOM + Trivy 扫描', subtitle: 'CycloneDX 清单与 CVE 门禁', highlight: true },
          { title: 'Cosign 镜像签名', subtitle: 'SLSA 可信构建 provenance' },
        ],
      },
      {
        label: '第二层：身份零信任与策略准入（Zero Trust & Policy）',
        tone: 'violet',
        nodes: [
          { title: 'OIDC / IRSA 短凭据', subtitle: '淘汰静态长期 AK/SK' },
          { title: 'SPIFFE / mTLS', subtitle: '跨集群自动轮换工作负载身份' },
          { title: 'Kyverno / OPA 准入', subtitle: '禁特权容器 · 强制非 root', highlight: true },
        ],
      },
      {
        label: '第三层：运行时入侵检测与防勒索备份（Runtime & Audit）',
        tone: 'amber',
        nodes: [
          { title: 'Falco / Tetragon eBPF', subtitle: '捕获反弹 Shell/异常 syscall', highlight: true },
          { title: 'API 审计日志留存', subtitle: '≥180 天不可篡改取证' },
          { title: 'Velero 3-2-1 备份', subtitle: '跨账号 Object Lock 防勒索' },
        ],
      },
    ],
  },
  'ai-infra-finops': {
    ariaLabel: 'AI 大模型基础设施、推理网关与 FinOps 成本治理架构图',
    layers: [
      {
        label: '第一层：AI 网关、护栏与 LLMOps 观测（Control & Eval）',
        tone: 'sky',
        nodes: [
          { title: 'LiteLLM 多模型网关', subtitle: '限流 · 降级切换 · Token 配额', highlight: true },
          { title: '安全护栏 Guardrails', subtitle: 'Prompt 注入与 PII 拦截' },
          { title: 'Langfuse / Promptfoo', subtitle: 'TTFT/TPOT 追踪 · 回归评测' },
        ],
      },
      {
        label: '第二层：推理服务、RAG 与向量底座（Serving & Data）',
        tone: 'emerald',
        nodes: [
          { title: 'vLLM / SGLang 推理池', subtitle: 'PagedAttention · Prefix Cache', highlight: true },
          { title: 'PD 分离与量化路由', subtitle: 'AWQ/FP8 · 长上下文优化' },
          { title: 'Qdrant / Milvus / pgvector', subtitle: 'HNSW 量化 · 混搜双写重建' },
        ],
      },
      {
        label: '第三层：异构算力调度与 FinOps 治理（GPU & Cost）',
        tone: 'violet',
        nodes: [
          { title: 'GPU Operator + DCGM', subtitle: 'SM 利用率 · 显存 · Xid 隔离' },
          { title: 'MIG / HAMi + Kueue', subtitle: '细粒度切分 · 队列抢占', highlight: true },
          { title: 'NVLink / RDMA 拓扑', subtitle: 'NCCL 集合通信排障' },
          { title: 'OpenCost / Spot 降本', subtitle: '业务分摊 · 单请求成本核算' },
        ],
      },
    ],
  },
  'cloud-cost-finops': {
    ariaLabel: 'SRE 企业级 FinOps 上云成本节省与优化闭环架构图',
    layers: [
      {
        label: '第一层：账单分摊与成本可视（Inform）',
        tone: 'sky',
        nodes: [
          { title: '云账单 CUR / 导出', subtitle: 'ECS · 数据库 · 网络明细' },
          { title: 'OpenCost / 标签体系', subtitle: '按团队 / 服务精准分摊', highlight: true },
          { title: 'P95/P99 容量画像', subtitle: '识别 Requests 虚高浪费' },
          { title: '异常账单暴涨告警', subtitle: '日环比 > 15% 即刻触发' },
        ],
      },
      {
        label: '第二层：核心降本执行引擎（Optimize）',
        tone: 'emerald',
        nodes: [
          { title: 'Right-Sizing & VPA', subtitle: '校准规格 · 提高装箱率', highlight: true },
          { title: 'Karpenter / Kube-green', subtitle: '碎片整合 · 测试夜间缩零' },
          { title: 'SP / RI + Spot 混合', subtitle: '稳态锁价 · 弹性竞价降 70%' },
          { title: 'ARM64 & VPC Endpoint', subtitle: '换芯降 30% · 免 NAT 流量' },
        ],
      },
      {
        label: '第三层：左移护栏与持续治理（Operate）',
        tone: 'amber',
        nodes: [
          { title: 'Infracost PR 估价', subtitle: '合并前预览每月新增费用' },
          { title: '孤儿资源自动巡检', subtitle: '未挂载盘 · 闲置 LB / EIP' },
          { title: '日志 / 指标冷热分层', subtitle: 'Loki / S3 替代昂贵 ES 热存' },
          { title: '单位业务成本看板', subtitle: '每百万请求成本持续下降', highlight: true },
        ],
      },
    ],
  },
};

export function ArchitectureDiagram({ diagramId }: ArchitectureDiagramProps) {
  if (diagramId === 'k8s-core-architecture') {
    return <KubernetesArchitectureSvg />;
  }
  if (diagramId === 'dns-tls-cdn') {
    return <DnsTlsCdnArchitectureSvg />;
  }
  const spec = LAYERED_DIAGRAMS[diagramId];
  if (spec) {
    return <LayeredDiagramSvg ariaLabel={spec.ariaLabel} layers={spec.layers} />;
  }
  return null;
}

/* ==================== 通用清晰多层架构图渲染器 ==================== */
function LayeredDiagramSvg({
  ariaLabel,
  layers,
}: {
  ariaLabel: string;
  layers: LayerSpec[];
}) {
  const width = 920;
  const layerHeight = 122;
  const layerGap = 32;
  const startY = 20;
  const totalHeight = startY * 2 + layers.length * layerHeight + (layers.length - 1) * layerGap;

  return (
    <div className="w-full overflow-x-auto custom-scroll">
      <svg
        viewBox={`0 0 ${width} ${totalHeight}`}
        className="w-full min-w-[740px] h-auto select-none"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <marker
            id="layered-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-500 dark:fill-slate-400" />
          </marker>
        </defs>

        {layers.map((layer, lIdx) => {
          const ly = startY + lIdx * (layerHeight + layerGap);
          const style = LAYER_STYLES[layer.tone];
          const count = layer.nodes.length;
          const padX = 24;
          const innerWidth = width - 48 - padX * 2;
          const gapX = 18;
          const nodeW = (innerWidth - gapX * (count - 1)) / count;
          const nodeH = 62;
          const nodeY = ly + 44;

          return (
            <g key={layer.label}>
              {/* 层级外框 */}
              <rect
                x="24"
                y={ly}
                width={width - 48}
                height={layerHeight}
                rx="12"
                className={style.bg}
                strokeWidth="1.5"
                strokeDasharray="6 4"
              />
              <text
                x="44"
                y={ly + 26}
                className={`${style.label} text-[13px] font-bold`}
              >
                {layer.label}
              </text>

              {/* 层内节点与横向箭头 */}
              {layer.nodes.map((node, nIdx) => {
                const nx = 48 + nIdx * (nodeW + gapX);
                const isHl = Boolean(node.highlight);
                return (
                  <g key={node.title}>
                    <rect
                      x={nx}
                      y={nodeY}
                      width={nodeW}
                      height={nodeH}
                      rx="9"
                      className={isHl ? style.highlightFill : style.nodeFill}
                      strokeWidth={isHl ? '2' : '1.5'}
                    />
                    <text
                      x={nx + nodeW / 2}
                      y={nodeY + 26}
                      textAnchor="middle"
                      className={
                        isHl
                          ? 'fill-white text-[13px] font-bold'
                          : 'fill-slate-900 dark:fill-slate-100 text-[12.5px] font-bold'
                      }
                    >
                      {node.title}
                    </text>
                    <text
                      x={nx + nodeW / 2}
                      y={nodeY + 46}
                      textAnchor="middle"
                      className={
                        isHl
                          ? 'fill-white/90 text-[11px]'
                          : 'fill-slate-500 dark:fill-slate-400 text-[10.8px]'
                      }
                    >
                      {node.subtitle}
                    </text>

                    {/* 相邻节点之间简洁箭头 */}
                    {nIdx < count - 1 && (
                      <line
                        x1={nx + nodeW + 3}
                        y1={nodeY + nodeH / 2}
                        x2={nx + nodeW + gapX - 4}
                        y2={nodeY + nodeH / 2}
                        className="stroke-slate-400 dark:stroke-slate-500"
                        strokeWidth="1.6"
                        markerEnd="url(#layered-arrow)"
                      />
                    )}
                  </g>
                );
              })}

              {/* 层间纵向流向箭头 */}
              {lIdx < layers.length - 1 && (
                <g>
                  <line
                    x1={width * 0.25}
                    y1={ly + layerHeight + 2}
                    x2={width * 0.25}
                    y2={ly + layerHeight + layerGap - 4}
                    className="stroke-slate-500 dark:stroke-slate-400"
                    strokeWidth="2"
                    markerEnd="url(#layered-arrow)"
                  />
                  <line
                    x1={width * 0.5}
                    y1={ly + layerHeight + 2}
                    x2={width * 0.5}
                    y2={ly + layerHeight + layerGap - 4}
                    className="stroke-slate-500 dark:stroke-slate-400"
                    strokeWidth="2"
                    markerEnd="url(#layered-arrow)"
                  />
                  <line
                    x1={width * 0.75}
                    y1={ly + layerHeight + 2}
                    x2={width * 0.75}
                    y2={ly + layerHeight + layerGap - 4}
                    className="stroke-slate-500 dark:stroke-slate-400"
                    strokeWidth="2"
                    markerEnd="url(#layered-arrow)"
                  />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ==================== 定制 SVG 1：Kubernetes 核心架构图 ==================== */
function KubernetesArchitectureSvg() {
  return (
    <div className="w-full overflow-x-auto custom-scroll">
      <svg
        viewBox="0 0 920 520"
        className="w-full min-w-[740px] h-auto select-none text-slate-900 dark:text-slate-100"
        role="img"
        aria-label="Kubernetes 核心架构与数据流向图"
      >
        <defs>
          <marker id="k8s-arrow-slate" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-600 dark:fill-slate-400" />
          </marker>
          <marker id="k8s-arrow-sky" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-sky-600 dark:fill-sky-400" />
          </marker>
          <marker id="k8s-arrow-emerald" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-600 dark:fill-emerald-400" />
          </marker>
          <marker id="k8s-arrow-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-amber-600 dark:fill-amber-400" />
          </marker>
        </defs>

        <rect x="24" y="78" width="872" height="196" rx="12" className="fill-sky-50/70 dark:fill-sky-950/25 stroke-sky-300 dark:stroke-sky-800" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="42" y="102" className="fill-sky-800 dark:fill-sky-300 text-[12.5px] font-bold">控制面 Control Plane（状态决策与持久化唯一入口）</text>

        <g transform="translate(260, 12)">
          <rect width="175" height="44" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" />
          <text x="87.5" y="20" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12.5px] font-semibold">kubectl / Argo CD</text>
          <text x="87.5" y="36" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10.5px]">HTTPS REST / 声明式 YAML</text>
        </g>

        <g transform="translate(650, 12)">
          <rect width="210" height="44" rx="8" className="fill-emerald-50 dark:fill-emerald-950/40 stroke-emerald-500 dark:stroke-emerald-600" strokeWidth="1.5" />
          <text x="105" y="20" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-200 text-[12.5px] font-semibold">用户业务流量 (L4/L7 LB)</text>
          <text x="105" y="36" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10.5px]">Gateway API / Envoy Ingress</text>
        </g>

        <g transform="translate(245, 124)">
          <rect width="215" height="86" rx="10" className="fill-sky-600 dark:fill-sky-700 stroke-sky-800 dark:stroke-sky-400" strokeWidth="2" />
          <text x="107.5" y="26" textAnchor="middle" className="fill-white text-[14.5px] font-bold">kube-apiserver</text>
          <text x="107.5" y="45" textAnchor="middle" className="fill-sky-100 text-[11.5px]">认证 / RBAC 鉴权 / APF 限流</text>
          <text x="107.5" y="61" textAnchor="middle" className="fill-sky-100 text-[11.5px]">Mutating / Validating Webhook</text>
          <text x="107.5" y="77" textAnchor="middle" className="fill-sky-200 text-[10.5px] font-mono">List-Watch · HTTP/2</text>
        </g>

        <g transform="translate(46, 122)">
          <rect width="148" height="92" rx="10" className="fill-amber-50 dark:fill-amber-950/45 stroke-amber-500 dark:stroke-amber-500" strokeWidth="1.8" />
          <text x="74" y="24" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[13.5px] font-bold">etcd 集群 (HA)</text>
          <text x="74" y="40" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10.5px]">Raft 协议 · 3/5 节点</text>
          <g transform="translate(16, 52)"><rect width="34" height="24" rx="4" className="fill-amber-200 dark:fill-amber-800/80 stroke-amber-600" strokeWidth="1" /><text x="17" y="16" textAnchor="middle" className="fill-amber-950 dark:fill-amber-100 text-[10px] font-mono font-semibold">L</text></g>
          <g transform="translate(57, 52)"><rect width="34" height="24" rx="4" className="fill-white dark:fill-slate-800 stroke-amber-500" strokeWidth="1" /><text x="17" y="16" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[10px] font-mono">F1</text></g>
          <g transform="translate(98, 52)"><rect width="34" height="24" rx="4" className="fill-white dark:fill-slate-800 stroke-amber-500" strokeWidth="1" /><text x="17" y="16" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[10px] font-mono">F2</text></g>
        </g>

        <g transform="translate(522, 114)">
          <rect width="168" height="58" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-500 dark:stroke-sky-600" strokeWidth="1.5" />
          <text x="84" y="25" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[13px] font-bold">kube-scheduler</text>
          <text x="84" y="43" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Filter 过滤 → Score 打分绑定</text>
        </g>

        <g transform="translate(522, 186)">
          <rect width="168" height="62" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-500 dark:stroke-sky-600" strokeWidth="1.5" />
          <text x="84" y="25" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12.5px] font-bold">controller-manager</text>
          <text x="84" y="43" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[11px]">Deployment / Job / Node 调谐</text>
        </g>

        <g transform="translate(716, 114)">
          <rect width="160" height="58" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" />
          <text x="80" y="25" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12.5px] font-bold">CoreDNS / CCM</text>
          <text x="80" y="43" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10.5px]">服务发现与云资源联动</text>
        </g>

        <rect x="256" y="226" width="192" height="28" rx="6" className="fill-white dark:fill-slate-900 stroke-sky-300 dark:stroke-sky-800" strokeWidth="1" />
        <text x="352" y="244" textAnchor="middle" className="fill-sky-700 dark:fill-sky-300 text-[11px] font-medium">唯一直连 etcd 的组件（Watch 缓存）</text>

        <line x1="348" y1="56" x2="348" y2="120" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.8" markerEnd="url(#k8s-arrow-slate)" />
        <line x1="245" y1="167" x2="198" y2="167" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="2" markerStart="url(#k8s-arrow-amber)" markerEnd="url(#k8s-arrow-amber)" />
        <text x="221" y="158" textAnchor="middle" className="fill-amber-700 dark:fill-amber-300 text-[10px] font-mono">gRPC</text>
        <path d="M 522 143 L 464 155" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#k8s-arrow-sky)" />
        <path d="M 522 217 L 464 184" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" markerEnd="url(#k8s-arrow-sky)" />
        <line x1="716" y1="143" x2="694" y2="143" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.2" strokeDasharray="3 3" />

        <rect x="24" y="308" width="872" height="194" rx="12" className="fill-emerald-50/55 dark:fill-emerald-950/20 stroke-emerald-300 dark:stroke-emerald-800" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="42" y="332" className="fill-emerald-800 dark:fill-emerald-300 text-[12.5px] font-bold">数据面 Worker Nodes（业务容器运行、网络转发与存储挂接）</text>

        <g transform="translate(46, 348)">
          <rect width="408" height="136" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.6" />
          <text x="16" y="22" className="fill-slate-800 dark:fill-slate-200 text-[12px] font-bold font-mono">Node-01（AZ-A）</text>
          <rect x="16" y="34" width="114" height="44" rx="6" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-500" strokeWidth="1.2" />
          <text x="73" y="53" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-[11.5px] font-bold">kubelet</text>
          <text x="73" y="68" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px]">探针 / 状态上报</text>
          <rect x="16" y="86" width="114" height="38" rx="6" className="fill-slate-100 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.2" />
          <text x="73" y="103" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">containerd</text>
          <text x="73" y="116" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">CRI · shim · runc</text>
          <rect x="148" y="34" width="116" height="44" rx="6" className="fill-emerald-100 dark:fill-emerald-900/45 stroke-emerald-600" strokeWidth="1.2" />
          <text x="206" y="53" textAnchor="middle" className="fill-emerald-950 dark:fill-emerald-100 text-[11.5px] font-bold">Pod: Order</text>
          <text x="206" y="68" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono">10.244.1.12</text>
          <rect x="276" y="34" width="116" height="44" rx="6" className="fill-emerald-100 dark:fill-emerald-900/45 stroke-emerald-600" strokeWidth="1.2" />
          <text x="334" y="53" textAnchor="middle" className="fill-emerald-950 dark:fill-emerald-100 text-[11.5px] font-bold">Pod: Pay</text>
          <text x="334" y="68" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono">10.244.1.18</text>
          <rect x="148" y="86" width="136" height="38" rx="6" className="fill-violet-50 dark:fill-violet-950/50 stroke-violet-400 dark:stroke-violet-600" strokeWidth="1.2" />
          <text x="216" y="103" textAnchor="middle" className="fill-violet-900 dark:fill-violet-200 text-[11px] font-semibold">CNI: Cilium eBPF</text>
          <text x="216" y="116" textAnchor="middle" className="fill-violet-700 dark:fill-violet-400 text-[9.5px]">替代 kube-proxy 转发</text>
          <rect x="294" y="86" width="98" height="38" rx="6" className="fill-amber-50 dark:fill-amber-950/45 stroke-amber-400 dark:stroke-amber-600" strokeWidth="1.2" />
          <text x="343" y="103" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[11px] font-semibold">CSI 驱动</text>
          <text x="343" y="116" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9.5px]">PV/PVC 挂载</text>
        </g>

        <g transform="translate(476, 348)">
          <rect width="400" height="136" rx="10" className="fill-white dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.6" />
          <text x="16" y="22" className="fill-slate-800 dark:fill-slate-200 text-[12px] font-bold font-mono">Node-02（AZ-B）</text>
          <rect x="16" y="34" width="110" height="44" rx="6" className="fill-sky-100 dark:fill-sky-900/50 stroke-sky-500" strokeWidth="1.2" />
          <text x="71" y="53" textAnchor="middle" className="fill-sky-900 dark:fill-sky-200 text-[11.5px] font-bold">kubelet</text>
          <text x="71" y="68" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px]">探针 / 状态上报</text>
          <rect x="16" y="86" width="110" height="38" rx="6" className="fill-slate-100 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.2" />
          <text x="71" y="103" textAnchor="middle" className="fill-slate-800 dark:fill-slate-200 text-[11px] font-semibold">containerd</text>
          <text x="71" y="116" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[9.5px]">CRI · shim · runc</text>
          <rect x="142" y="34" width="116" height="44" rx="6" className="fill-emerald-100 dark:fill-emerald-900/45 stroke-emerald-600" strokeWidth="1.2" />
          <text x="200" y="53" textAnchor="middle" className="fill-emerald-950 dark:fill-emerald-100 text-[11.5px] font-bold">Pod: Gateway</text>
          <text x="200" y="68" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono">10.244.2.05</text>
          <rect x="268" y="34" width="116" height="44" rx="6" className="fill-emerald-100 dark:fill-emerald-900/45 stroke-emerald-600" strokeWidth="1.2" />
          <text x="326" y="53" textAnchor="middle" className="fill-emerald-950 dark:fill-emerald-100 text-[11.5px] font-bold">Pod: Order</text>
          <text x="326" y="68" textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-300 text-[9.5px] font-mono">10.244.2.09</text>
          <rect x="142" y="86" width="136" height="38" rx="6" className="fill-violet-50 dark:fill-violet-950/50 stroke-violet-400 dark:stroke-violet-600" strokeWidth="1.2" />
          <text x="210" y="103" textAnchor="middle" className="fill-violet-900 dark:fill-violet-200 text-[11px] font-semibold">CNI: Cilium eBPF</text>
          <text x="210" y="116" textAnchor="middle" className="fill-violet-700 dark:fill-violet-400 text-[9.5px]">NetworkPolicy / Hubble</text>
          <rect x="288" y="86" width="96" height="38" rx="6" className="fill-amber-50 dark:fill-amber-950/45 stroke-amber-400 dark:stroke-amber-600" strokeWidth="1.2" />
          <text x="336" y="103" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[11px] font-semibold">CSI 驱动</text>
          <text x="336" y="116" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[9.5px]">块盘 / Ceph</text>
        </g>

        <path d="M 320 210 C 320 282, 119 266, 119 380" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#k8s-arrow-sky)" />
        <path d="M 390 210 C 390 280, 548 268, 548 380" fill="none" className="stroke-sky-600 dark:stroke-sky-400" strokeWidth="1.6" strokeDasharray="5 4" markerEnd="url(#k8s-arrow-sky)" />

        <line x1="284" y1="453" x2="616" y2="453" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.8" markerStart="url(#k8s-arrow-emerald)" markerEnd="url(#k8s-arrow-emerald)" />
        <rect x="404" y="441" width="122" height="22" rx="4" className="fill-emerald-600 dark:fill-emerald-700" />
        <text x="465" y="456" textAnchor="middle" className="fill-white text-[10px] font-semibold">BGP / VXLAN 跨节点</text>

        <path d="M 755 56 L 888 56 L 888 400 L 738 400" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2.2" markerEnd="url(#k8s-arrow-emerald)" />
        <text x="876" y="294" textAnchor="end" className="fill-emerald-700 dark:fill-emerald-300 text-[10.5px] font-semibold">数据流量直通 Pod（绕开控制面）</text>
      </svg>
    </div>
  );
}

/* ==================== 定制 SVG 2：DNS / TLS / CDN 架构图 ==================== */
function DnsTlsCdnArchitectureSvg() {
  return (
    <div className="w-full overflow-x-auto custom-scroll">
      <svg
        viewBox="0 0 920 430"
        className="w-full min-w-[740px] h-auto select-none text-slate-900 dark:text-slate-100"
        role="img"
        aria-label="域名解析、SSL/TLS 证书与 CDN 回源全链路架构图"
      >
        <defs>
          <marker id="edge-arrow-slate" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-slate-600 dark:fill-slate-400" />
          </marker>
          <marker id="edge-arrow-emerald" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-emerald-600 dark:fill-emerald-400" />
          </marker>
          <marker id="edge-arrow-violet" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-violet-600 dark:fill-violet-400" />
          </marker>
          <marker id="edge-arrow-amber" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" className="fill-amber-600 dark:fill-amber-400" />
          </marker>
        </defs>

        <rect x="22" y="18" width="876" height="108" rx="12" className="fill-sky-50/70 dark:fill-sky-950/25 stroke-sky-300 dark:stroke-sky-800" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="40" y="41" className="fill-sky-800 dark:fill-sky-300 text-[12.5px] font-bold">第一层：域名解析平面（DNS 递归 / 权威 / DNSSEC / GSLB 智能调度）</text>

        <g transform="translate(46, 56)"><rect width="150" height="54" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.5" /><text x="75" y="23" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12.5px] font-bold">客户端 / 浏览器</text><text x="75" y="40" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10.5px]">本地 Stub + 缓存</text></g>
        <g transform="translate(248, 56)"><rect width="175" height="54" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-500 dark:stroke-sky-600" strokeWidth="1.5" /><text x="87.5" y="23" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12.5px] font-bold">递归 DNS / DoH</text><text x="87.5" y="40" textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10.5px]">ISP / 1.1.1.1 / 223.5.5.5</text></g>
        <g transform="translate(476, 56)"><rect width="200" height="54" rx="8" className="fill-sky-600 dark:fill-sky-700 stroke-sky-800 dark:stroke-sky-400" strokeWidth="1.8" /><text x="100" y="22" textAnchor="middle" className="fill-white text-[12.5px] font-bold">权威 DNS (双活托管)</text><text x="100" y="39" textAnchor="middle" className="fill-sky-100 text-[10.5px]">Anycast · DNSSEC · CAA</text></g>
        <g transform="translate(726, 56)"><rect width="150" height="54" rx="8" className="fill-white dark:fill-slate-900 stroke-sky-400 dark:stroke-sky-700" strokeWidth="1.5" /><text x="75" y="23" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">GSLB 智能调度</text><text x="75" y="40" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10.5px]">就近 PoP / 容灾切流</text></g>

        <line x1="196" y1="83" x2="244" y2="83" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" markerEnd="url(#edge-arrow-slate)" />
        <line x1="423" y1="83" x2="472" y2="83" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" markerEnd="url(#edge-arrow-slate)" />
        <line x1="676" y1="83" x2="722" y2="83" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.6" markerEnd="url(#edge-arrow-slate)" />

        <rect x="22" y="152" width="876" height="132" rx="12" className="fill-emerald-50/55 dark:fill-emerald-950/20 stroke-emerald-300 dark:stroke-emerald-800" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="40" y="175" className="fill-emerald-800 dark:fill-emerald-300 text-[12.5px] font-bold">第二层：HTTPS 数据面（边缘 Anycast CDN / WAF / 缓存命中与回源防护）</text>

        <g transform="translate(46, 194)"><rect width="150" height="72" rx="8" className="fill-emerald-600 dark:fill-emerald-700 stroke-emerald-800 dark:stroke-emerald-400" strokeWidth="1.8" /><text x="75" y="26" textAnchor="middle" className="fill-white text-[12.5px] font-bold">边缘 PoP 节点</text><text x="75" y="43" textAnchor="middle" className="fill-emerald-100 text-[10.5px]">TLS 1.3 / HTTP3 卸载</text><text x="75" y="59" textAnchor="middle" className="fill-emerald-100 text-[10.5px]">WAF / DDoS 清洗</text></g>
        <g transform="translate(246, 194)"><rect width="170" height="72" rx="8" className="fill-white dark:fill-slate-900 stroke-emerald-500 dark:stroke-emerald-600" strokeWidth="1.5" /><text x="85" y="26" textAnchor="middle" className="fill-emerald-900 dark:fill-emerald-200 text-[12.5px] font-bold">边缘缓存 (Cache)</text><text x="85" y="43" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10.5px]">HIT：毫秒级直接返回</text><text x="85" y="59" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10.5px]">MISS：请求合并防击穿</text></g>
        <g transform="translate(466, 194)"><rect width="166" height="72" rx="8" className="fill-amber-50 dark:fill-amber-950/45 stroke-amber-500 dark:stroke-amber-600" strokeWidth="1.5" /><text x="83" y="26" textAnchor="middle" className="fill-amber-900 dark:fill-amber-200 text-[12.5px] font-bold">回源盾 Origin Shield</text><text x="83" y="43" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10.5px]">多 PoP 二级汇聚回源</text><text x="83" y="59" textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10.5px]">大幅压降源站并发</text></g>
        <g transform="translate(682, 194)"><rect width="194" height="72" rx="8" className="fill-white dark:fill-slate-900 stroke-slate-400 dark:stroke-slate-600" strokeWidth="1.6" /><text x="97" y="24" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12.5px] font-bold">源站 L4/L7 网关</text><text x="97" y="42" textAnchor="middle" className="fill-slate-600 dark:fill-slate-400 text-[10.5px]">LVS/NLB → Nginx/Envoy</text><text x="97" y="59" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">mTLS/回源白名单 → Pod</text></g>

        <line x1="196" y1="230" x2="242" y2="230" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="1.8" markerEnd="url(#edge-arrow-emerald)" />
        <line x1="416" y1="230" x2="462" y2="230" className="stroke-amber-600 dark:stroke-amber-400" strokeWidth="1.8" strokeDasharray="5 3" markerEnd="url(#edge-arrow-amber)" />
        <line x1="632" y1="230" x2="678" y2="230" className="stroke-slate-600 dark:stroke-slate-400" strokeWidth="1.8" markerEnd="url(#edge-arrow-slate)" />

        <path d="M 121 110 L 121 190" fill="none" className="stroke-emerald-600 dark:stroke-emerald-400" strokeWidth="2" markerEnd="url(#edge-arrow-emerald)" />
        <rect x="74" y="131" width="94" height="19" rx="4" className="fill-emerald-600 dark:fill-emerald-700" />
        <text x="121" y="144" textAnchor="middle" className="fill-white text-[10px] font-semibold">HTTPS 1-RTT</text>

        <rect x="22" y="310" width="876" height="100" rx="12" className="fill-violet-50/65 dark:fill-violet-950/25 stroke-violet-300 dark:stroke-violet-800" strokeWidth="1.5" strokeDasharray="6 4" />
        <text x="40" y="333" className="fill-violet-800 dark:fill-violet-300 text-[12.5px] font-bold">第三层：SSL/TLS 证书自动化平面（PKI 签发 / ACME 校验 / 短周期轮换 / 到期拨测）</text>

        <g transform="translate(46, 346)"><rect width="190" height="48" rx="8" className="fill-violet-600 dark:fill-violet-700 stroke-violet-800 dark:stroke-violet-400" strokeWidth="1.6" /><text x="95" y="21" textAnchor="middle" className="fill-white text-[12px] font-bold">Public CA (ACME)</text><text x="95" y="37" textAnchor="middle" className="fill-violet-100 text-[10px]">Let&apos;s Encrypt / ZeroSSL / DigiCert</text></g>
        <g transform="translate(292, 346)"><rect width="195" height="48" rx="8" className="fill-white dark:fill-slate-900 stroke-violet-500 dark:stroke-violet-600" strokeWidth="1.5" /><text x="97.5" y="21" textAnchor="middle" className="fill-violet-900 dark:fill-violet-200 text-[12px] font-bold">cert-manager 控制器</text><text x="97.5" y="37" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">DNS-01 (通配符) / HTTP-01</text></g>
        <g transform="translate(544, 346)"><rect width="150" height="48" rx="8" className="fill-white dark:fill-slate-900 stroke-violet-400 dark:stroke-violet-700" strokeWidth="1.5" /><text x="75" y="21" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">Secret / KMS</text><text x="75" y="37" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">完整链 + 私钥托管</text></g>
        <g transform="translate(744, 346)"><rect width="132" height="48" rx="8" className="fill-white dark:fill-slate-900 stroke-violet-400 dark:stroke-violet-700" strokeWidth="1.5" /><text x="66" y="21" textAnchor="middle" className="fill-slate-900 dark:fill-slate-100 text-[12px] font-bold">黑盒拨测告警</text><text x="66" y="37" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px]">剩余天数 &lt; 15 天</text></g>

        <line x1="292" y1="370" x2="240" y2="370" className="stroke-violet-600 dark:stroke-violet-400" strokeWidth="1.6" markerEnd="url(#edge-arrow-violet)" />
        <line x1="487" y1="370" x2="540" y2="370" className="stroke-violet-600 dark:stroke-violet-400" strokeWidth="1.6" markerEnd="url(#edge-arrow-violet)" />
        <line x1="694" y1="370" x2="740" y2="370" className="stroke-violet-600 dark:stroke-violet-400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#edge-arrow-violet)" />
        <path d="M 619 346 L 619 296 L 121 296 L 121 270" fill="none" className="stroke-violet-500 dark:stroke-violet-400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#edge-arrow-violet)" />
        <path d="M 660 346 L 660 296 L 779 296 L 779 270" fill="none" className="stroke-violet-500 dark:stroke-violet-400" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#edge-arrow-violet)" />
      </svg>
    </div>
  );
}
