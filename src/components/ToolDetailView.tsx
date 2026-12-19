/**
 * 专属技术工具使用指南详情页（`#/tool/:id`）
 *
 * 完整 8 大实用板块：
 * 01 核心定位与适用场景  02 快速上手与安装  03 高频命令速查  04 典型使用方式
 * 05 配套工具联动        06 生产最佳实践    07 排障与避坑速查  08 官方文档与资源
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  Home,
  Link2,
  List,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import {
  MASTERY_META,
  type TechToolItem,
  TOOL_CATEGORIES,
  type ToolMastery,
} from '../data/ecosystemData';
import {
  getAdjacentTools,
  getToolMetaById,
  TOOL_GUIDE_TOC,
  type ToolGuide,
} from '../data/toolGuidesData';
import { TechLogo } from './TechLogos';

interface ToolDetailViewProps {
  tool: TechToolItem;
  guide: ToolGuide;
  onGoHome: () => void;
  onSelectTool: (toolId: string) => void;
  onSelectArticle: (articleId: string) => void;
}

function getMasteryIcon(mastery: ToolMastery) {
  if (mastery === 'core') return <Target size={14} className="shrink-0" />;
  if (mastery === 'proficient') return <Check size={14} className="shrink-0" />;
  return <Sparkles size={14} className="shrink-0" />;
}

export function ToolDetailView({
  tool,
  guide,
  onGoHome,
  onSelectTool,
  onSelectArticle,
}: ToolDetailViewProps) {
  const [activeSectionId, setActiveSectionId] = useState<string>(TOOL_GUIDE_TOC[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const categoryLabel = useMemo(
    () => TOOL_CATEGORIES.find((c) => c.key === tool.category)?.label ?? '核心工具',
    [tool.category],
  );
  const mastery = MASTERY_META[tool.mastery];
  const { prev: prevTool, next: nextTool } = useMemo(
    () => getAdjacentTools(tool.id),
    [tool.id],
  );

  // 切换不同工具时重置目录与移动端菜单
  useEffect(() => {
    setActiveSectionId(TOOL_GUIDE_TOC[0].id);
    setMobileTocOpen(false);
  }, [tool.id]);

  // 浮动目录滚动高亮联动
  useEffect(() => {
    const elements = TOOL_GUIDE_TOC.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      { rootMargin: '-128px 0px -65% 0px', threshold: [0, 0.2] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [tool.id]);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 134;
    window.scrollTo({ top, behavior: 'smooth' });
    setActiveSectionId(sectionId);
    setMobileTocOpen(false);
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <main className="flex-1 w-full">
      {/* 顶部面包屑导航栏 */}
      <div className="sticky top-[72px] z-30 bg-[#F8FAFC]/95 dark:bg-[#0B0F14]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4 text-[13.5px]">
          <nav
            aria-label="工具面包屑导航"
            className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 min-w-0"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 hover:text-slate-950 dark:hover:text-white cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Home size={14} />
              <span>首页</span>
            </button>
            <ChevronRight size={14} className="shrink-0 opacity-60" />
            <span className="truncate hidden sm:inline shrink-0">工具指南 · {categoryLabel}</span>
            <ChevronRight size={14} className="shrink-0 opacity-60 hidden sm:inline" />
            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {tool.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300 hover:text-sky-700 dark:hover:text-sky-400 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft size={14} />
            <span>返回首页</span>
          </button>
        </div>
      </div>

      {/* 移动端折叠目录条 */}
      <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileTocOpen((v) => !v)}
          className="w-full flex items-center justify-between text-[14px] font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <List size={16} />
            <span>本页目录（8 大板块）</span>
          </span>
          <ChevronDown
            size={16}
            className={`transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
          />
        </button>
        {mobileTocOpen && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {TOOL_GUIDE_TOC.map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => scrollToSection(sec.id)}
                className={`text-left px-2.5 py-2 rounded-lg text-[13.5px] cursor-pointer ${
                  activeSectionId === sec.id
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="font-mono text-[12px] opacity-75 mr-1.5">{sec.num}</span>
                {sec.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 主体两栏文档布局 */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-9 sm:py-12 grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] gap-9 xl:gap-14 items-start">
        {/* 左侧 sticky 浮动目录 */}
        <aside className="hidden lg:block sticky top-[142px] custom-scroll max-h-[calc(100vh-164px)] overflow-y-auto pr-2">
          <div className="flex items-center gap-2.5 px-3 pb-4 mb-3 border-b border-slate-200 dark:border-slate-800">
            <TechLogo id={tool.logoId} size="sm" label={tool.name} />
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-slate-950 dark:text-white truncate">
                {tool.name}
              </div>
              <div className="text-[12px] text-slate-500 dark:text-slate-400 truncate">
                实战使用手册
              </div>
            </div>
          </div>

          <div className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400 mb-2 px-3 flex items-center justify-between">
            <span>本页目录</span>
            <span className="font-mono text-[12px] font-normal tabular-nums">8 板块</span>
          </div>
          <nav aria-label="工具指南章节目录" className="space-y-0.5">
            {TOOL_GUIDE_TOC.map((sec) => {
              const active = activeSectionId === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className={`w-full text-left flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[14px] leading-snug transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  <span className="font-mono text-[12px] opacity-70 tabular-nums shrink-0">
                    {sec.num}
                  </span>
                  <span className="truncate">{sec.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 px-3 space-y-2.5">
            <a
              href={guide.officialDocsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[13.5px] font-medium text-sky-700 dark:text-sky-400 hover:underline underline-offset-4"
            >
              <ExternalLink size={14} />
              <span>打开官方文档</span>
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-[13.5px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <ArrowUp size={14} />
              <span>回到顶部</span>
            </button>
          </div>
        </aside>

        {/* 右侧工具详尽指南正文 */}
        <article className="min-w-0 max-w-[940px] space-y-12 pb-16">
          {/* 头部 Hero 信息 */}
          <header className="pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-start gap-4 sm:gap-5 mb-5">
              <TechLogo id={tool.logoId} size="lg" label={tool.name} className="w-14 h-14 p-2 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px] text-slate-500 dark:text-slate-400 mb-2">
                  <span>{categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className={`inline-flex items-center gap-1 font-semibold ${mastery.colorClass}`}>
                    {getMasteryIcon(tool.mastery)}
                    <span>{mastery.label}</span>
                  </span>
                  {tool.alternatives && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>同类对比：{tool.alternatives}</span>
                    </>
                  )}
                </div>

                <h1 className="text-3xl sm:text-[38px] font-extrabold tracking-tight text-slate-950 dark:text-white leading-tight">
                  {tool.name} 使用指南
                </h1>
              </div>
            </div>

            <p className="text-[16.5px] text-slate-600 dark:text-slate-300 leading-8 mb-6 max-w-3xl">
              {tool.summary}
            </p>

            {/* 快捷行动按钮：官方文档 + 关联领域百科 */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={guide.officialDocsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-5 rounded-xl bg-slate-900 dark:bg-sky-500 hover:bg-slate-800 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-[14.5px] font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <ExternalLink size={16} />
                <span>访问 {tool.name} 官方文档</span>
              </a>
              <button
                type="button"
                onClick={() => onSelectArticle(tool.articleId)}
                className="h-11 px-4.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-[14.5px] font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen size={16} />
                <span>阅读所属领域百科长文</span>
              </button>
            </div>
          </header>

          {/* 01 核心定位与适用场景 */}
          <section id="tg-overview" className="scroll-mt-[140px]">
            <SectionHeading num="01" title="核心定位与适用场景" />
            <p className="text-[16px] text-slate-700 dark:text-slate-300 leading-8 mb-5">
              {guide.overview}
            </p>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 sm:p-6">
              <h3 className="text-[15px] font-bold text-slate-950 dark:text-white mb-3.5">
                什么时候最应该使用它？
              </h3>
              <ul className="space-y-2.5 text-[15px] text-slate-700 dark:text-slate-300">
                {guide.whenToUse.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 leading-relaxed">
                    <Check
                      size={16}
                      className="mt-1 text-emerald-600 dark:text-emerald-400 shrink-0"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* 02 快速上手与安装 */}
          <section id="tg-install" className="scroll-mt-[140px]">
            <SectionHeading num="02" title="快速上手与安装" />
            <CodeBlock
              title={guide.installTitle}
              code={guide.installCode}
              copyKey={`install-${tool.id}`}
              copiedKey={copiedKey}
              onCopy={handleCopy}
            />
          </section>

          {/* 03 高频命令速查 */}
          <section id="tg-commands" className="scroll-mt-[140px]">
            <SectionHeading num="03" title="高频命令速查" />
            <div className="space-y-5">
              {guide.commands.map((cmd, idx) => (
                <div
                  key={cmd.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden"
                >
                  <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800/90">
                    <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                      {cmd.title}
                    </h3>
                    <p className="text-[14px] text-slate-600 dark:text-slate-400 mt-1">
                      {cmd.desc}
                    </p>
                  </div>
                  <CodeBlock
                    code={cmd.code}
                    copyKey={`cmd-${tool.id}-${idx}`}
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                    embedded
                  />
                  {cmd.annotations && cmd.annotations.length > 0 && (
                    <div className="px-5 py-4 bg-slate-50/85 dark:bg-[#0D131C] border-t border-slate-200 dark:border-slate-800">
                      <div className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400 mb-2.5">
                        参数与注解说明
                      </div>
                      <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5 text-[13.5px]">
                        {cmd.annotations.map((ann) => (
                          <div
                            key={`${cmd.title}-${ann.token}`}
                            className="flex items-start gap-2.5 min-w-0"
                          >
                            <dt className="font-mono text-[12.5px] font-semibold text-sky-700 dark:text-sky-400 bg-sky-50/90 dark:bg-sky-950/60 px-1.5 py-0.5 rounded shrink-0 whitespace-nowrap">
                              {ann.token}
                            </dt>
                            <dd className="text-slate-600 dark:text-slate-300 leading-relaxed min-w-0">
                              {ann.explain}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 04 典型使用方式 */}
          <section id="tg-workflows" className="scroll-mt-[140px]">
            <SectionHeading num="04" title="典型使用方式与配置模板" />
            <div className="space-y-6">
              {guide.usagePatterns.map((pat, idx) => (
                <div
                  key={pat.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden"
                >
                  <div className="p-5 sm:p-6">
                    <h3 className="text-[16.5px] font-bold text-slate-950 dark:text-white">
                      {pat.title}
                    </h3>
                    <p className="text-[14.5px] text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      适用场景：{pat.scenario}
                    </p>

                    {pat.steps && pat.steps.length > 0 && (
                      <ol className="mt-4 space-y-2.5 text-[15px] text-slate-700 dark:text-slate-300">
                        {pat.steps.map((step, sIdx) => (
                          <li key={step} className="flex items-start gap-3 leading-relaxed">
                            <span className="font-mono text-[12.5px] font-bold text-sky-700 dark:text-sky-400 pt-0.5 tabular-nums shrink-0">
                              {String(sIdx + 1).padStart(2, '0')}
                            </span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>

                  {pat.code && (
                    <CodeBlock
                      title={pat.language ? `模板 (${pat.language})` : '配置示例'}
                      code={pat.code}
                      copyKey={`wf-${tool.id}-${idx}`}
                      copiedKey={copiedKey}
                      onCopy={handleCopy}
                      embedded
                    />
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* 05 配套工具联动 */}
          <section id="tg-integrations" className="scroll-mt-[140px]">
            <SectionHeading num="05" title="配套生态与联动组合" />
            <p className="text-[15px] text-slate-600 dark:text-slate-300 mb-4">
              生产中很少单独使用某一款工具。点击下方关联工具卡片可直接跳转查看它的专属使用指南：
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {guide.integrations.map((intg) => {
                const targetMeta = intg.toolId ? getToolMetaById(intg.toolId) : undefined;
                const clickable = Boolean(targetMeta);
                return (
                  <div
                    key={intg.name}
                    onClick={() => {
                      if (targetMeta) onSelectTool(targetMeta.id);
                    }}
                    onKeyDown={(e) => {
                      if (targetMeta && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelectTool(targetMeta.id);
                      }
                    }}
                    role={clickable ? 'button' : undefined}
                    tabIndex={clickable ? 0 : undefined}
                    className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 flex flex-col justify-between transition-all ${
                      clickable
                        ? 'cursor-pointer hover:border-sky-400 dark:hover:border-sky-500 hover:-translate-y-0.5 hover:shadow-sm'
                        : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-3 min-w-0">
                          {targetMeta ? (
                            <TechLogo id={targetMeta.logoId} size="sm" label={targetMeta.name} />
                          ) : (
                            <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                              <Link2 size={14} />
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="text-[15.5px] font-bold text-slate-950 dark:text-white truncate">
                              {intg.name}
                            </div>
                            <div className="text-[12.5px] text-slate-500 dark:text-slate-400">
                              角色：{intg.role}
                            </div>
                          </div>
                        </div>
                        {clickable && (
                          <ArrowRight size={15} className="text-slate-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed">
                        {intg.howToPair}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 06 生产最佳实践 */}
          <section id="tg-practices" className="scroll-mt-[140px]">
            <SectionHeading num="06" title="生产最佳实践与避坑" />
            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden">
              {guide.bestPractices.map((bp, idx) => (
                <div key={bp.title} className="p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-[13px] font-bold text-emerald-700 dark:text-emerald-400 pt-0.5 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                        {bp.title}
                      </h3>
                      <p className="text-[14.5px] text-slate-600 dark:text-slate-300 mt-1.5 leading-7">
                        {bp.detail}
                      </p>
                      {bp.pitfall && (
                        <p className="mt-2.5 text-[13.5px] text-amber-800 dark:text-amber-300 inline-flex items-start gap-1.5 leading-relaxed">
                          <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                          <span>常见踩坑：{bp.pitfall}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 07 排障与避坑速查 */}
          <section id="tg-triage" className="scroll-mt-[140px]">
            <SectionHeading num="07" title="常见故障排障速查" />
            <div className="space-y-4">
              {guide.triageTips.map((tip, idx) => (
                <div
                  key={tip.symptom}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden"
                >
                  <div className="p-5">
                    <h3 className="text-[15.5px] font-bold text-rose-700 dark:text-rose-400">
                      现象：{tip.symptom}
                    </h3>
                    <p className="text-[14.5px] text-slate-700 dark:text-slate-300 mt-1.5 leading-relaxed">
                      常见原因：{tip.cause}
                    </p>
                  </div>
                  <CodeBlock
                    title="排查定位命令"
                    code={tip.checkCmd}
                    copyKey={`triage-${tool.id}-${idx}`}
                    copiedKey={copiedKey}
                    onCopy={handleCopy}
                    embedded
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 08 官方文档与资源 */}
          <section id="tg-docs" className="scroll-mt-[140px]">
            <SectionHeading num="08" title="官方文档与进阶资源" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {guide.resources.map((res) => (
                <a
                  key={res.url}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-5 hover:border-sky-400 dark:hover:border-sky-500 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[15.5px] font-bold text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                        {res.label}
                      </span>
                      <ExternalLink size={15} className="text-slate-400 shrink-0" />
                    </div>
                    <p className="text-[14px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {res.desc}
                    </p>
                  </div>
                  <span className="mt-3 text-[12.5px] font-mono text-slate-400 dark:text-slate-500 truncate">
                    {res.url}
                  </span>
                </a>
              ))}
            </div>
          </section>

          {/* 上一个 / 下一个工具导航 */}
          <nav
            aria-label="上下工具导航"
            className="pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prevTool ? (
              <button
                type="button"
                onClick={() => onSelectTool(prevTool.id)}
                className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-4 hover:border-sky-400 dark:hover:border-sky-500 transition-colors flex items-center gap-3 cursor-pointer"
              >
                <ArrowLeft size={16} className="text-slate-400 shrink-0" />
                <TechLogo id={prevTool.logoId} size="sm" label={prevTool.name} />
                <div className="min-w-0">
                  <div className="text-[12px] text-slate-500 dark:text-slate-400">上一个工具</div>
                  <div className="text-[15px] font-bold text-slate-950 dark:text-white truncate">
                    {prevTool.name}
                  </div>
                </div>
              </button>
            ) : (
              <div />
            )}

            {nextTool && (
              <button
                type="button"
                onClick={() => onSelectTool(nextTool.id)}
                className="text-right rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] p-4 hover:border-sky-400 dark:hover:border-sky-500 transition-colors flex items-center justify-end gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[12px] text-slate-500 dark:text-slate-400">下一个工具</div>
                  <div className="text-[15px] font-bold text-slate-950 dark:text-white truncate">
                    {nextTool.name}
                  </div>
                </div>
                <TechLogo id={nextTool.logoId} size="sm" label={nextTool.name} />
                <ArrowRight size={16} className="text-slate-400 shrink-0" />
              </button>
            )}
          </nav>
        </article>
      </div>
    </main>
  );
}

function SectionHeading({ num, title }: { num: string; title: string }) {
  return (
    <div className="flex items-baseline gap-2.5 mb-4 pb-2.5 border-b border-slate-200 dark:border-slate-800">
      <span className="font-mono text-[14px] font-bold text-sky-700 dark:text-sky-400 tabular-nums">
        {num}
      </span>
      <h2 className="text-[22px] sm:text-[24px] font-extrabold tracking-tight text-slate-950 dark:text-white">
        {title}
      </h2>
    </div>
  );
}

function CodeBlock({
  title,
  code,
  copyKey,
  copiedKey,
  onCopy,
  embedded = false,
}: {
  title?: string;
  code: string;
  copyKey: string;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
  embedded?: boolean;
}) {
  const copied = copiedKey === copyKey;
  return (
    <div
      className={`overflow-hidden bg-[#0F172A] text-slate-100 ${
        embedded ? '' : 'rounded-xl border border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-[#162032] border-b border-slate-800/90 text-[12.5px] text-slate-300">
        <span className="inline-flex items-center gap-1.5 font-medium truncate">
          <Terminal size={13} className="text-sky-400 shrink-0" />
          <span>{title ?? '命令 / 代码片段'}</span>
        </span>
        <button
          type="button"
          onClick={() => onCopy(copyKey, code)}
          className="inline-flex items-center gap-1 px-2 py-1 rounded text-[12px] font-medium text-slate-300 hover:text-white hover:bg-slate-700/70 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check size={13} className="text-emerald-400" />
              <span className="text-emerald-300">已复制</span>
            </>
          ) : (
            <>
              <Copy size={13} />
              <span>复制</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto custom-scroll text-[13.5px] font-mono leading-[1.7] text-slate-100">
        <code>
          {code.split('\n').map((line, i, arr) => (
            <span key={i} className="block">
              {renderHighlightedCodeLine(line)}
              {i < arr.length - 1 ? '' : null}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

/** 安全渲染单行命令并高亮 `#` 与 `--` 行内注释（不使用 dangerouslySetInnerHTML） */
function renderHighlightedCodeLine(line: string) {
  const trimmed = line.trimStart();
  // 整行注释（支持 Shell/Python/YAML `#` 与 SQL `-- `）
  if (trimmed.startsWith('#') || trimmed.startsWith('-- ')) {
    return <span className="text-emerald-300/80 italic">{line}</span>;
  }

  // 查找行尾注释（要求前面有空白，避免误伤 URL 或参数里的 # / --flag）
  const hashMatch = line.match(/^(.+?)(\s+#\s+.*)$/);
  if (hashMatch) {
    return (
      <>
        <span>{hashMatch[1]}</span>
        <span className="text-emerald-300/80 italic">{hashMatch[2]}</span>
      </>
    );
  }
  const sqlCommentMatch = line.match(/^(.+?)(\s+--\s+.*)$/);
  if (sqlCommentMatch) {
    return (
      <>
        <span>{sqlCommentMatch[1]}</span>
        <span className="text-emerald-300/80 italic">{sqlCommentMatch[2]}</span>
      </>
    );
  }
  return line || '\u00A0';
}
