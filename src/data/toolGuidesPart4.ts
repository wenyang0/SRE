/**
 * 工具详细指南 Part 4：编程与脚本（4） + 安全与 AI 算力（6）= 10 款工具
 */
import type { ToolGuide } from './toolGuideTypes';

export const TOOL_GUIDES_PART_4: ToolGuide[] = [
  {
    id: 'python',
    overview:
      'Python 是运维自动化、云资源巡检、数据清洗、内部 FastAPI 平台以及 AI 大模型生态的第一胶水语言。对熟悉后端或 SRE 的工程师来说，用 Python 消灭重复手工劳动（Toil）是最直接的杠杆。',
    whenToUse: [
      '调用 AWS boto3 / 阿里云 SDK / kubernetes-client 编写批量巡检与成本分析脚本',
      '用 FastAPI + Pydantic 快速搭建内部变更平台、告警值班机器人与自助 API',
      'AI Infra 领域运行 PyTorch、vLLM 评测脚本与显存压测工具',
    ],
    installTitle: '现代极速包管理工具 uv（推荐替代老式 pip+venv）',
    installCode: `curl -LsSf https://astral.sh/uv/install.sh | sh
uv venv .venv && source .venv/bin/activate
uv pip install fastapi uvicorn httpx kubernetes boto3`,
    commands: [
      {
        title: '一键临时拉起静态文件或调试 HTTP 服务',
        desc: '内网传排查日志或测试健康检查非常顺手',
        code: `python3 -m http.server 8080 --bind 127.0.0.1
python3 -m json.tool response.json | head -n 40`,
      },
      {
        title: '使用 venv 与 pip 冻结可复现依赖',
        desc: '杜绝线上 crontab 脚本因全局升级包突然崩溃',
        code: `python3 -m venv /opt/sre-tools/.venv
/opt/sre-tools/.venv/bin/pip freeze > requirements.txt`,
      },
    ],
    usagePatterns: [
      {
        title: '用 kubernetes 官方 SDK 巡检异常 Pod 示例',
        scenario: '比解析 kubectl 文本输出更稳定、更容易接入告警推送',
        language: 'python',
        code: `from kubernetes import client, config

config.load_kube_config()  # 集群内运行改用 load_incluster_config()
v1 = client.CoreV1Api()

for pod in v1.list_pod_for_all_namespaces().items:
    if pod.status.phase not in ("Running", "Succeeded"):
        print(f"[{pod.metadata.namespace}] {pod.metadata.name} -> {pod.status.phase}")`,
      },
    ],
    integrations: [
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '自动化编排',
        howToPair: '通过官方 Python Client 编写巡检 Job 与故障自愈脚本',
      },
      {
        toolId: 'vllm',
        name: 'vLLM',
        role: 'AI 推理生态',
        howToPair: '编写自动化吞吐压测、TTFT 延迟采样与模型加载脚本',
      },
    ],
    bestPractices: [
      {
        title: '给所有外部 HTTP / SDK 请求加上显式 timeout 与重试退避',
        detail: '避免云厂商接口偶尔抖动让后台定时巡检进程永远卡死。',
      },
      {
        title: '生产脚本统一使用虚拟环境 + 结构化 JSON 日志 + logging 模块',
        detail: '少用零散 print()，出错时带上 traceback 与上下文资源 ID。',
      },
    ],
    triageTips: [
      {
        symptom: '脚本在交互终端能跑，放进 crontab 却报 ModuleNotFoundError',
        cause: 'crontab 默认环境变量极简，未指向虚拟环境的 python 解释器',
        checkCmd: `# 在 crontab 中直接写绝对路径: /opt/sre-tools/.venv/bin/python /opt/sre-tools/check.py`,
      },
    ],
    officialDocsUrl: 'https://docs.python.org/zh-cn/3/',
    resources: [
      {
        label: 'Python 3 官方中文文档',
        url: 'https://docs.python.org/zh-cn/3/',
        desc: '标准库参考与异步编程指南',
      },
      {
        label: 'uv 极速包管理器文档',
        url: 'https://docs.astral.sh/uv/',
        desc: '替代 pip/venv/poetry 的 Rust 编写现代工具',
      },
    ],
  },
  {
    id: 'go',
    overview:
      'Go（Golang）是云原生领域的母语——Docker、Kubernetes、Prometheus、Terraform、Argo CD 与 Cilium 全部由 Go 编写。编译为单静态二进制零依赖运行，非常适合写运维 CLI、Agent 与 K8s Operator 控制器。',
    whenToUse: [
      '使用 client-go / Kubebuilder 开发企业级 K8s CRD 与自动化 Operator',
      '编写分发给几百台服务器零环境依赖的采集探针与 CLI 工具',
      '开发高并发网关中间件、Webhook 准入控制器与 Exporter',
    ],
    installTitle: '官方环境验证与常用工具',
    installCode: `go version
go install golang.org/x/vuln/cmd/govulncheck@latest`,
    commands: [
      {
        title: '跨平台静态交叉编译（打造超轻量容器二进制）',
        desc: 'macOS 本地一键编译出可在 Linux AMD64/ARM64 无依赖运行的程序',
        code: `CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -ldflags="-s -w" -o bin/agent-amd64 ./cmd/agent
CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -ldflags="-s -w" -o bin/agent-arm64 ./cmd/agent`,
      },
      {
        title: '使用 pprof 在线抓取 CPU / 内存 / Goroutine 泄露',
        desc: '排查 Go 服务内存暴涨或协程卡死的核武器',
        code: `go tool pprof -http=:9099 http://127.0.0.1:6060/debug/pprof/heap
curl -s http://127.0.0.1:6060/debug/pprof/goroutine?debug=1 | head -n 40`,
      },
      {
        title: '测试并发竞态条件与依赖漏洞扫描',
        desc: 'CI 必加的质量门禁',
        code: `go test -race ./...
govulncheck ./...`,
      },
    ],
    usagePatterns: [
      {
        title: '容器环境必须设置 GOMEMLIMIT 与 automaxprocs',
        scenario: '避免 Go 运行时在 K8s Limit 环境下读取宿主机总核数和忽略软内存上限导致 OOMKilled',
        steps: [
          '引入 go.uber.org/automaxprocs 让 GOMAXPROCS 自动对齐 container CPU quota。',
          '设置环境变量 GOMEMLIMIT（约为容器 memory limit 的 80%~85%）平稳触发 GC。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: 'Operator 扩展',
        howToPair: '通过 Informer List/Watch 机制监听资源变动实现自愈与自动化',
      },
      {
        toolId: 'docker',
        name: 'Docker',
        role: '极简镜像打包',
        howToPair: '配合 Distroless / scratch 镜像可将运行时体积压至 10~20MB',
      },
    ],
    bestPractices: [
      {
        title: '永远传递并监听 context.Context 实现优雅取消与超时',
        detail: '防止上游断开连接后底层 Goroutine 长期挂起引发泄漏。',
      },
      {
        title: '严禁把 pprof 调试端口暴露到公网',
        detail: '仅监听 127.0.0.1 或内网独立运维端口。',
      },
    ],
    triageTips: [
      {
        symptom: 'Go 程序内存呈锯齿状一路上涨最终 OOMKilled',
        cause: '未设置 GOMEMLIMIT，或存在未释放的 Goroutine / 大 Slice 引用',
        checkCmd: `go tool pprof http://127.0.0.1:6060/debug/pprof/allocs`,
      },
    ],
    officialDocsUrl: 'https://go.dev/doc/',
    resources: [
      {
        label: 'Go 官方文档',
        url: 'https://go.dev/doc/',
        desc: 'Effective Go、模块管理与 pprof 剖析指南',
      },
      {
        label: 'Kubebuilder Book',
        url: 'https://book.kubebuilder.io/',
        desc: '开发 Kubernetes Operator 的权威实战教材',
      },
    ],
  },
  {
    id: 'bash',
    overview:
      'Shell / Bash 是每一位 SRE 的肌肉记忆与应急止血底牌。即便在全自动化的云原生时代，值班排查登录容器或跳板机时，熟练组合管道、grep / awk / sed / jq / xargs 依然是解决未知问题的最快路径。',
    whenToUse: [
      '线上紧急排障切片分析文本日志、统计 TOP IP 与状态码',
      '编写简洁可靠的 entrypoint.sh 启动脚本与定时巡检脚本',
      '串联 curl + jq + xargs 快速批量处理云平台或 K8s JSON 输出',
    ],
    installTitle: '推荐补充安装 JSON 与语法检查工具',
    installCode: `# Debian/Ubuntu 安装 jq 与 shellcheck（脚本静态审查神器）
sudo apt-get install -y jq shellcheck`,
    commands: [
      {
        title: '文本三剑客高频日志统计组合',
        desc: '一秒找出刷接口的 TOP 10 客户端 IP',
        code: `awk '{print $1}' access.log | sort | uniq -c | sort -rn | head -n 10
grep -E "ERROR|Exception" app.log | cut -d' ' -f1-2 | sort | uniq -c | tail -n 15`,
      },
      {
        title: 'curl + jq 解析 JSON API 输出',
        desc: '不再人眼数大括号，结构化提取任意字段',
        code: `kubectl get pods -n prod -o json | jq -r '.items[] | [.metadata.name, .status.phase] | @tsv'`,
      },
      {
        title: '用 shellcheck 提前发现未加引号等经典隐患',
        desc: '上线前必跑的静态检查',
        code: `shellcheck deploy.sh`,
      },
    ],
    usagePatterns: [
      {
        title: '生产级 Bash 脚本防御性头部模板',
        scenario: '避免某一步失败后脚本继续带着空变量执行 rm -rf $DIR/* 灾难',
        language: 'bash',
        code: `#!/usr/bin/env bash
set -euo pipefail
IFS=$'\\n\\t'

# 出错时打印行号与退出码，便于定位
trap 'echo "脚本在第 $LINENO 行失败" >&2' ERR

WORK_DIR="\${1:?请传入目标目录参数}"
echo "安全处理目录: \${WORK_DIR}"`,
      },
    ],
    integrations: [
      {
        toolId: 'linux',
        name: 'Linux',
        role: '系统交互入口',
        howToPair: '直接驱动 ss、df、iostat、journalctl 与 proc 文件系统排障',
      },
      {
        toolId: 'python',
        name: 'Python',
        role: '复杂逻辑升级',
        howToPair: '脚本超过 100 行或需处理复杂数据结构时果断改用 Python',
      },
    ],
    bestPractices: [
      {
        title: '所有变量展开一律加双引号 "${var}"，并用 ${var:?} 校验必填参数',
        detail: '空值或含空格路径在未加引号时极易导致参数拆分甚至误删根目录。',
      },
      {
        title: '脚本超过 100 行且出现多层字典/并发需求时，立即迁移到 Python 或 Go',
        detail: 'Bash 的强项是管道黏合命令，不是编写复杂业务状态机。',
      },
    ],
    triageTips: [
      {
        symptom: '脚本在 Windows 编辑上传到 Linux 后报 bad interpreter: /bin/bash^M',
        cause: 'CRLF 换行符污染',
        checkCmd: `sed -i 's/\\r$//' script.sh`,
      },
    ],
    officialDocsUrl: 'https://www.gnu.org/software/bash/manual/',
    resources: [
      {
        label: 'GNU Bash 官方手册',
        url: 'https://www.gnu.org/software/bash/manual/',
        desc: '语法规则、参数展开与内置命令全表',
      },
      {
        label: 'ShellCheck 在线审查',
        url: 'https://www.shellcheck.net/',
        desc: '快速检测 Bash 脚本常见陷阱与安全隐患',
      },
    ],
  },
  {
    id: 'java',
    overview:
      'Java（Spring Boot / Spring Cloud）是国内互联网核心交易与企业级后端的主力语言。作为资深 SRE，重点并非写 CRUD 业务，而是精准诊断 JVM 容器 OOM、GC 停顿毛刺、线程死锁与 Arthas 在线无侵入排查。',
    whenToUse: [
      '排查 Java Pod 反复 Exit Code 137 (OOMKilled) 但堆监控看似未满',
      '调优容器下 G1 / ZGC 垃圾回收参数以压降 P99 尾延迟',
      '不重启服务的情况下用 Arthas 观测线上慢方法耗时与参数',
    ],
    installTitle: '容器环境启动 Arthas 与 JDK 诊断检查',
    installCode: `# 在 Pod 内临时下载启动阿里开源 Arthas（排查完及时 exit）
curl -O https://arthas.aliyun.com/arthas-boot.jar
java -jar arthas-boot.jar`,
    commands: [
      {
        title: 'JDK 内置极速诊断三件套（Heap / GC / 线程栈）',
        desc: '定位 CPU 100% 线程、死锁与老年代对象暴涨',
        code: `jstat -gcutil <PID> 1000 10
jstack <PID> > /tmp/threaddump.txt
jcmd <PID> VM.native_memory summary   # 排查堆外内存 DirectBuffer 泄漏`,
      },
      {
        title: 'Arthas 高频在线排查命令',
        desc: '不用加日志发版就能看清慢接口卡在哪一行',
        code: `dashboard
thread -n 5
trace com.example.OrderService createOrder '#cost > 100'
watch com.example.OrderService createOrder '{params,returnObj,throwExp}' -x 2`,
      },
    ],
    usagePatterns: [
      {
        title: 'K8s 容器化 JVM 生产启动参数模板（JDK 17/21）',
        scenario: '让堆内存自适应 cgroup 限额，并为堆外内存、Metaspace 与线程栈预留余量',
        language: 'bash',
        code: `java \\
  -XX:MaxRAMPercentage=70.0 \\
  -XX:InitialRAMPercentage=70.0 \\
  -XX:+UseG1GC \\
  -XX:MaxGCPauseMillis=100 \\
  -XX:+HeapDumpOnOutOfMemoryError \\
  -XX:HeapDumpPath=/var/log/dumps/heap.hprof \\
  -XX:+ExitOnOutOfMemoryError \\
  -jar app.jar`,
      },
    ],
    integrations: [
      {
        toolId: 'otel',
        name: 'OpenTelemetry',
        role: '无侵入探针',
        howToPair: '挂载 javaagent 自动采集 Spring/JDBC/Redis 调用链与 JVM 指标',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: 'JVM 指标监控',
        howToPair: '通过 Micrometer /actuator/prometheus 盯紧 GC 停顿、堆外内存与线程池队列',
      },
    ],
    bestPractices: [
      {
        title: '千万不要把 MaxRAMPercentage 设到 90% 以上',
        detail: 'JVM 还有 Metaspace、线程栈、Netty DirectBuffer 等堆外内存，必须预留至少 25%~30% 缓冲空间。',
        pitfall: '开启 -XX:+ExitOnOutOfMemoryError，避免发生 OOM 后进程半死不活继续接收流量返回 500。',
      },
      {
        title: '排查完务必在 Arthas 执行 stop 卸载增强字节码',
        detail: '防止长时间 watch/trace 给高并发方法附加额外性能损耗。',
      },
    ],
    triageTips: [
      {
        symptom: '堆内存监控才 50%，Pod 却频繁被 OOMKilled（Exit Code 137）',
        cause: 'Metaspace、JNI 或 Netty 堆外内存（DirectBuffer）泄漏导致总 RSS 超 limit',
        checkCmd: `jcmd <PID> VM.native_memory summary | head -n 30`,
      },
    ],
    officialDocsUrl: 'https://docs.oracle.com/en/java/javase/21/',
    resources: [
      {
        label: 'Oracle JDK 21 官方文档',
        url: 'https://docs.oracle.com/en/java/javase/21/',
        desc: 'GC 调优指南、jcmd 与虚拟线程特性详解',
      },
      {
        label: 'Arthas 官方文档',
        url: 'https://arthas.aliyun.com/doc/',
        desc: 'Java 线上热诊断必备手册',
      },
    ],
  },
  {
    id: 'vault',
    overview:
      'HashiCorp Vault 是企业级密钥、证书与敏感凭据管理保险箱。它不仅提供加密存储与完整审计日志，更核心的价值是按需签发「用完即过期」的数据库/云平台动态短期凭据，彻底消除硬编码静态密码。',
    whenToUse: [
      '集中托管所有生产数据库密码、第三方 API Token、TLS 证书与 SSH CA',
      '配合 External Secrets Operator 向 K8s 安全自动同步与轮转 Secret',
      '要求每一次密钥读取都有可追责的审计轨迹',
    ],
    installTitle: '本地开发模式快速启动体验（切勿用于生产）',
    installCode: `vault server -dev
export VAULT_ADDR='http://127.0.0.1:8200'
vault status`,
    commands: [
      {
        title: '读写 KV v2 密钥并验证最小权限策略',
        desc: '常用命令行操作速查',
        code: `vault kv put secret/prod/orders db_pass='super-secret'
vault kv get -field=db_pass secret/prod/orders
vault kv metadata get secret/prod/orders`,
      },
      {
        title: '查看租约与手动吊销泄漏令牌',
        desc: '安全事件发生后秒级止损',
        code: `vault lease revoke -prefix database/creds/readonly`,
      },
    ],
    usagePatterns: [
      {
        title: 'K8s 无密码集成 Vault 的推荐姿势',
        scenario: '应用代码甚至不需要感知 Vault API 存在',
        steps: [
          '在 Vault 开启 Kubernetes Auth Method 与最小权限 Policy（仅读自身服务路径）。',
          '集群部署 External Secrets Operator（ESO），声明 ExternalSecret 映射目标路径。',
          'ESO 自动将 Vault 中最新凭据同步为普通 K8s Secret 并支持定时轮转刷新。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'terraform',
        name: 'Terraform',
        role: '凭据提供方',
        howToPair: '由 Vault 动态颁发短期 AWS/GCP STS 令牌供 CI 执行 Terraform',
      },
      {
        toolId: 'argocd',
        name: 'Argo CD',
        role: 'GitOps 安全闭环',
        howToPair: 'Git 仓库仅存放不含明文的 ExternalSecret 模板，运行态由 Vault 填充',
      },
    ],
    bestPractices: [
      {
        title: '生产务必使用 Raft Integrated Storage 3/5 节点 HA + 云 KMS 自动解封',
        detail: '避免节点重启后需要人工凑齐 3 个管理员输 Shamir Unseal Key。',
      },
      {
        title: '强制开启审计设备（Audit Device）并转发日志至只读 SIEM/SLS',
        detail: '杜绝内部人员私自查看或盗用生产核心凭据。',
      },
    ],
    triageTips: [
      {
        symptom: '重启后所有应用取不到密钥，vault status 显示 Sealed: true',
        cause: '未配置云 KMS Auto-Unseal，节点重启后处于保护性密封状态',
        checkCmd: `vault status  # 使用 KMS 自动解封或执行 vault operator unseal 恢复`,
      },
    ],
    officialDocsUrl: 'https://developer.hashicorp.com/vault/docs',
    resources: [
      {
        label: 'HashiCorp Vault 官方文档',
        url: 'https://developer.hashicorp.com/vault/docs',
        desc: 'K8s Auth、动态数据库引擎与 Raft HA 架构指南',
      },
    ],
  },
  {
    id: 'trivy',
    overview:
      'Trivy 是 Aqua Security 开源的一体化云原生安全扫描器，开箱即用支持容器镜像 CVE 漏洞、源码依赖、Terraform/K8s 配置误配（IaC）、明文密钥泄露检测与 SBOM 软件物料清单生成。',
    whenToUse: [
      '在 CI 构建完成后立即扫描镜像并阻断 CRITICAL/HIGH 已知可修复漏洞',
      '在 PR 中扫描 Terraform 与 K8s YAML 是否存在特权容器或公网暴露',
      '部署 Trivy Operator 持续巡检运行态集群风险并输出 Prometheus 指标',
    ],
    installTitle: 'CLI 一键安装',
    installCode: `# macOS
brew install trivy

# Linux
curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin`,
    commands: [
      {
        title: '扫描镜像高危且已有补丁的 CVE（CI 阻断门禁）',
        desc: '加 --ignore-unfixed 降低噪音，确保研发拿到的都是能修的真风险',
        code: `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 harbor.example.com/prod/api:v1.2.0`,
      },
      {
        title: '扫描 Terraform / K8s 清单误配与泄露密钥',
        desc: '提前拦截 Privileged=true、hostNetwork 或硬编码 AK/SK',
        code: `trivy config --severity HIGH,CRITICAL ./infra/terraform
trivy fs --scanners vuln,secret,misconfig .`,
      },
      {
        title: '生成标准 CycloneDX SBOM 物料清单',
        desc: '满足企业软件供应链安全与客户审计要求',
        code: `trivy image --format cyclonedx --output sbom.json harbor.example.com/prod/api:v1.2.0`,
      },
    ],
    usagePatterns: [
      {
        title: '从「先告警、后阻断」平滑落地 DevSecOps',
        scenario: '避免一上线就卡死全公司发版引发研发强烈反弹',
        steps: [
          '第一阶段仅扫描并输出报告到 GitLab/GitHub 安全页，不阻断流水线。',
          '优先清理基础镜像（迁移到 Alpine / Distroless）消灭 80% 存量 OS 漏洞。',
          '第二阶段仅针对 CRITICAL + ignore-unfixed 开启 exit-code 1 强制门禁。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'harbor',
        name: 'Harbor',
        role: '仓库原生集成',
        howToPair: '推送即自动扫描并拦截高危漏洞镜像被集群拉取',
      },
      {
        toolId: 'github',
        name: 'GitHub Actions',
        role: 'PR 门禁',
        howToPair: '结合 trivy-action 上传 SARIF 报告到 Security 页签',
      },
    ],
    bestPractices: [
      {
        title: '内网离线 CI 环境务必定期同步更新 Trivy 漏洞库（DB）',
        detail: '过期数月的漏洞库会导致新爆出的 0day 风险完全漏报。',
      },
    ],
    triageTips: [
      {
        symptom: 'CI 每次运行 Trivy 下载漏洞库很慢或超时',
        cause: '容器未挂载持久化缓存目录或未配内网镜像源',
        checkCmd: `# 挂载 ~/.cache/trivy 作为 CI 缓存，或指向内网 Harbor 托管的 trivy-db OCI 制品`,
      },
    ],
    officialDocsUrl: 'https://aquasecurity.github.io/trivy/latest/',
    resources: [
      {
        label: 'Trivy 官方文档',
        url: 'https://aquasecurity.github.io/trivy/latest/',
        desc: '镜像/IaC/密钥扫描与 Operator 部署手册',
      },
    ],
  },
  {
    id: 'falco',
    overview:
      'Falco 是 CNCF 毕业的容器运行时入侵检测（IDS）工具。它基于 Linux 内核 eBPF / 驱动实时监听系统调用，在黑客成功突破漏洞后第一时间告警「容器内启动反弹 Shell」「篡改 /etc/shadow」「读取 K8s Secret」等高危异常行为。',
    whenToUse: [
      '补齐「事前扫描挡不住的 0day 运行时逃逸与入侵」最后一道防线',
      '满足金融与出海等保合规对容器异常行为实时审计告警的要求',
    ],
    installTitle: 'Helm 在 K8s 上以 DaemonSet 部署（搭配 modern_ebpf）',
    installCode: `helm repo add falcosecurity https://falcosecurity.github.io/charts
helm repo update
helm install falco falcosecurity/falco -n falco --create-namespace \\
  --set driver.kind=modern_ebpf --set tty=true`,
    commands: [
      {
        title: '校验自定义安全规则语法并实时查看告警事件',
        desc: '确保上线规则不报错且输出低噪音',
        code: `falco --validate /etc/falco/rules.d/custom.yaml
kubectl logs -l app.kubernetes.io/name=falco -n falco -f`,
      },
    ],
    usagePatterns: [
      {
        title: '典型运行时告警规则示例',
        scenario: '监控生产容器内异常写入可执行文件或拉起交互式 Shell',
        language: 'yaml',
        code: `- rule: Prod Shell Spawned
  desc: 生产容器内启动了 bash/sh，排查是否为正常运维或入侵
  condition: >
    spawned_process and container and k8s.ns.name = "prod"
    and proc.name in (bash, sh, ash)
  output: "Shell in prod (user=%user.name pod=%k8s.pod.name cmd=%proc.cmdline)"
  priority: WARNING`,
      },
    ],
    integrations: [
      {
        toolId: 'linux',
        name: 'Linux eBPF',
        role: '低开销采样引擎',
        howToPair: 'modern_ebpf 模式免编内核模块，开箱兼容现代 5.8+ 宿主机内核',
      },
      {
        toolId: 'elk',
        name: 'ELK / OpenSearch',
        role: '安全审计存档',
        howToPair: '搭配 Falcosidekick 把告警分发到飞书/钉钉/Slack 及 SIEM 审计库',
      },
    ],
    bestPractices: [
      {
        title: '上线初期必须先针对正常 CI/监控行为做白名单降噪',
        detail: '未经降噪的 Falco 每天可能抛出上万条噪音告警，很快会被值班团队彻底忽略。',
      },
    ],
    triageTips: [
      {
        symptom: 'Falco Pod 启动报内核驱动加载失败',
        cause: '宿主机内核过旧不支持 CO-RE modern_ebpf，或缺少 kernel-headers',
        checkCmd: `uname -r   # 若 >= 5.8 优先选 modern_ebpf 驱动模式`,
      },
    ],
    officialDocsUrl: 'https://falco.org/docs/',
    resources: [
      {
        label: 'Falco 官方文档',
        url: 'https://falco.org/docs/',
        desc: '规则语法、modern_ebpf 模式与 Falcosidekick 集成指南',
      },
    ],
  },
  {
    id: 'nvidia',
    overview:
      'NVIDIA CUDA / DCGM 是大模型训练与推理基础设施的底层基石。AI Infra SRE 必须精通驱动与容器工具链、GPU 显存/功耗/温度遥测、NVLink/InfiniBand 拓扑检查，以及硬件 ECC 坏卡自动隔离与驱逐。',
    whenToUse: [
      '部署与维护 K8s GPU 节点池（配合 NVIDIA GPU Operator）',
      '实时监控多卡显存占用、GPU SM 利用率、NVLink 带宽与 Xid 致命报错',
      '定位掉卡、过热降频与 NCCL 多卡通信超时故障',
    ],
    installTitle: '推荐在 K8s 上直接通过 GPU Operator 自动化管理',
    installCode: `helm repo add nvidia https://helm.ngc.nvidia.com/nvidia
helm repo update
helm install gpu-operator nvidia/gpu-operator -n gpu-operator --create-namespace`,
    commands: [
      {
        title: '高频 GPU 现场检查（状态、拓扑与 ECC 错误）',
        desc: '比只看 nvidia-smi 表格更全面的集群排查命令',
        code: `nvidia-smi
nvidia-smi topo -m                     # 检查多卡 NVLink / PCIe 互联拓扑
nvidia-smi -q -d ECC,TEMPERATURE,POWER | head -n 60`,
      },
      {
        title: '使用 dcgmi 做节点级健康自检与压测诊断',
        desc: '新 GPU 机器上架或训练任务莫名中断时排查硬件暗病',
        code: `dcgmi discovery -l
dcgmi diag -r 2`,
      },
      {
        title: '查看 Linux 内核中的致命 GPU Xid 报错码',
        desc: 'Xid 48/79/95 通常意味着硬件显存故障或 PCIe 掉卡',
        code: `dmesg -T | grep -iE "NVRM: Xid|nvidia"`,
      },
    ],
    usagePatterns: [
      {
        title: 'GPU 故障自动化隔离闭环',
        scenario: '防止坏卡节点反复拉垮整个千卡分布式训练任务',
        steps: [
          '通过 DCGM Exporter 将 XID 错误、ECC 未纠正错误与掉卡数量上报至 Prometheus。',
          '搭配 Node Problem Detector 监听内核 Xid 事件自动给节点打上 Taint 污点。',
          '触发自动驱逐与云厂商工单报修流程，减少人工值守介入。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: 'GPU 遥测存储',
        howToPair: 'DCGM Exporter 原生暴露显存、功耗、温度、SM 利用率与 XID 指标',
      },
      {
        toolId: 'vllm',
        name: 'vLLM',
        role: '推理加速上层',
        howToPair: '充分利用高显存带宽与 NVLink 张量并行跑大模型推理',
      },
    ],
    bestPractices: [
      {
        title: '明确区分「GPU 显存占满」与「算力打满」',
        detail: '大模型推理常把显存预分配到 90%，真正决定是否扩容的指标是 KV Cache 水位、等待队列长度与 TTFT 延迟。',
      },
      {
        title: '锁死生产节点 CUDA/驱动大版本，禁止自动 apt upgrade',
        detail: '宿主机驱动与容器内 PyTorch/NCCL 不匹配是 AI 集群最常见的宕机元凶之一。',
      },
    ],
    triageTips: [
      {
        symptom: '多卡训练任务报 NCCL Timeout 或性能腰斩',
        cause: '某张卡出现 NVLink 降级、RDMA 网卡丢包或节点 PCIe 拓扑跨 NUMA',
        checkCmd: `nvidia-smi topo -m && dmesg -T | grep -i xid`,
      },
    ],
    officialDocsUrl: 'https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/',
    resources: [
      {
        label: 'NVIDIA GPU Operator 官方文档',
        url: 'https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/',
        desc: 'K8s 自动化部署驱动、DCGM 与 MIG 切分指南',
      },
      {
        label: 'NVIDIA Xid 报错速查表',
        url: 'https://docs.nvidia.com/deploy/xid-errors/',
        desc: '快速解读硬件级 GPU 报错代码含义',
      },
    ],
  },
  {
    id: 'vllm',
    overview:
      'vLLM 是开源大模型高吞吐推理引擎标杆，凭借 PagedAttention 显存分页管理与 Continuous Batching 动态批处理技术，把 GPU 显存利用率与每秒 Token 吞吐量拉升数倍，并提供兼容 OpenAI 的标准 HTTP 接口。',
    whenToUse: [
      '私有化部署 Llama / Qwen / DeepSeek 等开源大语言模型服务',
      '压降单百万 Token 推理成本并优化首字延迟（TTFT）与解码延迟（TPOT）',
      '搭配 K8s HPA / KEDA 根据排队请求数或 KV Cache 利用率弹性扩缩',
    ],
    installTitle: '推荐直接使用官方 Docker 镜像快速拉起兼容 OpenAI API 服务',
    installCode: `docker run --runtime nvidia --gpus all \\
  -v /data/models:/models -p 8000:8000 \\
  vllm/vllm-openai:latest \\
  --model /models/Qwen2.5-7B-Instruct \\
  --tensor-parallel-size 1 --max-model-len 8192 \\
  --gpu-memory-utilization 0.90`,
    commands: [
      {
        title: '验证服务推理接口与查看内置 Prometheus 监控指标',
        desc: '实时盯紧等待队列与 KV Cache 使用率',
        code: `curl -s http://127.0.0.1:8000/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{"model":"/models/Qwen2.5-7B-Instruct","messages":[{"role":"user","content":"你好"}]}' | jq

curl -s http://127.0.0.1:8000/metrics | grep -E "num_requests_waiting|gpu_cache_usage_perc|ttft"`,
      },
    ],
    usagePatterns: [
      {
        title: '生产显存估算与防 OOM 调参要点',
        scenario: '合理平衡最大上下文长度与并发吞吐',
        steps: [
          '模型权重显存 ≈ 参数量(B) × 字节数（BF16 为 2B，FP8 为 1B，INT4 为 0.5B）。',
          '留出其余显存给 KV Cache：通过 --max-model-len 与 --gpu-memory-utilization (推荐 0.88~0.92) 控制水位。',
          '在 K8s 中挂载共享内存 emptyDir(sizeLimit: 16Gi, medium: Memory) 至 /dev/shm，防止多卡 NCCL 崩溃。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'nvidia',
        name: 'CUDA / DCGM',
        role: '底层 GPU 算力',
        howToPair: '结合 NVLink 与 FP8/AWQ 量化榨干单卡显存带宽',
      },
      {
        toolId: 'prometheus',
        name: 'Prometheus',
        role: '推理指标监控',
        howToPair: '抓取 /metrics 重点告警 TTFT、TPOT、排队数与 KV Cache 百分比',
      },
      {
        toolId: 'ray',
        name: 'Ray / KubeRay',
        role: '分布式扩容调度',
        howToPair: '支撑超大规模 MoE 模型的多机多卡分布式推理部署',
      },
    ],
    bestPractices: [
      {
        title: 'K8s 部署大模型必须配置启动探针（startupProbe）留足权重加载窗口',
        detail: '70B 模型加载常耗时 1~3 分钟，未配 startupProbe 会被 livenessProbe 误杀无限重启。',
      },
      {
        title: '提前把权重预置在本地高速 NVMe 或对象存储并发预热',
        detail: '不要在扩容 Pod 时实时从 HuggingFace 公网下载数十 GB 权重。',
      },
    ],
    triageTips: [
      {
        symptom: '多卡 tensor-parallel 启动瞬间崩溃报 Bus error',
        cause: '容器默认 /dev/shm 仅 64MB，NCCL 共享内存不足',
        checkCmd: `# Docker 加 --shm-size=16g；K8s 挂载 medium: Memory 的 emptyDir 到 /dev/shm`,
      },
    ],
    officialDocsUrl: 'https://docs.vllm.ai/',
    resources: [
      {
        label: 'vLLM 官方文档',
        url: 'https://docs.vllm.ai/',
        desc: '引擎参数、量化加速、监控指标与多机部署指南',
      },
      {
        label: 'SGLang 推理引擎文档',
        url: 'https://docs.sglang.ai/',
        desc: '同赛道高吞吐前缀缓存优化推理框架',
      },
    ],
  },
  {
    id: 'ray',
    overview:
      'Ray（配合 K8s 上的 KubeRay Operator）是云原生分布式 Python、AI 训练微调、批量数据处理与大规模推理（Ray Serve）的弹性编排框架，让原本复杂的跨多机多卡任务调度像写单机代码一样简单。',
    whenToUse: [
      '统一纳管弹性 GPU 集群上的模型微调、强化学习与离线批量推理任务',
      '利用 Ray Serve 在多副本/异构节点上编排复杂多模型推理流水线（如 RAG）',
      '借助 KubeRay 自动扩缩 Worker 节点池，闲时缩零压降算力费用',
    ],
    installTitle: '在 K8s 上安装 KubeRay Operator',
    installCode: `helm repo add kuberay https://ray-project.github.io/kuberay-helm/
helm repo update
helm install kuberay-operator kuberay/kuberay-operator -n ray-system --create-namespace`,
    commands: [
      {
        title: '查看集群节点算力状态与提交异步作业',
        desc: '日常巡检与提交离线微调/批处理脚本',
        code: `ray status
ray job list --address http://127.0.0.1:8265
ray job submit --address http://127.0.0.1:8265 -- python train_job.py`,
      },
    ],
    usagePatterns: [
      {
        title: 'KubeRay 异构节点池弹性成本优化',
        scenario: 'CPU 预处理与 GPU 推理节点拆开扩缩',
        steps: [
          'Head 节点运行在轻量稳定 CPU 机型上（禁止在 Head 跑重 GPU 任务）。',
          '为 CPU worker group 绑定按需/普通实例，为 GPU worker group 绑定 Spot 竞价弹性池并设 minReplicas=0。',
          '配合 Checkpoint 定时写往对象存储（S3/OSS），即便 Spot 被回收也能秒级断点续跑。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'vllm',
        name: 'vLLM',
        role: '多机推理引擎',
        howToPair: 'vLLM 原生使用 Ray 执行跨节点 Tensor / Pipeline Parallel 推理',
      },
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '底座资源调度',
        howToPair: '由 KubeRay Operator 管理 RayCluster / RayJob / RayService CRD',
      },
    ],
    bestPractices: [
      {
        title: '务必给 Head 节点单独留足内存并禁止参与业务重算',
        detail: 'Head 承载 GCS 全局状态与 Dashboard，一旦被 OOM 会导致整个 RayCluster 崩溃。',
      },
    ],
    triageTips: [
      {
        symptom: 'RayJob 长期卡在 PENDING 状态不拉起执行',
        cause: '提交的 GPU/CPU 资源申请大于任何单一可用 Worker 规格或存在污点未容忍',
        checkCmd: `ray status && kubectl get pods -l ray.io/cluster=<cluster-name> -o wide`,
      },
    ],
    officialDocsUrl: 'https://docs.ray.io/en/latest/',
    resources: [
      {
        label: 'Ray 官方文档',
        url: 'https://docs.ray.io/en/latest/',
        desc: 'Ray Core、Ray Serve、Ray Data 与 KubeRay 集成指南',
      },
    ],
  },
];
