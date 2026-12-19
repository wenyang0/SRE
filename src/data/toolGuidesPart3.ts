/**
 * 工具详细指南 Part 3：可观测性与告警（6） + 数据库与中间件（6）= 12 款工具
 */
import type { ToolGuide } from './toolGuideTypes';

export const TOOL_GUIDES_PART_3: ToolGuide[] = [
  {
    id: 'prometheus',
    overview:
      'Prometheus 是云原生指标监控与告警系统的绝对核心，搭配 PromQL 多维标签查询语言与 Alertmanager，构建起现代 SRE 的 RED / USE 监控大盘与 SLO 错误预算告警底座。超大规模场景通常搭配 VictoriaMetrics / Thanos / Mimir 做长周期存储。',
    whenToUse: [
      '实时采集 K8s 集群、宿主机、数据库、Nginx 与业务自定义 HTTP/gRPC 指标',
      '编写基于多窗口 Error Budget 燃烧率的精准告警规则',
      '通过 Recording Rule 对高消耗查询做预聚合加速 Grafana 大盘',
    ],
    installTitle: '推荐用 kube-prometheus-stack 一键部署监控全家桶',
    installCode: `helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update
helm install kps prometheus-community/kube-prometheus-stack \\
  -n monitoring --create-namespace`,
    commands: [
      {
        title: '热校验配置文件与告警规则（避免误配搞挂监控）',
        desc: '变更 prometheus.yml 或 rules/*.yml 前必跑 promtool',
        code: `promtool check config /etc/prometheus/prometheus.yml
promtool check rules /etc/prometheus/rules/*.yml`,
      },
      {
        title: '高频 PromQL：接口 P99 延迟、错误率与 CPU 限流率',
        desc: '值班排障直接复制使用的黄金查询表达式',
        code: `# P99 响应延迟
histogram_quantile(0.99, sum(rate(http_request_duration_seconds_bucket[5m])) by (le, service))

# 5xx 错误率（%）
100 * sum(rate(http_requests_total{status=~"5.."}[5m])) by (service)
    / sum(rate(http_requests_total[5m])) by (service)

# 容器 CPU Throttling 比例
sum(rate(container_cpu_cfs_throttled_periods_total[5m])) by (pod)
  / sum(rate(container_cpu_cfs_periods_total[5m])) by (pod)`,
      },
      {
        title: '诊断哪些高基数指标正在打爆 TSDB 内存',
        desc: '排查 Prometheus 内存飙涨或查询缓慢的头号神器',
        code: `curl -s http://127.0.0.1:9090/api/v1/status/tsdb | jq '.data.seriesCountByMetricName[:15]'`,
      },
    ],
    usagePatterns: [
      {
        title: '多窗口 5xx 高错误率告警规则（Alerting Rule）',
        scenario: '避免单点偶发抖动半夜吵醒值班人员',
        language: 'yaml',
        code: `groups:
  - name: api-slo
    rules:
      - alert: HighApiErrorRate
        expr: |
          (sum(rate(http_requests_total{status=~"5.."}[5m])) by (service)
           / sum(rate(http_requests_total[5m])) by (service)) > 0.02
        for: 5m
        labels: { severity: critical }
        annotations:
          summary: "{{ $labels.service }} 5xx 错误率超过 2%"
          runbook: "https://wiki.internal/runbooks/api-5xx"`,
      },
    ],
    integrations: [
      {
        toolId: 'grafana',
        name: 'Grafana',
        role: '可视化大盘',
        howToPair: '连接 Prometheus / VictoriaMetrics 数据源展示 RED / USE 大盘',
      },
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '服务发现目标',
        howToPair: '通过 ServiceMonitor / PodMonitor 自动发现新增服务指标',
      },
      {
        toolId: 'otel',
        name: 'OpenTelemetry',
        role: '指标上报管道',
        howToPair: '接收 OTel Collector 转换的 Prometheus remote_write 指标',
      },
    ],
    bestPractices: [
      {
        title: '绝对严禁把 user_id / request_id / 动态 URL 放进 Label',
        detail: '高基数标签会引发时间序列爆炸，瞬间打满 TSDB 内存并拖慢全站大盘。',
        pitfall: '用 url path 做 label 前必须先归一化为路由模板（如 /orders/:id）。',
      },
      {
        title: '告警规则必须附带 Runbook 链接并基于症状而非原因告警',
        detail: '优先针对「用户错误率/延迟飙高」发 Pager，而非「单台机 CPU 80%」发深夜告警。',
      },
    ],
    triageTips: [
      {
        symptom: 'Prometheus 频繁 OOMKilled 或重启变慢',
        cause: '活跃 Series 数量过大（如出现高基数标签爆炸）或并发重查询',
        checkCmd: `curl -s http://127.0.0.1:9090/api/v1/status/tsdb | jq '.data.headStats'`,
      },
    ],
    officialDocsUrl: 'https://prometheus.io/docs/introduction/overview/',
    resources: [
      {
        label: 'Prometheus 官方文档',
        url: 'https://prometheus.io/docs/introduction/overview/',
        desc: 'PromQL、TSDB、Recording Rules 与 Alerting 规范',
      },
      {
        label: 'VictoriaMetrics 文档',
        url: 'https://docs.victoriametrics.com/',
        desc: '超低内存占用的 Prometheus 兼容长期存储替代方案',
      },
    ],
  },
  {
    id: 'grafana',
    overview:
      'Grafana 是统一的可观测性可视化与值班大盘平台，能够同时聚合 Prometheus（指标）、Loki/ES（日志）、Tempo/Jaeger（链路）与 MySQL/ClickHouse（业务数据），并支持一键下钻联动定位。',
    whenToUse: [
      '搭建全局服务健康总览、K8s 资源大盘与业务核心指标看板',
      '通过变量（$env / $service / $pod）打造一套大盘复用所有微服务',
      '配置 TraceId → 日志 → 指标互跳链接，缩短 MTTR 排障时长',
    ],
    installTitle: 'Helm 部署或本地 Docker 快速启动',
    installCode: `docker run -d --name grafana -p 3000:3000 grafana/grafana-oss:latest
# 默认账号密码均为 admin / admin，首次登录强制修改`,
    commands: [
      {
        title: '备份/导入 Dashboard JSON（Dashboard-as-Code）',
        desc: '将精心调优的大盘纳入 Git 版本控制，严禁只在 UI 手改不备份',
        code: `curl -s -H "Authorization: Bearer $GRAFANA_TOKEN" \\
  "https://grafana.example.com/api/dashboards/uid/<uid>" | jq '.dashboard' > dash.json`,
      },
    ],
    usagePatterns: [
      {
        title: '构建高信噪比服务大盘的黄金布局',
        scenario: '让值班人员 10 秒内判断「现在挂了没、影响多大、往哪查」',
        steps: [
          '第一行放核心 RED 指标：QPS（流量）、5xx 错误率、P50/P95/P99 延迟。',
          '第二行放依赖下游耗时：MySQL/Redis/MQ 调用延迟与上游错误分布。',
          '第三行放 USE 资源指标：CPU 限流、内存水位、GC 停顿与 Pod 重启次数。',
          '底部嵌入关联 Loki 错误日志面板，并与顶部 $service/$pod 变量联动。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '指标数据源',
        howToPair: '展示时序曲线与 SLO 达标率',
      },
      {
        toolId: 'loki',
        name: 'Grafana Loki',
        role: '日志数据源',
        howToPair: '在 Explore 界面同屏对比报错峰谷与原始异常日志',
      },
      {
        toolId: 'jaeger',
        name: 'Jaeger / Tempo',
        role: '追踪数据源',
        howToPair: '配置 Derived Fields 让日志里的 trace_id 可直接点开瀑布图',
      },
    ],
    bestPractices: [
      {
        title: '用 Provisioning / ConfigMap 将大盘 JSON 纳入 GitOps',
        detail: '避免误删或重建 Grafana 实例时丢失多年积累的业务看板。',
      },
      {
        title: '默认查询时间范围控制在 1h~6h，不要一打开就拉 30 天高分辨率数据',
        detail: '大幅减轻后端 Prometheus/Loki 的突发查询压力。',
      },
    ],
    triageTips: [
      {
        symptom: '大盘打开极慢甚至出现网关超时',
        cause: '单个面板同时查询上千条未聚合 Series 或步长过小',
        checkCmd: `# 在面板右上角打开 Query Inspector 查看实际执行耗时与返回 Series 数`,
      },
    ],
    officialDocsUrl: 'https://grafana.com/docs/grafana/latest/',
    resources: [
      {
        label: 'Grafana 官方文档',
        url: 'https://grafana.com/docs/grafana/latest/',
        desc: 'Provisioning、统一告警与数据源联动说明',
      },
      {
        label: 'Grafana 官方社区大盘库',
        url: 'https://grafana.com/grafana/dashboards/',
        desc: '直接复用 K8s / Node / Nginx / MySQL 等成熟 JSON 模板',
      },
    ],
  },
  {
    id: 'otel',
    overview:
      'OpenTelemetry（OTel）是 CNCF 事实上的可观测性采集、协议与语义约定大一统标准，统一了 Metrics、Logs、Traces 三大信号。接入一次即可灵活切换后端（Grafana / Datadog / 阿里云 ARMS），彻底告别厂商锁定。',
    whenToUse: [
      '新项目统一埋点标准，取代各自为政的 Zipkin/Jaeger/私有 SDK',
      '通过 OTel Collector 做数据脱敏、过滤、批处理与尾采样降本',
      '用 Java/Python 无侵入 Agent 自动注入分布式 TraceId',
    ],
    installTitle: '启动 OpenTelemetry Collector 并做配置校验',
    installCode: `docker run --rm -v $(pwd)/otel-config.yaml:/etc/otelcol/config.yaml \\
  otel/opentelemetry-collector-contrib:latest \\
  --config=/etc/otelcol/config.yaml`,
    commands: [
      {
        title: 'Java 服务无侵入挂载 OTel Agent 示例',
        desc: '零业务代码改动即可自动捕获 HTTP/gRPC/SQL 链路与 JVM 指标',
        code: `java -javaagent:/opt/otel/opentelemetry-javaagent.jar \\
  -Dotel.service.name=orders-service \\
  -Dotel.exporter.otlp.endpoint=http://otel-collector:4317 \\
  -jar app.jar`,
      },
    ],
    usagePatterns: [
      {
        title: 'OTel Collector 尾采样与分流管道配置',
        scenario: '100% 保留异常与慢请求链路，正常请求按 5% 采样，大幅削减存储账单',
        language: 'yaml',
        code: `receivers:
  otlp:
    protocols:
      grpc: { endpoint: 0.0.0.0:4317 }
      http: { endpoint: 0.0.0.0:4318 }
processors:
  batch: { send_batch_size: 1024, timeout: 5s }
  tail_sampling:
    decision_wait: 10s
    policies:
      - { name: errors, type: status_code, status_code: { status_codes: [ERROR] } }
      - { name: slow, type: latency, latency: { threshold_ms: 1500 } }
      - { name: sample, type: probabilistic, probabilistic: { sampling_percentage: 5 } }
exporters:
  otlp:
    endpoint: tempo:4317
    tls: { insecure: true }
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [tail_sampling, batch]
      exporters: [otlp]`,
      },
    ],
    integrations: [
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '指标存储',
        howToPair: 'Collector 可直接把 OTLP Metrics 转换推送到 Prometheus / VM',
      },
      {
        toolId: 'jaeger',
        name: 'Jaeger / Tempo',
        role: '链路后端',
        howToPair: '通过标准 OTLP gRPC (4317) 接收全部调用链 Span',
      },
      {
        toolId: 'loki',
        name: 'Grafana Loki',
        role: '日志后端',
        howToPair: '日志自动注入 trace_id 实现点击 Trace 直达关联日志',
      },
    ],
    bestPractices: [
      {
        title: '应用侧永远发给本机或同可用区 Collector，不要直连远程存储',
        detail: '由 Collector 统一承担重试、限流、尾采样与敏感字段脱敏职责。',
      },
      {
        title: '务必配置 memory_limiter 处理器放在 pipeline 最前端',
        detail: '防止流量突增时 Collector 自身被 OOMKilled 导致全站观测盲区。',
      },
    ],
    triageTips: [
      {
        symptom: '微服务链路断开，各服务各自生成独立 TraceId',
        cause: '跨进程调用未透传 W3C traceparent HTTP/MQ 请求头',
        checkCmd: `# 抓包或打印下游服务收到的 Header，确认 traceparent 是否存在`,
      },
    ],
    officialDocsUrl: 'https://opentelemetry.io/docs/',
    resources: [
      {
        label: 'OpenTelemetry 官方文档',
        url: 'https://opentelemetry.io/docs/',
        desc: '语义约定、Collector 部署架构与多语言 SDK 手册',
      },
    ],
  },
  {
    id: 'loki',
    overview:
      'Grafana Loki 是受 Prometheus 启发的云原生日志聚合系统：它不对日志正文建昂贵的全文倒排索引，只索引少量元数据标签，压缩后直接存进对象存储（S3/OSS），存储成本往往仅为 ELK 的 1/5~1/10。',
    whenToUse: [
      'K8s 容器日志归档与按服务/命名空间/关键字高效排障',
      '预算敏感的中大型团队希望替代高内存昂贵的 Elasticsearch 日志集群',
      '搭配 Grafana 实现指标异常点与日志流同屏钻取',
    ],
    installTitle: 'Helm 单体/微服务模式安装（生产推荐对接 S3/OSS）',
    installCode: `helm repo add grafana https://grafana.github.io/helm-charts
helm repo update
helm install loki grafana/loki -n monitoring --create-namespace`,
    commands: [
      {
        title: 'LogQL 高频生产查询语法（比 grep 更强大）',
        desc: '按标签收敛范围后，用 |= 过滤、| json 解析结构化字段并统计报错 QPS',
        code: `# 查 prod 环境订单服务近 15 分钟 ERROR 日志
{namespace="prod", app="orders"} |= "ERROR" | json | status >= 500

# 按分钟统计各服务 ERROR 日志条数趋势
sum by (app) (rate({namespace="prod"} |= "ERROR" [1m]))`,
      },
    ],
    usagePatterns: [
      {
        title: 'Promtail / Grafana Alloy 采集配置要点',
        scenario: '仅保留低基数标签，将高频变化的字段留在 JSON 日志正文里查询',
        steps: [
          '仅允许 namespace、cluster、app、env 等有限值标签作为 Loki Stream Label。',
          '严禁把 trace_id、user_id、ip、pod_ip 或时间戳做成 Label（会导致分片爆炸）。',
          '查询时通过 LogQL 的 | json 或 | logfmt 动态解析正文过滤，速度依然极快。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'grafana',
        name: 'Grafana',
        role: '检索与告警 UI',
        howToPair: '原生支持 LogQL 实时 tail、日志直方图与 TraceId 跳转',
      },
      {
        toolId: 'otel',
        name: 'OpenTelemetry',
        role: '日志采集标准',
        howToPair: '搭配 Grafana Alloy 或 OTel Collector 统一推送结构化日志',
      },
    ],
    bestPractices: [
      {
        title: '牢记「先缩标签，再做行过滤，最后做解析」',
        detail: 'Loki 并行切分查询对象存储，合理的时间窗口 + 精准 |= 行过滤速度飞快。',
      },
      {
        title: '开启 Ruler 与对象存储生命周期（TTL）策略',
        detail: '常规应用日志保留 14~30 天，合规审计日志转存冷归档层。',
      },
    ],
    triageTips: [
      {
        symptom: '写入报 maximum active stream limit exceeded',
        cause: '采集配置中误引入了高基数 Label（如 filename 或动态 Pod Hash）',
        checkCmd: `# 检查 Alloy/Promtail relabel_configs 并立即清理高基数标签`,
      },
    ],
    officialDocsUrl: 'https://grafana.com/docs/loki/latest/',
    resources: [
      {
        label: 'Grafana Loki 官方文档',
        url: 'https://grafana.com/docs/loki/latest/',
        desc: 'LogQL 教程、对象存储架构与高基数治理',
      },
    ],
  },
  {
    id: 'elk',
    overview:
      'ELK（Elasticsearch + Logstash/Filebeat + Kibana）及其开源分支 OpenSearch 仍是全文检索、安全审计日志分析与复杂多维度聚合查询的重武器，在业务搜索与等保合规场景不可替代。',
    whenToUse: [
      '需要对海量日志任意字段做毫秒级全文倒排检索与复杂聚合分析',
      '等保合规与 SOC 安全团队需要长达 180 天以上的审计事件检索',
      '兼顾电商站内搜索、模糊匹配与多条件筛选业务需求',
    ],
    installTitle: '本地单节点安全测试与健康检查',
    installCode: `# 查看集群健康状态与分片分布
curl -s http://127.0.0.1:9200/_cluster/health?pretty
curl -s http://127.0.0.1:9200/_cat/indices?v | sort -k4`,
    commands: [
      {
        title: '诊断 Yellow / Red 异常分片与磁盘水位',
        desc: '快速排查写入拒绝或副本未分配问题',
        code: `curl -s http://127.0.0.1:9200/_cluster/allocation/explain | jq
curl -s http://127.0.0.1:9200/_cat/allocation?v`,
      },
      {
        title: '查看 JVM 堆内存与节点负载',
        desc: 'ES 节点卡顿常见于堆内存超过 31GB 或 GC 长时间停顿',
        code: `curl -s http://127.0.0.1:9200/_cat/nodes?v&h=name,heap.percent,ram.percent,cpu,load_1m`,
      },
    ],
    usagePatterns: [
      {
        title: 'ILM 冷热分层生命周期策略思路',
        scenario: '大幅降低 180 天审计日志存储成本',
        steps: [
          'Hot 层（SSD，1~3 天）：承载高并发实时写入与最新排障检索。',
          'Warm 层（只读合并 Segment，4~30 天）：forceMerge 压缩分片并迁至低价盘。',
          'Cold / Delete 层（30~180 天）：关闭副本或迁移至快照/对象存储，到期自动清理。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'kafka',
        name: 'Apache Kafka',
        role: '写入削峰缓冲',
        howToPair: '日志峰值先入 Kafka 再由 Logstash 匀速消费，保护 ES 不被打挂',
      },
      {
        toolId: 'grafana',
        name: 'Grafana',
        role: '统一大盘展示',
        howToPair: '可直接在 Grafana 中结合 Prometheus 与 ES 报错聚合做联合看板',
      },
    ],
    bestPractices: [
      {
        title: '单节点 JVM 堆内存永远不要超过 31GB（留出压缩指针优势）',
        detail: '物理内存 64GB 的机器建议给 ES 堆设 30GB，剩余留给 OS PageCache 加速检索。',
      },
      {
        title: '严控单个分片大小在 20~50GB 区间并禁止任意动态 Mapping',
        detail: '业务乱打 JSON 字段极易触发 mapping explosion 导致整个集群崩溃。',
      },
    ],
    triageTips: [
      {
        symptom: '集群突然只读，报错 flood stage disk watermark exceeded',
        cause: '某数据节点磁盘使用率超过 95% 触发保护锁',
        checkCmd: `# 清理过期索引腾出空间后解除只读锁:
curl -X PUT "localhost:9200/_all/_settings" -H 'Content-Type: application/json' -d '{"index.blocks.read_only_allow_delete": null}'`,
      },
    ],
    officialDocsUrl: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html',
    resources: [
      {
        label: 'Elasticsearch 官方手册',
        url: 'https://www.elastic.co/guide/en/elasticsearch/reference/current/index.html',
        desc: 'ILM 策略、分片规划与性能调优权威指南',
      },
      {
        label: 'OpenSearch 文档',
        url: 'https://opensearch.org/docs/latest/',
        desc: 'Apache 2.0 协议的开源分支替代文档',
      },
    ],
  },
  {
    id: 'jaeger',
    overview:
      'Jaeger（及 Grafana Tempo）是分布式链路追踪查询与慢调用根因分析工具。通过瀑布图直观呈现一次请求穿越网关、微服务、Redis 与 MySQL 各自消耗了多少毫秒，迅速锁定真正的慢点。',
    whenToUse: [
      '接口整体耗时从 50ms 劣化到 2s，需要快速定位究竟卡在哪个下游',
      '分析串行 N+1 数据库查询或放大性的扇出调用拓扑',
      '从报警日志中的 trace_id 一键跳转到完整分布式调用链',
    ],
    installTitle: '本地 all-in-one 快速体验',
    installCode: `docker run -d --name jaeger \\
  -p 16686:16686 -p 4317:4317 -p 4318:4318 \\
  jaegertracing/all-in-one:latest`,
    commands: [
      {
        title: '通过 HTTP API 查询某服务近期慢 Trace',
        desc: '自动化巡检慢链路或集成到故障排查脚本',
        code: `curl -s "http://127.0.0.1:16686/api/traces?service=orders&minDuration=1s&limit=10" | jq '.data[].traceID'`,
      },
    ],
    usagePatterns: [
      {
        title: 'Grafana Tempo vs Jaeger 选型建议',
        scenario: '大规模集群控制 Tracing 账单的常见决策',
        steps: [
          'Jaeger v2 原生基于 OTel Collector 架构，查询 UI 清晰，适合中大型团队独立使用。',
          'Grafana Tempo 免索引直存 S3/OSS 对象存储，存储成本极低，与 Grafana/Loki 联动体验极佳。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'otel',
        name: 'OpenTelemetry',
        role: '采集协议标准',
        howToPair: '全面迁移到标准 OTLP gRPC (4317) 上报，不再绑定私有 SDK',
      },
      {
        toolId: 'grafana',
        name: 'Grafana',
        role: '统一排查入口',
        howToPair: '在 Loki 日志里点击 trace_id 直接打开对应瀑布图',
      },
    ],
    bestPractices: [
      {
        title: '不要无采样 100% 全量保留正常健康检查链路',
        detail: '在 Collector 过滤 /healthz、/metrics 探针，并用尾采样保住 100% 报错与慢请求。',
      },
    ],
    triageTips: [
      {
        symptom: '瀑布图出现「子 Span 开始时间早于父 Span」的时间错位',
        cause: '不同宿主机之间系统时钟存在偏差',
        checkCmd: `chronyc tracking  # 检查并修复节点 NTP 时间同步`,
      },
    ],
    officialDocsUrl: 'https://www.jaegertracing.io/docs/',
    resources: [
      {
        label: 'Jaeger 官方文档',
        url: 'https://www.jaegertracing.io/docs/',
        desc: '架构部署、采样策略与 OTLP 集成指南',
      },
      {
        label: 'Grafana Tempo 文档',
        url: 'https://grafana.com/docs/tempo/latest/',
        desc: '基于对象存储的低成本链路后端',
      },
    ],
  },
  {
    id: 'mysql',
    overview:
      'MySQL（InnoDB）是国内电商、金融与企业核心系统最普及的关系型 OLTP 数据库。SRE 不必成为专职 DBA，但必须吃透主从复制延迟、行锁/元数据锁、慢 SQL 剖析、在线 DDL 与时间点恢复（PITR）演练。',
    whenToUse: [
      '核心交易账务、订单、用户等强一致事务场景',
      '排查数据库连接数打满、死锁、主从延迟与 CPU 100% 突发',
      '规划定期物理备份（XtraBackup）与 Binlog 闪回恢复演练',
    ],
    installTitle: '客户端连接与基础状态探查',
    installCode: `mysql -h 127.0.0.1 -P 3306 -u sre_ro -p`,
    commands: [
      {
        title: '紧急排障：查活跃线程、长事务与锁等待',
        desc: '线上数据库连接打满或接口集体超时时第一时间执行',
        code: `SHOW FULL PROCESSLIST;
SELECT trx_id, trx_state, trx_started, trx_query FROM information_schema.innodb_trx ORDER BY trx_started;
SELECT * FROM performance_schema.data_lock_waits LIMIT 10;`,
      },
      {
        title: '检查主从复制健康与延迟秒数',
        desc: '排查读写分离读到旧数据或高可用切换风险',
        code: `SHOW REPLICA STATUS\\G   -- MySQL 8.0+ (旧版用 SHOW SLAVE STATUS\\G)`,
      },
      {
        title: '分析慢 SQL 执行计划与索引命中',
        desc: '定位全表扫描（type=ALL）与临时表排序（Using filesort）',
        code: `EXPLAIN FORMAT=TREE SELECT * FROM orders WHERE user_id = 1001 ORDER BY created_at DESC LIMIT 20;`,
      },
      {
        title: 'mysqldump 在线一致性热备（中小库）',
        desc: 'InnoDB 表务必加 --single-transaction 防锁表',
        code: `mysqldump --single-transaction --master-data=2 --routines --triggers app_db | gzip > backup_$(date +%F).sql.gz`,
      },
    ],
    usagePatterns: [
      {
        title: '生产安全在线改表（DDL）规范',
        scenario: '禁止在高峰期直接对千万级大表执行阻塞性 ALTER TABLE',
        steps: [
          '优先确认是否支持 MySQL 8.0 ALGORITHM=INSTANT 秒级加列。',
          '否则使用 pt-online-schema-change 或 gh-ost 工具做异步拷贝原子切换。',
          '改表前必须评估磁盘剩余空间 >= 原表 2 倍，并提前通知业务关注主从延迟。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '指标监控',
        howToPair: '部署 mysqld_exporter 监控 QPS、连接池水位、Buffer Pool 命中率与主从延迟',
      },
      {
        toolId: 'redis',
        name: 'Redis',
        role: '热点缓存保护',
        howToPair: '挡住 90%+ 高频读请求，防止突发流量直接穿透打崩数据库',
      },
    ],
    bestPractices: [
      {
        title: '定期执行「真备份恢复演练」，没有恢复验证过的备份等于没有备份',
        detail: '每月自动把备份还原到隔离实例并校验表行数与校验和。',
      },
      {
        title: '应用必须配齐连接池上限与慢 SQL 超时保护',
        detail: '禁止业务使用 root 账号连接线上库，为 SRE 与只读分析分配独立受限账号。',
      },
    ],
    triageTips: [
      {
        symptom: '简单查询也被卡住，PROCESSLIST 满屏 Waiting for table metadata lock',
        cause: '存在未提交的长事务持有 MDL 读锁，阻塞了后续 ALTER/DDL 与所有新查询',
        checkCmd: `SELECT * FROM information_schema.innodb_trx ORDER BY trx_started LIMIT 5;`,
      },
    ],
    officialDocsUrl: 'https://dev.mysql.com/doc/refman/8.0/en/',
    resources: [
      {
        label: 'MySQL 8.0 官方手册',
        url: 'https://dev.mysql.com/doc/refman/8.0/en/',
        desc: 'InnoDB 锁机制、复制拓扑与性能模式文档',
      },
    ],
  },
  {
    id: 'postgres',
    overview:
      'PostgreSQL 凭借强大的 SQL 标准兼容性、JSONB 半结构化查询、GIS 地理与 pgvector 向量扩展，已成为现代云原生应用、SaaS 后端与 AI RAG 知识库的首选关系数据库。',
    whenToUse: [
      '复杂多表分析事务、JSONB 与地理信息（PostGIS）混合业务',
      'AI 应用轻量向量检索（pgvector）免去单独维护独立向量库',
      '使用 Patroni + etcd 构建自动化高可用主从故障切换集群',
    ],
    installTitle: '客户端安装与连接测试',
    installCode: `psql "host=127.0.0.1 port=5432 dbname=app user=sre_ro"`,
    commands: [
      {
        title: '查看当前慢查询、阻塞锁与连接数分布',
        desc: 'PG 排障最常敲的 pg_stat_activity 视图',
        code: `SELECT pid, usename, state, now() - query_start AS duration, left(query, 80)
FROM pg_stat_activity
WHERE state != 'idle' ORDER BY duration DESC LIMIT 20;`,
      },
      {
        title: '排查表膨胀与事务 ID（XID）回卷风险',
        desc: 'PG 独有的致命风险，必须纳入常规监控告警',
        code: `SELECT relname, n_live_tup, n_dead_tup, last_autovacuum
FROM pg_stat_user_tables ORDER BY n_dead_tup DESC LIMIT 15;`,
      },
      {
        title: '在线无锁创建索引（生产规范）',
        desc: '普通 CREATE INDEX 会阻塞写入，大表务必加 CONCURRENTLY',
        code: `CREATE INDEX CONCURRENTLY idx_orders_user_created ON orders (user_id, created_at DESC);`,
      },
    ],
    usagePatterns: [
      {
        title: '高并发场景必须前置 PgBouncer 连接池',
        scenario: 'PostgreSQL 每连接是一个独立进程，直连数千 Pod 会迅速耗尽内存与切换开销',
        steps: [
          '在业务 Pod 与 PG 之间部署 PgBouncer（推荐 transaction 事务级复用模式）。',
          '将客户端数千连接收敛为后端 50~150 个活跃数据库连接。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'etcd',
        name: 'etcd',
        role: 'HA 选主协调',
        howToPair: 'Patroni 利用 etcd 分布式锁实现毫秒级防脑裂自动切主',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '关键指标监控',
        howToPair: '采集 postgres_exporter 重点告警连接数、死元组膨胀与 XID 年龄',
      },
    ],
    bestPractices: [
      {
        title: '绝不能忽视 Autovacuum 与 idle in transaction 长空闲事务',
        detail: '单个挂起事务会阻止全库清理死元组，导致磁盘飙涨与查询性能雪崩。',
      },
      {
        title: '生产统一设置 statement_timeout 与 idle_in_transaction_session_timeout',
        detail: '防止一条异常 SQL 或未关闭会话长期占用连接和锁资源。',
      },
    ],
    triageTips: [
      {
        symptom: '连接报错 remaining connection slots are reserved',
        cause: '活跃或闲置连接打满 max_connections 上限',
        checkCmd: `SELECT state, count(*) FROM pg_stat_activity GROUP BY state;`,
      },
    ],
    officialDocsUrl: 'https://www.postgresql.org/docs/current/',
    resources: [
      {
        label: 'PostgreSQL 官方文档',
        url: 'https://www.postgresql.org/docs/current/',
        desc: '公认最清晰的数据库参考手册',
      },
      {
        label: 'pgvector 向量扩展仓库',
        url: 'https://github.com/pgvector/pgvector',
        desc: '在 PG 中直接构建 AI 向量检索与 HNSW 索引',
      },
    ],
  },
  {
    id: 'redis',
    overview:
      'Redis 是超高性能内存数据结构存储，支撑热点缓存、分布式锁、限流计数、会话共享与轻量队列。但因为它是单线程命令执行模型，任何一条慢指令或超大 Key 都会瞬间阻塞整台实例。',
    whenToUse: [
      '高频读热点数据缓存，把数据库 QPS 压降一个数量级',
      '滑动窗口限流、分布式锁（Redlock/Lua）与排行榜 Sorted Set',
      '搭配 Redis Cluster 或 Sentinel 实现高可用分片与故障转移',
    ],
    installTitle: 'CLI 连接与基本健康检查',
    installCode: `redis-cli -h 127.0.0.1 -p 6379 --askpass ping`,
    commands: [
      {
        title: '实时抓慢日志与高频延迟诊断',
        desc: '找出究竟是哪条指令阻塞了主线程',
        code: `redis-cli slowlog get 20
redis-cli --latency-history -i 5
redis-cli info memory | grep -E "used_memory_human|mem_fragmentation_ratio|maxmemory_human"`,
      },
      {
        title: '低风险扫描大 Key（BigKey）与热点 Key',
        desc: '严禁在生产直接跑 KEYS *，统一使用 SCAN 或 --bigkeys',
        code: `redis-cli --bigkeys -i 0.1
redis-cli --hotkeys   # 需 maxmemory-policy 为 LFU 策略`,
      },
      {
        title: '查看 Cluster 集群分片槽位与节点状态',
        desc: '扩容或主从切换后核对 16384 个槽是否全部就绪',
        code: `redis-cli -c cluster info
redis-cli -c cluster nodes`,
      },
    ],
    usagePatterns: [
      {
        title: '缓存三大经典故障防线',
        scenario: '高并发大促或攻击期保护后端数据库不被打穿',
        steps: [
          '防穿透（查不存在数据）：布隆过滤器拦截 + 短期缓存空值（如 TTL 30s）。',
          '防击穿（热点 Key 过期）：使用互斥锁重建，或逻辑过期异步刷新。',
          '防雪崩（大面积同时过期）：TTL 基础时间叠加随机抖动（+ random(0, 300s)）。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'mysql',
        name: 'MySQL',
        role: '持久化主库',
        howToPair: '采用 Cache-Aside 旁路缓存模式，写完 DB 后异步删除对应缓存',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '指标监控',
        howToPair: '通过 redis_exporter 监控命中率、内存碎片率、淘汰数与阻塞延迟',
      },
    ],
    bestPractices: [
      {
        title: '生产通过 rename-command 禁用 KEYS、FLUSHALL 与 FLUSHDB',
        detail: '误敲一次全量 KEYS * 在百万级实例上足以让主线程假死数十秒。',
        pitfall: '大 Key 删除务必使用 UNLINK（异步回收）代替 DEL。',
      },
      {
        title: '永远显式设置 maxmemory 与合理的淘汰策略（如 allkeys-lru / lfu）',
        detail: '防止内存写满直接触发 Linux OOM Killer 强杀进程。',
      },
    ],
    triageTips: [
      {
        symptom: 'CPU 占用 100% 且所有请求集体超时',
        cause: '存在 BigKey 全量读取（HGETALL/LRANGE）、KEYS * 或极高 QPS 单个热 Key',
        checkCmd: `redis-cli slowlog get 15`,
      },
    ],
    officialDocsUrl: 'https://redis.io/docs/latest/',
    resources: [
      {
        label: 'Redis 官方文档',
        url: 'https://redis.io/docs/latest/',
        desc: '数据结构命令手册、Cluster 架构与持久化详解',
      },
      {
        label: 'Valkey 开源替代文档',
        url: 'https://valkey.io/documentation/',
        desc: 'Linux 基金会维护的 Redis 开源兼容分支',
      },
    ],
  },
  {
    id: 'kafka',
    overview:
      'Apache Kafka 是高吞吐分布式事件流与消息队列平台，广泛应用于业务异步解耦、交易削峰、日志收集总线与实时数仓流计算（Flink）上游。新版 KRaft 架构已彻底移除 ZooKeeper 依赖。',
    whenToUse: [
      '百万级/秒高吞吐日志、埋点与订单事件削峰缓冲',
      '同一份事件需要被多个独立下游消费组各自回放与消费',
      '搭建 CDC（Debezium）数据库变更实时同步管道',
    ],
    installTitle: 'CLI 常用管理脚本位置',
    installCode: `# 官方发行包 bin/ 目录下内置全套 CLI 工具
kafka-topics.sh --version`,
    commands: [
      {
        title: 'Topic 创建、扩容分区与详情核对',
        desc: '分区数一旦增加无法减少，生产务必合理规划初始值与副本数=3',
        code: `kafka-topics.sh --bootstrap-server $BROKER --list
kafka-topics.sh --bootstrap-server $BROKER --describe --topic orders-events
kafka-topics.sh --bootstrap-server $BROKER --alter --topic orders-events --partitions 24`,
      },
      {
        title: '高频故障排查：查看消费组积压（Consumer Lag）',
        desc: '定位到底是哪一个分区倾斜或消费实例假死',
        code: `kafka-consumer-groups.sh --bootstrap-server $BROKER --list
kafka-consumer-groups.sh --bootstrap-server $BROKER --describe --group billing-worker`,
      },
    ],
    usagePatterns: [
      {
        title: '排查消息积压的 3 步止血法',
        scenario: 'LAG 指标暴涨告警时快速恢复时效',
        steps: [
          '先确认是上游流量突增、下游 DB 变慢，还是单消费者崩溃触发频繁 Rebalance。',
          '检查消费组内不同分区 LAG 是否均匀：若极度倾斜，重点排查 Producer 分区 Key 设计。',
          '临时扩容消费者副本（上限不超过 Topic 分区数），或开启批量消费吞吐加速追赶。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'elk',
        name: 'ELK / OpenSearch',
        role: '日志消费下游',
        howToPair: '充当日志收集缓冲层，保护搜索集群不被突发流量冲垮',
      },
      {
        toolId: 'clickhouse',
        name: 'ClickHouse',
        role: '实时写入分析',
        howToPair: '通过 Kafka 表引擎 + 物化视图实现事件秒级入湖查询',
      },
    ],
    bestPractices: [
      {
        title: '核心业务 Topic 坚持 replication-factor=3 且 min.insync.replicas=2',
        detail: 'Producer 配 acks=all，在容忍单 Broker 宕机的同时确保零消息丢失。',
      },
      {
        title: '消费端必须做幂等设计',
        detail: 'Kafka 默认保障至少一次（At-least-once）投递，网络重试必然存在重复消费可能。',
      },
    ],
    triageTips: [
      {
        symptom: '消费组频繁触发 Rebalance 导致消费吞吐骤降到 0',
        cause: '单批处理耗时超过 max.poll.interval.ms 被协调者误判为掉线踢出组',
        checkCmd: `kafka-consumer-groups.sh --bootstrap-server $BROKER --describe --group <grp> --members`,
      },
    ],
    officialDocsUrl: 'https://kafka.apache.org/documentation/',
    resources: [
      {
        label: 'Apache Kafka 官方文档',
        url: 'https://kafka.apache.org/documentation/',
        desc: 'KRaft 架构、Producer/Consumer 参数与监控指标全集',
      },
    ],
  },
  {
    id: 'clickhouse',
    overview:
      'ClickHouse 是极速列式存储 OLAP 分析型数据库，以高压缩比（常达 5~10 倍）和亿级行秒级聚合查询闻名。越来越被 SRE 团队用来存储海量链路日志、账单 FinOps 明细与实时监控大宽表。',
    whenToUse: [
      '实时聚合数亿至百亿级埋点、访问日志与可观测事件',
      '构建低存储成本、秒级响应的内部 BI 与成本分摊看板',
      '替代昂贵且聚合缓慢的 Elasticsearch 日志分析场景',
    ],
    installTitle: '客户端连接与基础查询',
    installCode: `clickhouse-client --host 127.0.0.1 --port 9000 -u default`,
    commands: [
      {
        title: '查看各表磁盘压缩比与分区状态',
        desc: '验证列式压缩效果与异常大量小 Part 堆积',
        code: `SELECT table, formatReadableSize(sum(bytes_on_disk)) AS disk,
       round(sum(data_uncompressed_bytes) / nullIf(sum(data_compressed_bytes), 0), 2) AS ratio,
       count() AS parts
FROM system.parts WHERE active GROUP BY table ORDER BY sum(bytes_on_disk) DESC;`,
      },
      {
        title: '查看正在执行的慢查询与异常报错',
        desc: '迅速定位打满内存或 CPU 的宽表扫描 SQL',
        code: `SELECT query_id, elapsed, formatReadableSize(memory_usage) AS mem, left(query, 80)
FROM system.processes ORDER BY elapsed DESC;`,
      },
    ],
    usagePatterns: [
      {
        title: '生产级 MergeTree 建表模板（带按天分区与 TTL 过期）',
        scenario: '高压缩存储访问日志，90 天后自动清理释放磁盘',
        language: 'sql',
        code: `CREATE TABLE access_logs (
    ts DateTime64(3),
    service LowCardinality(String),
    status UInt16,
    latency_ms Float32,
    uri String
) ENGINE = MergeTree()
PARTITION BY toYYYYMMDD(ts)
ORDER BY (service, status, ts)
TTL toDateTime(ts) + INTERVAL 90 DAY DELETE;`,
      },
    ],
    integrations: [
      {
        toolId: 'kafka',
        name: 'Apache Kafka',
        role: '实时流入上游',
        howToPair: '批量拉取流式事件入库，避免单行高频 INSERT',
      },
      {
        toolId: 'grafana',
        name: 'Grafana',
        role: 'BI 可视化',
        howToPair: '安装官方 ClickHouse 数据源插件直连展示多维聚合看板',
      },
    ],
    bestPractices: [
      {
        title: '严禁像 MySQL 那样每秒发几千次单行 INSERT',
        detail: '务必在业务或 Collector 攒批（每次 1,000~100,000 行）写入，避免触发 Too many parts 报错。',
      },
      {
        title: '低基数字符串列（如 service、env、region）一律用 LowCardinality(String)',
        detail: '压缩率与 GROUP BY 查询速度可直接提升数倍。',
      },
    ],
    triageTips: [
      {
        symptom: '写入报错 Too many parts in all partitions',
        cause: '写入批次过碎过频繁，后台 Merge 合并速度跟不上',
        checkCmd: `SELECT table, partition, count() FROM system.parts WHERE active GROUP BY table, partition ORDER BY count() DESC LIMIT 10;`,
      },
    ],
    officialDocsUrl: 'https://clickhouse.com/docs/zh',
    resources: [
      {
        label: 'ClickHouse 官方中文文档',
        url: 'https://clickhouse.com/docs/zh',
        desc: 'MergeTree 引擎原理、ORDER BY 设计与 TTL 指南',
      },
    ],
  },
  {
    id: 'etcd',
    overview:
      'etcd 是基于 Raft 协议的强一致分布式键值存储，也是 Kubernetes 唯一的集群大脑状态库。所有 Pod、Deployment、Secret 与 RBAC 都持久化在这里；etcd 一旦卡顿或损坏，整个 K8s 控制面将全面瘫痪。',
    whenToUse: [
      'Kubernetes 控制面健康巡检、容量预警与定时快照容灾',
      '作为 Patroni /分布式系统的选主与配置协调中心',
    ],
    installTitle: 'etcdctl 常用环境变量准备',
    installCode: `export ETCDCTL_API=3
export ETCDCTL_ENDPOINTS=https://127.0.0.1:2379
export ETCDCTL_CACERT=/etc/kubernetes/pki/etcd/ca.crt
export ETCDCTL_CERT=/etc/kubernetes/pki/etcd/server.crt
export ETCDCTL_KEY=/etc/kubernetes/pki/etcd/server.key`,
    commands: [
      {
        title: '检查 Raft 集群成员健康与当前 Leader',
        desc: '控制面升级前后必查动作',
        code: `etcdctl endpoint health --cluster -w table
etcdctl endpoint status --cluster -w table`,
      },
      {
        title: '在线创建快照备份并校验完整性',
        desc: 'K8s 生产集群务必通过 CronJob 每小时备份到对象存储',
        code: `etcdctl snapshot save /backup/etcd-$(date +%F-%H).db
etcdctl snapshot status /backup/etcd-$(date +%F-%H).db -w table`,
      },
      {
        title: '检查数据库空间碎片并执行 Compact + Defrag',
        desc: '解决空间逼近 Quota 报警导致的集群只读锁死',
        code: `REV=$(etcdctl endpoint status --write-out="json" | jq -r '.[0].Status.header.revision')
etcdctl compact $REV
etcdctl defrag --cluster`,
      },
    ],
    usagePatterns: [
      {
        title: 'etcd 生产节点硬件黄金铁律',
        scenario: '避免和重 I/O 业务混部造成 Leader 频繁震荡',
        steps: [
          '永远部署奇数节点（3 或 5 个，不要 2 或 4 个），分散在 3 个独立可用区。',
          '独立高速 SSD/NVMe 磁盘挂载，确保 fio fsync P99 延迟 < 10ms。',
          '使用 Prometheus 持续盯紧 etcd_disk_wal_fsync_duration_seconds 与 db_total_size。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '唯一控制面上游',
        howToPair: 'kube-apiserver 是唯一应直接读写 etcd 的组件',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '健康告警监控',
        howToPair: '重点盯防 Leader 变更次数、fsync 延迟与 Quota 使用率 > 80%',
      },
    ],
    bestPractices: [
      {
        title: '绝对不要把大量业务日志或超大 ConfigMap/Helm History 塞进 etcd',
        detail: '定期限制 Helm Release 历史数量（--history-max 5），保持 db 体积精瘦。',
      },
    ],
    triageTips: [
      {
        symptom: 'K8s 无法创建或修改任何资源，报错 etcdserver: mvcc: database space exceeded',
        cause: 'etcd 默认 2GB Quota 被写满触发只读保护（NOSPACE Alarm）',
        checkCmd: `etcdctl alarm list   # compact + defrag 后执行 etcdctl alarm disarm`,
      },
    ],
    officialDocsUrl: 'https://etcd.io/docs/',
    resources: [
      {
        label: 'etcd 官方文档',
        url: 'https://etcd.io/docs/',
        desc: 'Raft 调优、硬件基线与灾难恢复官方指南',
      },
    ],
  },
];
