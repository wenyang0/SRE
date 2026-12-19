/**
 * 知识百科数据分卷 5：领域 17
 * - 17 上云成本节省与计算资源 FinOps 优化 (cloud-cost-finops)
 *
 * 重点聚焦：作为一线或资深 SRE / 运维工程师，如何用工程化手段帮公司系统性压缩现有云计算账单（常见节省幅度 25% ~ 55%）。
 */

import type { KnowledgeArticle } from '../knowledgeTypes';

export const ARTICLES_PART_5: KnowledgeArticle[] = [
  {
    id: 'cloud-cost-finops',
    domainNumber: '17',
    category: 'security-ai-infra',
    categoryLabel: '安全与 AI 基础设施',
    title: '上云成本节省与计算资源 FinOps 优化',
    shortDesc:
      '系统拆解运维工程师帮公司把现有云账单砍掉 25%~55% 的实战方法论：计算资源 Right-Sizing、RI/Savings Plans 与 Spot 分层调度、ARM64 降本、K8s 装箱率调优及隐形网络/存储账单治理。',
    keywords: ['FinOps', 'Right-Sizing', 'Spot 竞价', 'Savings Plans', 'Karpenter'],
    stars: 5,
    isPublished: true,
    updatedAt: '2026-12 精编版',
    readingMinutes: 26,
    overview: {
      lead: '在业务高速扩张期，“能跑起来就行”让云账单往往存在 30%~50% 的纯浪费：规格拍脑袋填大一倍、测试环境夜间 24 小时满血空转、K8s Request 虚高导致节点装箱率不到 25%、无人认领的孤儿云盘与快照默默扣费、甚至跨可用区和 NAT 网关流量费超过计算本身。资深运维工程师的价值，不仅在于半夜救火保可用性，更在于用工程化、可验证、不降 SLA 的手段把公司的每一分计算预算榨出最高 ROI。',
      whySreMatters: [
        '技术影响力最直接的业务语言：跟老板讲“我优化了 cgroup 参数”很难拿资源，但告诉管理层“在 P99 延迟不变的前提下，通过 Right-Sizing + ARM64 + Spot 混合调度，每月稳定为公司节省 18 万元计算账单”，就是硬核的业绩成果。',
        '成本优化与稳定性往往同源：清理虚高规格、建立精细化容量画像与自动弹性伸缩（HPA/Karpenter），不仅省钱，还能让高峰期扩容更快、故障爆炸半径更小。',
        '阻止隐形账单失控：无节制的高基数可观测指标、全量 Debug 日志与跨 AZ 大流量同步，往往在半年内悄无声息涨成第二大云账单杀手。',
      ],
      painPoints: [
        {
          title: '规格拍脑袋，长期大马拉小车',
          desc: '研发提单要 4C8G，上线后三个月平均 CPU 只有 4%、内存 18%，却因为“怕出事没人敢降配”，全公司几百台机器常年空烧按量电费。',
        },
        {
          title: 'K8s 迁移后账单反而比虚机更高',
          desc: '为了防被驱逐人人乱填超大 requests，调度器以为节点“满载”，实际物理 CPU 跑不到 20%，却不断触发 Cluster Autoscaler 新买昂贵节点。',
        },
        {
          title: '非生产环境 7×24 小时无效空转',
          desc: '开发、测试、压测与预发集群每晚 10 点到次日 8 点以及整个周末毫无流量，却和生产一样保持满副本计费，白白多付 65% 时间成本。',
        },
        {
          title: '看不懂账单里的“隐形刺客”',
          desc: '只盯着 ECS/EC2 实例费，忽略了 NAT 网关流量处理费、跨 AZ 复制费、公网出口带宽、未挂载 EBS/ESSD 孤儿盘、过期快照和老旧 EIP。',
        },
      ],
      productionRole:
        '上云成本优化（FinOps）处于平台工程与财务经营的交汇平面，横跨「账单分摊可视（OpenCost/标签规范）→ 容量画像与资源瘦身（Right-Sizing）→ 计费与弹性编排（RI/SP + Spot + Karpenter）→ 架构降本（ARM64/对象存储分层）→ 持续巡检治理」。',
    },
    principles: [
      {
        title: '第一板斧：计费模型分层组合（按需 + 预留实例/节省计划 + Spot 竞价）',
        badge: '立竿见影 · 省 30%~60%',
        body: '同样一台 4C8G 实例，不同购买方式的价格差距最高可达 **4~5 倍**。成熟的 SRE 会把集群计算需求切成“稳态基座 + 弹性波峰 + 容错批处理”三层，分别匹配最优计费方式。',
        keyPoints: [
          '稳态底盘（约 50%~70% 恒定水位）：全部覆盖 **Savings Plans / 节省计划 / 包年包月（RI）**，1 年期通常直降 30%~40%，3 年期可达 50%~65%；Compute Savings Plans 比绑定机型/区域的 RI 灵活得多，跨规格甚至迁移 Serverless 也能抵扣。',
          '可容错无状态与离线任务（20%~35%）：CI 构建 Runner、数据处理、AI 微调/推理弹性池、以及配有多副本回退的 stateless Web 服务，大胆切向 **Spot / 抢占式实例**，价格仅为按量的 15%~35%（省 65%~85%）。',
          '突发峰值缓冲（10%~15%）：仅对短时脉冲或无法容忍回收的瞬时流量使用 On-Demand 按量实例，配合 Karpenter 实现用完 3 分钟自动销毁。',
        ],
        snippet: {
          label: '计算资源“金字塔”黄金配比公式',
          code: `稳态业务基座 (60% 容量)  --> 1~3 年 Compute Savings Plans / 包年包月（稳省 35%~55%）
弹性可中断池 (25% 容量)  --> Spot / 抢占式多机型打散 + 按量兜底（省 65%~85%）
极短突发尖峰 (15% 容量)  --> On-Demand 按量弹性池，波峰过后自动缩零`,
        },
      },
      {
        title: '第二板斧：计算资源 Right-Sizing 与 K8s 装箱率（Bin-Packing）治理',
        badge: '核心基本功 · 省 20%~40%',
        body: '优化价格前必须先优化用量。如果一台机器本身买大了 3 倍，就算打 5 折依然是在浪费。在 K8s 集群里，决定买多少台节点的不是实际 usage，而是所有 Pod 的 **requests 之和**。',
        keyPoints: [
          '用真实 P95/P99 分位而非瞬时尖峰定规格：连续采集 14~30 天历史数据，结合 **VPA Recommender / Goldilocks** 输出科学建议值；CPU 建议按 P95 × 1.2，内存按 P99 × 1.25 留足安全缓冲。',
          '修正“CPU 虚高但内存吃紧”的畸形比例：Java 服务常是高内存型（1C:4G），用计算型机型（1C:2G）会造成一半 CPU 永远闲置；应按工作负载特性匹配通用型（c/m）、内存型（r）节点池。',
          '提升节点装箱率（Bin-Packing）：避免把 1C、2C、8C 不同规格的机器大杂烩混池；选择稍大的整规格机型（如 8C32G/16C64G）往往能显著降低 DaemonSet（日志/监控/CNI）的固定内存税占比，将实际装箱率从 25% 提至 65%+。',
        ],
        snippet: {
          label: '快速找出 K8s 中 Requests 严重虚高的“浪费大户” PromQL',
          code: `# 实际 CPU 使用率 / 申请 Requests 比例（低于 0.2 说明申请虚高 5 倍以上）
sum by (namespace, container) (rate(container_cpu_usage_seconds_total{container!=""}[7d]))
  / sum by (namespace, container) (kube_pod_container_resource_requests{resource="cpu"})

# 按闲置 CPU 核数降序排行（优先找大户收益最大！）
(sum by (namespace, pod) (kube_pod_container_resource_requests{resource="cpu"})
 - sum by (namespace, pod) (rate(container_cpu_usage_seconds_total[7d]))) > 0.5`,
        },
      },
      {
        title: '第三板斧：潮汐弹性伸缩与非生产环境定时启停（Scale-to-Zero）',
        badge: '零风险快赢 · 省 15%~30%',
        body: '对于流量呈明显昼夜波峰波谷的业务，以及所有 dev/staging/qa 测试环境，**“不用时别开着”**是全宇宙回报率最高的降本策略——无需改一行代码、零线上稳定性风险。',
        keyPoints: [
          '非生产环境自动关机：工作日 21:00 至次日 08:30 以及周六日全天，通过 **Kube-green / CronJob / Serverless 定时器** 把测试/预发 Deployment 缩容为 0，单此一项即可砍掉非生产计算费用的 **60%~70%**。',
          '生产环境潮汐 + 指标驱动伸缩：结合 **KEDA / HPA** 不仅支持按 CPU 扩容，还能在晚间低峰自动回收多余副本，并在大促/上班早高峰前通过 Cron 提前预热避免冷启动延迟。',
          '引入 Karpenter 取代老旧 Cluster Autoscaler：Karpenter 直接按待调度 Pod 实时需求毫秒级挑选最便宜且规格最贴合的节点机型，支持整合碎片（Consolidation）把空载老节点合并销毁，通常再降 **15%~25%**。',
        ],
      },
      {
        title: '第四板斧：异构芯片迁移（x86 → ARM64）与无状态算力形态升级',
        badge: '架构红利 · 省 20%~40%',
        body: '云厂商自研 ARM64 处理器（如 AWS Graviton、阿里云倚天、华为鲲鹏）和新一代 AMD 实例，在同等性能甚至更高单核吞吐下，单价往往比老代 x86 实例便宜 **20%~40%**。',
        keyPoints: [
          '多架构镜像一次打通：借助 Docker Buildx 同时构建 `linux/amd64,linux/arm64`，Go / Java / Python / Nginx / Redis / Kafka 等生态几乎开箱即跑，无需改业务代码。',
          '优先迁移老旧一代机型：检查账单中是否还躺着 m4/c5/ecs.g5 等老实例，平滑升级到同代 ARM64 或最新 AMD/Intel 机型，常出现“单价更便宜且 QPS 提升 25%”的双赢。',
          '极低频定时任务/低 QPS 内部工具迁移 Serverless（Lambda / FC / Cloud Run）：把原来霸占一台 2C4G ECS 每天只跑 5 分钟的脚本搬上 FaaS，成本直接从每月几百块降至几块钱。',
        ],
      },
      {
        title: '第五板斧：围剿“隐形账单杀手”（网络、存储、快照与可观测账单）',
        badge: '止血防漏 · 省 10%~25%',
        body: '很多公司查到最后震惊地发现：计算实例本身只占总账单的 55%，剩下 45% 竟然漏在了跨可用区流量、NAT 网关、孤儿云盘和昂贵的日志/监控软件费里！',
        keyPoints: [
          '消除无谓的 NAT 网关流量费：内网服务访问 S3/OSS/ECR/DynamoDB 务必配置 **VPC Endpoint / Gateway Endpoint（私网直连免费）**，瞬间砍掉几十 TB/月的 NAT 数据处理费。',
          '治理跨可用区（Cross-AZ）流量：开启 K8s **Topology Aware Routing**，让微服务尽量优先调用同可用区的缓存与上游服务，大幅削减 0.01~0.02 美元/GB 的双边跨区费。',
          '定期清扫孤儿资源：每周自动扫描并告警未挂载云盘（Unattached EBS/ESSD）、无主 EIP、闲置 Load Balancer、超过 90 天且无实例关联的陈旧快照、以及老旧 gp2 升级至更便宜且 IOPS 更高的 gp3。',
          '压降日志与监控存储费：清理无意义 INFO/DEBUG 刷屏日志；ES/SLS 热层仅留 7 天，冷数据转 S3/OSS/Glacier 或迁向 Loki/ClickHouse；严治 Prometheus 高基数指标。',
        ],
      },
    ],
    architecture: {
      diagramId: 'cloud-cost-finops',
      title: 'SRE 驱动的企业级 FinOps 降本增效闭环架构',
      caption: '遵循 FinOps 基金会核心飞轮：先看清每一分钱花在谁身上（Inform），再通过工程化自动化手段持续瘦身优化（Optimize），最后固化为常态化治理机制（Operate）。',
      flowNotes: [
        { step: '1. 成本可视与分摊（Inform）', detail: '统一资源 Tag（业务线/环境/Owner）+ OpenCost 精确拆解 K8s 命名空间与单个服务账单，让研发看得见自己的单位请求成本。' },
        { step: '2. 浪费识别与画像（Analyze）', detail: '基于 30 天 P95/P99 水位生成 Right-Sizing 报告，并自动检出孤儿盘、闲置 LB、NAT 高流量与过期非生产集群。' },
        { step: '3. 工程化执行降本（Optimize）', detail: '通过 Terraform / Karpenter / VPA / Kube-green / Buildx ARM64 与 RI/SP 购买自动化落地省钱动作，严守 SLO 红线。' },
        { step: '4. 预算护栏与复盘（Operate）', detail: '设置异常账单日环比暴涨告警、发 PR 自动估价（Infracost），并按月向管理层输出真实 ROI 省钱月报。' },
      ],
    },
    timeline: [
      {
        year: '2010–2016',
        title: '传统 IDC 与粗放上云期（Lift & Shift）',
        description: '企业习惯按峰值采购物理机，搬上公有云后延续“只买不退、只扩不缩”惯性，云账单开始失控暴涨。',
        milestoneTag: '账单黑盒',
      },
      {
        year: '2017–2020',
        title: '财务主导的 RI 折扣与 FinOps 概念兴起',
        description: 'AWS 推出 Compute Savings Plans，FinOps 基金会正式成立，业界意识到必须把财务、工程与业务绑在同一张成本看板上。',
        milestoneTag: '折扣治理',
      },
      {
        year: '2021–2024',
        title: '云原生细粒度 FinOps（Karpenter / ARM64 / OpenCost）',
        description: 'Karpenter 碎片整合、Graviton/倚天 ARM64 规模普及与 OpenCost 分摊开源标准让自动降本成为 K8s 平台标配能力。',
        milestoneTag: '自动瘦身',
      },
      {
        year: '2025+',
        title: 'AI GPU 算力与 Token 单位经济时代',
        description: '降本焦点延伸至昂贵 GPU 卡时利用率、KV Cache 吞吐、FP8/INT4 量化推理与每百万 Token 成本治理。',
        milestoneTag: 'AI FinOps',
      },
    ],
    comparison: {
      intro: '主流计算成本优化手段与开源工具实战对比（按见效速度与改造成本排序）：',
      columns: ['优化工具 / 手段', '定位类别', '主要优势', '注意事项 / 局限', '最适合场景'],
      rows: [
        {
          option: '非生产环境定时缩零 (Kube-green)',
          category: '零风险快赢',
          pros: '改动极小、不碰生产、立省 60%~70% 测试费',
          cons: '需配合研发沟通夜间联调白名单机制',
          bestFor: '开发、测试、预发、QA 环境',
        },
        {
          option: 'Savings Plans / RI 承诺折扣',
          category: '计费优化',
          pros: '无需改代码、稳省 30%~60% 恒定底盘费用',
          cons: '有 1~3 年承诺期，需精准估算稳态最低水位',
          bestFor: '生产稳态数据库、核心基座计算节点',
        },
        {
          option: 'Spot / 抢占式实例 + 多机型回退',
          category: '计费优化',
          pros: '单价直降 65%~85%，性价比天花板',
          cons: '云厂商随时可能提前 2 分钟回收实例',
          bestFor: '无状态多副本 Web、CI Runner、离线计算/批任务',
        },
        {
          option: 'Karpenter 动态节点编排',
          category: '弹性编排',
          pros: '自动挑最便宜机型并整合碎片空节点（Consolidation）',
          cons: '主要成熟于 AWS EKS，其他云需关注原生等效方案',
          bestFor: '负载波动大、多规格混跑的中大型 K8s 集群',
        },
        {
          option: '迁移 ARM64 (Graviton / 倚天)',
          category: '架构降本',
          pros: '同等算力降价 20%~40%，能耗更低',
          cons: '少数闭源 C/C++ 老旧依赖或特殊 SDK 需重编验证',
          bestFor: 'Go / Java / Python / Node / Nginx / Redis 微服务',
        },
        {
          option: 'OpenCost / Kubecost',
          category: '成本可视',
          pros: '精确拆解 K8s 命名空间与容器级成本分摊',
          cons: '需同步接入云账单 CUR/OSS 才能核算真实折后价',
          bestFor: '多团队共享集群成本透明化与 Showback',
        },
      ],
    },
    bestPractices: [
      {
        groupTitle: '第一阶段（第 1 周）：零风险快赢止血动作',
        items: [
          {
            title: '全量清理孤儿云盘、未绑定 EIP、闲置 LB 与超期快照',
            detail: '拉取资源清单按“最后挂载/活跃时间”发群确认 7 天无人认领即归档或销毁，立刻见效且零业务影响。',
            priority: '必做',
          },
          {
            title: '把存储卷 gp2 批量在线升级至 gp3，并打通 S3/OSS 内网 VPC Endpoint',
            detail: 'AWS gp3 默认便宜 20% 且免费给 3000 IOPS，热切换零停机；内网 Endpoint 直接省掉海量 NAT 流量费。',
            priority: '必做',
          },
          {
            title: '为 dev / staging / qa 环境落地夜间与周末自动缩零定时任务',
            detail: '每周节约超过 100 小时无效空转计费，保留一键手动“加班唤醒”开关消除研发抵触。',
            priority: '必做',
          },
        ],
      },
      {
        groupTitle: '第二阶段（1~2 个月）：计算资源瘦身与弹性升级',
        items: [
          {
            title: '基于 30 天 P95/P99 水位执行 Right-Sizing 与 K8s Requests 校准',
            detail: '优先攻坚浪费 TOP 20 的服务与数据库实例（遵循二八定律，前 20% 大户往往占 80% 可省空间），分批滚动验证尾延迟。',
            priority: '必做',
          },
          {
            title: '构建多架构镜像并灰度迁移无状态服务至 ARM64 节点池',
            detail: '先选 2~3 个典型 Java/Go/Python 服务做 AB 压测确认 P99 与单价收益，再按业务线逐步放量。',
            priority: '推荐',
          },
          {
            title: '推行 Spot + On-Demand 混合节点池与优雅摘流中断处理器',
            detail: '部署 Node Termination Handler 监听 2 分钟回收通知，第一时间 cordon + drain 保证请求零失败。',
            priority: '推荐',
          },
        ],
      },
      {
        groupTitle: '第三阶段（长期）：机制化 FinOps 治理护栏',
        items: [
          {
            title: '统一强制资源标签规范与预算异常日环比告警',
            detail: '所有 Terraform/K8s 资源必须带 team / env / service / owner 标签；账单日环比涨超 15% 自动推群排查（防某段死循环日志或失控扩容烧钱）。',
            priority: '必做',
          },
          {
            title: '在 Terraform PR 中接入 Infracost 自动预估每月新增账单',
            detail: '研发合并一笔基础设施改动前，机器直接在 PR 评论提示“本次新增将导致月账单 +$1,450”，把成本意识左移到设计阶段。',
            priority: '进阶',
          },
          {
            title: '追踪「单位业务成本（Unit Economics）」而非只盯总账单',
            detail: '业务翻 3 倍时总账单涨 1.5 倍反而是巨大的工程胜利！把核心指标落到“每百万请求计算成本 / 每活跃用户云成本”。',
            priority: '进阶',
          },
        ],
      },
    ],
    metricsAndTriage: {
      intro: '建立常态化成本可观测大盘，用工程指标持续追踪每一轮降本成效与反弹风险：',
      rows: [
        {
          metric: 'K8s CPU / 内存 Requests 利用率',
          meaning: '实际使用量 ÷ 申请 Requests 总量，反映研发填报虚高程度',
          healthyRange: '55% ~ 75%',
          alertThreshold: '< 30%（严重虚高浪费）',
          firstAction: '导出 TOP 10 浪费服务，对照 P95/P99 推动下调 Requests',
        },
        {
          metric: '集群节点装箱率（Bin-Packing）',
          meaning: '已分配 Requests ÷ 物理节点可分配总量',
          healthyRange: '65% ~ 82%',
          alertThreshold: '< 45%',
          firstAction: '合并碎片小规格节点池、调优 DaemonSet 并引入 Karpenter 整合',
        },
        {
          metric: 'Savings Plans / RI 覆盖率与利用率',
          meaning: '稳态按量被折扣覆盖的比例，以及已买承诺实际用满的比例',
          healthyRange: '覆盖 60%~75% · 利用 > 95%',
          alertThreshold: '利用 < 85%（买多了浪费）',
          firstAction: '切勿盲目按峰值买满 100%，按 30 天最低谷稳态保守增购',
        },
        {
          metric: 'Spot 实例中断回收率',
          meaning: '单位时间内抢占式实例被云厂商提前收回的比例',
          healthyRange: '< 5% / 周',
          alertThreshold: '> 15% / 天（频繁抖动）',
          firstAction: '扩大候选机型多样性（至少 6~10 种同代机型）并分散可用区',
        },
        {
          metric: 'NAT 网关 & 跨 AZ 流量占比',
          meaning: '网络隐形流量费占总云账单的比例',
          healthyRange: '< 8%',
          alertThreshold: '> 15%',
          firstAction: '检查是否漏配对象存储/镜像库 VPC Endpoint 及同区路由偏好',
        },
        {
          metric: '单位业务计算成本',
          meaning: '总计算费用 ÷ 百万 API 请求数（或日活/订单量）',
          healthyRange: '随规模持续下降趋势',
          alertThreshold: '周环比突增 > 15%',
          firstAction: '排查新上线服务是否有慢 SQL、死循环重试或无节制日志暴涨',
        },
      ],
    },
    trends: [
      {
        horizon: '当前落地',
        title: '自动化 Right-Sizing 与 Serverless 缩零成为默认标配',
        summary: '越来越多企业把“自动根据历史画像微调副本与资源配额”交给平台控制器自动执行，减少人工反复拉会催研发改 YAML。',
      },
      {
        horizon: '1~2 年',
        title: 'FinOps 与 GreenOps（绿色低碳）深度融合',
        summary: '更高效的 ARM 芯片、更低的无效空转与跨区绿色算力调度，同时降低云账单与 ESG 碳排放指标。',
      },
      {
        horizon: '2~3 年',
        title: 'AI GPU 算力与每百万 Token 成本治理成为 SRE 核心命题',
        summary: '围绕推理量化（FP8/INT4）、前缀缓存、异构算力池混跑与大小模型路由（小模型兜底 + 大模型攻坚）展开深度成本博弈。',
      },
    ],
    related: [
      {
        targetId: 'k8s-core-architecture',
        title: 'Kubernetes 核心架构与调优',
        relation: '前置基础',
        reason: '理解 Requests/Limits、QoS、HPA 与节点调度亲和性是提升集群装箱率的前提。',
      },
      {
        targetId: 'iac-gitops',
        title: 'IaC 与 GitOps 声明式交付',
        relation: '横向协同',
        reason: '所有资源标签规范、自动销毁规则与 Infracost PR 估价均需依托 Terraform 落地。',
      },
      {
        targetId: 'observability-stack',
        title: '可观测性全栈架构',
        relation: '横向协同',
        reason: '既要靠监控指标做 Right-Sizing，也要反向治理高基数指标与海量日志账单。',
      },
      {
        targetId: 'ai-infra-finops',
        title: 'AI 大模型基础设施与 FinOps',
        relation: '下游演进',
        reason: '将通用 CPU/内存降本方法论进一步延伸到昂贵的 GPU 集群与推理 Token 经济。',
      },
    ],
    glossary: [
      {
        term: 'FinOps',
        fullName: 'Cloud Financial Operations',
        definition: '融合财务、工程与业务团队的云财务运维实践文化，目标并非盲目省钱，而是最大化每一美元云支出的业务价值。',
      },
      {
        term: 'Right-Sizing',
        definition: '基于真实历史 CPU/内存/IO/网络水位，把过度配置的实例或容器精准调整为最匹配且留有合理余量的规格。',
      },
      {
        term: 'Savings Plans (SP)',
        definition: '云厂商的弹性承诺折扣模型：承诺每小时最低消费金额（1/3 年）即可在任意区域/机型甚至 FaaS 上自动抵扣享 30%~65% 折扣。',
      },
      {
        term: 'Spot / 抢占式实例',
        definition: '云厂商出售的闲置算力，价格仅为按量的 15%~35%，但当云端紧缺时会提前 1~2 分钟发回收通知。',
      },
      {
        term: 'Bin-Packing（装箱率）',
        definition: '衡量容器 Pod 在宿主机上排布紧凑程度的指标；碎片空隙越少、所需购买的云服务器总台数就越少。',
      },
      {
        term: 'Karpenter',
        definition: '开源下一代 K8s 节点自动扩缩器，支持绕过预设 NodeGroup 直接选择最便宜且贴合规格的实例并自动整合空节点。',
      },
      {
        term: 'OpenCost',
        definition: 'CNCF 沙箱开源云原生实时成本监测标准，可将集群账单按命名空间、标签、服务维度精确分摊。',
      },
      {
        term: 'Showback / Chargeback',
        definition: 'Showback 只透明展示各团队账单消耗激发节约意识；Chargeback 则真正从各业务线部门预算里划扣费用。',
      },
      {
        term: 'Unit Economics',
        definition: '单位业务成本（如每百万请求、每活跃用户或每单交易消耗多少算力费用），比单纯看总账单更能衡量架构效率。',
      },
      {
        term: 'VPC Endpoint',
        definition: '让云内私网流量直连 S3/OSS/镜像仓库等托管服务的免费/低价内网通道，绕开昂贵的 NAT 网关流量计费。',
      },
    ],
    faq: [
      {
        question: '生产用 Spot 竞价实例省钱，万一被云厂商突然回收影响线上 SLA 怎么办？',
        symptom: '担心使用抢占式实例后半夜掉节点引发 502 或接口失败。',
        answer: '切忌把“单副本数据库”或“仅有 1 份副本的服务”放在 Spot 上。正确姿势是把它放进“多副本无状态 + 多机型打散 + 自动优雅回退按量”的弹性层。',
        steps: [
          '关键稳态副本（至少保留 1~2 份兜底或 60% 基座）固定调度在 On-Demand/SP 节点池上。',
          '为 Spot 节点池配置至少 6~10 种同代等效机型跨多可用区分散，避免单一机型库存紧缺时集体被收。',
          '部署云厂商 Node Termination Handler 监听 2 分钟提前通知，触发即时 cordon/drain 摘流并补拉按量备用节点。',
        ],
      },
      {
        question: '研发同学为了怕出事，死活不肯调小虚高的 K8s Requests 怎么办？',
        symptom: '一提降配研发就担心“大促会 OOM 或抖动”，成本治理推不动。',
        answer: '千万不要靠行政命令硬压，要用数据说话 + 小步灰度 + 安全垫兜底消除心理恐惧。',
        steps: [
          '先用 Grafana/OpenCost 直观拉出该服务过去 30 天 P99 水位对比申请值，形成客观事实。',
          '优先从非生产与灰度小比例副本切入，保持内存 Limits 不变或留足 30% 缓冲，先降 CPU Request。',
          '建立“降配后若出现 P99 异常可 1 分钟一键回滚”的安全承诺，并把节省结果公开算入团队共同技术亮点。',
        ],
      },
      {
        question: '为什么我们上了 Kubernetes 以后，总云账单反而比以前直跑虚机贵了 30%？',
        symptom: '迁移云原生后老板质疑投入回报，节点越买越多。',
        answer: '通常不是 K8s 本身贵，而是“老习惯 + 新机制”叠加制造了三重隐性浪费。',
        steps: [
          '排查 Requests 虚高与重复 DaemonSet（日志、安全、网格 Sidecar 每节点各吃掉 1~2GB 固定内存）。',
          '排查是否每套微服务都顺手建了一个独立云 LoadBalancer（SLB/ALB）而非共享统一 Ingress 网关。',
          '排查是否所有跨可用区内部调用都在白交跨 AZ 流量费，以及是否忘记给集群配自动缩容策略。',
        ],
      },
      {
        question: '作为运维/SRE 工程师，怎么量化并向老板汇报降本成果？',
        symptom: '默默做了很多优化，但年底汇报时总账单因为业务增长反而涨了，显得没功劳。',
        answer: '绝对不要只汇报“总账单涨跌”，必须同步建立优化前后的基准单价对比与年度累计节省（Run-rate Savings）口径。',
        steps: [
          '记录每次行动前后的月度账单基线差额（如：停用 42 块孤儿盘立省 ¥6,800/月；迁移 ARM64 同吞吐降 28%）。',
          '核心汇报指标锚定「单位业务成本」（如每万次订单计算成本从 ¥1.42 降至 ¥0.89，降幅 37%）。',
          '同步展示 SLA 可用性与 P99 延迟基线，证明“省钱不是靠牺牲稳定性换来的”。',
        ],
      },
    ],
    interviews: [
      {
        id: 'finops-q1',
        level: '高频核心',
        question: '如果公司现在每月云账单高达 100 万且业务趋稳，给你 1 个季度时间降本，你会按什么顺序推进？',
        keyPoints: ['先可视分摊再动手', '快赢止血（孤儿/非生产/VPC Endpoint）', 'Right-Sizing 与 RI/SP', '长期护栏机制'],
        answer: '我会严格按“先止血、再瘦身、后谈价、建机制”四步走：① 第 1~2 周拉取账单拆解大头（通常计算/数据库/流量日志占 85%），立清孤儿盘/闲置 LB、接通内网 Endpoint、测试环境夜间定时缩零（立省 10%~15% 零风险）；② 第 3~6 周针对 TOP 20 消耗服务做 30 天 P95/P99 画像 Right-Sizing、校准 K8s Requests 并迁移无状态至 ARM64/Spot（再省 15%~25%）；③ 第 7~10 周在瘦身后的真实稳态水位上购买 1 年期 Compute Savings Plans 锁定折扣（切忌瘦身前就盲买 RI！），再省 20%~30%；④ 最后固化资源 Tag、OpenCost 分摊、Infracost PR 估价与预算暴涨告警防止反弹。',
      },
      {
        id: 'finops-q2',
        level: '高频核心',
        question: '为什么“一定要先做 Right-Sizing，再去买包年包月/Savings Plans”？',
        keyPoints: ['防止锁死浪费', '消除虚高基线', '避免 RI 利用率不足'],
        answer: '如果公司目前集群里有一半算力都是拍脑袋虚高填大或无人认领的空转实例，直接按当前水位买 1~3 年承诺折扣，相当于把浪费提前锁死成刚性固定支出。等后续做完瘦身降下规格时，已买的 RI/SP 利用率就会跌破 80%，钱还是白交。正确做法是先砍掉虚高用量，再对真正精瘦后的稳态基座买保守比例（如 65%~75%）承诺折扣。',
      },
      {
        id: 'finops-q3',
        level: '资深进阶',
        question: 'K8s 集群节点 CPU 实际利用率只有 15%，但 Autoscaler 还是不停在扩容新节点，根因是什么？怎么解？',
        keyPoints: ['调度基于 requests 非 usage', 'DaemonSet 固定税', '碎片/亲和性阻塞', 'Karpenter + VPA'],
        answer: '因为 kube-scheduler 和 Cluster Autoscaler 只看所有 Pod 的 resource requests 总和，不看真实监控利用率。当业务虚高填报 requests（例如实际用 0.1C 却申请 2C），或受限于反亲和性/PVC 可用区绑定/GPU 污点产生节点碎片时，调度器认为已有节点“已满”而强行扩容。解决思路：① 用 VPA/Goldilocks 对齐真实水位；② 排查拓扑约束与单机过大规格导致的碎片；③ 合理调整节点机型大小降低 DaemonSet 占比；④ 引入 Karpenter 开启 Consolidation 自动合并低负载节点。',
      },
      {
        id: 'finops-q4',
        level: '资深进阶',
        question: '除了算力实例本身，公有云账单里最容易被忽视的 4 个“隐形费用黑洞”是什么？',
        keyPoints: ['NAT 网关数据处理费', '跨可用区流量费', '孤儿 EBS/快照与公网 IP', '高基数可观测/日志存储'],
        answer: '① NAT 网关：通过 NAT 访问同区域对象存储或镜像仓库会产生巨额每 GB 过路费，必须配 VPC Endpoint 免费直连；② 跨 AZ 流量：微服务默认随机跨可用区调用数据库和缓存，两边各收流量费，可用 Topology Aware Routing 就近访问；③ 孤儿存储：实例销毁后遗留的云盘、闲置 LB、无人清理的多年快照与空挂弹性公网 IP；④ 日志与监控：失控刷屏的 DEBUG 日志、未冷热分层的 ES 集群以及高基数 Prometheus 标签爆炸。',
      },
      {
        id: 'finops-q5',
        level: '架构专家',
        question: '如何在不损失业务稳定性的前提下，把无状态核心业务平滑迁向 ARM64 与 Spot 混合集群？',
        keyPoints: ['多架构 Buildx 构建', 'AB 性能基线校验', 'Spot 多机型打散 + 兜底池', '优雅摘流与故障演练'],
        answer: '第一步用 Docker Buildx 产出 amd64/arm64 双架构 Manifest，先在测试和预发验证全量依赖兼容（重点盯 JNI/CGO 本地库与基础镜像）；第二步建独立 ARM64 节点池按 10% 权重切流，对比同等并发下的 P99 延迟、GC 与单位吞吐单价；第三步对 Spot 实例采用“稳态 On-Demand 兜底 + Spot 多机型（6~10 种）多 AZ 打散”拓扑，配合 Node Termination Handler 监听回收事件及时 cordon/drain，并定期在演练环境模拟节点被突然终止，确保业务零报错感知。',
      },
      {
        id: 'finops-q6',
        level: '架构专家',
        question: '在大模型（LLM）推理业务爆发后，SRE 如何做 GPU 算力与 Token 成本优化（AI FinOps）？',
        keyPoints: ['推理引擎优化(vLLM/FP8)', '区分显存与算力瓶颈', '弹性缩零与竞价', '大小模型路由分层'],
        answer: 'GPU 单卡小时价格动辄十数倍于 CPU，重点抓四层：① 底层引擎层：切向 vLLM / SGLang 启用 PagedAttention + Continuous Batching，配合 FP8/AWQ 量化把吞吐翻倍；② 调度与利用率层：盯紧 KV Cache 水位与等待队列而非单纯显存占比，合理设置 MIG/分时共享并在夜间低峰缩减副本；③ 采购层：离线微调/批处理任务用 Checkpoint 断点续训跑在 Spot GPU 池上；④ 架构协作层：推动业务引入前缀缓存（Prefix Caching）与路由分级——简单意图走廉价小模型，复杂推理才调用高价大模型。',
      },
    ],
  },
];
