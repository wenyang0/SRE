/**
 * SRE 知识百科核心数据汇总入口（KNOWLEDGE_DATA）
 *
 * 代码结构说明（方便后端/SRE 工程师维护与扩充）：
 * - 类型定义、领域分类与 12 大固定目录板块：src/knowledgeTypes.ts
 * - 17 大领域深度长文分 5 个独立文件存放，避免单文件过长：
 *   - 分卷 1（01~04）：src/data/articlesPart1.ts
 *   - 分卷 2（05~08）：src/data/articlesPart2.ts
 *   - 分卷 3（09~12）：src/data/articlesPart3.ts
 *   - 分卷 4（13~16）：src/data/articlesPart4.ts
 *   - 分卷 5（17）  ：src/data/articlesPart5.ts（上云成本节省与 FinOps 优化）
 * - 架构图 SVG 组件：src/components/ArchitectureDiagram.tsx（与文章 id 一一对应）
 */

export {
  CATEGORIES,
  TOC_SECTIONS,
  type BestPracticeGroup,
  type CategoryKey,
  type CategoryMeta,
  type ComparisonRow,
  type FaqItem,
  type GlossaryItem,
  type InterviewItem,
  type KnowledgeArticle,
  type MetricTriageRow,
  type PrincipleCard,
  type RelatedLinkItem,
  type TimelineItem,
  type TrendItem,
} from './knowledgeTypes';

import { ARTICLES_PART_1 } from './data/articlesPart1';
import { ARTICLES_PART_2 } from './data/articlesPart2';
import { ARTICLES_PART_3 } from './data/articlesPart3';
import { ARTICLES_PART_4 } from './data/articlesPart4';
import { ARTICLES_PART_5 } from './data/articlesPart5';
import type { KnowledgeArticle } from './knowledgeTypes';

/** 全景 17 大知识领域数据数组（全部精编上线，每篇含 12 大完整板块） */
export const KNOWLEDGE_DATA: KnowledgeArticle[] = [
  ...ARTICLES_PART_1,
  ...ARTICLES_PART_2,
  ...ARTICLES_PART_3,
  ...ARTICLES_PART_4,
  ...ARTICLES_PART_5,
];

/** 根据 ID 快速查找文章（用于 `#/article/:id` 详情页路由与相关文章跳转） */
export function getArticleById(id: string): KnowledgeArticle | undefined {
  return KNOWLEDGE_DATA.find((item) => item.id === id);
}

/** 获取当前文章的上一篇与下一篇（按 01~16 全景领域顺序串联阅读） */
export function getAdjacentArticles(id: string): {
  prev?: KnowledgeArticle;
  next?: KnowledgeArticle;
} {
  const index = KNOWLEDGE_DATA.findIndex((item) => item.id === id);
  if (index === -1) return {};
  return {
    prev: index > 0 ? KNOWLEDGE_DATA[index - 1] : undefined,
    next: index < KNOWLEDGE_DATA.length - 1 ? KNOWLEDGE_DATA[index + 1] : undefined,
  };
}
