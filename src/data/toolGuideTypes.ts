/**
 * 技术工具详细使用指南的数据结构与目录常量
 *
 * 每个工具详情页（`#/tool/:id`）均包含 8 大固定板块，方便日后持续扩充或校对。
 */

export interface CommandAnnotation {
  token: string;
  explain: string;
}

export interface ToolCommand {
  title: string;
  desc: string;
  code: string;
  /** 命令关键参数、子命令与字段的逐项注解说明 */
  annotations?: CommandAnnotation[];
}

export interface ToolUsagePattern {
  title: string;
  scenario: string;
  steps?: string[];
  code?: string;
  language?: string;
}

export interface ToolIntegration {
  /** 关联工具 ID（若在 TECH_TOOLS 中存在，界面支持一键跳转到对应工具指南页） */
  toolId?: string;
  name: string;
  role: string;
  howToPair: string;
}

export interface ToolBestPractice {
  title: string;
  detail: string;
  pitfall?: string;
}

export interface ToolTriageTip {
  symptom: string;
  cause: string;
  checkCmd: string;
}

export interface ToolResourceLink {
  label: string;
  url: string;
  desc: string;
}

export interface ToolGuide {
  id: string;
  overview: string;
  whenToUse: string[];
  installTitle: string;
  installCode: string;
  commands: ToolCommand[];
  usagePatterns: ToolUsagePattern[];
  integrations: ToolIntegration[];
  bestPractices: ToolBestPractice[];
  triageTips: ToolTriageTip[];
  officialDocsUrl: string;
  resources: ToolResourceLink[];
}

export const TOOL_GUIDE_TOC = [
  { id: 'tg-overview', num: '01', label: '核心定位与适用场景' },
  { id: 'tg-install', num: '02', label: '快速上手与安装' },
  { id: 'tg-commands', num: '03', label: '高频命令速查' },
  { id: 'tg-workflows', num: '04', label: '典型使用方式' },
  { id: 'tg-integrations', num: '05', label: '配套工具联动' },
  { id: 'tg-practices', num: '06', label: '生产最佳实践' },
  { id: 'tg-triage', num: '07', label: '排障与避坑速查' },
  { id: 'tg-docs', num: '08', label: '官方文档与资源' },
] as const;
