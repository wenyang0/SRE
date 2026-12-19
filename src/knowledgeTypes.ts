/**
 * SRE 知识百科类型定义与分类配置
 *
 * 扩展说明：
 * - 每篇知识文章包含 12 大固定板块（在原有 10 大板块基础上新增「06 生产落地清单」与「07 监控指标与排障速查表」）。
 * - 新增领域时，只需在 src/data/articlesPart*.ts 中添加对象并导出至 src/knowledgeData.ts 即可。
 */

export type CategoryKey =
  | 'all'
  | 'os-kernel'
  | 'network-dns-cdn'
  | 'devops-microservices'
  | 'container-k8s'
  | 'serverless-middleware'
  | 'database-bigdata'
  | 'observability-reliability'
  | 'security-ai-infra';

export interface CategoryMeta {
  key: CategoryKey;
  label: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { key: 'all', label: '全部领域' },
  { key: 'os-kernel', label: '操作系统与内核' },
  { key: 'network-dns-cdn', label: '网络 / 域名 / CDN' },
  { key: 'devops-microservices', label: 'DevOps 与微服务' },
  { key: 'container-k8s', label: '容器与 K8s' },
  { key: 'serverless-middleware', label: 'Serverless 与中间件' },
  { key: 'database-bigdata', label: '数据库与大数据' },
  { key: 'observability-reliability', label: '可观测性与稳定性' },
  { key: 'security-ai-infra', label: '安全与 AI 基础设施' },
];

export const TOC_SECTIONS = [
  { id: 'sec-overview', num: '01', label: '核心概述与定位' },
  { id: 'sec-principles', num: '02', label: '技术原理深度解析' },
  { id: 'sec-architecture', num: '03', label: '技术架构图' },
  { id: 'sec-timeline', num: '04', label: '发展历程与演进' },
  { id: 'sec-comparison', num: '05', label: '当下最热与主流选型' },
  { id: 'sec-practices', num: '06', label: '生产落地与最佳实践' },
  { id: 'sec-metrics', num: '07', label: '监控指标与排障速查' },
  { id: 'sec-trends', num: '08', label: '未来发展趋势' },
  { id: 'sec-related', num: '09', label: '相关知识与前置关联' },
  { id: 'sec-glossary', num: '10', label: '核心名词解释' },
  { id: 'sec-faq', num: '11', label: '生产常见问题解答' },
  { id: 'sec-interviews', num: '12', label: '资深 SRE 高频面试题' },
] as const;

export interface PrincipleCard {
  title: string;
  badge: string;
  body: string;
  keyPoints: string[];
  snippet?: {
    label: string;
    code: string;
  };
}

export interface TimelineItem {
  year: string;
  title: string;
  description: string;
  milestoneTag?: string;
}

export interface ComparisonRow {
  option: string;
  category: string;
  pros: string;
  cons: string;
  bestFor: string;
}

export interface BestPracticeGroup {
  groupTitle: string;
  items: {
    title: string;
    detail: string;
    priority: '必做' | '推荐' | '进阶';
  }[];
}

export interface MetricTriageRow {
  metric: string;
  meaning: string;
  healthyRange: string;
  alertThreshold: string;
  firstAction: string;
}

export interface TrendItem {
  horizon: string;
  title: string;
  summary: string;
}

export interface RelatedLinkItem {
  targetId?: string;
  title: string;
  relation: '前置基础' | '上游依赖' | '下游演进' | '横向协同';
  reason: string;
}

export interface GlossaryItem {
  term: string;
  fullName?: string;
  definition: string;
}

export interface FaqItem {
  question: string;
  symptom: string;
  answer: string;
  steps: string[];
}

export interface InterviewItem {
  id: string;
  level: '高频核心' | '资深进阶' | '架构专家';
  question: string;
  keyPoints: string[];
  answer: string;
}

export interface KnowledgeArticle {
  id: string;
  domainNumber: string; // 01 ~ 16 全景编号
  category: Exclude<CategoryKey, 'all'>;
  categoryLabel: string;
  title: string;
  shortDesc: string;
  keywords: string[];
  stars: 1 | 2 | 3 | 4 | 5;
  isPublished: boolean;
  updatedAt: string;
  readingMinutes: number;
  overview: {
    lead: string;
    whySreMatters: string[];
    painPoints: { title: string; desc: string }[];
    productionRole: string;
  };
  principles: PrincipleCard[];
  architecture: {
    diagramId: string;
    title: string;
    caption: string;
    flowNotes: { step: string; detail: string }[];
  };
  timeline: TimelineItem[];
  comparison: {
    intro: string;
    columns: string[];
    rows: ComparisonRow[];
  };
  bestPractices: BestPracticeGroup[];
  metricsAndTriage: {
    intro: string;
    rows: MetricTriageRow[];
  };
  trends: TrendItem[];
  related: RelatedLinkItem[];
  glossary: GlossaryItem[];
  faq: FaqItem[];
  interviews: InterviewItem[];
}
