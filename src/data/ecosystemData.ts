/**
 * 首页生态系统全景数据：云平台矩阵、跨云服务对照表、高频工具掌握度清单与交互式思维导图数据
 *
 * 所有内容与界面组件彻底解耦，日后想新增云平台、工具或思维导图节点时直接在这里追加即可。
 */

import type { LogoId } from '../components/TechLogos';

// ==================== 一、运维工程师必熟云平台全景 ====================

export type CloudRegionGroup = 'all' | 'global' | 'china' | 'edge';

export interface CloudPlatform {
  id: string;
  name: string;
  shortName: string;
  logoId: LogoId;
  group: Exclude<CloudRegionGroup, 'all'>;
  groupLabel: string;
  positioning: string;
  certPath: string;
  coreServices: { label: string; value: string }[];
  mustKnowTip: string;
  docsUrl: string;
  relatedArticleId: string;
}

export const CLOUD_PLATFORMS: CloudPlatform[] = [
  {
    id: 'aws',
    name: 'Amazon Web Services',
    shortName: 'AWS',
    logoId: 'aws',
    group: 'global',
    groupLabel: '国际公有云',
    positioning: '全球市场与生态标杆，出海业务与跨国架构首选底座',
    certPath: 'SAA → SAP / ANS / DevOps Pro',
    coreServices: [
      { label: '计算 / K8s', value: 'EC2 · EKS · Lambda · Fargate' },
      { label: '网络 / 入口', value: 'VPC · ALB / NLB · Route 53 · CloudFront' },
      { label: '存储 / 数据', value: 'S3 · EBS · RDS / Aurora · DynamoDB' },
      { label: '安全 / AI', value: 'IAM / KMS · WAF · SageMaker / Bedrock' },
    ],
    mustKnowTip: '重点吃透 IAM 最小权限策略、VPC 子网路由 / NAT 网关成本优化以及 EKS IRSA 身份联邦。',
    docsUrl: 'https://docs.aws.amazon.com/',
    relatedArticleId: 'iac-gitops',
  },
  {
    id: 'aliyun',
    name: '阿里云 Alibaba Cloud',
    shortName: '阿里云',
    logoId: 'aliyun',
    group: 'china',
    groupLabel: '国内公有云',
    positioning: '国内企业与电商互联网存量最大，云原生生态与 K8s 实践最深',
    certPath: 'ACA → ACP / ACE（云计算 / 云原生）',
    coreServices: [
      { label: '计算 / K8s', value: 'ECS · ACK / ASK · FC 函数计算' },
      { label: '网络 / 入口', value: 'VPC · SLB / ALB · 云解析 · CDN / DCDN' },
      { label: '存储 / 数据', value: 'OSS · ESSD · RDS / PolarDB · Lindorm' },
      { label: '运维 / 可观测', value: 'RAM · KMS · SLS 日志 · ARMS / Prometheus' },
    ],
    mustKnowTip: '必会 RAM 角色授权、ACK Terway 网络模式、SLB 转发策略与 SLS 日志采集降本。',
    docsUrl: 'https://help.aliyun.com/',
    relatedArticleId: 'k8s-core-architecture',
  },
  {
    id: 'gcp',
    name: 'Google Cloud Platform',
    shortName: 'GCP',
    logoId: 'gcp',
    group: 'global',
    groupLabel: '国际公有云',
    positioning: 'K8s 发源地，全球骨干网、大数据分析与 AI 算力体验出众',
    certPath: 'ACE → PCA（云架构师）/ CKA',
    coreServices: [
      { label: '计算 / K8s', value: 'GCE · GKE Autopilot · Cloud Run' },
      { label: '网络 / 入口', value: 'Global VPC · Cloud LB · Cloud Armor' },
      { label: '存储 / 数据', value: 'GCS · Cloud SQL / Spanner · BigQuery' },
      { label: '安全 / AI', value: 'IAM · Secret Manager · Vertex AI / TPU' },
    ],
    mustKnowTip: '重点体验全球单 VPC 与 GKE Autopilot 托管控制面，以及 Workload Identity 免密钥认证。',
    docsUrl: 'https://cloud.google.com/docs',
    relatedArticleId: 'k8s-core-architecture',
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    shortName: 'Azure',
    logoId: 'azure',
    group: 'global',
    groupLabel: '国际公有云',
    positioning: '欧美政企、制造业与混合云强项，AD 身份与 OpenAI 托管生态',
    certPath: 'AZ-104 → AZ-305（解决方案架构师）',
    coreServices: [
      { label: '计算 / K8s', value: 'Virtual Machines · AKS · Container Apps' },
      { label: '网络 / 入口', value: 'VNet · App Gateway · Front Door' },
      { label: '存储 / 数据', value: 'Blob · Azure SQL · Cosmos DB' },
      { label: '身份 / AI', value: 'Entra ID (AD) · Key Vault · Azure OpenAI' },
    ],
    mustKnowTip: '重点掌握 Entra ID 单点登录与 RBAC 继承模型，以及 Private Endpoint 内网私连架构。',
    docsUrl: 'https://learn.microsoft.com/zh-cn/azure/',
    relatedArticleId: 'security-devsecops',
  },
  {
    id: 'tencent',
    name: '腾讯云 Tencent Cloud',
    shortName: '腾讯云',
    logoId: 'tencent',
    group: 'china',
    groupLabel: '国内公有云',
    positioning: '音视频、游戏、社交与小程序生态首选，性价比与网络质量优秀',
    certPath: 'TCA → TCP（云架构 / 容器运维）',
    coreServices: [
      { label: '计算 / K8s', value: 'CVM · TKE · SCF 云函数 · EKS 弹性容器' },
      { label: '网络 / 入口', value: 'VPC · CLB · DNSPod · EdgeOne' },
      { label: '存储 / 数据', value: 'COS · CBS · TDSQL / CynosDB · CKafka' },
      { label: '运维 / 安全', value: 'CAM · CLS 日志 · TMP 托管 Prometheus' },
    ],
    mustKnowTip: '熟悉 TKE VPC-CNI 网络模型、DNSPod 解析切换与 EdgeOne 一体化安全加速。',
    docsUrl: 'https://cloud.tencent.com/document/product',
    relatedArticleId: 'dns-tls-cdn',
  },
  {
    id: 'huawei',
    name: '华为云 Huawei Cloud',
    shortName: '华为云',
    logoId: 'huawei',
    group: 'china',
    groupLabel: '国内公有云',
    positioning: '政务、金融信创与大型工业企业核心平台，鲲鹏 / 昇腾算力齐备',
    certPath: 'HCIA → HCIP / HCIE（Cloud Service）',
    coreServices: [
      { label: '计算 / K8s', value: 'ECS · CCE / CCI · FunctionGraph' },
      { label: '网络 / 入口', value: 'VPC · ELB · 云解析 · 企业路由器 ER' },
      { label: '存储 / 数据', value: 'OBS · EVS · GaussDB · MRS 大数据' },
      { label: 'AI / 运维', value: 'IAM · LTS 日志 · ModelArts / 昇腾 NPU' },
    ],
    mustKnowTip: '关注国密/信创适配（ARM64 镜像多架构构建）、GaussDB 主备切换与 LTS 审计日志。',
    docsUrl: 'https://support.huaweicloud.com/',
    relatedArticleId: 'os-kernel-hardware',
  },
  {
    id: 'volcengine',
    name: '火山引擎 Volcengine',
    shortName: '火山引擎',
    logoId: 'volcengine',
    group: 'china',
    groupLabel: '国内公有云',
    positioning: '字节云原生同源，近年来大模型推理、GPU 算力与直播增长极快',
    certPath: '云原生 / AI 基础设施专项认证',
    coreServices: [
      { label: '计算 / K8s', value: 'ECS · VKE · GPU 实例 · veFaaS' },
      { label: '网络 / 入口', value: 'VPC · CLB · TrafficRoute · 全站加速' },
      { label: '存储 / 数据', value: 'TOS · veDB · ByteHouse（ClickHouse）' },
      { label: 'AI / 大模型', value: '火山方舟 · 机器学习平台 · 推理加速' },
    ],
    mustKnowTip: '适合对比学习大规模 GPU 集群调度、RDMA RoCE 网络与 ByteHouse 实时日志分析。',
    docsUrl: 'https://www.volcengine.com/docs',
    relatedArticleId: 'ai-infra-finops',
  },
  {
    id: 'cloudflare',
    name: 'Cloudflare',
    shortName: 'Cloudflare',
    logoId: 'cloudflare',
    group: 'edge',
    groupLabel: '边缘与安全云',
    positioning: '全球 Anycast 边缘网络王者，DNS / WAF / DDoS 与零信任接入标配',
    certPath: '无硬性认证，以实战策略调优为核心',
    coreServices: [
      { label: 'DNS / 流量', value: 'Anycast DNS · Load Balancing · Argo' },
      { label: '安全 / 防护', value: 'WAF · DDoS 清洗 · Bot 管理 · Turnstile' },
      { label: '零信任接入', value: 'Zero Trust · Tunnel 内网穿透 · Access' },
      { label: '边缘计算', value: 'Workers · R2 对象存储（免出口费）' },
    ],
    mustKnowTip: 'SRE 务必掌握 Full (Strict) TLS 模式、缓存规则回源穿透排查及 R2 免流量费冷备思路。',
    docsUrl: 'https://developers.cloudflare.com/',
    relatedArticleId: 'dns-tls-cdn',
  },
];

/** 跨云核心服务对照表（多云/换云排查利器） */
export interface CrossCloudRow {
  capability: string;
  aws: string;
  aliyun: string;
  gcp: string;
  tencent: string;
  huawei: string;
}

export const CROSS_CLOUD_MATRIX: CrossCloudRow[] = [
  {
    capability: '虚拟机 / 弹性计算',
    aws: 'EC2',
    aliyun: 'ECS',
    gcp: 'Compute Engine',
    tencent: 'CVM',
    huawei: 'ECS',
  },
  {
    capability: '托管 Kubernetes',
    aws: 'EKS',
    aliyun: 'ACK / ASK',
    gcp: 'GKE',
    tencent: 'TKE',
    huawei: 'CCE',
  },
  {
    capability: 'Serverless 函数',
    aws: 'Lambda',
    aliyun: 'FC 函数计算',
    gcp: 'Cloud Functions / Run',
    tencent: 'SCF',
    huawei: 'FunctionGraph',
  },
  {
    capability: '对象存储',
    aws: 'S3',
    aliyun: 'OSS',
    gcp: 'Cloud Storage',
    tencent: 'COS',
    huawei: 'OBS',
  },
  {
    capability: '关系型数据库',
    aws: 'RDS / Aurora',
    aliyun: 'RDS / PolarDB',
    gcp: 'Cloud SQL / Spanner',
    tencent: 'TDSQL / CynosDB',
    huawei: 'RDS / GaussDB',
  },
  {
    capability: '负载均衡 / 入口',
    aws: 'ALB / NLB',
    aliyun: 'ALB / NLB / CLB',
    gcp: 'Cloud Load Balancing',
    tencent: 'CLB',
    huawei: 'ELB',
  },
  {
    capability: '身份与权限管理',
    aws: 'IAM',
    aliyun: 'RAM',
    gcp: 'Cloud IAM',
    tencent: 'CAM',
    huawei: 'IAM',
  },
  {
    capability: '日志 / 指标托管',
    aws: 'CloudWatch / AMP',
    aliyun: 'SLS / ARMS',
    gcp: 'Cloud Logging / Monitoring',
    tencent: 'CLS / TMP',
    huawei: 'LTS / AOM',
  },
  {
    capability: 'AI 与模型托管',
    aws: 'SageMaker / Bedrock',
    aliyun: 'PAI / 百炼',
    gcp: 'Vertex AI',
    tencent: 'TI 平台 / 混元',
    huawei: 'ModelArts / 盘古',
  },
];

// ==================== 二、需要精通 / 熟练 / 熟悉的技术栈与工具 ====================

export type ToolMastery = 'core' | 'proficient' | 'familiar';

export type ToolCategoryKey =
  | 'all'
  | 'os-network'
  | 'container-k8s'
  | 'cicd-iac'
  | 'observability'
  | 'data-mq'
  | 'lang-script'
  | 'security-ai';

export const TOOL_CATEGORIES: { key: ToolCategoryKey; label: string }[] = [
  { key: 'all', label: '全部工具' },
  { key: 'os-network', label: '系统与网络' },
  { key: 'container-k8s', label: '容器与 K8s' },
  { key: 'cicd-iac', label: 'CI/CD 与 IaC' },
  { key: 'observability', label: '可观测与告警' },
  { key: 'data-mq', label: '数据库与中间件' },
  { key: 'lang-script', label: '编程与脚本' },
  { key: 'security-ai', label: '安全与 AI 算力' },
];

export const MASTERY_META: Record<
  ToolMastery,
  { label: string; shortLabel: string; hint: string; colorClass: string }
> = {
  core: {
    label: '精通必会',
    shortLabel: '精通',
    hint: '高频生产核心，需掌握底层原理与排障调优',
    colorClass: 'text-rose-700 dark:text-rose-400',
  },
  proficient: {
    label: '熟练掌握',
    shortLabel: '熟练',
    hint: '日常交付与排障主力，能独立架构选型落地',
    colorClass: 'text-sky-700 dark:text-sky-400',
  },
  familiar: {
    label: '熟悉了解',
    shortLabel: '熟悉',
    hint: '按业务场景选学，能看懂架构并与团队协同',
    colorClass: 'text-slate-600 dark:text-slate-400',
  },
};

export interface TechToolItem {
  id: string;
  name: string;
  logoId: LogoId;
  category: Exclude<ToolCategoryKey, 'all'>;
  mastery: ToolMastery;
  summary: string;
  keySkills: string[];
  alternatives?: string;
  articleId: string;
}

export const TECH_TOOLS: TechToolItem[] = [
  // 系统与网络
  {
    id: 'linux',
    name: 'Linux',
    logoId: 'linux',
    category: 'os-network',
    mastery: 'core',
    summary: '服务器与容器底层基石，一切性能瓶颈的终极排查现场',
    keySkills: ['systemd / cgroups v2', 'perf / bpftrace 火焰图', 'TCP 内核参数调优'],
    articleId: 'os-kernel-hardware',
  },
  {
    id: 'nginx',
    name: 'Nginx / OpenResty',
    logoId: 'nginx',
    category: 'os-network',
    mastery: 'core',
    summary: '最普及的七层反向代理、TLS 卸载、限流与灰度入口',
    keySkills: ['长连接 keepalive 调优', 'Lua 动态路由与限流', '502 / 504 排障定位'],
    alternatives: 'HAProxy / Caddy / APISIX',
    articleId: 'modern-network-lb',
  },
  {
    id: 'envoy',
    name: 'Envoy Proxy',
    logoId: 'envoy',
    category: 'os-network',
    mastery: 'proficient',
    summary: '云原生服务网格与现代 Gateway API 的高性能数据面',
    keySkills: ['xDS 动态下发机制', '重试风暴与熔断配置', 'gRPC 负载均衡'],
    alternatives: 'Nginx / Traefik / APISIX',
    articleId: 'modern-network-lb',
  },
  {
    id: 'cilium',
    name: 'Cilium (eBPF)',
    logoId: 'cilium',
    category: 'os-network',
    mastery: 'familiar',
    summary: '基于 eBPF 的下一代 K8s CNI，彻底替代 iptables 高开销',
    keySkills: ['kube-proxy 无感替换', 'Hubble 流量可观测', 'L3–L7 NetworkPolicy'],
    alternatives: 'Calico / Flannel / Terway',
    articleId: 'modern-network-lb',
  },

  // 容器与 K8s
  {
    id: 'kubernetes',
    name: 'Kubernetes',
    logoId: 'kubernetes',
    category: 'container-k8s',
    mastery: 'core',
    summary: '云原生操作系统，现代微服务与算力调度唯一事实标准',
    keySkills: ['调度 / QoS / HPA 调优', 'RBAC 与 CRD Operator', 'etcd 备份恢复与升级'],
    articleId: 'k8s-core-architecture',
  },
  {
    id: 'docker',
    name: 'Docker / BuildKit',
    logoId: 'docker',
    category: 'container-k8s',
    mastery: 'core',
    summary: '镜像构建、本地联调与分层缓存加速的标准入口',
    keySkills: ['多阶段构建瘦身', 'Distroless 无壳镜像', 'ARM64 / AMD64 双架构'],
    alternatives: 'Podman / Kaniko',
    articleId: 'container-runtime-isolation',
  },
  {
    id: 'containerd',
    name: 'containerd',
    logoId: 'containerd',
    category: 'container-k8s',
    mastery: 'proficient',
    summary: 'K8s 生产默认轻量容器运行时，直连 CRI 与 OCI 标准',
    keySkills: ['crictl 排障常用命令', '镜像仓库 TLS 与加速', 'Nydus 懒加载拉取'],
    alternatives: 'CRI-O',
    articleId: 'container-runtime-isolation',
  },
  {
    id: 'helm',
    name: 'Helm',
    logoId: 'helm',
    category: 'container-k8s',
    mastery: 'core',
    summary: 'K8s 应用打包、多环境模板化与版本回滚核心工具',
    keySkills: ['Chart 模板与 Hook', 'Values 分层管理', 'helm diff 变更预审'],
    alternatives: 'Kustomize / Timoni',
    articleId: 'k8s-core-architecture',
  },
  {
    id: 'harbor',
    name: 'Harbor',
    logoId: 'harbor',
    category: 'container-k8s',
    mastery: 'proficient',
    summary: '企业级私有镜像仓库，内置扫描、签名与跨地域同步',
    keySkills: ['多地域复制与高可用', 'GC 垃圾回收防爆盘', '镜像防篡改签名'],
    alternatives: 'AWS ECR / 阿里云 ACR',
    articleId: 'devops-middleware',
  },
  {
    id: 'istio',
    name: 'Istio',
    logoId: 'istio',
    category: 'container-k8s',
    mastery: 'familiar',
    summary: '大型微服务零信任 mTLS、全链路灰度与故障注入网格',
    keySkills: ['Sidecar / Ambient 模式', 'VirtualService 切流', 'mTLS 证书轮转'],
    alternatives: 'Linkerd / Cilium Mesh',
    articleId: 'programming-microservices',
  },

  // CI/CD 与 IaC
  {
    id: 'terraform',
    name: 'Terraform / OpenTofu',
    logoId: 'terraform',
    category: 'cicd-iac',
    mastery: 'core',
    summary: '跨多云基础设施即代码（IaC）事实标准，消除手工点点点',
    keySkills: ['Remote State 锁管理', 'Module 复用与漂移检测', 'Plan / Apply 审批流'],
    alternatives: 'Pulumi / Crossplane',
    articleId: 'iac-gitops',
  },
  {
    id: 'argocd',
    name: 'Argo CD',
    logoId: 'argocd',
    category: 'cicd-iac',
    mastery: 'core',
    summary: 'K8s 声明式 GitOps 持续交付，Git 状态即线上真实状态',
    keySkills: ['App-of-Apps 多集群', 'Sync Wave 依赖编排', 'Drift 自动修复回滚'],
    alternatives: 'Flux CD',
    articleId: 'iac-gitops',
  },
  {
    id: 'git',
    name: 'Git',
    logoId: 'git',
    category: 'cicd-iac',
    mastery: 'core',
    summary: '代码、配置、Runbook 与变更审计的共同时间轴',
    keySkills: ['分支保护与 MR 规范', 'Rebase / Cherry-pick', 'GitOps 回滚审计'],
    articleId: 'devops-middleware',
  },
  {
    id: 'gitlab',
    name: 'GitLab CI',
    logoId: 'gitlab',
    category: 'cicd-iac',
    mastery: 'proficient',
    summary: '国内企业私有化最普及的一体化代码托管与流水线平台',
    keySkills: ['Runner 弹性扩缩', 'DAG 并行缓存加速', '模板化 include 复用'],
    alternatives: 'Jenkins / GitHub Actions',
    articleId: 'devops-middleware',
  },
  {
    id: 'github',
    name: 'GitHub Actions',
    logoId: 'github',
    category: 'cicd-iac',
    mastery: 'proficient',
    summary: '出海及开源项目首选自动化 CI/CD，生态插件极为丰富',
    keySkills: ['OIDC 免密对接云厂商', 'Matrix 多架构矩阵', 'Reusable Workflows'],
    alternatives: 'GitLab CI / Tekton',
    articleId: 'devops-middleware',
  },
  {
    id: 'ansible',
    name: 'Ansible',
    logoId: 'ansible',
    category: 'cicd-iac',
    mastery: 'proficient',
    summary: '无 Agent 批量配置管理与存量物理机/虚机初始化利器',
    keySkills: ['Role 模块化编排', '幂等性校验与 --check', '动态 Inventory 拉取'],
    alternatives: 'SaltStack / Puppet',
    articleId: 'iac-gitops',
  },
  {
    id: 'jenkins',
    name: 'Jenkins',
    logoId: 'jenkins',
    category: 'cicd-iac',
    mastery: 'familiar',
    summary: '存量大型传统企业高频使用的插件化构建流水线老将',
    keySkills: ['Jenkinsfile Shared Lib', 'K8s 动态 Pod Agent', '凭据与权限隔离'],
    alternatives: 'GitLab CI / Tekton',
    articleId: 'devops-middleware',
  },

  // 可观测与告警
  {
    id: 'prometheus',
    name: 'Prometheus / VM',
    logoId: 'prometheus',
    category: 'observability',
    mastery: 'core',
    summary: '云原生指标监控核心，PromQL 与多维标签告警标准语言',
    keySkills: ['高基数标签治理降本', 'RecordingRule 预聚合', 'VictoriaMetrics 长周期'],
    alternatives: 'Thanos / Mimir / Datadog',
    articleId: 'observability-stack',
  },
  {
    id: 'grafana',
    name: 'Grafana',
    logoId: 'grafana',
    category: 'observability',
    mastery: 'core',
    summary: 'Metrics / Logs / Traces 三位一体统一可视化与值班大盘',
    keySkills: ['RED / USE 黄金大盘', '变量钻取与链接跳转', 'Alerting 统一值班路由'],
    alternatives: 'Kibana / Datadog',
    articleId: 'observability-stack',
  },
  {
    id: 'otel',
    name: 'OpenTelemetry',
    logoId: 'otel',
    category: 'observability',
    mastery: 'proficient',
    summary: '新一代可观测采集与协议大一统标准，彻底告别厂商锁定',
    keySkills: ['OTel Collector 尾采样', 'W3C TraceContext 透传', 'Java/Python 无侵入探针'],
    alternatives: 'SkyWalking / Zipkin',
    articleId: 'observability-stack',
  },
  {
    id: 'loki',
    name: 'Grafana Loki',
    logoId: 'loki',
    category: 'observability',
    mastery: 'proficient',
    summary: '低成本云原生日志系统，仅索引标签并直存对象存储 S3/OSS',
    keySkills: ['LogQL 聚合排障', '高基数 Label 避坑', '存储成本相比 ES 降 70%'],
    alternatives: 'Elasticsearch / SLS',
    articleId: 'observability-stack',
  },
  {
    id: 'elk',
    name: 'ELK / OpenSearch',
    logoId: 'elk',
    category: 'observability',
    mastery: 'proficient',
    summary: '全文检索与复杂安全审计日志场景依旧不可替代的重武器',
    keySkills: ['ILM 冷热分层生命周期', '分片数与堆内存调优', 'Mapping 爆炸防控'],
    alternatives: 'Loki / ClickHouse',
    articleId: 'observability-stack',
  },
  {
    id: 'jaeger',
    name: 'Jaeger / Tempo',
    logoId: 'jaeger',
    category: 'observability',
    mastery: 'familiar',
    summary: '分布式链路追踪查询与慢调用根因瀑布图分析工具',
    keySkills: ['慢 Span 瓶颈定位', 'Logs ↔ Traces 互跳', '采样率与存储平衡'],
    alternatives: 'SkyWalking / Zipkin',
    articleId: 'observability-stack',
  },

  // 数据库与中间件
  {
    id: 'mysql',
    name: 'MySQL (InnoDB)',
    logoId: 'mysql',
    category: 'data-mq',
    mastery: 'core',
    summary: '业务核心 OLTP 关系库，SRE 需懂主从复制、锁与慢 SQL',
    keySkills: ['MGR / Orchestrator HA', 'GTID 半同步与延迟排查', 'DDL 在线变更防锁表'],
    alternatives: 'PolarDB / TiDB / OceanBase',
    articleId: 'database-cache-mq',
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    logoId: 'postgres',
    category: 'data-mq',
    mastery: 'proficient',
    summary: '现代应用、向量检索（pgvector）与云原生后端的宠儿',
    keySkills: ['Patroni 高可用自动切换', 'VACUUM 防事务 ID 回卷', 'PgBouncer 连接池'],
    alternatives: 'MySQL / CockroachDB',
    articleId: 'database-cache-mq',
  },
  {
    id: 'redis',
    name: 'Redis',
    logoId: 'redis',
    category: 'data-mq',
    mastery: 'core',
    summary: '高并发热点缓存、分布式锁与限流的核心内存引擎',
    keySkills: ['BigKey / HotKey 治理', '穿透 / 击穿 / 雪崩防护', 'Cluster 扩缩容防抖'],
    alternatives: 'Valkey / Dragonfly / KeyDB',
    articleId: 'database-cache-mq',
  },
  {
    id: 'kafka',
    name: 'Apache Kafka',
    logoId: 'kafka',
    category: 'data-mq',
    mastery: 'proficient',
    summary: '高吞吐消息总线与日志采集削峰填谷的数据大动脉',
    keySkills: ['KRaft 去 ZK 架构', 'Rebalance 积压排障', '分区副本与 ISR 调优'],
    alternatives: 'RocketMQ / Pulsar / Redpanda',
    articleId: 'database-cache-mq',
  },
  {
    id: 'clickhouse',
    name: 'ClickHouse',
    logoId: 'clickhouse',
    category: 'data-mq',
    mastery: 'familiar',
    summary: '极速列存 OLAP 引擎，海量大宽表日志、Trace 与成本分析神器',
    keySkills: ['MergeTree 分区排序键', '物化视图预计算', 'TTL 冷热数据分层'],
    alternatives: 'Doris / StarRocks',
    articleId: 'bigdata-lakehouse',
  },
  {
    id: 'etcd',
    name: 'etcd',
    logoId: 'etcd',
    category: 'data-mq',
    mastery: 'proficient',
    summary: 'K8s 唯一大脑状态库，对磁盘 fsync 与网络延迟极度敏感',
    keySkills: ['SSD 独立盘与 IOPS 基线', 'Quota 空间碎片整理', 'Snapshot 灾备演练'],
    articleId: 'k8s-core-architecture',
  },

  // 编程与脚本
  {
    id: 'python',
    name: 'Python',
    logoId: 'python',
    category: 'lang-script',
    mastery: 'core',
    summary: '运维自动化、巡检脚本、FastAPI 平台与 AI 工程第一胶水语言',
    keySkills: ['云 SDK / K8s client 自动化', 'FastAPI 内部运维 API', '异步并发与数据处理'],
    articleId: 'programming-microservices',
  },
  {
    id: 'go',
    name: 'Go (Golang)',
    logoId: 'go',
    category: 'lang-script',
    mastery: 'core',
    summary: '云原生黄金语言，K8s Operator、CLI 与高性能网关标配',
    keySkills: ['Kubebuilder / Informer', 'pprof 性能剖析排障', '单二进制静态交叉编译'],
    articleId: 'programming-microservices',
  },
  {
    id: 'bash',
    name: 'Shell / Bash',
    logoId: 'bash',
    category: 'lang-script',
    mastery: 'core',
    summary: '应急止血、文本三剑客（awk/sed/grep）与管道组合基本功',
    keySkills: ['set -euo pipefail 防御', 'awk / jq / xargs 排查', '系统巡检与安全基线'],
    articleId: 'os-kernel-hardware',
  },
  {
    id: 'java',
    name: 'Java (JVM)',
    logoId: 'java',
    category: 'lang-script',
    mastery: 'proficient',
    summary: '国内核心业务主力语言，SRE 必懂 JVM 内存、GC 与容器适配',
    keySkills: ['MaxRAMPercentage 防 OOM', 'Arthas 线上热诊断', 'G1 / ZGC 停顿调优'],
    articleId: 'programming-microservices',
  },

  // 安全与 AI 算力
  {
    id: 'vault',
    name: 'HashiCorp Vault',
    logoId: 'vault',
    category: 'security-ai',
    mastery: 'proficient',
    summary: '企业动态密钥、证书自动签发与凭据集中轮转保险箱',
    keySkills: ['K8s External Secrets 集成', '动态数据库短期凭据', '审计日志与解封高可用'],
    alternatives: 'KMS / Secrets Manager',
    articleId: 'security-devsecops',
  },
  {
    id: 'trivy',
    name: 'Trivy',
    logoId: 'trivy',
    category: 'security-ai',
    mastery: 'proficient',
    summary: '开箱即用的镜像 CVE 漏洞、IaC 与 K8s 配置误配扫描器',
    keySkills: ['CI 门禁高危漏洞阻断', 'SBOM 软件物料清单', 'Operator 持续巡检'],
    alternatives: 'Grype / Clair',
    articleId: 'security-devsecops',
  },
  {
    id: 'falco',
    name: 'Falco',
    logoId: 'falco',
    category: 'security-ai',
    mastery: 'familiar',
    summary: '基于 eBPF 系统调用的容器运行时入侵检测与告警探针',
    keySkills: ['异常反弹 Shell 告警', '敏感文件篡改审计', '规则降噪与 Webhook'],
    alternatives: 'Tetragon',
    articleId: 'security-devsecops',
  },
  {
    id: 'nvidia',
    name: 'CUDA / DCGM',
    logoId: 'nvidia',
    category: 'security-ai',
    mastery: 'proficient',
    summary: 'GPU 驱动、NVLink 拓扑、MIG 切分与显存温度遥测底座',
    keySkills: ['GPU Operator 自动化', 'DCGM 显存 / 功耗告警', 'ECC 坏卡隔离驱逐'],
    articleId: 'ai-infra-finops',
  },
  {
    id: 'vllm',
    name: 'vLLM',
    logoId: 'vllm',
    category: 'security-ai',
    mastery: 'familiar',
    summary: '大模型高吞吐推理引擎核心，PagedAttention 显著提升显存利用率',
    keySkills: ['KV Cache 显存容量评估', 'TTFT / TPOT 指标监控', 'TP 多卡张量并行'],
    alternatives: 'SGLang / TensorRT-LLM',
    articleId: 'ai-infra-finops',
  },
  {
    id: 'ray',
    name: 'Ray / KubeRay',
    logoId: 'ray',
    category: 'security-ai',
    mastery: 'familiar',
    summary: '云原生分布式训练、微调与批量推理任务编排框架',
    keySkills: ['异构节点弹性扩缩', 'Checkpoint 断点续训', '队列公平调度治理'],
    alternatives: 'Volcano / Kueue',
    articleId: 'ai-infra-finops',
  },
];

// ==================== 三、交互式 SRE 技能全景思维导图树 ====================

export interface MindMapNode {
  id: string;
  label: string;
  sublabel?: string;
  logoId?: LogoId;
  mastery?: ToolMastery;
  color: string; // tailwind dot/accent key
  summary: string;
  checklist?: string[];
  articleId?: string;
  children?: MindMapNode[];
}

export const MIND_MAP_TREE: MindMapNode = {
  id: 'root',
  label: '资深 SRE 技能全景',
  sublabel: '云原生 · 稳定性 · AI Infra',
  color: 'slate',
  summary:
    '覆盖现代互联网与企业级生产体系的 6 大核心能力支柱。点击任意节点即可展开分支、查看掌握要点并直达对应百科长文。',
  children: [
    {
      id: 'branch-cloud',
      label: '公有云与混合云底座',
      sublabel: '多云 · 成本 · 边缘',
      color: 'amber',
      summary: '掌握至少 1 家主力公有云全栈架构，并具备跨云抽象迁移与 FinOps 成本治理视野。',
      children: [
        {
          id: 'mm-aws',
          label: 'AWS / GCP / Azure',
          logoId: 'aws',
          mastery: 'core',
          color: 'amber',
          summary: '国际公有云三巨头，出海业务与跨国合规首选底座。',
          checklist: ['IAM 最小权限与角色联邦', 'VPC 路由、NAT 与专线互联', 'EKS / GKE 托管集群与 IRSA'],
          articleId: 'iac-gitops',
        },
        {
          id: 'mm-china-cloud',
          label: '阿里云 / 腾讯云 / 华为云',
          logoId: 'aliyun',
          mastery: 'core',
          color: 'amber',
          summary: '国内主力云底座，重点吃透 ACK / TKE / CCE、云数据库与日志托管体系。',
          checklist: ['RAM / CAM 权限与审计', 'SLB / CLB 与 WAF 高防联动', '信创 ARM64 与国密适配'],
          articleId: 'k8s-core-architecture',
        },
        {
          id: 'mm-edge',
          label: 'Cloudflare 边缘网络',
          logoId: 'cloudflare',
          mastery: 'proficient',
          color: 'amber',
          summary: '全球 Anycast DNS、DDoS 清洗、WAF 与零信任 Tunnel 接入利器。',
          checklist: ['Full Strict TLS 与回源鉴权', '缓存命中率调优防回源雪崩', 'Workers 与 R2 零出口费架构'],
          articleId: 'dns-tls-cdn',
        },
      ],
    },
    {
      id: 'branch-os-net',
      label: '系统内核与网络基石',
      sublabel: 'Linux · TCP · 网关',
      color: 'sky',
      summary: '一切故障的根因最终都落在 CPU、内存、磁盘 I/O 与网络协议栈。',
      children: [
        {
          id: 'mm-linux',
          label: 'Linux 内核与调优',
          logoId: 'linux',
          mastery: 'core',
          color: 'sky',
          summary: '深入进程调度、PageCache、cgroups v2、eBPF 与系统瓶颈剖析。',
          checklist: ['perf / bpftrace 生成火焰图', 'OOM Killer 与 NUMA 绑核排查', 'iostat / ss / tcpdump 定位'],
          articleId: 'os-kernel-hardware',
        },
        {
          id: 'mm-dns-tls',
          label: 'DNS / TLS 1.3 / CDN',
          logoId: 'nginx',
          mastery: 'core',
          color: 'sky',
          summary: '保障全球用户首包延迟（TTFB）与 HTTPS 安全握手的入口生命线。',
          checklist: ['HTTPDNS 与 GSLB 容灾切换', '证书自动化续期与轮转监控', 'QUIC / HTTP3 与回源优化'],
          articleId: 'dns-tls-cdn',
        },
        {
          id: 'mm-envoy-ebpf',
          label: 'Envoy / Cilium eBPF',
          logoId: 'cilium',
          mastery: 'proficient',
          color: 'sky',
          summary: '现代七层网关、服务网格数据面与高性能无 iptables 容器网络。',
          checklist: ['LVS → Envoy 多级负载均衡', '熔断、重试预算与限流策略', 'Hubble 可观测与网络策略'],
          articleId: 'modern-network-lb',
        },
      ],
    },
    {
      id: 'branch-k8s-gitops',
      label: '容器编排与交付体系',
      sublabel: 'K8s · GitOps · IaC',
      color: 'blue',
      summary: '以不可变基础设施与声明式 GitOps 取代脆弱的手工变更脚本。',
      children: [
        {
          id: 'mm-container',
          label: 'Docker / containerd',
          logoId: 'docker',
          mastery: 'core',
          color: 'blue',
          summary: '吃透 Namespace / Cgroups 隔离本质，打造轻量安全的多架构镜像。',
          checklist: ['多阶段构建与 Distroless', 'crictl 与镜像拉取加速', '安全上下文 non-root 规范'],
          articleId: 'container-runtime-isolation',
        },
        {
          id: 'mm-k8s',
          label: 'Kubernetes 与 Helm',
          logoId: 'kubernetes',
          mastery: 'core',
          color: 'blue',
          summary: '掌控控制面组件、调度器亲和性、弹性扩缩与生产多集群治理。',
          checklist: ['Requests/Limits 与 QoS 规划', 'etcd 备份恢复与版本平滑升级', 'HPA / VPA / KEDA 弹性策略'],
          articleId: 'k8s-core-architecture',
        },
        {
          id: 'mm-iac',
          label: 'Terraform 与 Argo CD',
          logoId: 'terraform',
          mastery: 'core',
          color: 'blue',
          summary: '云资源用 Terraform 编排，应用清单用 Argo CD 持续对账同步。',
          checklist: ['Remote State 加锁防并发破坏', 'GitOps 金丝雀 Rollouts 回滚', '环境漂移检测与审批流水线'],
          articleId: 'iac-gitops',
        },
      ],
    },
    {
      id: 'branch-data',
      label: '数据库与分布式中间件',
      sublabel: 'OLTP · 缓存 · MQ',
      color: 'teal',
      summary: '无状态服务好扩容，真正的架构稳定性难点永远在有状态数据层。',
      children: [
        {
          id: 'mm-mysql-pg',
          label: 'MySQL / PostgreSQL',
          logoId: 'mysql',
          mastery: 'core',
          color: 'teal',
          summary: '高可用主从切换、备份恢复演练、慢 SQL 治理与连接池保护。',
          checklist: ['PITR 时间点恢复实操演练', '锁等待、主从延迟与回卷治理', '分库分表与在线 DDL 工具'],
          articleId: 'database-cache-mq',
        },
        {
          id: 'mm-redis-kafka',
          label: 'Redis 与 Kafka',
          logoId: 'redis',
          mastery: 'core',
          color: 'teal',
          summary: '削峰填谷与高并发缓存双核，需防热点雪崩、消费积压与脑裂。',
          checklist: ['Redis BigKey / 热 Key 拆解', 'Kafka 分区倾斜与消费滞后', 'Cluster 扩容与容量水位规划'],
          articleId: 'database-cache-mq',
        },
        {
          id: 'mm-clickhouse',
          label: 'ClickHouse 湖仓分析',
          logoId: 'clickhouse',
          mastery: 'familiar',
          color: 'teal',
          summary: '支撑海量指标明细、审计查询、BI 报表与实时日志分析的列存引擎。',
          checklist: ['Iceberg / Delta 数据湖分层', '主键索引与分区键合理设计', 'TTL 冷热归档压降磁盘成本'],
          articleId: 'bigdata-lakehouse',
        },
      ],
    },
    {
      id: 'branch-obs',
      label: '可观测性与稳定性工程',
      sublabel: '指标 · 容灾 · SLO',
      color: 'indigo',
      summary: '把"出了事救火"升级为"靠数据提前发现、自动隔离与无责复盘"。',
      children: [
        {
          id: 'mm-prom-graf',
          label: 'Prometheus / Grafana',
          logoId: 'prometheus',
          mastery: 'core',
          color: 'indigo',
          summary: '构建 RED / USE 黄金指标大盘，杜绝高基数标签把监控打爆。',
          checklist: ['多窗口 Error Budget 告警', '告警降噪、收敛与分级值班', 'VictoriaMetrics 长期存储'],
          articleId: 'observability-stack',
        },
        {
          id: 'mm-otel-loki',
          label: 'OTel / Loki / ELK',
          logoId: 'otel',
          mastery: 'proficient',
          color: 'indigo',
          summary: '统一 TraceId 串联 Logs、Metrics 与 Profiles，把 MTTR 压至分钟级。',
          checklist: ['Collector 尾采样控制费用', 'Loki 对象存储低成本归档', '跨服务调用瀑布图定位慢点'],
          articleId: 'observability-stack',
        },
        {
          id: 'mm-chaos-sre',
          label: '多活容灾与 SRE 方法论',
          mastery: 'core',
          color: 'indigo',
          summary: '以 Cell 单元化、混沌演练与无责复盘构建组织级高可用护城河。',
          checklist: ['SLO / SLI / 错误预算落地', '同城双活 / 异地多活切换演练', 'Toil 自动化消除度量'],
          articleId: 'ha-dr-chaos',
        },
      ],
    },
    {
      id: 'branch-sec-ai',
      label: '编程、安全与 AI 算力',
      sublabel: '研发力 · 零信任 · GPU',
      color: 'rose',
      summary: '资深 SRE 的分水岭：能写工具平台、能守安全红线、能驾驭 GPU 大模型集群。',
      children: [
        {
          id: 'mm-langs',
          label: 'Python / Go / Java',
          logoId: 'go',
          mastery: 'core',
          color: 'rose',
          summary: '用代码消除重复劳动，打造自愈控制器、运维平台与高性能工具。',
          checklist: ['Go 开发 K8s Operator / CLI', 'Python 写自动化巡检与 API', 'Java JVM GC 与容器参数调优'],
          articleId: 'programming-microservices',
        },
        {
          id: 'mm-devsecops',
          label: 'Vault / Trivy / Falco',
          logoId: 'vault',
          mastery: 'proficient',
          color: 'rose',
          summary: '左移供应链扫描、动态密钥轮转与运行时入侵检测闭环。',
          checklist: ['镜像 CVE 门禁与 SBOM 清单', '杜绝明文 AK/SK 落入代码仓', '运行时异常系统调用告警'],
          articleId: 'security-devsecops',
        },
        {
          id: 'mm-ai-infra',
          label: 'CUDA / vLLM / FinOps',
          logoId: 'nvidia',
          mastery: 'proficient',
          color: 'rose',
          summary: '面向大模型时代的算力集群调度、推理吞吐优化与 Token 成本治理。',
          checklist: ['GPU 拓扑、NVLink 与坏卡自愈', 'vLLM KV Cache 与首字延迟', 'Spot 竞价与算力利用率提升'],
          articleId: 'ai-infra-finops',
        },
      ],
    },
  ],
};
