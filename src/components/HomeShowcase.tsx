/**
 * 首页视觉增强组件：领域图标映射、配色语义令牌、交互式分层全景图与精选学习路线
 *
 * 设计理念：
 * - 所有色彩均采用克制低饱和度点缀（符合 60-30-10），同时支持浅色/深色双主题平滑切换。
 * - Hero 右侧分层架构卡片可直接点击，联动筛选下方对应领域，兼具美感与实用导航价值。
 */

import {
  Activity,
  ArrowUpRight,
  Box,
  Boxes,
  Code2,
  Compass,
  Cpu,
  Database,
  GitBranch,
  Globe,
  HardDrive,
  Lock,
  type LucideIcon,
  Network,
  ShieldAlert,
  Sparkles,
  TrendingDown,
  Workflow,
  Zap,
} from 'lucide-react';
import type { CategoryKey } from '../knowledgeData';

/** 17 大领域专属图标映射（提升首页卡片辨识度与扫描速度） */
export const DOMAIN_ICONS: Record<string, LucideIcon> = {
  'os-kernel-hardware': Cpu,
  'dns-tls-cdn': Globe,
  'modern-network-lb': Network,
  'programming-microservices': Code2,
  'devops-middleware': GitBranch,
  'container-runtime-isolation': Box,
  'k8s-core-architecture': Boxes,
  'serverless-event-driven': Zap,
  'iac-gitops': Workflow,
  'database-cache-mq': Database,
  'bigdata-lakehouse': HardDrive,
  'observability-stack': Activity,
  'ha-dr-chaos': ShieldAlert,
  'sre-methodology': Compass,
  'security-devsecops': Lock,
  'ai-infra-finops': Sparkles,
  'cloud-cost-finops': TrendingDown,
};

export interface CategoryAccent {
  iconBox: string;
  hoverBorder: string;
  topLine: string;
  labelText: string;
}

/** 8 大领域分类的克制视觉强调色（仅作用于图标底色、顶部细线与 hover 边框） */
export const CATEGORY_ACCENTS: Record<Exclude<CategoryKey, 'all'>, CategoryAccent> = {
  'os-kernel': {
    iconBox: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200',
    hoverBorder: 'hover:border-slate-400 dark:hover:border-slate-500',
    topLine: 'bg-slate-500 dark:bg-slate-400',
    labelText: 'text-slate-600 dark:text-slate-400',
  },
  'network-dns-cdn': {
    iconBox: 'bg-sky-50 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300',
    hoverBorder: 'hover:border-sky-400 dark:hover:border-sky-500',
    topLine: 'bg-sky-500 dark:bg-sky-400',
    labelText: 'text-sky-700 dark:text-sky-400',
  },
  'devops-microservices': {
    iconBox: 'bg-teal-50 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300',
    hoverBorder: 'hover:border-teal-400 dark:hover:border-teal-500',
    topLine: 'bg-teal-500 dark:bg-teal-400',
    labelText: 'text-teal-700 dark:text-teal-400',
  },
  'container-k8s': {
    iconBox: 'bg-blue-50 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300',
    hoverBorder: 'hover:border-blue-400 dark:hover:border-blue-500',
    topLine: 'bg-blue-600 dark:bg-blue-400',
    labelText: 'text-blue-700 dark:text-blue-400',
  },
  'serverless-middleware': {
    iconBox: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-300',
    hoverBorder: 'hover:border-cyan-400 dark:hover:border-cyan-500',
    topLine: 'bg-cyan-500 dark:bg-cyan-400',
    labelText: 'text-cyan-700 dark:text-cyan-400',
  },
  'database-bigdata': {
    iconBox: 'bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300',
    hoverBorder: 'hover:border-amber-400 dark:hover:border-amber-500',
    topLine: 'bg-amber-500 dark:bg-amber-400',
    labelText: 'text-amber-700 dark:text-amber-400',
  },
  'observability-reliability': {
    iconBox: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300',
    hoverBorder: 'hover:border-indigo-400 dark:hover:border-indigo-500',
    topLine: 'bg-indigo-500 dark:bg-indigo-400',
    labelText: 'text-indigo-700 dark:text-indigo-400',
  },
  'security-ai-infra': {
    iconBox: 'bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300',
    hoverBorder: 'hover:border-rose-400 dark:hover:border-rose-500',
    topLine: 'bg-rose-500 dark:bg-rose-400',
    labelText: 'text-rose-700 dark:text-rose-400',
  },
};

/** Hero 右侧交互式四层基础设施全景栈（点击任意层直接筛选跳转至下方列表） */
interface StackLayer {
  layerNum: string;
  title: string;
  domains: string;
  category: CategoryKey;
  dotColor: string;
  countLabel: string;
}

const STACK_LAYERS: StackLayer[] = [
  {
    layerNum: 'L4',
    title: '安全合规、AI 算力与云成本 FinOps',
    domains: '零信任 · GPU/vLLM · Right-Sizing · Spot 降本',
    category: 'security-ai-infra',
    dotColor: 'bg-rose-500 dark:bg-rose-400',
    countLabel: '15–17',
  },
  {
    layerNum: 'L3',
    title: '可观测性、容灾与 SRE 体系',
    domains: 'OTel / Loki · Cell 多活 · Chaos · SLO 复盘',
    category: 'observability-reliability',
    dotColor: 'bg-indigo-500 dark:bg-indigo-400',
    countLabel: '12–14',
  },
  {
    layerNum: 'L2',
    title: '云原生编排、交付与数据底座',
    domains: 'K8s eBPF · Argo CD · MySQL/PG · Kafka · Iceberg',
    category: 'container-k8s',
    dotColor: 'bg-blue-600 dark:bg-blue-400',
    countLabel: '04–11',
  },
  {
    layerNum: 'L1',
    title: '操作系统内核与公网边缘网络',
    domains: 'Linux / eBPF · DNS / TLS 1.3 · CDN · LVS / Envoy',
    category: 'network-dns-cdn',
    dotColor: 'bg-sky-500 dark:bg-sky-400',
    countLabel: '01–03',
  },
];

export function HeroStackVisual({
  onJumpCategory,
}: {
  onJumpCategory: (cat: CategoryKey) => void;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white/90 dark:bg-[#111720]/90 backdrop-blur-sm p-5 sm:p-6 shadow-sm flex flex-col justify-between h-full">
      <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100 dark:border-slate-800/90">
        <div>
          <h2 className="text-[15px] font-bold text-slate-950 dark:text-white">
            全景基础设施技术栈
          </h2>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
            点击任意分层直达对应专题
          </p>
        </div>
        <span className="font-mono text-[12px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
          4 层 · 17 领域
        </span>
      </div>

      {/* 四层可交互堆栈卡片 */}
      <div className="space-y-2.5 flex-1 flex flex-col justify-center">
        {STACK_LAYERS.map((layer) => (
          <button
            key={layer.layerNum}
            type="button"
            onClick={() => onJumpCategory(layer.category)}
            className="group w-full text-left rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/75 dark:bg-[#0D131B] px-4 py-3.5 transition-all duration-150 hover:bg-white dark:hover:bg-[#151E2A] hover:border-slate-300 dark:hover:border-slate-600 hover:-translate-y-0.5 cursor-pointer flex items-center justify-between gap-3"
          >
            <div className="min-w-0 flex items-start gap-3">
              <span className="font-mono text-[12.5px] font-bold text-slate-500 dark:text-slate-400 pt-0.5 shrink-0 tabular-nums w-6">
                {layer.layerNum}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[14.5px] font-bold text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-400 truncate transition-colors">
                    {layer.title}
                  </span>
                </div>
                <p className="text-[12.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-mono">
                  {layer.domains}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="font-mono text-[12px] text-slate-400 dark:text-slate-500 tabular-nums hidden sm:inline">
                {layer.countLabel}
              </span>
              <ArrowUpRight
                size={15}
                className="text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </div>
          </button>
        ))}
      </div>

      {/* 底部极简说明行 */}
      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/90 flex items-center justify-between text-[12.5px] text-slate-500 dark:text-slate-400">
        <span>含 SVG 架构图 · 选型表 · 排障指标</span>
        <span className="font-mono text-slate-400 dark:text-slate-500">Light / Dark</span>
      </div>
    </div>
  );
}

/** 首页推荐学习路径（帮助后端/SRE 工程师按阶段循序渐进阅读） */
interface LearningTrack {
  step: string;
  title: string;
  subtitle: string;
  articleIds: { id: string; label: string }[];
  accentText: string;
}

const LEARNING_TRACKS: LearningTrack[] = [
  {
    step: '阶段一',
    title: '底层与入口筑基',
    subtitle: '打牢内核性能与公网全链路基础',
    accentText: 'text-sky-700 dark:text-sky-400',
    articleIds: [
      { id: 'os-kernel-hardware', label: '01 内核与硬件' },
      { id: 'dns-tls-cdn', label: '02 DNS / TLS / CDN' },
      { id: 'modern-network-lb', label: '03 网络与负载均衡' },
    ],
  },
  {
    step: '阶段二',
    title: '云原生核心主干',
    subtitle: '吃透容器、K8s 与声明式交付',
    accentText: 'text-blue-700 dark:text-blue-400',
    articleIds: [
      { id: 'container-runtime-isolation', label: '06 容器运行时' },
      { id: 'k8s-core-architecture', label: '07 K8s 核心调优' },
      { id: 'iac-gitops', label: '09 IaC 与 GitOps' },
    ],
  },
  {
    step: '阶段三',
    title: '数据与生产稳态',
    subtitle: '守护高可用、可观测与容灾防线',
    accentText: 'text-indigo-700 dark:text-indigo-400',
    articleIds: [
      { id: 'database-cache-mq', label: '10 数据库/缓存/MQ' },
      { id: 'observability-stack', label: '12 可观测性全栈' },
      { id: 'sre-methodology', label: '14 SRE 方法论' },
    ],
  },
  {
    step: '阶段四',
    title: '零信任与 AI 算力',
    subtitle: '面向下一代平台安全与大模型运维',
    accentText: 'text-rose-700 dark:text-rose-400',
    articleIds: [
      { id: 'security-devsecops', label: '15 DevSecOps 安全' },
      { id: 'ai-infra-finops', label: '16 AI 算力与 FinOps' },
      { id: 'cloud-cost-finops', label: '17 上云成本节省' },
    ],
  },
];

export function LearningTracksStrip({
  onSelectArticle,
}: {
  onSelectArticle: (id: string) => void;
}) {
  return (
    <section
      aria-label="推荐学习路径"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-8 pb-2"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
          推荐阅读路径
        </h2>
        <span className="text-[13.5px] text-slate-500 dark:text-slate-400">
          按从底层到前沿的四阶段递进
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {LEARNING_TRACKS.map((track) => (
          <div
            key={track.step}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-4.5 flex flex-col justify-between"
          >
            <div>
              <div className={`text-[12.5px] font-semibold mb-1 ${track.accentText}`}>
                {track.step}
              </div>
              <h3 className="text-[15.5px] font-bold text-slate-950 dark:text-white">
                {track.title}
              </h3>
              <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-0.5 mb-3.5">
                {track.subtitle}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-1.5">
              {track.articleIds.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onSelectArticle(link.id)}
                  className="w-full text-left flex items-center justify-between gap-2 text-[13.5px] font-medium text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 py-0.5 cursor-pointer transition-colors"
                >
                  <span className="font-mono text-[13px] truncate">{link.label}</span>
                  <ArrowUpRight size={13} className="shrink-0 opacity-60" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
