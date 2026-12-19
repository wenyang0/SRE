/**
 * 工具详细指南汇总导出与查询助手
 * 将 4 份分片文件与 TECH_TOOLS 元数据关联，供 `#/tool/:id` 详情页使用。
 */

import { TECH_TOOLS, type TechToolItem } from './ecosystemData';
import { COMMAND_ANNOTATIONS } from './toolCommandAnnotations';
import { TOOL_GUIDES_PART_1 } from './toolGuidesPart1';
import { TOOL_GUIDES_PART_2 } from './toolGuidesPart2';
import { TOOL_GUIDES_PART_3 } from './toolGuidesPart3';
import { TOOL_GUIDES_PART_4 } from './toolGuidesPart4';
import { TOOL_GUIDE_TOC, type ToolGuide } from './toolGuideTypes';

export { TOOL_GUIDE_TOC, type ToolGuide };

export const ALL_TOOL_GUIDES: ToolGuide[] = [
  ...TOOL_GUIDES_PART_1,
  ...TOOL_GUIDES_PART_2,
  ...TOOL_GUIDES_PART_3,
  ...TOOL_GUIDES_PART_4,
];

const GUIDE_MAP = new Map<string, ToolGuide>(ALL_TOOL_GUIDES.map((g) => [g.id, g]));

export function getToolWithGuide(
  toolId: string,
): { tool: TechToolItem; guide: ToolGuide } | null {
  const tool = TECH_TOOLS.find((t) => t.id === toolId);
  const rawGuide = GUIDE_MAP.get(toolId);
  if (!tool || !rawGuide) return null;

  // 自动合入命令级参数注解（保持数据文件解耦、简洁可读）
  const annGroups = COMMAND_ANNOTATIONS[toolId] ?? [];
  const guide: ToolGuide = {
    ...rawGuide,
    commands: rawGuide.commands.map((cmd, idx) => ({
      ...cmd,
      annotations: cmd.annotations ?? annGroups[idx] ?? [],
    })),
  };
  return { tool, guide };
}

export function getAdjacentTools(toolId: string): {
  prev: TechToolItem | null;
  next: TechToolItem | null;
} {
  const idx = TECH_TOOLS.findIndex((t) => t.id === toolId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? TECH_TOOLS[idx - 1] : null,
    next: idx < TECH_TOOLS.length - 1 ? TECH_TOOLS[idx + 1] : null,
  };
}

export function getToolMetaById(toolId: string): TechToolItem | undefined {
  return TECH_TOOLS.find((t) => t.id === toolId);
}
