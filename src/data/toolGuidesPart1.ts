/**
 * 工具详细指南 Part 1：系统与网络（4） + 容器与 K8s（6）= 10 款工具
 */
import type { ToolGuide } from './toolGuideTypes';

export const TOOL_GUIDES_PART_1: ToolGuide[] = [
  {
    id: 'linux',
    overview:
      'Linux 是所有云服务器、容器宿主机与数据库实例的运行底座。无论上层使用 Kubernetes 还是 Serverless，CPU 抖动、OOM Killer、磁盘 I/O 等待和 TCP 建连超时最终都会回归到 Linux 内核视角定位。',
    whenToUse: [
      '线上实例出现 Load 飙高、响应变慢、丢包或莫名重启时做根因定位',
      '制定生产节点 sysctl、ulimit、cgroups v2 与磁盘挂载基线',
      '通过 perf / bpftrace 做低开销性能剖析与火焰图采样',
    ],
    installTitle: '常用诊断工具箱一键安装（Ubuntu/Debian 与 RHEL/Rocky）',
    installCode: `# Debian / Ubuntu
sudo apt-get update && sudo apt-get install -y sysstat htop iotop iproute2 tcpdump curl jq bpftrace linux-tools-common

# RHEL / Rocky / AlmaLinux
sudo dnf install -y sysstat htop iotop iproute tcpdump curl jq bpftrace perf`,
    commands: [
      {
        title: '快速定位 CPU / 内存 / 负载瓶颈（USE 60 秒排查）',
        desc: '依次检查整体负载、内核报错、虚拟内存与磁盘 I/O 等待',
        code: `uptime
dmesg -T | tail -n 30
vmstat 1 5
iostat -xz 1 5
mpstat -P ALL 1 3`,
      },
      {
        title: '查看网络连接状态分布与端口监听',
        desc: '比 netstat 更快的现代 ss 命令，排查 TIME_WAIT 堆积或半连接溢出',
        code: `ss -s
ss -tunlp | grep :8080
ss -ant | awk 'NR>1 {print $1}' | sort | uniq -c | sort -rn`,
      },
      {
        title: '排查磁盘写满与「文件已删但空间未释放」',
        desc: '快速找出占用空间最大的目录以及被进程持有句柄的已删除大文件',
        code: `df -hT
du -xhd1 /var | sort -hr | head -n 10
lsof +L1 | awk '{print $1, $2, $7, $9}' | head -n 20`,
      },
      {
        title: 'systemd 服务管理与结构化日志检索',
        desc: '按服务单元与时间窗口查看崩溃重启前后的关键日志',
        code: `systemctl status docker --no-pager
journalctl -u kubelet --since "30 min ago" -p err..emerg --no-pager
journalctl -k --grep="Out of memory|Killed process"`,
      },
      {
        title: 'TCP 抓包定位握手失败或异常 RST',
        desc: '限定网卡、端口与包数，生成 pcap 文件供 Wireshark 深入分析',
        code: `sudo tcpdump -i eth0 'port 443 and (tcp[tcpflags] & (tcp-rst|tcp-syn) != 0)' -nn -c 200
sudo tcpdump -i any host 10.0.1.25 and port 8080 -w /tmp/debug.pcap`,
      },
      {
        title: '实时查看进程文件句柄与 cgroup 限流',
        desc: '排查 too many open files 与容器 CPU Throttling',
        code: `ls /proc/<PID>/fd | wc -l
cat /proc/<PID>/limits | grep -E "open files|processes"
cat /sys/fs/cgroup/cpu.stat`,
      },
    ],
    usagePatterns: [
      {
        title: '生产 Web/API 节点内核调优基线（/etc/sysctl.d/99-sre.conf）',
        scenario: '高并发短连接与 K8s 宿主机标准网络及文件句柄参数',
        language: 'ini',
        code: `net.core.somaxconn = 32768
net.ipv4.tcp_max_syn_backlog = 16384
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fin_timeout = 15
net.core.rmem_max = 16777216
net.core.wmem_max = 16777216
fs.file-max = 2097152
vm.swappiness = 1`,
      },
      {
        title: '使用 perf 对高 CPU 进程做 30 秒采样',
        scenario: '在生产环境不重启服务的情况下找出热点函数调用栈',
        language: 'bash',
        code: `sudo perf record -F 99 -p <PID> -g -- sleep 30
sudo perf report --stdio --sort comm,dso,symbol | head -n 40`,
      },
    ],
    integrations: [
      {
        toolId: 'bash',
        name: 'Shell / Bash',
        role: '自动化胶水',
        howToPair: '将 sysctl 巡检、日志切片与进程排查封装为幂等脚本',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '节点指标采集',
        howToPair: '通过 node_exporter 持续采集 CPU / 内存 / 磁盘 / TCP 状态曲线',
      },
      {
        toolId: 'cilium',
        name: 'Cilium (eBPF)',
        role: '内核网络加速',
        howToPair: '利用 eBPF 直接挂载 XDP/TC 钩子，绕过低效的 iptables 链表',
      },
      {
        toolId: 'docker',
        name: 'Docker / containerd',
        role: '容器运行时',
        howToPair: '依赖 Linux Namespace、Cgroups 与 OverlayFS 实现进程隔离',
      },
    ],
    bestPractices: [
      {
        title: '统一使用 systemd Drop-in 覆盖默认参数',
        detail: '通过 systemctl edit <service> 在 override.conf 中修改 LimitNOFILE 或环境变量，升级软件包不会被覆盖。',
        pitfall: '直接改 /lib/systemd/system 下的原始文件会在 yum/apt 升级时丢失。',
      },
      {
        title: '慎改 vm.overcommit 与 tcp_tw_recycle',
        detail: '现代内核已移除 tcp_tw_recycle（NAT 下会导致丢包），不要从老博客照抄十年前的 sysctl 模板。',
      },
      {
        title: '容器宿主机务必关闭 Swap 并开启时间同步',
        detail: '使用 chrony 保证节点间时钟偏差 < 5ms，避免分布式锁、JWT 与 TLS 证书误判。',
      },
      {
        title: '大磁盘统一启用 noatime 与独立日志分区',
        detail: '将 /var/log 与 /var/lib/containerd 拆盘挂载，防止日志暴涨连带拖垮操作系统根分区。',
      },
    ],
    triageTips: [
      {
        symptom: 'CPU 使用率不高但 Load Average 飙高',
        cause: '通常存在大量 D 状态（不可中断磁盘 I/O 等待）进程或锁竞争',
        checkCmd: `ps -eo stat,pid,comm,wchan | awk '$1 ~ /^D/'`,
      },
      {
        symptom: 'df 显示 100% 满，但 du 统计总大小远小于分区',
        cause: '进程仍持有已 rm 删除的大文件句柄（常见于未滚动的日志）',
        checkCmd: `lsof +L1 | sort -k7 -nr | head -n 10`,
      },
      {
        symptom: '偶发 TCP 建连超时或丢包',
        cause: 'conntrack 表满、accept 全连接队列溢出或网卡 ring buffer 丢包',
        checkCmd: `nstat -az TcpExtListenOverflows TcpExtListenDrops`,
      },
    ],
    officialDocsUrl: 'https://www.kernel.org/doc/html/latest/',
    resources: [
      {
        label: 'Linux Kernel 官方文档',
        url: 'https://www.kernel.org/doc/html/latest/',
        desc: '权威内核子系统、sysctl 参数与 cgroups 说明',
      },
      {
        label: 'Linux man-pages 在线手册',
        url: 'https://man7.org/linux/man-pages/',
        desc: '最准确的系统调用、命令参数与配置文件参考',
      },
      {
        label: 'Brendan Gregg Linux 性能调优清单',
        url: 'https://www.brendangregg.com/linuxperf.html',
        desc: '业界公认的 USE 方法论与火焰图实战宝典',
      },
    ],
  },
  {
    id: 'nginx',
    overview:
      'Nginx 是互联网最经典的七层反向代理、静态资源服务器、TLS 终止点与 API 网关底座；结合 OpenResty（Lua）还能承担动态路由、灰度切流与 WAF 限流职责。',
    whenToUse: [
      '作为业务集群最外层 HTTP/HTTPS 统一接入与 TLS 卸载层',
      '执行动静分离、Gzip/Brotli 压缩、缓存加速与 IP/QPS 限流',
      '搭配 Ingress Controller 或 OpenResty 实现平滑金丝雀发布',
    ],
    installTitle: '官方稳定版安装与配置验证',
    installCode: `# Ubuntu / Debian
sudo apt-get update && sudo apt-get install -y nginx

# 验证语法并平滑重载（不中断存量请求）
sudo nginx -t && sudo nginx -s reload`,
    commands: [
      {
        title: '配置语法检查与零中断热重载',
        desc: '任何线上变更前必须先跑 -t，确认无误再 reload',
        code: `sudo nginx -t
sudo nginx -s reload`,
      },
      {
        title: '查看当前编译模块与完整生效配置',
        desc: '快速排查是否启用了 http_v2、stream、stub_status 或真实加载了哪段 include',
        code: `nginx -V 2>&1 | tr ' ' '\\n' | grep module
sudo nginx -T | grep -E "server_name|proxy_pass"`,
      },
      {
        title: '实时统计状态码分布与慢响应 TOP 接口',
        desc: '依赖包含 $status 与 $request_time 的结构化访问日志',
        code: `awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn
awk '$NF > 1.0 {print $7, $NF}' /var/log/nginx/access.log | tail -n 30`,
      },
      {
        title: '快速定位 502 / 504 报错关联上游',
        desc: '结合 error.log 区分是上游连接被拒还是读取超时',
        code: `grep -E "502|504|upstream timed out|Connection refused" /var/log/nginx/error.log | tail -n 40`,
      },
      {
        title: '测试上游 TLS 证书有效期与 HTTP/2 协商',
        desc: '提前发现过期风险或 ALPN 协议未生效问题',
        code: `echo | openssl s_client -servername api.example.com -connect 127.0.0.1:443 2>/dev/null | openssl x509 -noout -dates
curl -I --http2 https://api.example.com/healthz`,
      },
    ],
    usagePatterns: [
      {
        title: '生产级 Upstream 长连接 + 超时防雪崩模板',
        scenario: '避免高并发下短连接耗尽本地临时端口，同时透传真实客户端 IP',
        language: 'nginx',
        code: `upstream api_backend {
    server 10.0.1.11:8080 max_fails=3 fail_timeout=15s;
    server 10.0.1.12:8080 max_fails=3 fail_timeout=15s;
    keepalive 128;
}

server {
    listen 443 ssl;
    http2 on;
    server_name api.example.com;

    location / {
        proxy_pass http://api_backend;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        proxy_connect_timeout 3s;
        proxy_send_timeout 15s;
        proxy_read_timeout 30s;
    }
}`,
      },
      {
        title: 'JSON 结构化访问日志格式',
        scenario: '方便 Loki / Filebeat / SLS 直接解析耗时、上游地址与 TraceId',
        language: 'nginx',
        code: `log_format json_sre escape=json '{'
  '"ts":"$time_iso8601","ip":"$remote_addr","method":"$request_method",'
  '"uri":"$uri","status":$status,"bytes":$body_bytes_sent,'
  '"req_time":$request_time,"up_addr":"$upstream_addr",'
  '"up_time":"$upstream_response_time","trace_id":"$http_x_trace_id"}';`,
      },
    ],
    integrations: [
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '入口 QPS / 延迟监控',
        howToPair: '开启 stub_status + nginx-prometheus-exporter 或直接解析日志导出直方图',
      },
      {
        toolId: 'loki',
        name: 'Grafana Loki',
        role: '访问日志检索',
        howToPair: '结合 JSON 日志格式按 status、up_time 快速聚合 5xx 趋势',
      },
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '集群入口控制器',
        howToPair: '在传统集群常作为 Ingress-Nginx 或前置于 NodePort 的外层 SLB',
      },
    ],
    bestPractices: [
      {
        title: '启用 upstream keepalive 必须同步设置 HTTP/1.1 与空 Connection 头',
        detail: '缺少 proxy_http_version 1.1 或未清空 Connection 头时，Nginx 仍会每次新建短连接。',
        pitfall: '高并发场景下会瞬间打满 TIME_WAIT 端口导致大量 502。',
      },
      {
        title: '关闭 server_tokens 并隐藏后端错误细节',
        detail: '配置 server_tokens off; 避免泄露具体版本号，并设置自定义 50x 静态降级页。',
      },
      {
        title: 'K8s 场景中 proxy_pass 使用域名时关注 DNS 缓存坑',
        detail: '默认 Nginx 只在 reload 时解析一次域名，后端 IP 变更会报 502，需配合 resolver 或改用动态网关。',
      },
      {
        title: '务必设置合理 client_max_body_size 与限流',
        detail: '按业务实际上传需求设置上限，搭配 limit_req_zone 拦截恶意刷接口流量。',
      },
    ],
    triageTips: [
      {
        symptom: '大量 502 Bad Gateway',
        cause: '上游进程崩溃重启、keepalive 超时不匹配或连接数打满',
        checkCmd: `grep "upstream prematurely closed\|Connection refused" /var/log/nginx/error.log | tail -n 20`,
      },
      {
        symptom: '大量 504 Gateway Time-out',
        cause: '后端响应超过 proxy_read_timeout 或存在慢 SQL / Full GC 卡顿',
        checkCmd: `grep "upstream timed out" /var/log/nginx/error.log | tail -n 20`,
      },
      {
        symptom: '静态资源或上传接口突然返回 413',
        cause: '请求体超过 client_max_body_size 默认值（1m）',
        checkCmd: `nginx -T | grep client_max_body_size`,
      },
    ],
    officialDocsUrl: 'https://nginx.org/en/docs/',
    resources: [
      {
        label: 'Nginx 官方文档',
        url: 'https://nginx.org/en/docs/',
        desc: '指令参考、模块列表与核心运行原理',
      },
      {
        label: 'OpenResty 文档',
        url: 'https://openresty.org/en/',
        desc: 'LuaJIT 动态扩展与高性能网关最佳实践',
      },
    ],
  },
  {
    id: 'envoy',
    overview:
      'Envoy 是 CNCF 毕业的现代高性能 C++ 七层代理，也是 Istio、Gateway API、Emissary 等云原生网关的核心数据面。相比传统配置重载型代理，它通过 xDS API 实现完全无损的动态热更新。',
    whenToUse: [
      '需要原生 gRPC 负载均衡、HTTP/3 与细粒度超时/重试/熔断治理',
      '作为 Istio Sidecar 或 Kubernetes Gateway API 的高性能数据面',
      '通过统一控制面（xDS）管理成百上千台网关实例的动态路由',
    ],
    installTitle: '本地快速启动测试实例',
    installCode: `docker run --rm -it -p 10000:10000 -p 9901:9901 \\
  -v $(pwd)/envoy.yaml:/etc/envoy/envoy.yaml \\
  envoyproxy/envoy:v1.31-latest`,
    commands: [
      {
        title: '校验 Envoy 配置文件合法性',
        desc: '上线前检查 Cluster、Listener 与 Route schema 是否正确',
        code: `envoy --mode validate -c /etc/envoy/envoy.yaml`,
      },
      {
        title: '查看当前热生效的 Listener / Cluster / Endpoint（Admin API）',
        desc: '排查流量为什么没切到新 Pod 或路由匹配失败',
        code: `curl -s http://127.0.0.1:9901/clusters | grep health_flags
curl -s http://127.0.0.1:9901/config_dump | jq '.configs[].dynamic_route_configs?'`,
      },
      {
        title: '抓取核心熔断、重试与上游 5xx 统计指标',
        desc: '直接从管理口读取 Prometheus 格式指标',
        code: `curl -s http://127.0.0.1:9901/stats/prometheus | grep -E "rq_xx|upstream_rq_retry|overflow"`,
      },
      {
        title: '临时调高日志级别定位疑难路由',
        desc: '无需重启进程，排查完务必改回 warning',
        code: `curl -X POST "http://127.0.0.1:9901/logging?router=debug&http=debug"
curl -X POST "http://127.0.0.1:9901/logging?level=warning"`,
      },
    ],
    usagePatterns: [
      {
        title: '带重试预算与熔断阈值的 Cluster 片段',
        scenario: '避免下游抖动时发生无限重试风暴拖垮整个集群',
        language: 'yaml',
        code: `circuit_breakers:
  thresholds:
    - priority: DEFAULT
      max_connections: 1024
      max_pending_requests: 512
      max_requests: 1024
      max_retries: 3
      retry_budget:
        budget_percent:
          value: 20.0
        min_retry_concurrency: 5`,
      },
    ],
    integrations: [
      {
        toolId: 'istio',
        name: 'Istio',
        role: '服务网格控制面',
        howToPair: 'Istiod 通过 xDS 协议向所有 Envoy Sidecar 下发动态服务发现与 mTLS 证书',
      },
      {
        toolId: 'otel',
        name: 'OpenTelemetry',
        role: '分布式追踪',
        howToPair: 'Envoy 原生生成 Trace Span 并上报至 OTel Collector',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '指标抓取',
        howToPair: '采集 /stats/prometheus 监控响应码分布、熔断溢出与连接池水位',
      },
    ],
    bestPractices: [
      {
        title: '生产环境严禁将 Admin 9901 端口暴露到公网',
        detail: 'Admin API 支持读取完整配置、修改日志甚至触发 drain，仅允许绑定 127.0.0.1。',
      },
      {
        title: '永远给重试设置 retry_budget 预算上限',
        detail: '只配 retry_on 5xx 而不限制比例，在雪崩期会把流量瞬间放大 3~4 倍。',
      },
      {
        title: '读懂 Access Log 中的 Response Flags（如 UF / UO / NR）',
        detail: 'UF 代表上游连接失败，UO 代表熔断溢出，NR 代表无匹配路由，比单纯看 503 快 10 倍。',
      },
    ],
    triageTips: [
      {
        symptom: '返回 503 且响应标志为 UO (upstream_overflow)',
        cause: '触发了 Envoy circuit_breakers max_pending_requests 或 max_connections',
        checkCmd: `curl -s http://127.0.0.1:9901/stats | grep overflow`,
      },
      {
        symptom: '返回 404 且响应标志为 NR (no_route_found)',
        cause: 'Host Header、路径前缀或 VirtualHost 匹配规则未命中',
        checkCmd: `curl -s http://127.0.0.1:9901/config_dump?resource=dynamic_route_configs`,
      },
    ],
    officialDocsUrl: 'https://www.envoyproxy.io/docs/envoy/latest/',
    resources: [
      {
        label: 'Envoy 官方文档',
        url: 'https://www.envoyproxy.io/docs/envoy/latest/',
        desc: '架构详解、Filter 链与 Response Flags 全表',
      },
      {
        label: 'Envoy Gateway 文档',
        url: 'https://gateway.envoyproxy.io/',
        desc: '基于 Kubernetes Gateway API 的官方网关发行版',
      },
    ],
  },
  {
    id: 'cilium',
    overview:
      'Cilium 是基于 eBPF 的下一代云原生网络（CNI）、安全策略与可观测性组件。它能够在 Linux 内核态直接完成容器转发与负载均衡，彻底替代规模扩大后性能骤降的 iptables。',
    whenToUse: [
      '大规模 K8s 集群（数百至数千节点）需要替代 kube-proxy 降低转发延迟',
      '需要基于身份（Identity）的 L3/L4/L7 NetworkPolicy 与微隔离',
      '搭配 Hubble 获得无需业务埋点的网络流可视化与丢包诊断',
    ],
    installTitle: '安装 Cilium CLI 并部署至现有 K8s 集群',
    installCode: `# 安装 cilium CLI
CILIUM_CLI_VERSION=$(curl -s https://raw.githubusercontent.com/cilium/cilium-cli/main/stable.txt)
curl -L --fail --remote-name-all https://github.com/cilium/cilium-cli/releases/download/\${CILIUM_CLI_VERSION}/cilium-linux-amd64.tar.gz
sudo tar xzvfC cilium-linux-amd64.tar.gz /usr/local/bin

# 无 kube-proxy 模式安装（Helm 推荐用于生产）
helm install cilium cilium/cilium --namespace kube-system \\
  --set kubeProxyReplacement=true --set hubble.enabled=true --set hubble.relay.enabled=true`,
    commands: [
      {
        title: '检查 Cilium 集群健康状态与连通性自检',
        desc: '部署或升级后验证 Pod 跨节点网络、策略与 DNS 是否正常',
        code: `cilium status --wait
cilium connectivity test`,
      },
      {
        title: '使用 Hubble 实时抓取丢包与异常流量',
        desc: '精准定位是哪条 NetworkPolicy 把请求 Drop 掉了',
        code: `hubble observe --verdict DROPPED --follow
hubble observe --namespace prod --http-status 500-599 --last 50`,
      },
      {
        title: '查看当前节点 eBPF Service 转发映射表',
        desc: '替代 iptables-save，直看内核态负载均衡后端',
        code: `kubectl -n kube-system exec ds/cilium -- cilium-dbg service list
kubectl -n kube-system exec ds/cilium -- cilium-dbg bpf lb list`,
      },
    ],
    usagePatterns: [
      {
        title: '最小权限 L3/L4 CiliumNetworkPolicy 示例',
        scenario: '仅允许 frontend 标签 Pod 访问 backend 的 8080 端口',
        language: 'yaml',
        code: `apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: allow-frontend-to-backend
  namespace: prod
spec:
  endpointSelector:
    matchLabels:
      app: backend
  ingress:
    - fromEndpoints:
        - matchLabels:
            app: frontend
      toPorts:
        - ports:
            - port: "8080"
              protocol: TCP`,
      },
    ],
    integrations: [
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '集群编排底座',
        howToPair: '替代默认 CNI 与 kube-proxy，直接承接 Service 转发与 NetworkPolicy',
      },
      {
        toolId: 'linux',
        name: 'Linux eBPF',
        role: '内核执行层',
        howToPair: '依赖较新 Linux 内核（推荐 5.10+）以获得完整的 eBPF 特性',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '流量指标导出',
        howToPair: '采集 Hubble Metrics 监控 DNS 延迟、HTTP 5xx 与策略丢包数',
      },
    ],
    bestPractices: [
      {
        title: '启用 L7 策略前先评估节点 CPU 与 Envoy 内存开销',
        detail: 'L3/L4 策略几乎零开销，但 L7 HTTP 解析会经过每节点代理，大流量需压测确认。',
      },
      {
        title: '务必先使用 Audit 模式观察策略命中情况再切阻断',
        detail: '避免一条漏放 DNS/53 端口的策略把整个命名空间业务全部断网。',
      },
    ],
    triageTips: [
      {
        symptom: '启用策略后业务无法解析域名',
        cause: 'egress 默认拒绝策略未放行 kube-dns UDP/TCP 53 端口',
        checkCmd: `hubble observe --to-port 53 --verdict DROPPED`,
      },
      {
        symptom: 'Cilium Pod 启动报错内核版本不支持',
        cause: '老旧宿主机内核（如 3.10）缺少关键 eBPF verifier 特性',
        checkCmd: `uname -r`,
      },
    ],
    officialDocsUrl: 'https://docs.cilium.io/',
    resources: [
      {
        label: 'Cilium 官方文档',
        url: 'https://docs.cilium.io/',
        desc: '安装架构、kube-proxy 替换与 Hubble 指南',
      },
      {
        label: 'eBPF 官方网站',
        url: 'https://ebpf.io/',
        desc: '理解 Cilium 底层内核技术原理的权威入口',
      },
    ],
  },
  {
    id: 'kubernetes',
    overview:
      'Kubernetes（K8s）是云原生时代的分布式操作系统，负责容器编排、自愈调度、弹性扩缩与声明式配置收敛。资深 SRE 不仅会用 kubectl 增删改查，更需吃透调度、QoS、RBAC、升级与 etcd 容灾。',
    whenToUse: [
      '多微服务规模化部署、自动滚动发布、回滚与弹性扩缩（HPA/KEDA）',
      '统一纳管无状态 Web、有状态中间件与 GPU AI 训练推理任务',
      '实现跨公有云一致的交付标准，避免被单一云厂商深度锁定',
    ],
    installTitle: 'kubectl 安装与多集群上下文切换工具',
    installCode: `# 安装最新版 kubectl（Linux x86_64）
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl

# 验证版本与集群连通性
kubectl version && kubectl cluster-info`,
    commands: [
      {
        title: '高频故障现场快速扫描',
        desc: '一眼找出异常 Pod、近期告警事件与资源吃紧节点',
        code: `kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded
kubectl get events -A --sort-by='.lastTimestamp' | tail -n 30
kubectl top nodes && kubectl top pods -n prod --sort-by=memory`,
      },
      {
        title: '深入诊断 Pod 启动失败或 CrashLoopBackOff',
        desc: '查看退出码、OOMKilled 标记及上一轮崩溃容器日志',
        code: `kubectl describe pod <pod-name> -n prod
kubectl logs <pod-name> -n prod --previous --tail=100
kubectl logs -l app=orders -n prod --all-containers --since=15m`,
      },
      {
        title: '零业务中断安全排空节点（维护/内核升级）',
        desc: '标记不可调度并按 PDB 尊重原则驱逐业务 Pod',
        code: `kubectl cordon <node-name>
kubectl drain <node-name> --ignore-daemonsets --delete-emptydir-data --grace-period=60
# 维护完成后恢复
kubectl uncordon <node-name>`,
      },
      {
        title: '滚动发布监控与秒级回滚',
        desc: '上线异常时第一时间回退到上一个稳定 Revision',
        code: `kubectl rollout status deployment/api -n prod
kubectl rollout history deployment/api -n prod
kubectl rollout undo deployment/api -n prod --to-revision=2`,
      },
      {
        title: '临时调试容器（无 shell 镜像排障利器）',
        desc: '给 Distroless 容器挂载带 tcpdump/curl 的临时诊断容器',
        code: `kubectl debug -it <pod-name> -n prod --image=nicolaka/netshoot --target=<container-name>`,
      },
      {
        title: '权限预检查（排查 RBAC Forbidden）',
        desc: '验证当前用户或 ServiceAccount 是否具备某项操作权限',
        code: `kubectl auth can-i get secrets -n prod --as=system:serviceaccount:prod:app-sa`,
      },
    ],
    usagePatterns: [
      {
        title: '生产级 Deployment 黄金模板要点',
        scenario: '包含探针、资源 Limits、优雅停机与跨节点反亲和',
        language: 'yaml',
        code: `spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxUnavailable: 0, maxSurge: 1 }
  template:
    spec:
      terminationGracePeriodSeconds: 45
      topologySpreadConstraints:
        - maxSkew: 1
          topologyKey: kubernetes.io/hostname
          whenUnsatisfiable: ScheduleAnyway
          labelSelector: { matchLabels: { app: orders } }
      containers:
        - name: orders
          image: harbor.example.com/prod/orders:v1.4.2
          resources:
            requests: { cpu: "500m", memory: "1Gi" }
            limits:   { memory: "2Gi" }   # CPU 不硬限或按业务压测防节流
          readinessProbe:
            httpGet: { path: /readyz, port: 8080 }
            periodSeconds: 5
          lifecycle:
            preStop:
              exec: { command: ["/bin/sh", "-c", "sleep 10"] }`,
      },
    ],
    integrations: [
      {
        toolId: 'helm',
        name: 'Helm',
        role: '应用打包发布',
        howToPair: '用 Chart 模板化管理多套环境 YAML 与版本升级回滚',
      },
      {
        toolId: 'argocd',
        name: 'Argo CD',
        role: 'GitOps 持续对账',
        howToPair: '监听 Git 仓库自动把变更同步到多套 K8s 集群',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '集群监控告警',
        howToPair: '搭配 kube-state-metrics 与 cAdvisor 监控 Pod 限流、重启与容量',
      },
      {
        toolId: 'etcd',
        name: 'etcd',
        role: '状态存储大脑',
        howToPair: '定时备份快照并监控 fsync P99 延迟防控制面雪崩',
      },
    ],
    bestPractices: [
      {
        title: '核心业务务必配齐 PodDisruptionBudget (PDB) 与多副本跨区打散',
        detail: '防止节点维护或自动扩缩瞬间把同一服务的全部副本同时驱逐导致断服。',
      },
      {
        title: '慎用 :latest 镜像标签并开启优雅停机 preStop sleep',
        detail: 'preStop sleep 给 Ingress/kube-proxy 留出摘流窗口，消除发版期偶发 502。',
      },
      {
        title: '禁止在无 ResourceQuota 的生产命名空间裸跑任务',
        detail: '并给 Java/Go 等程序合理设置 Memory Request = Limit（Guaranteed QoS）避免被优先驱逐。',
      },
      {
        title: '不要把 livenessProbe 强依赖到下游数据库',
        detail: '数据库抖动会导致全集群 Pod 级联重启，把故障从「降级」放大成「雪崩」。',
        pitfall: '下游依赖检查只应放在 readinessProbe 中。',
      },
    ],
    triageTips: [
      {
        symptom: 'Pod 长期处于 Pending 状态',
        cause: 'CPU/内存不足、PVC 未绑定、污点容忍不匹配或拓扑反亲和冲突',
        checkCmd: `kubectl describe pod <pod> -n prod | sed -n '/Events:/,$p'`,
      },
      {
        symptom: 'Pod 反复 OOMKilled（Exit Code 137）',
        cause: '进程物理内存超出 cgroup limit（如 JVM 堆未按容器内存自适应）',
        checkCmd: `kubectl get pod <pod> -n prod -o jsonpath='{.status.containerStatuses[*].lastState.terminated}'`,
      },
      {
        symptom: 'Service 访问偶发超时但 Pod 日志正常',
        cause: 'Endpoint 未就绪、CoreDNS 延迟过高或 conntrack 丢包',
        checkCmd: `kubectl get endpointslices -l kubernetes.io/service-name=<svc> -n prod`,
      },
    ],
    officialDocsUrl: 'https://kubernetes.io/zh-cn/docs/home/',
    resources: [
      {
        label: 'Kubernetes 官方中文文档',
        url: 'https://kubernetes.io/zh-cn/docs/home/',
        desc: '概念、任务、参考与 kubectl 备忘单',
      },
      {
        label: 'CNCF 景观图与认证（CKA/CKS）',
        url: 'https://www.cncf.io/training/certification/',
        desc: '权威云原生认证路径与考纲',
      },
    ],
  },
  {
    id: 'docker',
    overview:
      'Docker（及现代 BuildKit 引擎）仍是研发构建容器镜像、本地环境联调与 CI 流水线多阶段打包的事实标准工具。虽然 K8s 生产节点运行时已切向 containerd，但镜像构建规范依然以 Dockerfile 为核心。',
    whenToUse: [
      '编写多阶段构建 Dockerfile，打造体积小、漏洞少的生产镜像',
      '使用 Buildx 交叉构建 AMD64 + ARM64（信创/Graviton）双架构镜像',
      '本地用 docker compose 快速拉起 Redis/MySQL/Kafka 依赖联调栈',
    ],
    installTitle: 'Linux 官方安装脚本与 Buildx 检查',
    installCode: `curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
docker buildx version && docker compose version`,
    commands: [
      {
        title: '利用 BuildKit 加速构建并推送双架构镜像',
        desc: '一次命令同时构建 x86_64 与 ARM64 镜像并生成 Manifest',
        code: `docker buildx build --platform linux/amd64,linux/arm64 \\
  -t harbor.example.com/prod/app:v1.2.0 --push .`,
      },
      {
        title: '诊断容器日志、资源占用与层级体积',
        desc: '排查镜像为什么膨胀到 1GB 以上或哪个容器狂吃磁盘/内存',
        code: `docker history app:v1.2.0 --no-trunc
docker stats --no-stream
docker logs -f --tail 100 <container>`,
      },
      {
        title: '安全清理无用镜像、悬空卷与构建缓存',
        desc: 'CI 构建机防止磁盘 100% 爆满的标准回收动作',
        code: `docker system df
docker builder prune --filter "until=168h" -f
docker image prune -a --filter "until=168h" -f`,
      },
    ],
    usagePatterns: [
      {
        title: 'Go 应用多阶段 + 非 Root 无壳生产 Dockerfile',
        scenario: '将最终运行时镜像从 800MB 压减至 20MB 以内并大幅降低 CVE 数量',
        language: 'dockerfile',
        code: `FROM --platform=$BUILDPLATFORM golang:1.23-alpine AS builder
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
ARG TARGETOS TARGETARCH
RUN CGO_ENABLED=0 GOOS=$TARGETOS GOARCH=$TARGETARCH go build -ldflags="-s -w" -o /out/server .

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=builder /out/server /server
USER 65532:65532
EXPOSE 8080
ENTRYPOINT ["/server"]`,
      },
    ],
    integrations: [
      {
        toolId: 'trivy',
        name: 'Trivy',
        role: '镜像安全扫描',
        howToPair: '构建完成后立即扫描 OS 与语言依赖高危漏洞，阻断带病入库',
      },
      {
        toolId: 'harbor',
        name: 'Harbor',
        role: '私有镜像托管',
        howToPair: '统一推送带版本号/Git SHA 的不可变镜像并做跨地域复制',
      },
      {
        toolId: 'github',
        name: 'GitHub Actions',
        role: '自动化 CI',
        howToPair: '结合 build-push-action 与 cache-from=type=gha 缓存加速',
      },
    ],
    bestPractices: [
      {
        title: '永远先 COPY 依赖清单文件再 COPY 全量源码',
        detail: '充分利用层缓存，避免只改一行代码就重新执行 npm install / mvn package。',
      },
      {
        title: '生产容器禁止以 root 身份运行且必须固定基础镜像摘要或小版本',
        detail: '使用 .dockerignore 排除 .git、node_modules 与本地密钥文件。',
        pitfall: '把 .env 或私钥 COPY 进任意中间层依然会留在镜像历史里泄露！',
      },
    ],
    triageTips: [
      {
        symptom: 'CI 构建机磁盘频繁告警',
        cause: 'BuildKit 缓存与历史悬空镜像未设定期清理任务',
        checkCmd: `docker system df -v`,
      },
      {
        symptom: '镜像在 Mac M 系列本地能跑，上 Linux 报 exec format error',
        cause: '构建架构为 arm64 而集群节点是 amd64',
        checkCmd: `docker image inspect <img:tag> --format '{{.Architecture}}'`,
      },
    ],
    officialDocsUrl: 'https://docs.docker.com/',
    resources: [
      {
        label: 'Docker 官方文档',
        url: 'https://docs.docker.com/',
        desc: 'BuildKit、Compose 与 Dockerfile 最佳实践',
      },
      {
        label: 'Dockerfile 最佳实践指南',
        url: 'https://docs.docker.com/build/building/best-practices/',
        desc: '层缓存、多阶段构建与安全瘦身原则',
      },
    ],
  },
  {
    id: 'containerd',
    overview:
      'containerd 是 CNCF 毕业的轻量级行业标准容器运行时，Kubernetes 移除 dockershim 后已成为绝大多数生产集群的默认底座。通过 crictl 和 ctr 可以在不经 Docker Daemon 的情况下直查节点容器状态。',
    whenToUse: [
      'K8s 节点 kubelet 无法拉取镜像、沙箱创建失败时的底层排障',
      '配置私有 Harbor 镜像仓库地址、TLS 证书与 Mirror 加速器',
      '排查大镜像冷启动缓慢，按需引入 Nydus / Stargz 懒加载加速',
    ],
    installTitle: '配置文件与运行状态检查',
    installCode: `# 查看默认配置路径与当前运行版本
containerd --version
systemctl status containerd --no-pager`,
    commands: [
      {
        title: '使用 crictl 查看 K8s 命名空间下所有容器与 Pod 沙箱',
        desc: '当 apiserver 不可达或节点故障时，直接跟本地运行时对话',
        code: `crictl pods
crictl ps -a
crictl logs --tail=80 <container-id>`,
      },
      {
        title: '手动测试镜像拉取与查看本地已缓存镜像',
        desc: '快速验证仓库认证、网络带宽与 DNS 是否异常',
        code: `crictl pull harbor.example.com/prod/app:v1.0
crictl images | sort -k4 -hr | head -n 20`,
      },
      {
        title: '使用 ctr 查看 k8s.io 命名空间明细',
        desc: '注意必须指定 -n k8s.io，否则看到的是空列表',
        code: `ctr -n k8s.io images ls
ctr -n k8s.io tasks ls`,
      },
    ],
    usagePatterns: [
      {
        title: '配置私有仓库 Mirror / certs.d（/etc/containerd/certs.d）',
        scenario: '无需重启 containerd 即可动态添加镜像仓库加速源或私有 CA',
        language: 'toml',
        code: `# /etc/containerd/certs.d/harbor.example.com/hosts.toml
server = "https://harbor.example.com"

[host."https://harbor-mirror.internal"]
  capabilities = ["pull", "resolve"]
  ca = "/etc/ssl/certs/internal-ca.pem"`,
      },
    ],
    integrations: [
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: 'CRI 编排上层',
        howToPair: 'kubelet 通过 unix:///run/containerd/containerd.sock 驱动容器生命周期',
      },
      {
        toolId: 'harbor',
        name: 'Harbor',
        role: '企业镜像库',
        howToPair: '结合 registry mirror 与预热策略加速大集群弹性扩容冷启动',
      },
    ],
    bestPractices: [
      {
        title: '改用 certs.d 新式目录配置，替代老旧的 config.toml mirrors 字段',
        detail: '官方已标记旧 mirrors 字段逐步弃用，certs.d 支持按域名独立热加载。',
      },
      {
        title: '生产统一将 systemd_cgroup 设为 true 与 kubelet 保持一致',
        detail: '不一致会导致高负载时节点资源计量失真与容器莫名被杀。',
      },
    ],
    triageTips: [
      {
        symptom: 'ctr images ls 查不到 K8s 的镜像',
        cause: '忘记加 -n k8s.io 命名空间参数',
        checkCmd: `ctr -n k8s.io images ls | head -n 20`,
      },
      {
        symptom: 'Pod 报 FailedCreatePodSandBox 或 CNI 错误',
        cause: 'pause 镜像拉取失败或节点磁盘 inode / 空间耗尽',
        checkCmd: `journalctl -u containerd --since "15 min ago" --no-pager`,
      },
    ],
    officialDocsUrl: 'https://containerd.io/docs/',
    resources: [
      {
        label: 'containerd 官方文档',
        url: 'https://containerd.io/docs/',
        desc: 'CRI 集成、snapshotter 与注册表配置规范',
      },
      {
        label: 'crictl 用户指南',
        url: 'https://github.com/kubernetes-sigs/cri-tools/blob/master/docs/crictl.md',
        desc: 'K8s 节点级运行时调试命令大全',
      },
    ],
  },
  {
    id: 'helm',
    overview:
      'Helm 是 Kubernetes 的包管理器，把一组关联的 Deployment、Service、Ingress、ConfigMap 与 Secret 打包为可版本化、可参数化复用的 Chart，大幅降低多套环境清单维护成本。',
    whenToUse: [
      '一键部署 Prometheus Stack、Ingress、Argo CD、Cert-Manager 等开源组件',
      '通过 values-dev/staging/prod.yaml 管理公司内部微服务多环境差异',
      '升级前后通过 helm diff 预览变更并保留历史 Revision 支持秒级回滚',
    ],
    installTitle: '安装 Helm 与常用 Diff 插件',
    installCode: `curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
helm plugin install https://github.com/databus23/helm-diff
helm version`,
    commands: [
      {
        title: '本地渲染调试模板（上线前必跑）',
        desc: '无需连接集群，离线检查 YAML 缩进、变量替换与镜像地址是否正确',
        code: `helm lint ./charts/api -f values-prod.yaml
helm template api ./charts/api -n prod -f values-prod.yaml > rendered.yaml`,
      },
      {
        title: '带变更预审的幂等安装与升级',
        desc: '先 diff 核对修改行，再以 --atomic 原子更新（失败自动回滚）',
        code: `helm diff upgrade api ./charts/api -n prod -f values-prod.yaml
helm upgrade --install api ./charts/api -n prod -f values-prod.yaml --atomic --timeout 5m`,
      },
      {
        title: '查看发布历史与一键回滚',
        desc: '出问题时快速切回上一可用 Release 版本',
        code: `helm list -A
helm history api -n prod
helm rollback api 3 -n prod`,
      },
    ],
    usagePatterns: [
      {
        title: '多环境分层 Values 目录规范',
        scenario: '通用默认值放 values.yaml，环境差异仅覆盖最小字段',
        language: 'bash',
        code: `charts/orders/
├── Chart.yaml
├── values.yaml          # 公共基线（探针、安全上下文、默认端口）
├── values-dev.yaml      # 1 副本、低资源配额
├── values-prod.yaml     # 3 副本、反亲和、PDB、生产域名
└── templates/`,
      },
    ],
    integrations: [
      {
        toolId: 'argocd',
        name: 'Argo CD',
        role: 'GitOps 托管执行',
        howToPair: 'Argo CD 直接引用 Helm Chart + values-prod.yaml 渲染并持续对账',
      },
      {
        toolId: 'harbor',
        name: 'Harbor',
        role: 'OCI Chart 仓库',
        howToPair: '使用 helm push 将 Chart 打包推送至 Harbor OCI 仓库统一版本管控',
      },
    ],
    bestPractices: [
      {
        title: '禁止无限制依赖默认 values 直接上生产',
        detail: '务必执行 helm show values 审查存储类、PVC 大小、密码生成与副本数。',
      },
      {
        title: '生产升级固定 --version 与镜像 Tag，并善用 --atomic',
        detail: '注意 Helm 默认不自动升级 CRD，大版本升级需单独阅读 Chart Release Notes。',
        pitfall: 'helm upgrade 失败若未加 --atomic，集群可能停留在半新半旧状态。',
      },
    ],
    triageTips: [
      {
        symptom: '报错 another operation (install/upgrade/rollback) is in progress',
        cause: '上一次执行被强杀导致 Release Secret 状态卡在 pending-upgrade',
        checkCmd: `helm history <release> -n <ns>  # 确认后可 rollback 到上一正常版本`,
      },
      {
        symptom: 'helm template 报 nil pointer evaluating interface {}',
        cause: 'values 文件层级拼写错误或模板未做 default/with 空值保护',
        checkCmd: `helm template <release> <chart> --debug`,
      },
    ],
    officialDocsUrl: 'https://helm.sh/zh/docs/',
    resources: [
      {
        label: 'Helm 官方中文文档',
        url: 'https://helm.sh/zh/docs/',
        desc: 'Chart 开发指南、模板函数与 OCI 仓库规范',
      },
      {
        label: 'Artifact Hub',
        url: 'https://artifacthub.io/',
        desc: '查找官方高质量 Helm Chart 的统一门户',
      },
    ],
  },
  {
    id: 'harbor',
    overview:
      'Harbor 是 CNCF 毕业的企业级私有制品仓库，统一托管 Docker 镜像与 Helm Chart，开箱提供项目 RBAC、LDAP/OIDC 登录、Trivy 漏洞扫描、签名防篡改与跨地域主动复制能力。',
    whenToUse: [
      '企业内网/混合云需要自主可控的高可用镜像与 Chart 中心仓库',
      '要求按业务线隔离项目配额、留存策略与安全扫描阻断规则',
      '多地域/多数据中心 K8s 集群需要就近拉取镜像加速扩容',
    ],
    installTitle: '离线/在线安装包快速拉起（Docker Compose 模式）',
    installCode: `# 下载官方发行包并编辑 harbor.yml（配置 hostname、https 证书与数据目录）
wget https://github.com/goharbor/harbor/releases/download/v2.11.1/harbor-online-installer-v2.11.1.tgz
tar xvf harbor-online-installer-v2.11.1.tgz && cd harbor
cp harbor.yml.tmpl harbor.yml
sudo ./install.sh --with-trivy`,
    commands: [
      {
        title: '登录并推送镜像/Helm OCI Chart 到指定项目',
        desc: '推荐为 CI 创建最小权限 Robot Account 代替管理员密码',
        code: `docker login harbor.example.com -u 'robot$ci-builder'
docker push harbor.example.com/prod/orders:v1.4.2

helm registry login harbor.example.com
helm push orders-1.4.2.tgz oci://harbor.example.com/prod-charts`,
      },
      {
        title: '通过 REST API 触发垃圾回收或查看项目用量',
        desc: '自动化巡检镜像存储水位',
        code: `curl -u admin:$PASS "https://harbor.example.com/api/v2.0/statistics" | jq`,
      },
    ],
    usagePatterns: [
      {
        title: 'Tag 留存策略（Retention Policy）防爆盘',
        scenario: '避免 CI 每次提交都生成镜像导致存储半年增长数 TB',
        steps: [
          '为每个项目配置 Tag 留存规则：例如仅保留最新 30 个构建标签（或 90 天内被拉取过的镜像）。',
          '为生产发布标签（如 v*.*.*）单独建白名单并开启「不可变标签（Immutable）」防止误覆盖。',
          '每周低峰期定时执行 Garbage Collection（GC），回收软删除 Blob 释放真实磁盘空间。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'trivy',
        name: 'Trivy',
        role: '内置漏洞扫描',
        howToPair: '启用 Push 后自动扫描并勾选「阻止拉取 High/Critical 漏洞镜像」',
      },
      {
        toolId: 'containerd',
        name: 'containerd',
        role: '节点拉取端',
        howToPair: '配合 Proxy Cache 项目代理缓存 Docker Hub，彻底告别拉取限流',
      },
      {
        toolId: 'argocd',
        name: 'Argo CD',
        role: '制品部署联动',
        howToPair: '直接从 Harbor 拉取受信任版本的 OCI Helm Chart 与容器镜像',
      },
    ],
    bestPractices: [
      {
        title: '底层存储优先对接对象存储（S3/OSS/MinIO）而非单机本地盘',
        detail: '多实例高可用时共享对象存储与托管 PostgreSQL/Redis，扩容和容灾最省心。',
      },
      {
        title: '一定要给所有 CI 流水线分配独立 Robot Account',
        detail: '切勿把 admin 账密写进 Jenkins/GitLab 全局变量。',
      },
    ],
    triageTips: [
      {
        symptom: '界面上删除了很多旧镜像，但磁盘空间完全没变小',
        cause: '删除 Tag 只是取消索引引用，必须执行 GC 垃圾回收才会删除底层文件',
        checkCmd: `# 在 Harbor 管理后台 → 系统管理 → 垃圾清理 → 立即清理`,
      },
    ],
    officialDocsUrl: 'https://goharbor.io/docs/',
    resources: [
      {
        label: 'Harbor 官方文档',
        url: 'https://goharbor.io/docs/',
        desc: '安装、高可用架构、Proxy Cache 与复制规则指南',
      },
    ],
  },
  {
    id: 'istio',
    overview:
      'Istio 是最成熟的云原生服务网格（Service Mesh），通过 Sidecar 或全新的无 Sidecar Ambient 模式，为微服务无侵入提供 mTLS 零信任加密、精细灰度切流、故障注入与调用链可观测。',
    whenToUse: [
      '合规要求服务间默认开启全链路 mTLS 双向认证与自动证书轮转',
      '多语言异构微服务需要统一的按比例/按 Header 金丝雀流量治理',
      '需要做微服务级超时、重试与故障注入混沌演练',
    ],
    installTitle: '使用 istioctl 安装控制面并检查状态',
    installCode: `curl -L https://istio.io/downloadIstio | sh -
export PATH=$PWD/istio-1.23.0/bin:$PATH
istioctl install --set profile=default -y
kubectl label namespace prod istio-injection=enabled`,
    commands: [
      {
        title: '全量检查网格配置错误与代理同步状态',
        desc: '修改 VirtualService 后必跑 analyze 检查潜在路由冲突',
        code: `istioctl analyze -n prod
istioctl proxy-status`,
      },
      {
        title: '查看单个 Pod 的 Envoy 路由/集群与 TLS 证书',
        desc: '定位 mTLS 握手失败或灰度规则未下发问题',
        code: `istioctl proxy-config routes <pod>.prod
istioctl proxy-config secret <pod>.prod`,
      },
    ],
    usagePatterns: [
      {
        title: '按权重 90% / 10% 金丝雀分流 VirtualService',
        scenario: '无须修改业务代码即可把 10% 流量平滑切至 v2 版本验证',
        language: 'yaml',
        code: `apiVersion: networking.istio.io/v1
kind: VirtualService
metadata:
  name: orders-route
  namespace: prod
spec:
  hosts: [orders]
  http:
    - route:
        - destination: { host: orders, subset: v1 }
          weight: 90
        - destination: { host: orders, subset: v2 }
          weight: 10`,
      },
    ],
    integrations: [
      {
        toolId: 'envoy',
        name: 'Envoy Proxy',
        role: '网格数据面',
        howToPair: 'Istio 底层转发完全由 Envoy 驱动，可复用 Envoy Filter 与指标',
      },
      {
        toolId: 'jaeger',
        name: 'Jaeger / Tempo',
        role: '链路追踪',
        howToPair: '业务侧仅需透传 Trace Header，Mesh 自动生成完整拓扑与调用瀑布',
      },
    ],
    bestPractices: [
      {
        title: '非必要不盲目上全量 Sidecar，先评估内存/延迟税与运维复杂度',
        detail: '中小团队若仅需南北向流量控制，Gateway API / Envoy Gateway 往往更轻量；新集群可评估 Ambient 模式。',
      },
      {
        title: '新服务接入时务必先用 PERMISSIVE 模式平滑过渡再切 STRICT mTLS',
        detail: '直接开 STRICT 会立刻阻断未注入 Sidecar 的探针或老服务访问。',
      },
    ],
    triageTips: [
      {
        symptom: '启用 Istio 后 Pod 启动报错连不上外部数据库或第三方 API',
        cause: '业务进程早于 istio-proxy 容器启动完成',
        checkCmd: `# 为应用 Pod 添加 holdApplicationUntilProxyStarts: true 或检查 Sidecar 出站策略`,
      },
    ],
    officialDocsUrl: 'https://istio.io/latest/docs/',
    resources: [
      {
        label: 'Istio 官方文档',
        url: 'https://istio.io/latest/docs/',
        desc: '流量管理、安全 mTLS 与 Ambient 模式详解',
      },
    ],
  },
];
