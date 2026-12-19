# SRE 知识百科

面向 **后端工程师（Java / Python）、运维工程师、资深 SRE、云原生与 AI 基础设施工程师** 的纯中文交互式技术 Wiki 单页应用。

摒弃碎片化笔记与空洞概念，按真实生产视角沉淀 **17 大核心技术领域**、**8 大主流云平台与跨云对照表**、**交互式技能全景思维导图**，以及 **39 款高频生产工具的专属使用指南**。所有内容均采用模块化 TypeScript 数据文件解耦存储，支持零门槛持续扩充，同时内置完整的浅色 / 深色双主题切换与全文即时检索。

---

## 内容总览

| 模块 | 当前规模 | 核心亮点 |
| --- | --- | --- |
| **深度知识百科领域** | **17 大领域**（每篇 **12** 个固定板块） | 含底层原理、内联矢量架构图、技术选型表、生产落地清单、监控排障指标 |
| **结构化知识板块** | **204 个** | 左侧浮动目录（TOC）滚动高亮联动，支持移动端折叠目录 |
| **高频面试真题** | **112 题** | 附考察要点与参考答案，支持逐题展开与一键全部展开 |
| **生产故障排障 FAQ** | **58 条** | 按「现象 → 原因 → 排查步骤」组织 |
| **核心名词解释** | **136 条** | 详情页内支持关键词即时筛选 |
| **云平台与跨云对照** | **8 大平台** · **9 项**跨云能力映射 | 附带高清矢量 Logo，卡片与表头直达各云厂商官方文档 |
| **高频工具实战指南** | **39 款工具**（独立页面 `#/tool/:id`） | 涵盖 **103 条**高频命令与 **223 条**参数中文注解、行内注释高亮与生态互跳 |

---
<img width="1444" height="1003" alt="image" src="https://github.com/user-attachments/assets/9efd3ce7-0edd-491e-83fa-97f57c5a5e1d" />

## 核心功能与体验

### 1. 架构感首页门户
- **双栏 Hero 与实时汇总**：左侧展示定位说明、核心行动入口与实时计算的知识库规模统计；右侧内置可点击联动分类筛选的四层 SRE / 云原生 / AI 基础设施架构栈。
- **快捷直达导览栏**：一键平滑跳转至「技能思维导图」「云平台与跨云对照」「核心工具与 Logo 矩阵」「四阶段学习路径」与「17 大深度百科」。
- **必读核心标杆 Bento**：首页突出展示精选专题，内嵌可随深浅色主题切换的真实 SVG 架构图预览。
- **全局全文检索与筛选**：顶部搜索框支持跨 17 大领域的标题、关键词、最佳实践、监控指标、术语、FAQ 与面试题即时检索；支持按 8 大领域分类与「仅看 5 星核心」筛选。

### 2. 交互式 SRE 技能全景思维导图（`#mindmap-section`）
- 采用左右对称水平树形布局 + 动态 SVG 贝塞尔连线，覆盖 **6 大能力支柱**（公有云与混合云底座、系统内核与网络基石、容器编排与交付体系、数据库与分布式中间件、可观测性与稳定性工程、编程/安全与 AI 算力）。
- 支持**分支折叠/展开**、**缩放（75% ~ 120%）与重置**、**分支聚焦高亮**、**导图 / 大纲双视图切换**（小屏阅读更友好）。
- 点击任意节点即可在底部详情检查栏查看掌握等级、实践检查清单，并一键跳转至对应百科长文。

### 3. 主流云平台全景与跨云服务对照表（`#cloud-section`）
- 覆盖国际公有云（**AWS、GCP、Azure**）、国内公有云（**阿里云、腾讯云、华为云、火山引擎**）与边缘安全云（**Cloudflare**），全部附带本地内联 SVG 矢量 Logo。
- 每张平台卡片清晰列出计算/K8s、网络/入口、存储/数据库、安全/AI 核心产品、认证路径与必看实践要点，底部「官方文档」按钮直达厂商真实文档。
- 一键切换为 **跨云服务对照表**（AWS / 阿里云 / GCP / 腾讯云 / 华为云），横向速查虚拟机、托管 K8s、Serverless、对象存储、关系数据库、负载均衡、IAM、日志指标与 AI 托管产品。
- 下方直达 **《上云成本节省与计算资源 FinOps 优化》** 专题。

### 4. 高频技术栈与工具使用指南（`#tools-section` → `#/tool/:id`）
- 精选 **39 款**现代 SRE 高频工具，按「**精通必会 / 熟练掌握 / 熟悉了解**」三级标注学习优先级，支持按 7 大分类、熟练度与关键词即时筛选。
- 点击任意工具卡片即可进入**独立的工具使用指南详情页**，包含 8 大固定板块：
  1. 核心定位与适用场景
  2. 快速上手与安装
  3. **高频命令速查**（支持一键复制、代码块 `#` / `--` 注释自动高亮，每条命令下方附带结构化**参数与注解说明**）
  4. 典型使用方式与配置模板（YAML / SQL / Dockerfile / Bash / Python / HCL 等）
  5. 配套生态与联动组合（点击关联工具卡片可互跳至对应工具指南页）
  6. 生产最佳实践与常见踩坑提示
  7. 常见故障排障速查
  8. 官方文档链接与上下工具导航

### 5. 17 大深度百科长文（`#/article/:id`）
每篇百科均包含统一的 **12 大结构化板块**：

1. 核心概述与定位
2. 技术原理深度解析
3. 内联矢量技术架构图（自适应浅/深色主题）
4. 发展历程与演进时间轴
5. 当下最热与主流选型对比表
6. 生产落地与最佳实践清单
7. 监控指标与排障速查表
8. 未来发展趋势
9. 相关知识与前置关联（支持站内互跳）
10. 核心名词解释（支持即时检索）
11. 生产常见问题解答（手风琴折叠）
12. 资深 SRE 高频面试题（支持逐题展开与一键全展开）

#### 完整领域目录

| 编号 | 领域标题 | 路由 ID |
| --- | --- | --- |
| 01 | 操作系统、内核与硬件底层 | `os-kernel-hardware` |
| 02 | 域名、SSL/TLS 证书与 CDN 实战 | `dns-tls-cdn` |
| 03 | 现代网络与负载均衡 | `modern-network-lb` |
| 04 | 编程、Java / Python 微服务底座 | `programming-microservices` |
| 05 | DevOps 工程中间件与交付流水线 | `devops-middleware` |
| 06 | 容器运行时与底层隔离技术 | `container-runtime-isolation` |
| 07 | Kubernetes 核心架构与深度调优 | `k8s-core-architecture` |
| 08 | Serverless 与事件驱动架构 | `serverless-event-driven` |
| 09 | 基础设施即代码 (IaC) 与 GitOps | `iac-gitops` |
| 10 | 数据库、缓存与消息队列运维 | `database-cache-mq` |
| 11 | 大数据平台与湖仓运维 | `bigdata-lakehouse` |
| 12 | 可观测性全栈 (Observability) | `observability-stack` |
| 13 | 高可用、容灾与混沌工程 | `ha-dr-chaos` |
| 14 | SRE 方法论与故障管理 | `sre-methodology` |
| 15 | 安全、合规与 DevSecOps | `security-devsecops` |
| 16 | AI 大模型基础设施与 FinOps | `ai-infra-finops` |
| 17 | 上云成本节省与计算资源 FinOps 优化 | `cloud-cost-finops` |

---

## 技术栈

- **前端框架**：React 19 + TypeScript
- **构建工具**：Vite 8
- **样式方案**：Tailwind CSS v4（支持 `@custom-variant dark` 完整双主题切换）
- **图标与图形**：Lucide React + 全站本地内联 SVG（品牌 Logo 与架构图零外链依赖，高分屏清晰锐利）
- **路由与持久化**：轻量 Hash 路由（`#/`、`#/article/:id`、`#/tool/:id`）+ `localStorage` 主题偏好记忆，纯静态站点即可直接部署至 GitHub Pages、Cloudflare Pages、Vercel 或 Nginx

---

## 目录结构

```text
├── index.html                        # HTML 入口与页面标题/元信息
├── package.json                      # 依赖与构建脚本
├── src/
│   ├── main.tsx                      # React 启动入口
│   ├── index.css                     # Tailwind v4 全局样式与 Hero 背景纹理
│   ├── App.tsx                       # 主应用壳层、Hash 路由、首页门户与文章详情页
│   ├── knowledgeTypes.ts             # 知识百科分类与 12 大板块 TypeScript 类型
│   ├── knowledgeData.ts              # 17 大知识领域汇总入口与查询方法
│   ├── components/
│   │   ├── HomeShowcase.tsx          # 领域图标映射、配色令牌、Hero 分层栈与阅读路径
│   │   ├── EcosystemShowcase.tsx     # 交互式思维导图、云平台与跨云对照表、工具矩阵
│   │   ├── TechLogos.tsx             # 47 个云平台与开源工具本地内联 SVG Logo 库
│   │   ├── ArchitectureDiagram.tsx   # 17 大领域浅/深色自适应内联 SVG 架构图
│   │   └── ToolDetailView.tsx        # 工具专属 8 板块详情页（含注释高亮与参数注解）
│   └── data/
│       ├── articlesPart1.ts          # 领域 01 ~ 04 正文数据
│       ├── articlesPart2.ts          # 领域 05 ~ 08 正文数据
│       ├── articlesPart3.ts          # 领域 09 ~ 12 正文数据
│       ├── articlesPart4.ts          # 领域 13 ~ 16 正文数据
│       ├── articlesPart5.ts          # 领域 17（上云成本节省与 FinOps 优化）正文数据
│       ├── ecosystemData.ts          # 8 大云平台、跨云对照表、39 款工具与思维导图数据
│       ├── toolGuideTypes.ts         # 工具指南数据结构与 8 大目录常量
│       ├── toolGuidesPart1.ts        # 工具指南 1 ~ 10（系统网络 / 容器 K8s）
│       ├── toolGuidesPart2.ts        # 工具指南 11 ~ 17（CI/CD 与 IaC）
│       ├── toolGuidesPart3.ts        # 工具指南 18 ~ 29（可观测 / 数据库中间件）
│       ├── toolGuidesPart4.ts        # 工具指南 30 ~ 39（语言脚本 / 安全与 AI 算力）
│       ├── toolCommandAnnotations.ts # 全部 103 条高频命令的 223 条参数中文注解词典
│       └── toolGuidesData.ts         # 工具指南与参数注解自动合并导出入口
└── vite.config.ts                    # Vite 构建配置
```

---

## 本地运行与构建

环境要求：**Node.js 18+**

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务（默认端口 3000）
npm run dev

# 3. TypeScript 类型检查
npm run lint

# 4. 构建生产静态产物（输出至 dist/）
npm run build

# 5. 本地预览生产构建结果
npm run preview
```

---

## 静态部署说明

本项目为纯前端静态站点，且使用 **Hash 路由**（`#/article/:id`、`#/tool/:id`），刷新任意子页面不会出现 404，非常适合零配置托管：

- **GitHub Pages / Cloudflare Pages / Vercel / Netlify**：执行 `npm run build`，将发布目录设为 `dist` 即可。
- **Nginx 静态托管**：将 `dist/` 内文件复制到站点根目录并配置基础 `try_files $uri /index.html;` 即可直接访问。

---

## 如何继续扩充内容

所有内容数据与界面组件已彻底解耦，日后维护只需要改 `src/data/` 下的数据文件：

- **新增一篇知识百科领域**：
  1. 在 `src/data/articlesPart5.ts`（或新建分卷）中按 `KnowledgeArticle` 结构追加文章对象；
  2. 在 `src/knowledgeData.ts` 中导出加入 `KNOWLEDGE_DATA`；
  3. 在 `src/components/ArchitectureDiagram.tsx` 添加对应的 `diagramId` 架构图配置；
  4. 在 `src/components/HomeShowcase.tsx` 的 `DOMAIN_ICONS` 中绑定图标即可。
- **新增一款技术工具或命令注解**：
  1. 若需要新 Logo，在 `src/components/TechLogos.tsx` 中追加 SVG；
  2. 在 `src/data/ecosystemData.ts` 的 `TECH_TOOLS` 中新增工具元信息；
  3. 在对应的 `src/data/toolGuidesPart*.ts` 中补充 8 大板块详尽指南；
  4. 在 `src/data/toolCommandAnnotations.ts` 中追加该工具每条命令的参数中文注解。
- **新增云平台或调整官方文档链接**：直接编辑 `src/data/ecosystemData.ts` 中的 `CLOUD_PLATFORMS` 与 `CROSS_CLOUD_MATRIX` 数组。
