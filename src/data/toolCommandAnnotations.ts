/**
 * 全站 39 款技术工具高频命令的参数与注解说明词典
 *
 * 格式说明：COMMAND_ANNOTATIONS[toolId][commandIndex] = [{ token, explain }]
 * 在 `toolGuidesData.ts` 的 `getToolWithGuide()` 中自动合并进命令对象，无需逐文件修改原始脚本。
 * 以后想新增某个参数的中文解释，只需在这里追加一行即可。
 */

import type { CommandAnnotation } from './toolGuideTypes';

export const COMMAND_ANNOTATIONS: Record<string, CommandAnnotation[][]> = {
  // ==================== 系统与网络 ====================
  linux: [
    [
      { token: 'uptime', explain: '输出 1/5/15 分钟平均负载；若大于 CPU 核数且伴随卡顿需继续排查' },
      { token: 'dmesg -T', explain: '打印内核环形缓冲区日志，-T 把时间戳转换为人类可读时间' },
      { token: 'vmstat 1 5', explain: '每秒采样 1 次共 5 次，重点看 r（运行队列）、si/so（换页）、wa（IO 等待）' },
      { token: 'iostat -xz 1 5', explain: '-x 输出扩展磁盘统计，-z 隐藏空设备；关注 %util 与 await 延迟' },
      { token: 'mpstat -P ALL', explain: '查看每个 CPU 核的负载分布，识别单核跑满（%soft 软中断或单线程瓶颈）' },
    ],
    [
      { token: 'ss -s', explain: '快速汇总当前 TCP/UDP/RAW 各状态套接字总量' },
      { token: '-tunlp', explain: 't=TCP、u=UDP、n=不解析域名/服务名、l=仅监听、p=显示进程 PID 与名' },
      { token: 'ss -ant', explain: '列出所有 TCP 连接（含 ESTABLISHED / TIME_WAIT / CLOSE_WAIT），按状态分组统计' },
    ],
    [
      { token: 'df -hT', explain: '-h 人性化单位（GB/TB），-T 同时显示文件系统类型（ext4 / xfs）' },
      { token: 'du -xhd1', explain: '-x 不跨挂载点统计，-h 友好单位，-d1 仅看第一层子目录体积' },
      { token: 'lsof +L1', explain: '列出链接数为 0（已被 rm 删除）但仍被活跃进程打开占用的大文件' },
    ],
    [
      { token: '--no-pager', explain: '禁用 less 分页器直接输出到终端，方便管道过滤与复制' },
      { token: '--since', explain: '按相对时间（如 "30 min ago"）或绝对时间戳精准截取窗口' },
      { token: '-p err..emerg', explain: '仅筛选错误（err）至紧急崩溃（emerg）级别的系统日志' },
      { token: 'journalctl -k', explain: '只看内核日志，常用来确认是否触发了 OOM Killer 强杀进程' },
    ],
    [
      { token: '-i eth0 / any', explain: '指定抓包网卡，不确定流量从哪张虚拟网卡进出时用 any' },
      { token: '-nn', explain: '不做 DNS 反查与端口名映射，大幅加快抓包输出速度' },
      { token: '-c 200', explain: '抓满 200 个包自动停止，严防生产环境忘记 Ctrl+C 打满磁盘' },
      { token: '-w file.pcap', explain: '将原始报文写入文件，下载到本地用 Wireshark 图形化分析重传与 RTT' },
    ],
    [
      { token: '/proc/<PID>/fd', explain: '进程当前打开的文件句柄列表，含普通文件与网络连接 socket' },
      { token: '/proc/<PID>/limits', explain: '查看该进程真实生效的 ulimit 上限（如 Max open files）' },
      { token: 'cgroup/cpu.stat', explain: '重点看 nr_throttled 与 throttled_usec，判断是否因 CPU Limit 被节流' },
    ],
  ],
  nginx: [
    [
      { token: '-t', explain: '仅测试 nginx.conf 及全部 include 文件的语法与证书路径，不触发重启' },
      { token: '-s reload', explain: '向主进程发 HUP 信号平滑加载新配置，老 Worker 处理完存量连接后优雅退出' },
    ],
    [
      { token: '-V', explain: '大写 V 输出编译版本及全部 --with-* 内置模块（小写 -v 只输出版本号）' },
      { token: '-T', explain: '校验并打印合并后的完整生效配置，排查配置到底在哪个文件被覆盖' },
    ],
    [
      { token: '$9', explain: '默认 combined 日志格式中第 9 列为 HTTP 状态码，JSON 日志需改用 jq 统计' },
      { token: '$NF', explain: 'awk 中表示最后一列，通常记录为 $request_time 或上游响应耗时' },
    ],
    [
      { token: 'upstream timed out', explain: '上游后端未在 proxy_read_timeout 内返回响应（典型 504 原因）' },
      { token: 'Connection refused', explain: '上游端口未监听或进程已崩溃重启（典型 502 原因）' },
    ],
    [
      { token: '-servername', explain: '携带 SNI 域名，确保多站点共 IP 场景下拿到正确的业务 TLS 证书' },
      { token: '-noout -dates', explain: '仅打印证书生效与过期时间（notBefore / notAfter）' },
      { token: '-I --http2', explain: '仅获取响应头并强制验证 HTTP/2 协议协商是否成功' },
    ],
  ],
  envoy: [
    [
      { token: '--mode validate', explain: '离线校验 Envoy 配置 schema 与引用的 Cluster/Listener 是否合法' },
      { token: '-c', explain: '指定主配置文件路径（YAML / JSON）' },
    ],
    [
      { token: '9901', explain: 'Envoy 默认管理监听端口，生产务必仅绑定 127.0.0.1 严禁外网暴露' },
      { token: '/clusters', explain: '查看每个上游集群的健康状态标志（healthy / failed_active_hc）' },
      { token: '/config_dump', explain: '导出内存里真正生效的完整静态 + xDS 动态路由配置' },
    ],
    [
      { token: '/stats/prometheus', explain: '直接输出 Prometheus 兼容文本格式指标供抓取或排查' },
      { token: 'overflow', explain: '熔断计数器，非零说明已触发最大连接/挂起请求数保护限制' },
    ],
    [
      { token: 'router=debug', explain: '仅把路由模块临时切为 debug，排查完务必切回 warning 防日志打爆磁盘' },
    ],
  ],
  cilium: [
    [
      { token: 'cilium status', explain: '汇总 Agent、Operator、Hubble 与集群节点健康状态' },
      { token: 'connectivity test', explain: '自动拉起测试 Pod 验证跨节点、策略放行与 DNS 连通性矩阵' },
    ],
    [
      { token: '--verdict DROPPED', explain: '仅实时显示被策略或内核丢弃的网络包与具体拦截原因' },
      { token: '--http-status', explain: '按 L7 HTTP 响应码过滤，快速锁定 5xx 异常调用源与目标 Pod' },
    ],
    [
      { token: 'service list', explain: '查看 Cilium eBPF 维护的 K8s Service ClusterIP → Pod 映射表' },
      { token: 'bpf lb list', explain: '直查内核态 eBPF 负载均衡哈希表项，替代低效的 iptables-save' },
    ],
  ],
  kubernetes: [
    [
      { token: '-A', explain: '等同 --all-namespaces，横跨集群全部命名空间扫描' },
      { token: '--field-selector', explain: '在 apiserver 侧过滤掉正常 Running 与已完成的 Succeeded Pod' },
      { token: '--sort-by', explain: '按事件时间戳或内存消耗排序，第一时间暴露异常与大户' },
    ],
    [
      { token: 'describe pod', explain: '查看调度节点、挂载卷、退出码 Reason 以及底部 Events 告警时间线' },
      { token: '--previous', explain: '读取上一个已崩溃退出容器的日志，是排查 CrashLoopBackOff 的核心参数' },
      { token: '--all-containers', explain: '同时拉取主容器及 Sidecar/Init 容器日志，不漏掉任何线索' },
    ],
    [
      { token: 'cordon', explain: '给节点打上不可调度标记（SchedulingDisabled），不再接收新 Pod' },
      { token: 'drain', explain: '遵守 PodDisruptionBudget 平滑驱逐节点上现有 Pod 以便维护' },
      { token: '--ignore-daemonsets', explain: '跳过监控、日志、网络等 DaemonSet，避免 drain 卡死' },
      { token: '--grace-period=60', explain: '留足 60 秒优雅退出窗口供业务处理完在途请求并摘流' },
    ],
    [
      { token: 'rollout status', explain: '实时阻塞等待滚动更新完成，适合放进 CI 发布脚本校验' },
      { token: 'rollout undo', explain: '秒级回退到上一稳定版本，--to-revision 可指定任意历史编号' },
    ],
    [
      { token: 'kubectl debug', explain: '挂载临时诊断容器（ephemeral container），不改动原业务镜像' },
      { token: '--target', explain: '与目标业务容器共享 PID 进程命名空间，便于抓包或检查进程树' },
    ],
    [
      { token: 'auth can-i', explain: '预检某动作是否被 RBAC 放行，不用再靠试错猜权限' },
      { token: '--as', explain: '模拟指定 ServiceAccount 或用户身份发起权限校验' },
    ],
  ],
  docker: [
    [
      { token: 'buildx build', explain: '启用 BuildKit 新一代并行构建引擎，支持高级缓存与多架构' },
      { token: '--platform', explain: '一次同时构建 amd64 与 arm64 双架构镜像并自动生成 Manifest List' },
      { token: '--push', explain: '构建完直接推送至仓库（多架构镜像默认无法直接存进本地 Docker Daemon）' },
    ],
    [
      { token: 'history --no-trunc', explain: '完整展示每一层构建指令与新增体积，定位镜像膨胀元凶' },
      { token: 'stats --no-stream', explain: '输出单次容器 CPU、内存与网络 I/O 快照，不持续刷屏' },
    ],
    [
      { token: 'system df', explain: '查看镜像、容器、数据卷与 BuildKit 缓存各自的磁盘占用统计' },
      { token: 'until=168h', explain: '仅清理超过 7 天（168 小时）未被使用的缓存与镜像，避免误删热层' },
    ],
  ],
  containerd: [
    [
      { token: 'crictl pods', explain: '查看 kubelet 创建的所有 Pod Sandbox（含 pause 容器）状态' },
      { token: 'crictl ps -a', explain: '含已退出容器列表，排查 apiserver 故障时的节点第一现场' },
    ],
    [
      { token: 'crictl pull', explain: '绕过 kubelet 手动验证仓库认证、代理设置与拉取速度' },
      { token: 'sort -k4 -hr', explain: '按第 4 列镜像体积数值降序排列，快速揪出超大镜像' },
    ],
    [
      { token: '-n k8s.io', explain: 'containerd 按命名空间隔离，K8s 管理的所有资源均固定位于 k8s.io 下' },
    ],
  ],
  helm: [
    [
      { token: 'helm lint', explain: '离线校验 Chart 目录结构、YAML 语法与必填 values 约束' },
      { token: 'helm template', explain: '在本地把模板渲染成纯 YAML 文件，不访问集群就能逐行审查' },
    ],
    [
      { token: 'helm diff upgrade', explain: '上线前精准展示新旧版本将变更哪几行字段（需装 diff 插件）' },
      { token: '--install', explain: '幂等参数：首次不存在则安装，已存在则平滑升级' },
      { token: '--atomic', explain: '原子升级：若超时或健康检查未通过，自动回滚到上一正常版本' },
    ],
    [
      { token: 'helm history', explain: '列出该 Release 全部历史 Revision 与更新说明，确定回滚目标' },
      { token: 'helm rollback', explain: '指定 Release 与目标 Revision 编号快速回退线上配置' },
    ],
  ],
  harbor: [
    [
      { token: 'robot$ci-builder', explain: '最小权限机器人账号，避免在 CI 里硬编码 Harbor 管理员密码' },
      { token: 'oci://', explain: '采用 OCI 标准协议直接把 Helm Chart 推送/拉取到 Harbor 仓库' },
    ],
    [
      { token: '/api/v2.0/statistics', explain: '查询私有/公开项目数、仓库数与镜像数量总览，适合接入巡检' },
    ],
  ],
  istio: [
    [
      { token: 'istioctl analyze', explain: '静态诊断命名空间内缺失 DestinationRule、路由冲突等隐性错误' },
      { token: 'proxy-status', explain: '核对各 Sidecar 与 Istiod 控制面的 xDS 配置同步状态（SYNCED）' },
    ],
    [
      { token: 'proxy-config routes', explain: '导出单个 Pod 实际生效的路由匹配与权重分流表' },
      { token: 'proxy-config secret', explain: '查看 mTLS 证书有效期与签发链，定位双向 TLS 握手失败' },
    ],
  ],

  // ==================== CI/CD 与 IaC ====================
  terraform: [
    [
      { token: 'init', explain: '初始化远程 State 后端连接并下载锁定的云厂商 Provider 插件' },
      { token: 'fmt -check', explain: '检查 HCL 代码缩进风格是否统一，适合放进 PR 门禁' },
      { token: 'plan -out=tfplan', explain: '将本次预审通过的变更计划固化成文件，确保 apply 完全按审查内容执行' },
      { token: 'apply tfplan', explain: '应用已批准的计划文件，不再二次动态计算差异' },
    ],
    [
      { token: 'state list / show', explain: '查看当前 State 纳管的资源列表与任意资源的完整真实属性' },
      { token: '-refresh-only', explain: '只比对云端现实状态与 State 差异，用来抓出「有人偷偷手工改控制台」' },
    ],
    [
      { token: 'import', explain: '将控制台存量资源绑定至本地 HCL 资源地址（后续还需补齐属性一致）' },
    ],
    [
      { token: 'workspace select', explain: '切换状态隔离空间；生产建议优先采用独立目录 + 独立账号隔离' },
    ],
  ],
  argocd: [
    [
      { token: 'app list', explain: '全局汇总每个应用的 Sync 状态（Synced/OutOfSync）与健康状态' },
      { token: 'app get', explain: '查看单个应用关联的 Git Commit SHA、子资源清单与最新事件' },
    ],
    [
      { token: 'app diff', explain: '逐行对比 Git 期望清单与集群当前实际运行态的差异（Drift）' },
    ],
    [
      { token: '--hard-refresh', explain: '强制绕过 Git 缓存立即重新拉取最新仓库提交并重算差异' },
      { token: '--prune', explain: '同步时清理掉 Git 中已删除但集群里仍残留的孤儿资源' },
      { token: 'rollback <n>', explain: '切回历史成功部署版本号（GitOps 下推荐优先 git revert）' },
    ],
  ],
  git: [
    [
      { token: '--oneline --graph', explain: '单行精简并画出分支合并 ASCII 拓扑图，纵览变更脉络' },
      { token: 'log -p -n 3 --', explain: '只看某指定配置文件最近 3 次提交的具体行级 diff' },
      { token: 'git blame -L 20,60', explain: '追溯第 20~60 行分别由哪位同学在哪次提交里改动' },
    ],
    [
      { token: 'git revert', explain: '创建一个反向提交抵消坏改动，保留安全可审计的主干历史' },
    ],
    [
      { token: 'stash push -m', explain: '给暂存的工作区修改起清晰备注，防止切分支热修后忘掉用途' },
      { token: 'cherry-pick', explain: '只把某个特定热修提交单独摘取合并到目标分支' },
    ],
    [
      { token: 'git reflog', explain: '记录 HEAD 的每一次移动历史，救回误 reset 或强删的提交' },
    ],
  ],
  gitlab: [
    [
      { token: 'runner list', explain: '列出本机已注册的全部 Runner、URL 与执行器类型' },
      { token: 'runner verify', explain: '探测各个 Runner 与 GitLab 服务端 Token 通信是否依然有效' },
    ],
    [
      { token: '/api/v4/ci/lint', explain: '远程调用服务端校验 .gitlab-ci.yml 的语法、include 与规则合法性' },
      { token: 'jq -Rs', explain: '把整份 YAML 文件安全转义为 JSON 字符串放进 content 字段' },
    ],
  ],
  github: [
    [
      { token: 'gh run list -L 10', explain: '快速列出最近 10 次 Actions 执行结果、分支与耗时' },
      { token: '--log-failed', explain: '仅下载并打印失败步骤的报错日志，无需翻看上万行正常输出' },
    ],
    [
      { token: 'workflow run -f', explain: '从终端手动触发支持 workflow_dispatch 的流水线并传递输入参数' },
    ],
  ],
  ansible: [
    [
      { token: '-i inventory.ini', explain: '指定受管主机清单文件（支持分组与动态云厂商脚本）' },
      { token: '-m ping / shell', explain: '选择执行模块：ping 验证 Python/SSH 可用，shell 执行命令' },
      { token: '-f 20', explain: 'forks 并发数设为 20（默认仅 5），明显加快大批量主机巡检速度' },
    ],
    [
      { token: '--check --diff', explain: 'Dry-run 演练模式：只输出将要修改哪些行，不真实改动目标机器' },
      { token: '--limit', explain: '限制仅对指定主机或分组生效，上线变更先灰度一两台' },
      { token: '--tags sysctl', explain: '仅执行打了指定标签的局部任务，节省全量耗时' },
    ],
    [
      { token: 'ansible-vault', explain: '用 AES256 加密仓库里的密码变量文件，运行期按口令解密' },
    ],
  ],
  jenkins: [
    [
      { token: 'pipeline-model-converter', explain: '向 Jenkins 内置校验接口发送本地 Jenkinsfile 提前捕捉语法错误' },
    ],
  ],

  // ==================== 可观测性与告警 ====================
  prometheus: [
    [
      { token: 'check config', explain: '全面检查抓取任务、Relabel 正则及引用路径是否合法' },
      { token: 'check rules', explain: '校验告警与预聚合规则表达式语法，防止重载后告警静默失效' },
    ],
    [
      { token: 'histogram_quantile(0.99)', explain: '基于 bucket 直方图计算接口 P99 响应延迟（注意必须先 sum by (le)）' },
      { token: 'rate(...[5m])', explain: '对单调递增 Counter 计算 5 分钟窗口每秒速率，自动处理进程重启归零' },
      { token: 'throttled_periods_total', explain: '容器触发 Linux CFS CPU 配额限流的周期数，高占比意味着请求出现毛刺' },
    ],
    [
      { token: 'seriesCountByMetricName', explain: '按时间序列数降序排列 TOP 15 指标，瞬间抓出高基数爆炸罪魁祸首' },
    ],
  ],
  grafana: [
    [
      { token: '/api/dashboards/uid/', explain: '按唯一 UID 导出大盘完整 JSON 定义，便于纳入 Git 版本控制与回滚' },
      { token: "jq '.dashboard'", explain: '剥离外层 meta 字段，生成可直接用于 Provisioning 自动加载的纯净文件' },
    ],
  ],
  otel: [
    [
      { token: '-javaagent:', explain: '利用 JVM 字节码增强无侵入挂载 OTel 探针，业务代码零改动' },
      { token: 'otel.service.name', explain: '标识上报至追踪平台的逻辑服务名，便于拓扑聚类与过滤' },
      { token: 'otlp.endpoint', explain: '指向本机或同可用区 OTel Collector 的 4317 gRPC 接收端口' },
    ],
  ],
  loki: [
    [
      { token: '{namespace, app}', explain: '先用低基数标签精准圈定日志流范围，决定查询扫描量与速度' },
      { token: '|= "ERROR"', explain: '纯字符串包含行过滤（比 =~ 正则匹配更快、CPU 更省）' },
      { token: '| json', explain: '实时解析 JSON 日志正文为字段，随后可直接按 status >= 500 数值过滤' },
      { token: 'sum by (app) (rate())', explain: '直接将日志流实时转化为按服务聚合的错误速率趋势曲线' },
    ],
  ],
  elk: [
    [
      { token: '_cluster/health', explain: '快速确认集群状态是 green / yellow（缺副本）还是 red（丢主分片）' },
      { token: 'allocation/explain', explain: '精确解释某个未分配分片为何卡住（如磁盘水位超限或节点过滤）' },
    ],
    [
      { token: '_cat/nodes?v&h=...', explain: '表格化输出关键列：堆内存占比、物理内存占比、CPU 与 1 分钟负载' },
    ],
  ],
  jaeger: [
    [
      { token: 'minDuration=1s', explain: '仅筛选总耗时超过 1 秒的慢请求链路，直奔尾延迟问题' },
      { token: 'limit=10', explain: '限制返回样本数，防止高并发期接口拉回过量 JSON 载荷' },
    ],
  ],

  // ==================== 数据库与中间件 ====================
  mysql: [
    [
      { token: 'SHOW FULL PROCESSLIST', explain: '列出所有活跃连接线程、执行状态与完整 SQL（重点关注异常堆积与耗时）' },
      { token: 'innodb_trx', explain: '定位持有锁未提交的长事务，按 trx_started 找到最早开始的阻塞源' },
      { token: 'data_lock_waits', explain: 'MySQL 8.0 行锁等待关系视图，直接看清「谁堵住了谁」' },
    ],
    [
      { token: 'SHOW REPLICA STATUS\\G', explain: '纵向展示复制状态，重点看 IO/SQL Running=Yes 及 Seconds_Behind_Source' },
    ],
    [
      { token: 'EXPLAIN FORMAT=TREE', explain: '以树形成本结构展示真实执行顺序，直观暴露全表扫描与临时排序' },
    ],
    [
      { token: '--single-transaction', explain: '基于 InnoDB MVCC 快照一致导出，备份期间不锁业务读写表' },
      { token: '--master-data=2', explain: '在备份头以注释形式记录 Binlog 位点，方便搭建从库或时间点恢复' },
    ],
  ],
  postgres: [
    [
      { token: 'pg_stat_activity', explain: 'PG 核心诊断视图；关注 state=active 与 idle in transaction 长事务' },
      { token: "now() - query_start", explain: '计算当前语句已持续运行时长，快速识别拖垮库的慢 SQL' },
    ],
    [
      { token: 'n_dead_tup', explain: '表内尚未回收的死元组数量；过大意味着表膨胀且 Autovacuum 跟不上' },
      { token: 'last_autovacuum', explain: '确认系统最近一次自动清理时间，排查是否长期被长事务阻断' },
    ],
    [
      { token: 'CONCURRENTLY', explain: '在线无阻塞建索引（不锁业务增删改），但耗时稍长且失败会留无效索引' },
    ],
  ],
  redis: [
    [
      { token: 'slowlog get 20', explain: '查看最近 20 条超过 slowlog-log-slower-than 阈值的慢命令' },
      { token: '--latency-history', explain: '每 5 秒持续采样一次往返延迟，抓出偶发 fork/AOF 刷盘抖动' },
      { token: 'mem_fragmentation_ratio', explain: '操作系统分配内存/实际数据内存；长期 > 1.5 说明碎片严重需关注' },
    ],
    [
      { token: '--bigkeys -i 0.1', explain: '内部使用非阻塞 SCAN 并在每 100 次扫描后休眠 0.1s，安全定位大 Key' },
      { token: '--hotkeys', explain: '统计高频访问热 Key（仅当内存淘汰策略为 allkeys/volatile-lfu 时可用）' },
    ],
    [
      { token: '-c', explain: '开启 Cluster 自动重定向模式，避免访问非本节点槽位报 MOVED 错误' },
      { token: 'cluster info', explain: '核对 cluster_state 是否为 ok、16384 个槽位是否完整覆盖' },
    ],
  ],
  kafka: [
    [
      { token: '--bootstrap-server', explain: '指定任意在线 Broker 地址列表，新版 Kafka 管理已无需连接 ZooKeeper' },
      { token: '--describe --topic', explain: '查看各分区的 Leader、Replica 与同步集合 ISR 是否缺失副本' },
      { token: '--partitions 24', explain: '在线扩容分区提升并行度（注意：分区数只能增加、不能减少）' },
    ],
    [
      { token: '--describe --group', explain: '逐分区输出 CURRENT-OFFSET、LOG-END-OFFSET 与未消费积压 LAG 数量' },
    ],
  ],
  clickhouse: [
    [
      { token: 'formatReadableSize', explain: '将字节数格式化为 MiB / GiB，一眼看清实际磁盘占用' },
      { token: 'ratio（压缩比）', explain: '未压缩/压缩字节比值，健康日志表通常可达 5x ~ 10x' },
      { token: 'WHERE active', explain: '仅统计当前有效参与查询的数据块，排除等待后台清理的旧 Part' },
    ],
    [
      { token: 'system.processes', explain: '查看正在跑的 SQL、已耗时 elapsed 与实时消耗内存 memory_usage' },
    ],
  ],
  etcd: [
    [
      { token: 'endpoint health', explain: '探测集群全部成员节点 gRPC 读写连通性与响应耗时' },
      { token: '-w table', explain: '以易读对齐表格打印成员 ID、db 体积、Leader 身份与 Raft 任期' },
    ],
    [
      { token: 'snapshot save', explain: '生成一致性只读快照文件，备份时几乎不影响正常 apiserver 写入' },
      { token: 'snapshot status', explain: '校验备份文件哈希、键总数与修订号，确认灾备快照未损坏' },
    ],
    [
      { token: 'compact $REV', explain: '回收指定修订号之前的旧版本历史 MVCC 数据' },
      { token: 'defrag --cluster', explain: '逐节点整理磁盘碎片并把空闲空间真正归还给操作系统（执行略耗 IO）' },
    ],
  ],

  // ==================== 编程与脚本 ====================
  python: [
    [
      { token: '-m http.server', explain: '调用标准库秒开静态文件共享服务，默认务必绑 127.0.0.1 避免暴露内网' },
      { token: '-m json.tool', explain: '快速格式化并校验 JSON 文本合法性（适合无 jq 环境的跳板机）' },
    ],
    [
      { token: 'python3 -m venv', explain: '为每个运维脚本创建独立隔离依赖目录，防系统包升级误伤' },
      { token: 'pip freeze', explain: '导出精确锁定版本号的依赖清单，保证不同服务器环境一致' },
    ],
  ],
  go: [
    [
      { token: 'CGO_ENABLED=0', explain: '关闭 C 动态库链接，产出可在 scratch/Distroless 裸镜像运行的静态文件' },
      { token: 'GOOS / GOARCH', explain: '跨平台交叉编译目标操作系统与 CPU 架构（如 linux/arm64）' },
      { token: '-ldflags="-s -w"', explain: '剥离符号表与 DWARF 调试信息，二进制体积通常直接缩小 30%+' },
    ],
    [
      { token: 'pprof -http=:9099', explain: '自动拉起带火焰图与调用关系图的交互式 Web 剖析页面' },
      { token: 'goroutine?debug=1', explain: '以纯文本分组统计当前存活协程栈，快速排查协程泄漏与死锁' },
    ],
    [
      { token: 'go test -race', explain: '启用并发竞态检测器，提前发现共享变量未加锁的隐蔽 Bug' },
      { token: 'govulncheck', explain: '基于可达调用链扫描 Go 依赖的已知高危漏洞（误报率极低）' },
    ],
  ],
  bash: [
    [
      { token: "awk '{print $1}'", explain: '提取默认访问日志第 1 列（客户端源 IP）' },
      { token: 'sort | uniq -c', explain: '先排序再统计相邻重复行出现次数（uniq 要求输入必须先排序）' },
      { token: 'sort -rn | head', explain: '-r 降序、-n 按数值大小比较，取前 10 大异常来源' },
    ],
    [
      { token: 'jq -r', explain: '--raw-output 去掉结果字符串外层双引号，方便继续传给 xargs/while' },
      { token: '@tsv', explain: '把数组元素按制表符对齐输出，清爽如表格' },
    ],
    [
      { token: 'shellcheck', explain: '静态分析 Bash 脚本，抓出未加引号、未定义变量、无效条件等经典坑' },
    ],
  ],
  java: [
    [
      { token: 'jstat -gcutil', explain: '每秒打印新生代/老年代占比、YGC/FGC 次数及总停顿耗时' },
      { token: 'jstack <PID>', explain: '导出所有线程完整调用栈，查死锁、线程池打满与高 CPU 线程' },
      { token: 'VM.native_memory', explain: '统计堆外内存（Metaspace / Thread / DirectBuffer），需启动时加 NMT 参数' },
    ],
    [
      { token: 'dashboard', explain: '实时一屏汇总 JVM 线程、堆/非堆内存、GC 与系统负载概况' },
      { token: 'thread -n 5', explain: '直接打印当前 CPU 占用最高的 5 个线程栈，不用再手动转十六进制 nid' },
      { token: "trace ... '#cost>100'", explain: '只记录耗时超过 100ms 的慢调用并拆解内部每个子方法耗时' },
      { token: 'watch ... -x 2', explain: '抓拍方法入参、返回值及抛出的异常，-x 2 展开 2 层对象字段' },
    ],
  ],

  // ==================== 安全与 AI 算力 ====================
  vault: [
    [
      { token: 'kv put / get', explain: '读写 KV v2 版本化密钥引擎，-field 仅输出纯值方便直接注入变量' },
      { token: 'kv metadata get', explain: '查看该密钥一共被改过几个版本、何时创建及更新时间' },
    ],
    [
      { token: 'lease revoke -prefix', explain: '按前缀批量吊销已发放的动态数据库/云凭据，安全事件发生后秒级止损' },
    ],
  ],
  trivy: [
    [
      { token: '--severity', explain: '过滤报告漏洞级别，生产 CI 门禁通常聚焦 HIGH 与 CRITICAL' },
      { token: '--ignore-unfixed', explain: '忽略上游尚未发布修复补丁的漏洞，避免团队陷入无法解决的噪音' },
      { token: '--exit-code 1', explain: '发现匹配高危漏洞时返回非零退出码，直接阻断 CI 流水线合并/发布' },
    ],
    [
      { token: 'trivy config', explain: '扫描 Dockerfile、K8s YAML、Terraform 中的高危安全误配' },
      { token: '--scanners vuln,secret', explain: '一次扫描同时覆盖依赖漏洞、硬编码密钥泄露与配置风险' },
    ],
    [
      { token: '--format cyclonedx', explain: '输出符合国际合规标准的 CycloneDX JSON SBOM 软件物料清单' },
    ],
  ],
  falco: [
    [
      { token: '--validate', explain: '在重启或滚动发布规则集之前验证 YAML 条件表达式语法' },
    ],
  ],
  nvidia: [
    [
      { token: 'nvidia-smi', explain: '查看每张卡型号、驱动/CUDA 版本、显存占用、功耗、温度与运行 PID' },
      { token: 'topo -m', explain: '输出多卡 NVLink / PCIe / NUMA 亲和拓扑矩阵，排查跨 NUMA 通信降速' },
      { token: '-q -d ECC,TEMP,POWER', explain: '详细查询硬件 ECC 纠错计数、温度降频与功耗上限限制原因' },
    ],
    [
      { token: 'dcgmi discovery -l', explain: '枚举主机上全部受 DCGM 监控的 GPU 与 NVSwitch 硬件' },
      { token: 'dcgmi diag -r 2', explain: '执行中等强度（Level 2）硬件自检与带宽/显存压测，筛出问题暗病卡' },
    ],
    [
      { token: 'NVRM: Xid', explain: 'NVIDIA 内核致命报错前缀（如 Xid 48 双比特显存错、Xid 79 掉卡）' },
    ],
  ],
  vllm: [
    [
      { token: '/v1/chat/completions', explain: '完全兼容 OpenAI Chat API 协议的推理入口，便于无缝切换业务 SDK' },
      { token: 'num_requests_waiting', explain: '当前排队等待 GPU 计算的请求数，是比显存占满更准的扩容指标' },
      { token: 'gpu_cache_usage_perc', explain: 'KV Cache 显存池使用率；接近 100% 时会触发抢占与 TTFT 飙升' },
    ],
  ],
  ray: [
    [
      { token: 'ray status', explain: '实时汇总 Head/Worker 节点数量、CPU/GPU 总量与当前已占用配额' },
      { token: 'ray job submit', explain: '通过 HTTP Dashboard 端口向集群异步提交 Python 训练或批处理任务' },
    ],
  ],
};
