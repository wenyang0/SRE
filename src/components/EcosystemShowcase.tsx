/**
 * 首页扩展生态全景组件：
 * 1. TechStackMindMapSection —— 左右对称交互式 SRE 技能全景思维导图（SVG 贝塞尔连线 + 可折叠/缩放/大纲切换 + 节点详情检查区）
 * 2. CloudPlatformsSection   —— 运维必熟 8 大云平台全景矩阵 + 跨云核心服务对照表
 * 3. CoreToolsMatrixSection  —— 高频技术栈与工具掌握度清单（精通 / 熟练 / 熟悉三级筛选 + Logo 展示 + 直达百科）
 */

import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Cloud,
  ExternalLink,
  LayoutGrid,
  ListTree,
  Maximize2,
  Minus,
  Plus,
  Search,
  Sparkles,
  Table2,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import {
  CLOUD_PLATFORMS,
  type CloudRegionGroup,
  CROSS_CLOUD_MATRIX,
  MASTERY_META,
  MIND_MAP_TREE,
  type MindMapNode,
  TECH_TOOLS,
  TOOL_CATEGORIES,
  type ToolCategoryKey,
  type ToolMastery,
} from '../data/ecosystemData';
import { TechLogo } from './TechLogos';

// 分支主题色令牌（克制低饱和度，浅深色双适配）
const BRANCH_STYLES: Record<
  string,
  { stroke: string; border: string; activeBg: string; text: string; topBar: string }
> = {
  amber: {
    stroke: '#d97706',
    border: 'border-amber-200 dark:border-amber-800/70',
    activeBg: 'bg-amber-50 dark:bg-amber-950/50',
    text: 'text-amber-700 dark:text-amber-400',
    topBar: 'bg-amber-500',
  },
  sky: {
    stroke: '#0284c7',
    border: 'border-sky-200 dark:border-sky-800/70',
    activeBg: 'bg-sky-50 dark:bg-sky-950/50',
    text: 'text-sky-700 dark:text-sky-400',
    topBar: 'bg-sky-500',
  },
  blue: {
    stroke: '#2563eb',
    border: 'border-blue-200 dark:border-blue-800/70',
    activeBg: 'bg-blue-50 dark:bg-blue-950/50',
    text: 'text-blue-700 dark:text-blue-400',
    topBar: 'bg-blue-600',
  },
  teal: {
    stroke: '#0d9488',
    border: 'border-teal-200 dark:border-teal-800/70',
    activeBg: 'bg-teal-50 dark:bg-teal-950/50',
    text: 'text-teal-700 dark:text-teal-400',
    topBar: 'bg-teal-500',
  },
  indigo: {
    stroke: '#4f46e5',
    border: 'border-indigo-200 dark:border-indigo-800/70',
    activeBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    text: 'text-indigo-700 dark:text-indigo-400',
    topBar: 'bg-indigo-500',
  },
  rose: {
    stroke: '#e11d48',
    border: 'border-rose-200 dark:border-rose-800/70',
    activeBg: 'bg-rose-50 dark:bg-rose-950/50',
    text: 'text-rose-700 dark:text-rose-400',
    topBar: 'bg-rose-500',
  },
  slate: {
    stroke: '#475569',
    border: 'border-slate-300 dark:border-slate-700',
    activeBg: 'bg-slate-100 dark:bg-slate-800/80',
    text: 'text-slate-700 dark:text-slate-300',
    topBar: 'bg-slate-700',
  },
};

function getMasteryIcon(mastery: ToolMastery) {
  if (mastery === 'core') return <Target size={13} className="shrink-0" />;
  if (mastery === 'proficient') return <Check size={13} className="shrink-0" />;
  return <Sparkles size={13} className="shrink-0" />;
}

// ==================== 一、交互式 SRE 技能全景思维导图 ====================

interface MindMapCoords {
  id: string;
  x: number; // 中心 x
  y: number; // 中心 y
  w: number;
  h: number;
  side: 'center' | 'left' | 'right';
  level: 0 | 1 | 2;
  branchId: string;
  node: MindMapNode;
}

interface MindMapEdge {
  key: string;
  d: string;
  branchId: string;
  color: string;
  targetId: string;
}

/** 计算左右对称水平思维导图画布坐标（固定宽 1320，高度随展开节点自适应） */
function computeMindMapLayout(
  root: MindMapNode,
  expandedBranchIds: Set<string>,
): { nodes: MindMapCoords[]; edges: MindMapEdge[]; width: number; height: number } {
  const branches = root.children ?? [];
  const leftBranches = branches.slice(0, 3);
  const rightBranches = branches.slice(3, 6);

  const canvasWidth = 1320;
  const centerX = canvasWidth / 2;

  const rootW = 196;
  const rootH = 74;
  const branchW = 192;
  const branchH = 58;
  const leafW = 212;
  const leafH = 44;

  const branchOffset = 228; // 分支中心相对根节点中心的水平距离
  const leafOffset = 248; // 叶子中心相对分支中心的水平距离

  const rowGapLeaf = 14;
  const branchGap = 30;
  const verticalPadding = 40;

  // 计算单侧所有分支总高度
  const measureSide = (list: MindMapNode[]) => {
    const heights = list.map((b) => {
      const open = expandedBranchIds.has(b.id);
      const count = open ? (b.children?.length ?? 0) : 0;
      if (count === 0) return branchH;
      return Math.max(branchH, count * leafH + (count - 1) * rowGapLeaf);
    });
    const total =
      heights.reduce((sum, h) => sum + h, 0) + Math.max(0, list.length - 1) * branchGap;
    return { heights, total };
  };

  const leftM = measureSide(leftBranches);
  const rightM = measureSide(rightBranches);
  const contentHeight = Math.max(leftM.total, rightM.total, rootH);
  const canvasHeight = contentHeight + verticalPadding * 2;
  const centerY = canvasHeight / 2;

  const nodes: MindMapCoords[] = [
    {
      id: root.id,
      x: centerX,
      y: centerY,
      w: rootW,
      h: rootH,
      side: 'center',
      level: 0,
      branchId: 'root',
      node: root,
    },
  ];
  const edges: MindMapEdge[] = [];

  const placeSide = (
    list: MindMapNode[],
    measured: { heights: number[]; total: number },
    side: 'left' | 'right',
  ) => {
    const dir = side === 'left' ? -1 : 1;
    let cursorY = (canvasHeight - measured.total) / 2;

    list.forEach((branch, idx) => {
      const bBlockH = measured.heights[idx];
      const by = cursorY + bBlockH / 2;
      const bx = centerX + dir * branchOffset;
      const style = BRANCH_STYLES[branch.color] ?? BRANCH_STYLES.slate;

      nodes.push({
        id: branch.id,
        x: bx,
        y: by,
        w: branchW,
        h: branchH,
        side,
        level: 1,
        branchId: branch.id,
        node: branch,
      });

      // 根节点 -> 一级分支平滑贝塞尔连线
      const rStartX = centerX + dir * (rootW / 2);
      const bEndX = bx - dir * (branchW / 2);
      const cpOffset1 = (bEndX - rStartX) * 0.52;
      edges.push({
        key: `e-root-${branch.id}`,
        d: `M ${rStartX} ${centerY} C ${rStartX + cpOffset1} ${centerY}, ${bEndX - cpOffset1} ${by}, ${bEndX} ${by}`,
        branchId: branch.id,
        color: style.stroke,
        targetId: branch.id,
      });

      // 二级叶子节点
      if (expandedBranchIds.has(branch.id) && branch.children?.length) {
        const leaves = branch.children;
        const totalLeafH = leaves.length * leafH + (leaves.length - 1) * rowGapLeaf;
        let leafCursorY = by - totalLeafH / 2;

        leaves.forEach((leaf) => {
          const ly = leafCursorY + leafH / 2;
          const lx = bx + dir * leafOffset;

          nodes.push({
            id: leaf.id,
            x: lx,
            y: ly,
            w: leafW,
            h: leafH,
            side,
            level: 2,
            branchId: branch.id,
            node: leaf,
          });

          const bStartX = bx + dir * (branchW / 2);
          const lEndX = lx - dir * (leafW / 2);
          const cpOffset2 = (lEndX - bStartX) * 0.5;
          edges.push({
            key: `e-${branch.id}-${leaf.id}`,
            d: `M ${bStartX} ${by} C ${bStartX + cpOffset2} ${by}, ${lEndX - cpOffset2} ${ly}, ${lEndX} ${ly}`,
            branchId: branch.id,
            color: style.stroke,
            targetId: leaf.id,
          });

          leafCursorY += leafH + rowGapLeaf;
        });
      }

      cursorY += bBlockH + branchGap;
    });
  };

  placeSide(leftBranches, leftM, 'left');
  placeSide(rightBranches, rightM, 'right');

  return { nodes, edges, width: canvasWidth, height: canvasHeight };
}

export function TechStackMindMapSection({
  onSelectArticle,
}: {
  onSelectArticle: (id: string) => void;
}) {
  const allBranches = useMemo(() => MIND_MAP_TREE.children ?? [], []);
  const [expandedBranches, setExpandedBranches] = useState<Set<string>>(
    () => new Set(allBranches.map((b) => b.id)),
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string>('mm-k8s');
  const [focusBranchId, setFocusBranchId] = useState<string>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'mindmap' | 'outline'>('mindmap');

  // 查找节点及所属一级分支
  const nodeLookup = useMemo(() => {
    const map = new Map<string, { node: MindMapNode; branchId: string; branchLabel?: string }>();
    map.set(MIND_MAP_TREE.id, { node: MIND_MAP_TREE, branchId: 'root' });
    allBranches.forEach((b) => {
      map.set(b.id, { node: b, branchId: b.id, branchLabel: b.label });
      b.children?.forEach((c) => {
        map.set(c.id, { node: c, branchId: b.id, branchLabel: b.label });
      });
    });
    return map;
  }, [allBranches]);

  const activeInfo = nodeLookup.get(selectedNodeId) ?? {
    node: MIND_MAP_TREE,
    branchId: 'root',
  };

  const layout = useMemo(
    () => computeMindMapLayout(MIND_MAP_TREE, expandedBranches),
    [expandedBranches],
  );

  const toggleBranch = (branchId: string) => {
    setExpandedBranches((prev) => {
      const next = new Set(prev);
      if (next.has(branchId)) next.delete(branchId);
      else next.add(branchId);
      return next;
    });
  };

  const handleBranchTabClick = (branchId: string) => {
    setFocusBranchId(branchId);
    if (branchId !== 'all') {
      setExpandedBranches((prev) => {
        const next = new Set(prev);
        next.add(branchId);
        return next;
      });
      setSelectedNodeId(branchId);
    }
  };

  const allExpanded = expandedBranches.size === allBranches.length;

  return (
    <section
      id="mindmap-section"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-12 pb-6 scroll-mt-20"
    >
      {/* 标题与视图控制区 */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-sky-700 dark:text-sky-400 mb-1.5">
            <ListTree size={15} />
            <span>全局技能拓扑</span>
          </div>
          <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-slate-950 dark:text-white">
            SRE / 云原生技能全景思维导图
          </h2>
          <p className="text-[15px] text-slate-600 dark:text-slate-300 mt-1">
            从云平台到底层内核、编排交付、数据、可观测性与 AI 算力。点击节点可折叠分支、查看掌握要点并直达百科全文。
          </p>
        </div>

        {/* 右侧工具栏：视图切换 / 展开折叠 / 缩放 */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* 导图 vs 大纲视图切换 */}
          <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70">
            <button
              type="button"
              onClick={() => setViewMode('mindmap')}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'mindmap'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              导图视图
            </button>
            <button
              type="button"
              onClick={() => setViewMode('outline')}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'outline'
                  ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              大纲视图
            </button>
          </div>

          {viewMode === 'mindmap' && (
            <>
              <button
                type="button"
                onClick={() =>
                  setExpandedBranches(
                    allExpanded ? new Set() : new Set(allBranches.map((b) => b.id)),
                  )
                }
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[13px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {allExpanded ? '折叠至一级' : '全部展开'}
              </button>

              <div className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.1).toFixed(2))))}
                  aria-label="缩小导图"
                  className="h-9 w-8.5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Minus size={14} />
                </button>
                <span className="px-2 text-[12.5px] font-mono tabular-nums text-slate-600 dark:text-slate-300 border-x border-slate-200 dark:border-slate-700 h-9 inline-flex items-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))))}
                  aria-label="放大导图"
                  className="h-9 w-8.5 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Plus size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setFocusBranchId('all');
                  }}
                  title="重置缩放与高亮"
                  aria-label="重置缩放与高亮"
                  className="h-9 w-8.5 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border-l border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  <Maximize2 size={13} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 分支聚焦快捷栏 */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-4 pb-1">
        <button
          type="button"
          onClick={() => handleBranchTabClick('all')}
          className={`px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            focusBranchId === 'all'
              ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-semibold'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
          }`}
        >
          全部 6 大支柱
        </button>
        {allBranches.map((b) => {
          const active = focusBranchId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => handleBranchTabClick(b.id)}
              className={`px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
              }`}
            >
              {b.label}
            </button>
          );
        })}
      </div>

      {/* 导图主容器 */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] shadow-sm overflow-hidden">
        {viewMode === 'mindmap' ? (
          <div className="overflow-x-auto custom-scroll bg-[radial-gradient(#cbd5e1_0.85px,transparent_0.85px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:20px_20px] p-4 sm:p-5">
            <div
              className="mx-auto"
              style={{
                width: `${layout.width * zoom}px`,
                height: `${layout.height * zoom}px`,
              }}
            >
              <div
                className="relative origin-top-left transition-transform duration-150"
                style={{
                  width: `${layout.width}px`,
                  height: `${layout.height}px`,
                  transform: `scale(${zoom})`,
                }}
              >
                {/* 底层贝塞尔矢量连线 */}
                <svg
                  width={layout.width}
                  height={layout.height}
                  className="absolute inset-0 pointer-events-none"
                  aria-hidden="true"
                >
                  {layout.edges.map((edge) => {
                    const dimmed = focusBranchId !== 'all' && focusBranchId !== edge.branchId;
                    const highlighted =
                      focusBranchId === edge.branchId ||
                      activeInfo.branchId === edge.branchId ||
                      selectedNodeId === edge.targetId;
                    return (
                      <path
                        key={edge.key}
                        d={edge.d}
                        fill="none"
                        stroke={edge.color}
                        strokeWidth={highlighted ? 2.4 : 1.7}
                        strokeOpacity={dimmed ? 0.16 : highlighted ? 0.92 : 0.45}
                        strokeLinecap="round"
                      />
                    );
                  })}
                </svg>

                {/* 交互式节点按钮 */}
                {layout.nodes.map((item) => {
                  const style = BRANCH_STYLES[item.node.color] ?? BRANCH_STYLES.slate;
                  const isSelected = selectedNodeId === item.id;
                  const isDimmed =
                    focusBranchId !== 'all' &&
                    item.level > 0 &&
                    item.branchId !== focusBranchId;
                  const isOpen = expandedBranches.has(item.id);
                  const hasChildren = Boolean(item.node.children?.length);

                  const leftPx = item.x - item.w / 2;
                  const topPx = item.y - item.h / 2;

                  if (item.level === 0) {
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedNodeId(item.id);
                          setFocusBranchId('all');
                        }}
                        style={{
                          left: `${leftPx}px`,
                          top: `${topPx}px`,
                          width: `${item.w}px`,
                          height: `${item.h}px`,
                        }}
                        className={`absolute rounded-2xl bg-slate-950 dark:bg-sky-500 text-white dark:text-slate-950 shadow-md px-4 flex flex-col items-center justify-center text-center cursor-pointer transition-transform hover:scale-[1.03] ${
                          isSelected ? 'ring-3 ring-sky-400/60 dark:ring-sky-300/70' : ''
                        }`}
                      >
                        <span className="text-[16px] font-extrabold leading-tight">
                          {item.node.label}
                        </span>
                        <span className="text-[12px] opacity-80 mt-1 whitespace-nowrap">
                          {item.node.sublabel}
                        </span>
                      </button>
                    );
                  }

                  if (item.level === 1) {
                    return (
                      <div
                        key={item.id}
                        style={{
                          left: `${leftPx}px`,
                          top: `${topPx}px`,
                          width: `${item.w}px`,
                          height: `${item.h}px`,
                          opacity: isDimmed ? 0.28 : 1,
                        }}
                        className={`absolute rounded-xl border bg-white dark:bg-[#141B24] shadow-xs transition-all duration-150 flex flex-col overflow-hidden ${
                          isSelected
                            ? `${style.border} ring-2 ring-sky-500/40 ${style.activeBg}`
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                        }`}
                      >
                        <div className={`h-[2.5px] w-full shrink-0 ${style.topBar}`} />
                        <div className="flex-1 flex items-center justify-between min-h-0">
                          <button
                            type="button"
                            onClick={() => setSelectedNodeId(item.id)}
                            className="flex-1 h-full px-3 text-left flex flex-col justify-center min-w-0 cursor-pointer"
                          >
                            <span className="text-[13.5px] font-bold text-slate-950 dark:text-white truncate leading-tight">
                              {item.node.label}
                            </span>
                            <span className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                              {item.node.sublabel}
                            </span>
                          </button>
                          {hasChildren && (
                            <button
                              type="button"
                              onClick={() => toggleBranch(item.id)}
                              title={isOpen ? '折叠分支' : '展开分支'}
                              aria-label={isOpen ? `折叠${item.node.label}` : `展开${item.node.label}`}
                              className="h-full px-2.5 text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer flex items-center"
                            >
                              {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  }

                  // 二级叶子节点（带真实 Logo）
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedNodeId(item.id)}
                      style={{
                        left: `${leftPx}px`,
                        top: `${topPx}px`,
                        width: `${item.w}px`,
                        height: `${item.h}px`,
                        opacity: isDimmed ? 0.22 : 1,
                      }}
                      className={`absolute rounded-lg border px-2.5 flex items-center gap-2 text-left transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? `${style.activeBg} ${style.border} ring-2 ring-sky-500/45 shadow-xs`
                          : 'bg-white dark:bg-[#141B24] border-slate-200 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-500'
                      }`}
                    >
                      {item.node.logoId ? (
                        <TechLogo id={item.node.logoId} size="xs" label={item.node.label} />
                      ) : (
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${style.activeBg} ${style.text}`}
                        >
                          <Target size={12} />
                        </span>
                      )}
                      <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate flex-1">
                        {item.node.label}
                      </span>
                      {item.node.mastery && (
                        <span
                          className={`text-[11px] font-semibold shrink-0 ${MASTERY_META[item.node.mastery].colorClass}`}
                        >
                          {MASTERY_META[item.node.mastery].shortLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* 大纲树视图（适合小屏及快速扫描） */
          <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {allBranches
              .filter((b) => focusBranchId === 'all' || b.id === focusBranchId)
              .map((branch) => {
                const style = BRANCH_STYLES[branch.color] ?? BRANCH_STYLES.slate;
                return (
                  <div
                    key={branch.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#121821] overflow-hidden"
                  >
                    <div className={`h-[2.5px] w-full ${style.topBar}`} />
                    <div className="p-4">
                      <div className="flex items-baseline justify-between gap-2 mb-3">
                        <h3 className="text-[15.5px] font-bold text-slate-950 dark:text-white">
                          {branch.label}
                        </h3>
                        <span className="text-[12px] text-slate-500 dark:text-slate-400 shrink-0">
                          {branch.sublabel}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {(branch.children ?? []).map((leaf) => {
                          const isSelected = selectedNodeId === leaf.id;
                          return (
                            <button
                              key={leaf.id}
                              type="button"
                              onClick={() => setSelectedNodeId(leaf.id)}
                              className={`w-full text-left rounded-lg border px-3 py-2.5 flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isSelected
                                  ? `${style.activeBg} ${style.border}`
                                  : 'bg-white dark:bg-[#161E29] border-slate-200/80 dark:border-slate-700/70 hover:border-slate-300 dark:hover:border-slate-600'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                {leaf.logoId && (
                                  <TechLogo id={leaf.logoId} size="xs" label={leaf.label} />
                                )}
                                <span className="text-[13.5px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {leaf.label}
                                </span>
                              </span>
                              {leaf.mastery && (
                                <span
                                  className={`text-[12px] font-semibold shrink-0 ${MASTERY_META[leaf.mastery].colorClass}`}
                                >
                                  {MASTERY_META[leaf.mastery].shortLabel}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* 选中节点实时详情检查条（无需弹窗即可查阅技能检查清单并直达百科） */}
        <div className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/85 dark:bg-[#121822] px-5 sm:px-6 py-4.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              {activeInfo.node.logoId ? (
                <TechLogo
                  id={activeInfo.node.logoId}
                  size="md"
                  label={activeInfo.node.label}
                />
              ) : (
                <span className="w-9.5 h-9.5 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 flex items-center justify-center shrink-0">
                  <ListTree size={18} />
                </span>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-slate-500 dark:text-slate-400">
                  <span className="font-bold text-[15.5px] text-slate-950 dark:text-white">
                    {activeInfo.node.label}
                  </span>
                  {activeInfo.branchLabel && activeInfo.node.id !== activeInfo.branchId && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>所属：{activeInfo.branchLabel}</span>
                    </>
                  )}
                  {activeInfo.node.mastery && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${MASTERY_META[activeInfo.node.mastery].colorClass}`}
                      >
                        {getMasteryIcon(activeInfo.node.mastery)}
                        <span>{MASTERY_META[activeInfo.node.mastery].label}</span>
                      </span>
                    </>
                  )}
                </div>
                <p className="text-[14px] text-slate-600 dark:text-slate-300 mt-1">
                  {activeInfo.node.summary}
                </p>

                {activeInfo.node.checklist && activeInfo.node.checklist.length > 0 && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-2.5 text-[13px] text-slate-700 dark:text-slate-200">
                    {activeInfo.node.checklist.map((pt) => (
                      <span key={pt} className="inline-flex items-center gap-1.5">
                        <Check size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <span>{pt}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {activeInfo.node.articleId && (
              <button
                type="button"
                onClick={() => onSelectArticle(activeInfo.node.articleId!)}
                className="h-10 px-4.5 rounded-lg bg-slate-900 dark:bg-sky-500 hover:bg-slate-800 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-[13.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap cursor-pointer transition-colors self-start lg:self-center"
              >
                <span>阅读对应百科全文</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ==================== 二、运维工程师必熟云平台全景与跨云对照表 ====================

const CLOUD_FILTER_TABS: { key: CloudRegionGroup; label: string }[] = [
  { key: 'all', label: '全部平台 (8)' },
  { key: 'global', label: '国际公有云 (3)' },
  { key: 'china', label: '国内公有云 (4)' },
  { key: 'edge', label: '边缘与安全云 (1)' },
];

export function CloudPlatformsSection({
  onOpenFinOps,
}: {
  onOpenFinOps?: () => void;
}) {
  const [regionFilter, setRegionFilter] = useState<CloudRegionGroup>('all');
  const [displayMode, setDisplayMode] = useState<'cards' | 'matrix'>('cards');

  const filteredClouds = useMemo(() => {
    if (regionFilter === 'all') return CLOUD_PLATFORMS;
    return CLOUD_PLATFORMS.filter((c) => c.group === regionFilter);
  }, [regionFilter]);

  return (
    <section
      id="cloud-section"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-12 pb-6 scroll-mt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-amber-700 dark:text-amber-400 mb-1.5">
            <Cloud size={15} />
            <span>公有云与边缘底座</span>
          </div>
          <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-slate-950 dark:text-white">
            运维工程师需要熟悉的云平台
          </h2>
          <p className="text-[15px] text-slate-600 dark:text-slate-300 mt-1">
            主流国际云、国内云与边缘网络平台核心服务梳理。建议先深耕 1 家主力云，再借跨云对照表快速迁移认知。
          </p>
        </div>

        {/* 卡片全景 vs 跨云对照表 */}
        <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setDisplayMode('cards')}
            className={`px-3 py-1.5 rounded-md text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              displayMode === 'cards'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <LayoutGrid size={14} />
            <span>平台卡片</span>
          </button>
          <button
            type="button"
            onClick={() => setDisplayMode('matrix')}
            className={`px-3 py-1.5 rounded-md text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              displayMode === 'matrix'
                ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs font-semibold'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Table2 size={14} />
            <span>跨云服务对照表</span>
          </button>
        </div>
      </div>

      {displayMode === 'cards' ? (
        <>
          {/* 区域筛选栏 */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar mb-5 pb-1">
            {CLOUD_FILTER_TABS.map((tab) => {
              const active = regionFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setRegionFilter(tab.key)}
                  className={`px-3.5 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {filteredClouds.map((cloud) => (
              <div
                key={cloud.id}
                className="wiki-card-elevate rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 flex flex-col justify-between shadow-xs hover:border-slate-300 dark:hover:border-slate-600 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div>
                  {/* 顶部 Logo 与标题 */}
                  <div className="flex items-center gap-3.5 mb-3.5">
                    <TechLogo id={cloud.logoId} size="lg" label={cloud.name} />
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-extrabold text-slate-950 dark:text-white leading-tight truncate">
                        {cloud.shortName}
                      </h3>
                      <div className="text-[12.5px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {cloud.groupLabel}
                      </div>
                    </div>
                  </div>

                  <p className="text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                    {cloud.positioning}
                  </p>

                  {/* 核心服务矩阵 */}
                  <dl className="space-y-2 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 text-[13px]">
                    {cloud.coreServices.map((srv) => (
                      <div key={srv.label} className="grid grid-cols-[68px_minmax(0,1fr)] gap-2">
                        <dt className="text-slate-400 dark:text-slate-500 shrink-0">
                          {srv.label}
                        </dt>
                        <dd className="font-mono text-[12.5px] text-slate-800 dark:text-slate-200 leading-snug">
                          {srv.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  {/* 运维提示 */}
                  <p className="mt-4 pt-3 border-t border-dashed border-slate-200 dark:border-slate-800 text-[13px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      必看重点：
                    </span>
                    {cloud.mustKnowTip}
                  </p>
                </div>

                {/* 底部认证路径与官方文档外链 */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="text-slate-500 dark:text-slate-400 truncate" title={cloud.certPath}>
                    认证：{cloud.certPath}
                  </span>
                  <a
                    href={cloud.docsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 shrink-0 whitespace-nowrap"
                  >
                    <span>官方文档</span>
                    <ExternalLink size={12.5} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* 跨云服务对照表 */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden shadow-xs">
          <div className="overflow-x-auto custom-scroll">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-[#151C26]">
                  <th className="py-3.5 px-4 text-[13.5px] font-bold text-slate-800 dark:text-slate-200 w-[160px]">
                    核心能力项
                  </th>
                  {(
                    [
                      { key: 'aws', label: 'AWS', logo: 'aws', url: 'https://docs.aws.amazon.com/' },
                      { key: 'aliyun', label: '阿里云', logo: 'aliyun', url: 'https://help.aliyun.com/' },
                      { key: 'gcp', label: 'GCP', logo: 'gcp', url: 'https://cloud.google.com/docs' },
                      { key: 'tencent', label: '腾讯云', logo: 'tencent', url: 'https://cloud.tencent.com/document/product' },
                      { key: 'huawei', label: '华为云', logo: 'huawei', url: 'https://support.huaweicloud.com/' },
                    ] as const
                  ).map((col) => (
                    <th
                      key={col.key}
                      className="py-3.5 px-4 text-[13.5px] font-bold text-slate-900 dark:text-white"
                    >
                      <a
                        href={col.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 hover:text-sky-700 dark:hover:text-sky-400 transition-colors"
                        title={`打开 ${col.label} 官方文档`}
                      >
                        <TechLogo id={col.logo} size="xs" label={col.label} />
                        <span>{col.label}</span>
                        <ExternalLink size={12} className="opacity-55" />
                      </a>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[13.5px]">
                {CROSS_CLOUD_MATRIX.map((row) => (
                  <tr
                    key={row.capability}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {row.capability}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[13px] text-slate-700 dark:text-slate-300">
                      {row.aws}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[13px] text-slate-700 dark:text-slate-300">
                      {row.aliyun}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[13px] text-slate-700 dark:text-slate-300">
                      {row.gcp}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[13px] text-slate-700 dark:text-slate-300">
                      {row.tencent}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[13px] text-slate-700 dark:text-slate-300">
                      {row.huawei}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0F141B] text-[13px] text-slate-500 dark:text-slate-400">
            提示：跨云迁移或双云容灾架构中，尽量使用 Kubernetes、Terraform、Prometheus / OpenTelemetry 等中立标准层解耦厂商私有产品。
          </div>
        </div>
      )}

      {onOpenFinOps && (
        <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/25 px-4.5 py-3 text-[13.5px]">
          <span className="text-slate-700 dark:text-slate-300">
            <strong className="font-semibold text-emerald-800 dark:text-emerald-300">
              云成本优化专题：
            </strong>
            想知道运维工程师如何通过 Right-Sizing、Spot 竞价、ARM64 与孤儿清理把现有云账单降下 25%~55%？
          </span>
          <button
            type="button"
            onClick={onOpenFinOps}
            className="inline-flex items-center gap-1 font-semibold text-emerald-800 dark:text-emerald-300 hover:underline underline-offset-4 shrink-0 whitespace-nowrap cursor-pointer self-start sm:self-auto"
          >
            <span>阅读《上云成本节省与 FinOps》</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}
    </section>
  );
}

// ==================== 三、核心技术栈与高频运维工具掌握度矩阵 ====================

export function CoreToolsMatrixSection({
  onSelectTool,
}: {
  onSelectTool: (toolId: string) => void;
}) {
  const [category, setCategory] = useState<ToolCategoryKey>('all');
  const [mastery, setMastery] = useState<'all' | ToolMastery>('all');
  const [toolQuery, setToolQuery] = useState('');

  // 计算各熟练度数量（实时响应分类筛选）
  const masteryCounts = useMemo(() => {
    const base =
      category === 'all' ? TECH_TOOLS : TECH_TOOLS.filter((t) => t.category === category);
    return {
      all: base.length,
      core: base.filter((t) => t.mastery === 'core').length,
      proficient: base.filter((t) => t.mastery === 'proficient').length,
      familiar: base.filter((t) => t.mastery === 'familiar').length,
    };
  }, [category]);

  const filteredTools = useMemo(() => {
    const q = toolQuery.trim().toLowerCase();
    return TECH_TOOLS.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false;
      if (mastery !== 'all' && tool.mastery !== mastery) return false;
      if (!q) return true;
      return [
        tool.name,
        tool.summary,
        tool.alternatives ?? '',
        ...tool.keySkills,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [category, mastery, toolQuery]);

  return (
    <section
      id="tools-section"
      className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-12 pb-6 scroll-mt-20"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2 text-[13px] font-semibold text-teal-700 dark:text-teal-400 mb-1.5">
            <Wrench size={15} />
            <span>工具与技术栈清单</span>
          </div>
          <h2 className="text-[24px] sm:text-[28px] font-extrabold tracking-tight text-slate-950 dark:text-white">
            需要精通与熟练掌握的技术工具
          </h2>
          <p className="text-[15px] text-slate-600 dark:text-slate-300 mt-1">
            精选 {TECH_TOOLS.length} 款现代 SRE 高频生产工具，按「精通必会 / 熟练掌握 / 熟悉了解」三级标注投入优先级与竞品选型。
          </p>
        </div>

        {/* 工具区轻量检索框 */}
        <div className="relative w-full lg:w-72 shrink-0">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={toolQuery}
            onChange={(e) => setToolQuery(e.target.value)}
            placeholder="筛选工具名、技能或竞品..."
            className="w-full h-9.5 pl-9 pr-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[13.5px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 dark:focus:border-sky-400 transition-colors"
          />
          {toolQuery && (
            <button
              type="button"
              onClick={() => setToolQuery('')}
              aria-label="清空工具筛选"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* 双行克制控制条：领域分类 + 掌握度筛选 */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 xl:pb-0">
          {TOOL_CATEGORIES.map((tab) => {
            const active = category === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategory(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-semibold'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 精通 / 熟练 / 熟悉三级切换 */}
        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/70 self-start xl:self-auto shrink-0 tabular-nums">
          {(
            [
              { key: 'all', label: `全部 (${masteryCounts.all})` },
              { key: 'core', label: `精通 (${masteryCounts.core})` },
              { key: 'proficient', label: `熟练 (${masteryCounts.proficient})` },
              { key: 'familiar', label: `熟悉 (${masteryCounts.familiar})` },
            ] as const
          ).map((item) => {
            const active = mastery === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setMastery(item.key)}
                className={`px-2.5 py-1 rounded-md text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-900 text-slate-950 dark:text-white shadow-xs font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 工具卡片矩阵 */}
      {filteredTools.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/40 py-14 text-center">
          <p className="text-[15px] text-slate-600 dark:text-slate-300 mb-4">
            没有找到与当前条件匹配的技术工具。
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setMastery('all');
              setToolQuery('');
            }}
            className="h-9 px-4 rounded-lg bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-[13.5px] font-medium cursor-pointer"
          >
            重置工具筛选
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTools.map((tool) => {
            const m = MASTERY_META[tool.mastery];
            return (
              <div
                key={tool.id}
                onClick={() => onSelectTool(tool.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectTool(tool.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className="wiki-card-elevate group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-4.5 flex flex-col justify-between shadow-xs cursor-pointer hover:border-sky-400 dark:hover:border-sky-500 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-sky-600"
              >
                <div>
                  {/* 顶部 Logo + 工具名 + 无边框熟练度标签 */}
                  <div className="flex items-start justify-between gap-2.5 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <TechLogo id={tool.logoId} size="md" label={tool.name} />
                      <h3 className="text-[15.5px] font-bold text-slate-950 dark:text-white leading-snug truncate group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                        {tool.name}
                      </h3>
                    </div>
                    <span
                      title={m.hint}
                      className={`inline-flex items-center gap-1 text-[12px] font-semibold shrink-0 pt-0.5 ${m.colorClass}`}
                    >
                      {getMasteryIcon(tool.mastery)}
                      <span>{m.shortLabel}</span>
                    </span>
                  </div>

                  {/* 一句话生产定位 */}
                  <p className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                    {tool.summary}
                  </p>

                  {/* 3 个具体实战掌握点 */}
                  <ul className="space-y-1.5 text-[12.5px] text-slate-700 dark:text-slate-300 mb-3.5">
                    {tool.keySkills.map((sk) => (
                      <li key={sk} className="flex items-start gap-1.5 leading-snug">
                        <ChevronDown
                          size={12}
                          className="-rotate-90 mt-0.5 text-slate-400 shrink-0"
                        />
                        <span>{sk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 底部竞品与直达工具详细使用指南 */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[12.5px]">
                  <span
                    className="text-slate-500 dark:text-slate-400 truncate"
                    title={tool.alternatives ? `同类选型：${tool.alternatives}` : '行业事实标准'}
                  >
                    {tool.alternatives ? `对比：${tool.alternatives}` : '事实标准'}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-semibold text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 whitespace-nowrap">
                    <span>使用指南</span>
                    <ArrowRight
                      size={12}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 掌握度说明图例（无胶囊纯文字） */}
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-slate-500 dark:text-slate-400">
        {(['core', 'proficient', 'familiar'] as const).map((level) => {
          const meta = MASTERY_META[level];
          return (
            <span key={level} className="inline-flex items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 font-semibold ${meta.colorClass}`}>
                {getMasteryIcon(level)}
                <span>{meta.label}</span>
              </span>
              <span aria-hidden="true">—</span>
              <span>{meta.hint}</span>
            </span>
          );
        })}
      </div>
    </section>
  );
}
