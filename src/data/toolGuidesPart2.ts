/**
 * 工具详细指南 Part 2：CI/CD 与 IaC（7 款工具）
 */
import type { ToolGuide } from './toolGuideTypes';

export const TOOL_GUIDES_PART_2: ToolGuide[] = [
  {
    id: 'terraform',
    overview:
      'Terraform（及完全开源分支 OpenTofu）是跨多云基础设施即代码（IaC）的事实标准。用声明式 HCL 文件管理 VPC、EKS/ACK、RDS、IAM 与 DNS，彻底终结「控制台手工点完没人知道改了啥」的配置漂移噩梦。',
    whenToUse: [
      '批量创建并统一维护 dev / staging / prod 多套云环境底座',
      '要求所有云资源变更必须经过 Git Pull Request 审查与 Plan 预审',
      '跨 AWS、阿里云、GCP、Cloudflare 用一套工作流编排混合资源',
    ],
    installTitle: 'CLI 安装与常用版本管理',
    installCode: `# macOS (Homebrew)
brew tap hashicorp/tap && brew install hashicorp/tap/terraform

# 验证安装
terraform version`,
    commands: [
      {
        title: '标准安全变更五步曲',
        desc: '永远先 init → validate → plan，人工复核 diff 后再 apply',
        code: `terraform init
terraform fmt -check -recursive
terraform validate
terraform plan -out=tfplan
terraform apply tfplan`,
      },
      {
        title: '查看与操作远程状态（State）',
        desc: '安全迁移资源或排查资源被手动修改导致的漂移',
        code: `terraform state list
terraform state show aws_vpc.main
terraform plan -refresh-only   # 仅检测线上是否被人手工改过`,
      },
      {
        title: '纳管存量手工创建的云资源（Import）',
        desc: '把控制台早已建好的 VPC / RDS 安全纳管进 State',
        code: `terraform import aws_s3_bucket.logs my-prod-logs-bucket`,
      },
      {
        title: '切换多环境 Workspace（或目录隔离）',
        desc: '查看当前所处环境，严防误在 prod 执行破坏性变更',
        code: `terraform workspace list
terraform workspace select staging`,
      },
    ],
    usagePatterns: [
      {
        title: '远程 State 后端 + 锁机制配置示例（S3 + DynamoDB / 阿里云 OSS）',
        scenario: '禁止把 terraform.tfstate 提交进 Git 仓库或仅存个人笔记本',
        language: 'hcl',
        code: `terraform {
  required_version = ">= 1.7.0"
  backend "s3" {
    bucket         = "company-tf-state-prod"
    key            = "network/vpc/terraform.tfstate"
    region         = "ap-southeast-1"
    encrypt        = true
    dynamodb_table = "terraform-state-lock"
  }
}`,
      },
      {
        title: '为高危有状态资源加上防误删护栏',
        scenario: '防止重构变量名时把线上数据库或 S3 桶直接 Destroy',
        language: 'hcl',
        code: `lifecycle {
  prevent_destroy = true
  ignore_changes  = [tags["LastBackupAt"]]
}`,
      },
    ],
    integrations: [
      {
        toolId: 'github',
        name: 'GitHub Actions',
        role: 'PR 预审流水线',
        howToPair: 'PR 自动触发 terraform plan 并回贴 diff 评论，Merge 主干再自动 apply',
      },
      {
        toolId: 'vault',
        name: 'HashiCorp Vault',
        role: '动态凭据签发',
        howToPair: '避免在变量里写死长期云 AK/SK，每次执行向 Vault 申请短期临时令牌',
      },
      {
        toolId: 'trivy',
        name: 'Trivy',
        role: 'IaC 安全合规',
        howToPair: 'trivy config . 提前拦截「安全组放开 0.0.0.0/0」或「S3 公网可读」配置',
      },
    ],
    bestPractices: [
      {
        title: '按「变更频率与爆炸半径」拆分 State 文件',
        detail: '网络 VPC、K8s 集群、RDS 数据库与应用配置分开 State，不要塞进一个巨型目录。',
        pitfall: '单个 State 管理上千资源会导致 plan 极慢，且一次失误波及全公司。',
      },
      {
        title: '使用目录隔离环境（envs/prod）往往比 Workspace 更安全直观',
        detail: '可为 prod 独立配置不同的云账号权限与 State Bucket，从物理上杜绝误切。',
      },
      {
        title: '锁定 Provider 小版本并提交 .terraform.lock.hcl',
        detail: '避免某天 CI 拉到主版本变更后的 Provider 造成意外计划抖动。',
      },
    ],
    triageTips: [
      {
        symptom: '报错 Error acquiring the state lock',
        cause: '并发执行冲突，或上次任务崩溃未正常释放锁',
        checkCmd: `# 先确认无人正在跑 CI，再执行: terraform force-unlock <LOCK_ID>`,
      },
      {
        symptom: 'plan 提示资源将要被 -/+ forces replacement',
        cause: '修改了云厂商不支持原地变更的属性（如可用区、VPC CIDR）',
        checkCmd: `# 立即停止 apply！查看 diff 中标红的 # forces replacement 行`,
      },
    ],
    officialDocsUrl: 'https://developer.hashicorp.com/terraform/docs',
    resources: [
      {
        label: 'Terraform 官方文档',
        url: 'https://developer.hashicorp.com/terraform/docs',
        desc: 'HCL 语法、Backend、Module 与 Provider 参考',
      },
      {
        label: 'Terraform Registry',
        url: 'https://registry.terraform.io/',
        desc: 'AWS / GCP / 阿里云 / Cloudflare 官方 Provider 手册',
      },
      {
        label: 'OpenTofu 开源替代文档',
        url: 'https://opentofu.org/docs/',
        desc: 'CNCF 基金会托管的 Terraform 开源分支',
      },
    ],
  },
  {
    id: 'argocd',
    overview:
      'Argo CD 是专为 Kubernetes 打造的声明式 GitOps 持续交付引擎。它以 Git 仓库作为唯一真实数据源（Single Source of Truth），自动监听并把偏差拉回期望状态，实现发布可审计、回滚只需 git revert。',
    whenToUse: [
      '管理多集群（开发/预发/生产/海外）的应用部署一致性',
      '需要自动检测线上是否有人手工 kubectl edit 篡改配置（Drift）',
      '搭配 Argo Rollouts 实现金丝雀权重发布与指标自动回滚',
    ],
    installTitle: '快速安装 Argo CD 与 CLI 工具',
    installCode: `kubectl create namespace argocd
kubectl apply -n argocd -f https://raw.githubusercontent.com/argoproj/argo-cd/stable/manifests/install.yaml

# 读取初始 admin 密码并端口转发登录（生产请接入 OIDC）
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d
kubectl port-forward svc/argocd-server -n argocd 8080:443`,
    commands: [
      {
        title: '查看所有应用同步与健康状态',
        desc: '一眼识别 OutOfSync 或 Degraded 异常应用',
        code: `argocd app list
argocd app get orders-prod`,
      },
      {
        title: '对比 Git 期望清单与集群实时状态差异',
        desc: '快速定位人工热修改造成的 Drift',
        code: `argocd app diff orders-prod`,
      },
      {
        title: '手动触发同步、硬刷新与回滚',
        desc: '紧急发版或关闭自动同步时的精准控制动作',
        code: `argocd app get orders-prod --hard-refresh
argocd app sync orders-prod --prune
argocd app history orders-prod
argocd app rollback orders-prod 12`,
      },
    ],
    usagePatterns: [
      {
        title: '声明式 Application 清单模板（支持 Helm / Kustomize）',
        scenario: '自动修复漂移与自动清理废弃资源，同时保留手动审批弹性',
        language: 'yaml',
        code: `apiVersion: argoproj.io/v1alpha1
kind: Application
metadata:
  name: orders-prod
  namespace: argocd
spec:
  project: prod
  source:
    repoURL: https://git.example.com/platform/gitops-repo.git
    targetRevision: main
    path: apps/orders/overlays/prod
  destination:
    server: https://kubernetes.default.svc
    namespace: prod
  syncPolicy:
    automated:
      prune: true
      selfHeal: true
    syncOptions:
      - CreateNamespace=true`,
      },
    ],
    integrations: [
      {
        toolId: 'helm',
        name: 'Helm',
        role: '模板渲染引擎',
        howToPair: 'Argo CD 原生渲染 Helm Chart 与多套 values 文件',
      },
      {
        toolId: 'git',
        name: 'Git',
        role: '唯一事实来源',
        howToPair: '一切变更走 PR → 合并主干 → Argo CD 自动同步收敛',
      },
      {
        toolId: 'vault',
        name: 'HashiCorp Vault',
        role: '机密安全注入',
        howToPair: '结合 External Secrets Operator，避免把明文 Secret 放进 Git',
      },
    ],
    bestPractices: [
      {
        title: '严格分离「应用源码仓库」与「GitOps 部署配置仓库」',
        detail: '防止 CI 更新镜像 Tag 时无限触发自身构建流水线死循环，并细化生产权限边界。',
      },
      {
        title: '大规模多集群善用 ApplicationSet 批量生成应用清单',
        detail: '通过 Git 目录或集群标签自动派生，告别复制粘贴几十份 Application YAML。',
      },
      {
        title: '谨慎对包含数据库 PVC 的应用开启 automated prune: true',
        detail: '给关键状态资源加上 argocd.argoproj.io/sync-options: Prune=false 防误删。',
        pitfall: '误移目录可能触发整个有状态命名空间被级联删除！',
      },
    ],
    triageTips: [
      {
        symptom: '应用一直显示 OutOfSync（哪怕刚点完 Sync）',
        cause: '某字段由控制器（如 HPA replicas 或 MutatingWebhook）动态注入导致反复差异',
        checkCmd: `argocd app diff <app>  # 在 ignoreDifferences 中排除动态字段`,
      },
      {
        symptom: 'Synced 但状态是 Progressing / Degraded',
        cause: '清单已下发，但新 Pod 镜像拉取失败、探针不过或资源不足',
        checkCmd: `argocd app get <app> --show-operation`,
      },
    ],
    officialDocsUrl: 'https://argo-cd.readthedocs.io/en/stable/',
    resources: [
      {
        label: 'Argo CD 官方文档',
        url: 'https://argo-cd.readthedocs.io/en/stable/',
        desc: 'App-of-Apps、ApplicationSet 与 SSO 配置指南',
      },
      {
        label: 'Argo Rollouts 文档',
        url: 'https://argo-rollouts.readthedocs.io/',
        desc: '蓝绿与金丝雀渐进式交付控制器',
      },
    ],
  },
  {
    id: 'git',
    overview:
      'Git 是现代研发与 SRE 协同的时间轴：业务代码、Dockerfile、Terraform、Helm 清单乃至故障复盘 Runbook 都通过 Git 记录变更责任人、评审轨迹与秒级回滚点。',
    whenToUse: [
      '所有配置即代码（IaC）、脚本、告警规则与 K8s 清单版本化管理',
      '通过 Pull Request / Merge Request 落实双人评审与自动化检查门禁',
      '线上回滚时使用 git revert 生成清晰审计记录而非直接强推历史',
    ],
    installTitle: '推荐全局初始化配置',
    installCode: `git config --global user.name "Your Name"
git config --global user.email "you@company.com"
git config --global pull.rebase true
git config --global init.defaultBranch main
git config --global core.autocrlf input`,
    commands: [
      {
        title: '高效查看清晰的历史拓扑与文件改动',
        desc: '值班排障时迅速定位「刚才到底谁改了哪一行配置」',
        code: `git log --oneline --graph --decorate -n 20
git log -p -n 3 -- path/to/values-prod.yaml
git blame -L 20,60 path/to/config.yaml`,
      },
      {
        title: '安全回滚已合并到主干的故障提交',
        desc: '不会篡改共享分支历史，留下完整的回滚原因追踪',
        code: `git revert <bad-commit-sha>
git push origin main`,
      },
      {
        title: '应急热修暂存与 cherry-pick 摘取提交',
        desc: '临时切分支修线上故障而不弄丢本地半成品修改',
        code: `git stash push -m "wip debug"
git switch main && git cherry-pick <hotfix-sha>
git stash pop`,
      },
      {
        title: '误删提交或 rebase 翻车急救（reflog）',
        desc: 'Git 本地的「后悔药」，通常 30 天内都能找回提交',
        code: `git reflog -n 20
git reset --hard HEAD@{2}`,
      },
    ],
    usagePatterns: [
      {
        title: '基于短分支的主干开发（Trunk-Based）流程',
        scenario: '最契合 CI/CD 与 GitOps 的低冲突协作模型',
        steps: [
          '从最新 main 拉取短生命周期分支（如 fix/nginx-timeout）。',
          '小步提交并通过 CI 语法检查、安全扫描与同事 Review。',
          '使用 Squash Merge 合入 main，自动删除特性分支并触发部署流水线。',
        ],
      },
    ],
    integrations: [
      {
        toolId: 'argocd',
        name: 'Argo CD',
        role: 'GitOps 交付',
        howToPair: '监听 main 分支变动自动部署线上，回滚即一次 git revert',
      },
      {
        toolId: 'gitlab',
        name: 'GitLab CI',
        role: '私有仓库与流水线',
        howToPair: '配置分支保护规则 + MR 审批 + 自动检查门禁',
      },
      {
        toolId: 'github',
        name: 'GitHub Actions',
        role: '云端 CI 生态',
        howToPair: '提交即触发多架构构建、Trivy 扫描与 Terraform Plan',
      },
    ],
    bestPractices: [
      {
        title: '绝对不要把明文私钥、.env、AK/SK 或 tfstate 提交进 Git',
        detail: '即便后续提交删除，历史快照依然保留敏感信息；误提交必须立即轮转吊销密钥！',
        pitfall: '仅执行 git rm 不能消除泄漏，建议开启 gitleaks 预提交拦截。',
      },
      {
        title: '保护 main / release 分支并禁止 force push',
        detail: '确保生产状态可追溯、每次上线都经过自动化检查。',
      },
    ],
    triageTips: [
      {
        symptom: '不小心把密钥 commit 进去了但还没 push',
        cause: '密钥仍在本地最新提交中',
        checkCmd: `git reset --soft HEAD~1  # 撤回提交并删除密钥后再重提`,
      },
      {
        symptom: '需要定位哪一次历史提交引入了某个 Bug',
        cause: '改动跨度较大难以肉眼排查',
        checkCmd: `git bisect start && git bisect bad && git bisect good <ok-sha>`,
      },
    ],
    officialDocsUrl: 'https://git-scm.com/doc',
    resources: [
      {
        label: 'Pro Git 官方免费中文书',
        url: 'https://git-scm.com/book/zh/v2',
        desc: '系统吃透 Git 内部对象模型与高级协作技巧',
      },
    ],
  },
  {
    id: 'gitlab',
    overview:
      'GitLab 是国内中大型企业私有化部署最广泛的一体化 DevOps 平台，集成代码托管、MR 评审、GitLab CI/CD 流水线、容器仓库与安全扫描，极大降低自建多套工具的割裂感。',
    whenToUse: [
      '企业要求源码与 CI/CD 必须私有化部署在内网或专有云',
      '构建标准化的 .gitlab-ci.yml 公司级模板库（include 复用）',
      '基于 Kubernetes Executor 运行按需弹性扩缩的 GitLab Runner',
    ],
    installTitle: 'Kubernetes Runner 注册核心命令',
    installCode: `# 在已安装 gitlab-runner 的环境注册 Runner（推荐使用新式认证 Token）
gitlab-runner register \\
  --url https://gitlab.example.com \\
  --token glrt-xxxxxxxxxxxxxxxxxxxx \\
  --executor kubernetes`,
    commands: [
      {
        title: '排查 Runner 状态与本地配置文件',
        desc: '流水线长期卡在 Pending 时检查标签匹配与并发度',
        code: `gitlab-runner list
gitlab-runner verify
sudo gitlab-runner status`,
      },
      {
        title: '本地校验 .gitlab-ci.yml 语法（API Lint）',
        desc: '避免每次改一行 YAML 就反复 git push 试错',
        code: `curl --header "PRIVATE-TOKEN: $TOKEN" --header "Content-Type: application/json" \\
  -d "$(jq -Rs '{content: .}' .gitlab-ci.yml)" \\
  https://gitlab.example.com/api/v4/ci/lint`,
      },
    ],
    usagePatterns: [
      {
        title: '带缓存、DAG 并行与规则控制的 .gitlab-ci.yml 模板',
        scenario: '分离 build / scan / deploy 阶段，并仅在主干或标签时执行发布',
        language: 'yaml',
        code: `stages: [build, security, deploy]

variables:
  IMAGE: "$CI_REGISTRY_IMAGE:$CI_COMMIT_SHORT_SHA"

build_app:
  stage: build
  tags: [k8s-runner]
  cache:
    key: "$CI_COMMIT_REF_SLUG"
    paths: [.cache/pip, .m2/repository]
  script:
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

scan_image:
  stage: security
  needs: [build_app]
  script:
    - trivy image --exit-code 1 --severity CRITICAL "$IMAGE"

deploy_prod:
  stage: deploy
  when: manual
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'
  script:
    - ./scripts/update-gitops.sh "$IMAGE"`,
      },
    ],
    integrations: [
      {
        toolId: 'trivy',
        name: 'Trivy',
        role: '安全门禁',
        howToPair: '将镜像与依赖漏洞扫描嵌入 security 阶段阻断高危制品',
      },
      {
        toolId: 'argocd',
        name: 'Argo CD',
        role: '持续部署',
        howToPair: 'CI 仅负责更新 GitOps 仓库 Tag，由 Argo CD 拉取并部署上线',
      },
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: 'Runner 算力底座',
        howToPair: '用 Helm 部署 gitlab-runner 实现构建 Pod 用完即毁，节省闲置资源',
      },
    ],
    bestPractices: [
      {
        title: '将通用流水线抽离到独立模板仓，用 include 统一维护',
        detail: '几百个微服务只需维护一份极简 .gitlab-ci.yml，升级扫描规则一处生效。',
      },
      {
        title: '开启 CI/CD Variables 的 Masked 与 Protected 属性',
        detail: '确保生产凭据不会在特性分支 MR 或控制台日志中被明文打印泄露。',
      },
    ],
    triageTips: [
      {
        symptom: 'Job 一直显示 stuck / Pending 无人认领',
        cause: 'Runner tag 不匹配，或未勾选允许运行 untagged jobs',
        checkCmd: `# 检查 GitLab 项目 → Settings → CI/CD → Runners 在线状态与 Tags`,
      },
    ],
    officialDocsUrl: 'https://docs.gitlab.com/ee/ci/',
    resources: [
      {
        label: 'GitLab CI/CD 官方文档',
        url: 'https://docs.gitlab.com/ee/ci/',
        desc: 'YAML 关键字全集、Runner 配置与缓存优化指南',
      },
    ],
  },
  {
    id: 'github',
    overview:
      'GitHub Actions 是出海团队与开源社区生态最繁荣的 CI/CD 平台，支持海量复用 Action、矩阵多架构构建，以及基于 OIDC 的免长期密钥安全对接 AWS / GCP / Azure。',
    whenToUse: [
      '开源项目、SaaS 出海产品或采用 GitHub Enterprise 的研发团队',
      '利用 OIDC 联合身份认证对接公有云，彻底消灭长期 AK/SK',
      '利用 Matrix 矩阵并行构建多平台、多语言版本制品',
    ],
    installTitle: '安装 GitHub CLI (gh) 高效管理 Workflow',
    installCode: `# macOS / Ubuntu 可通过包管理器安装
gh auth login
gh run list --limit 10`,
    commands: [
      {
        title: '查看最近运行状态与失败步骤日志',
        desc: '不用打开浏览器点几十次就能直看报错行',
        code: `gh run list -L 10
gh run view <run-id> --log-failed`,
      },
      {
        title: '手动触发工作流并传参',
        desc: '适合带审批环境的发版或压测任务',
        code: `gh workflow run deploy.yml -f env=staging -f tag=v1.4.2`,
      },
    ],
    usagePatterns: [
      {
        title: 'OIDC 免密钥登录 AWS + 构建推送镜像 Workflow',
        scenario: '无需在 GitHub Secrets 存储任何长期云访问密钥',
        language: 'yaml',
        code: `name: Build and Push
on:
  push:
    branches: [main]
permissions:
  id-token: write
  contents: read
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/github-ci
          aws-region: ap-southeast-1
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: 123456789012.dkr.ecr.ap-southeast-1.amazonaws.com/api:\${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max`,
      },
    ],
    integrations: [
      {
        toolId: 'docker',
        name: 'Docker Buildx',
        role: '镜像构建缓存',
        howToPair: '搭配 cache-from=type=gha 缓存大幅缩短 CI 耗时',
      },
      {
        toolId: 'terraform',
        name: 'Terraform',
        role: 'IaC 自动化',
        howToPair: '在 PR 中自动执行 plan 并评论改动摘要',
      },
      {
        toolId: 'trivy',
        name: 'Trivy',
        role: '安全扫描上传',
        howToPair: '生成 SARIF 报告直接展示在 GitHub Security 告警面板',
      },
    ],
    bestPractices: [
      {
        title: '为 Workflow 显式声明最小 permissions，并固定第三方 Action 的 Commit SHA',
        detail: '防止第三方 Action 被供应链劫持后篡改仓库或窃取 Secrets。',
      },
      {
        title: '配置 concurrency 取消同一 PR 的过期重复运行',
        detail: '节省大量构建分钟数与排队时间。',
      },
    ],
    triageTips: [
      {
        symptom: 'OIDC 登录云厂商报 Not authorized to perform sts:AssumeRoleWithWebIdentity',
        cause: 'IAM Trust Policy 中的 sub 匹配格式（分支/环境名）与实际触发上下文不一致',
        checkCmd: `# 核对 repo:<org>/<repo>:ref:refs/heads/main 与 IAM 信任策略条件`,
      },
    ],
    officialDocsUrl: 'https://docs.github.com/zh/actions',
    resources: [
      {
        label: 'GitHub Actions 官方中文文档',
        url: 'https://docs.github.com/zh/actions',
        desc: '语法参考、OIDC 安全与自托管 Runner 部署指南',
      },
    ],
  },
  {
    id: 'ansible',
    overview:
      'Ansible 是无需在目标主机安装 Agent、基于 SSH 与 Python 即可执行批量配置管理的自动化利器。非常适合存量物理机、虚机初始化、安全基线加固、内核参数下发与临时批量应急。',
    whenToUse: [
      '批量初始化几十至上千台裸金属/虚拟机并安装监控探针',
      '执行幂等性安全加固（SSH 禁密登录、防火墙、chrony、sysctl）',
      '快速批量巡检集群内所有主机磁盘、时间偏差与版本信息',
    ],
    installTitle: '推荐通过 pipx 安装独立纯净环境',
    installCode: `python3 -m pip install --user ansible
ansible --version`,
    commands: [
      {
        title: 'Ad-hoc 临时批量巡检与命令执行',
        desc: '应急值班时快速查看一组机器连通性、负载与磁盘',
        code: `ansible prod -i inventory.ini -m ping
ansible prod -i inventory.ini -m shell -a "df -h / && uptime" -f 20`,
      },
      {
        title: 'Dry-run 演练与差异预览（上线前必跑）',
        desc: '仅模拟输出将会修改哪些配置行，不对目标机器造成任何真实改动',
        code: `ansible-playbook -i inventory/prod.ini site.yml --check --diff
ansible-playbook -i inventory/prod.ini site.yml --limit "web-01,web-02" --tags sysctl`,
      },
      {
        title: '加密存放敏感变量（Ansible Vault）',
        desc: '防止密码与私钥明文落入 Git 仓库',
        code: `ansible-vault create group_vars/prod/vault.yml
ansible-playbook -i prod.ini site.yml --ask-vault-pass`,
      },
    ],
    usagePatterns: [
      {
        title: '标准幂等 Playbook 片段（sysctl + 服务托管）',
        scenario: '重复执行 10 次结果完全一致，且仅在变更时触发重载',
        language: 'yaml',
        code: `- name: Harden Linux baseline
  hosts: app_nodes
  become: true
  tasks:
    - name: Apply sysctl params
      ansible.posix.sysctl:
        name: "{{ item.key }}"
        value: "{{ item.value }}"
        sysctl_file: /etc/sysctl.d/99-sre.conf
        reload: true
      loop:
        - { key: net.core.somaxconn, value: "32768" }
        - { key: vm.swappiness, value: "1" }

    - name: Ensure node_exporter running
      ansible.builtin.service:
        name: node_exporter
        state: started
        enabled: true`,
      },
    ],
    integrations: [
      {
        toolId: 'terraform',
        name: 'Terraform',
        role: '资源创建上游',
        howToPair: '先由 Terraform 创建虚机与网络，再交由 Ansible 初始化 OS 与中间件',
      },
      {
        toolId: 'linux',
        name: 'Linux',
        role: '受管目标',
        howToPair: '下发内核参数、systemd unit 与安全审计配置',
      },
    ],
    bestPractices: [
      {
        title: '优先使用官方幂等模块，尽量少用 raw shell / command',
        detail: '不得已用 shell 时必须加上 creates / changed_when 条件防止误报变更。',
      },
      {
        title: '按 Role 模块化组织代码并开启 SSH ControlPersist 加速',
        detail: '大规模执行时搭配 --limit 与 serial 分批灰度下发，避免一次改挂全部节点。',
      },
    ],
    triageTips: [
      {
        symptom: '执行速度非常慢（几百台跑半小时）',
        cause: '并发 forks 默认仅 5，且每次重复 gather_facts 与重新建立 SSH 握手',
        checkCmd: `# 在 ansible.cfg 调高 forks = 30，开启 pipelining = True 与 fact_caching`,
      },
    ],
    officialDocsUrl: 'https://docs.ansible.com/',
    resources: [
      {
        label: 'Ansible 官方文档',
        url: 'https://docs.ansible.com/',
        desc: 'Playbook 语法、Role 规范、Vault 与模块索引',
      },
    ],
  },
  {
    id: 'jenkins',
    overview:
      'Jenkins 是历史最悠久、插件生态最庞大的 CI/CD 老将。尽管新团队多倾向 GitLab CI / GitHub Actions，但在大量存量金融、制造与大型传统企业中依然扮演主力构建引擎角色。',
    whenToUse: [
      '维护和改造存量大型企业现有的 Groovy Jenkinsfile 流水线',
      '需要高度定制化的审批流、离线内网插件与跨平台构建代理（Linux/Windows）',
    ],
    installTitle: '推荐以 Helm 部署到 K8s 并启用动态 Pod Agent',
    installCode: `helm repo add jenkins https://charts.jenkins.io
helm repo update
helm install jenkins jenkins/jenkins -n ci --create-namespace`,
    commands: [
      {
        title: '检查 Jenkinsfile 语法错误（SSH/CLI）',
        desc: '不必每次点 Build Now 试错',
        code: `curl -X POST -F "jenkinsfile=<Jenkinsfile" https://jenkins.example.com/pipeline-model-converter/validate`,
      },
    ],
    usagePatterns: [
      {
        title: 'Declarative Jenkinsfile（使用 K8s 动态 Pod Agent）',
        scenario: '每个构建任务独立拉起干净 Pod，任务结束自动销毁，告别构建机脏环境',
        language: 'groovy',
        code: `pipeline {
  agent {
    kubernetes {
      yaml '''
        spec:
          containers:
            - name: maven
              image: maven:3.9-eclipse-temurin-17
              command: ['sleep']
              args: ['infinity']
      '''
    }
  }
  stages {
    stage('Build & Test') {
      steps {
        container('maven') {
          sh 'mvn -B clean package -DskipTests=false'
        }
      }
    }
  }
}`,
      },
    ],
    integrations: [
      {
        toolId: 'kubernetes',
        name: 'Kubernetes',
        role: '弹性构建集群',
        howToPair: '替代常驻虚机 Slave，彻底解决依赖冲突与节点闲置浪费',
      },
      {
        toolId: 'harbor',
        name: 'Harbor',
        role: '制品上传目标',
        howToPair: '构建产物推送至 Harbor 并触发漏洞扫描门禁',
      },
    ],
    bestPractices: [
      {
        title: '严禁把所有流水线逻辑点在 Web UI 自由风格任务中',
        detail: '统一沉淀为仓库内 Jenkinsfile + Shared Library，实现评审与版本化。',
      },
      {
        title: '定期升级核心与高危插件并限制 Master 节点执行构建',
        detail: 'Jenkins 历史上高危 RCE 漏洞多发，务必部署在内网且开启 RBAC 与凭据隔离。',
      },
    ],
    triageTips: [
      {
        symptom: 'Jenkins 控制面卡顿甚至频繁 OOM',
        cause: '在 Master 节点跑重构建任务或插件内存泄漏、历史构建日志未设丢弃策略',
        checkCmd: `# 为所有 Job 配置 discarder（如仅保留最近 30 次构建），并迁移构建到动态 Agent`,
      },
    ],
    officialDocsUrl: 'https://www.jenkins.io/doc/',
    resources: [
      {
        label: 'Jenkins 官方文档',
        url: 'https://www.jenkins.io/doc/',
        desc: 'Declarative Pipeline 语法与 Shared Libraries 指南',
      },
    ],
  },
];
