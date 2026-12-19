import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  FileCode2,
  Home,
  Layers,
  List,
  Moon,
  Search,
  Star,
  Sun,
  X,
} from 'lucide-react';
import { ArchitectureDiagram } from './components/ArchitectureDiagram';
import {
  CloudPlatformsSection,
  CoreToolsMatrixSection,
  TechStackMindMapSection,
} from './components/EcosystemShowcase';
import {
  CATEGORY_ACCENTS,
  DOMAIN_ICONS,
  HeroStackVisual,
  LearningTracksStrip,
} from './components/HomeShowcase';
import { ToolDetailView } from './components/ToolDetailView';
import { getToolWithGuide } from './data/toolGuidesData';
import {
  CATEGORIES,
  type CategoryKey,
  getAdjacentArticles,
  getArticleById,
  KNOWLEDGE_DATA,
  type KnowledgeArticle,
  TOC_SECTIONS,
} from './knowledgeData';

// ==================== 本地主题持久化与 Hash 路由解析 ====================

const THEME_STORAGE_KEY = 'sre_wiki_theme_v1';

/** 从 URL Hash 解析当前视图：首页 `#/`、文章详情页 `#/article/<id>` 或工具使用指南页 `#/tool/<id>` */
function parseHashRoute():
  | { view: 'home' }
  | { view: 'article'; articleId: string }
  | { view: 'tool'; toolId: string } {
  const hash = window.location.hash || '#/';
  const articleMatch = hash.match(/^#\/article\/([^/?#]+)/);
  if (articleMatch && articleMatch[1]) {
    return { view: 'article', articleId: decodeURIComponent(articleMatch[1]) };
  }
  const toolMatch = hash.match(/^#\/tool\/([^/?#]+)/);
  if (toolMatch && toolMatch[1]) {
    return { view: 'tool', toolId: decodeURIComponent(toolMatch[1]) };
  }
  return { view: 'home' };
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // 忽略隐私模式读取异常
  }
  return 'light';
}

// ==================== 主应用组件 ====================

export default function App() {
  // 1. 轻量 Hash 路由状态（支持浏览器前进/后退与分享直链）
  const [route, setRoute] = useState(() => parseHashRoute());

  // 2. 深浅色主题状态
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadInitialTheme());

  // 3. 首页搜索与筛选状态
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [fiveStarOnly, setFiveStarOnly] = useState(false);

  // 监听 URL Hash 变化实现原生级后退/前进体验
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // 同步 .dark 类名至 <html> 并写入 localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // 忽略隐私模式写入异常
    }
  }, [theme]);

  // 跳转首页
  const navigateHome = useCallback(() => {
    window.location.hash = '#/';
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // 跳转指定知识详情页（切换视图，不弹小抽屉）
  const navigateToArticle = useCallback((articleId: string) => {
    window.location.hash = `#/article/${encodeURIComponent(articleId)}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // 跳转指定技术工具详细使用指南页
  const navigateToTool = useCallback((toolId: string) => {
    window.location.hash = `#/tool/${encodeURIComponent(toolId)}`;
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // 在顶部搜索框输入时，若当前处于详情页则平滑切回首页展示搜索结果
  const handleGlobalSearchChange = (value: string) => {
    setSearchQuery(value);
    if (route.view !== 'home' && value.trim().length > 0) {
      window.location.hash = '#/';
    }
  };

  // 计算当前详情页文章对象
  const currentArticle = useMemo(() => {
    if (route.view !== 'article') return null;
    return getArticleById(route.articleId) ?? null;
  }, [route]);

  // 计算当前工具详情指南对象
  const currentToolBundle = useMemo(() => {
    if (route.view !== 'tool') return null;
    return getToolWithGuide(route.toolId);
  }, [route]);

  // 首页统计数字（全部实时计算）
  const stats = useMemo(() => {
    const total = KNOWLEDGE_DATA.length;
    const fiveStarCount = KNOWLEDGE_DATA.filter((a) => a.stars === 5).length;
    const totalInterviews = KNOWLEDGE_DATA.reduce((sum, a) => sum + a.interviews.length, 0);
    const totalFaq = KNOWLEDGE_DATA.reduce((sum, a) => sum + a.faq.length, 0);
    return { total, fiveStarCount, totalInterviews, totalFaq };
  }, []);

  // 首页实时筛选 + 全文关键词检索（覆盖全部 12 大板块关键文本）
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return KNOWLEDGE_DATA.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (fiveStarOnly && item.stars !== 5) return false;
      if (!q) return true;

      const haystackParts = [
        item.domainNumber,
        item.title,
        item.categoryLabel,
        item.shortDesc,
        ...item.keywords,
        ...item.bestPractices.flatMap((g) => [
          g.groupTitle,
          ...g.items.map((it) => `${it.title} ${it.detail}`),
        ]),
        ...item.metricsAndTriage.rows.map(
          (r) => `${r.metric} ${r.meaning} ${r.firstAction}`,
        ),
        ...item.glossary.map((g) => `${g.term} ${g.fullName ?? ''} ${g.definition}`),
        ...item.faq.map((f) => `${f.question} ${f.symptom}`),
        ...item.interviews.map((iv) => `${iv.question} ${iv.keyPoints.join(' ')}`),
      ];
      return haystackParts.join(' ').toLowerCase().includes(q);
    });
  }, [activeCategory, fiveStarOnly, searchQuery]);

  // ==================== 公共渲染：顶部导航栏 ====================

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#0B0F14] dark:text-slate-100 transition-colors duration-200">
      <header className="sticky top-0 z-40 h-[72px] bg-white/95 dark:bg-[#0B0F14]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          {/* 左侧：Logo 与站点标题 */}
          <button
            type="button"
            onClick={navigateHome}
            className="flex items-center gap-3 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 rounded-md"
          >
            <span className="w-9 h-9 rounded-lg bg-slate-900 dark:bg-sky-500 text-white flex items-center justify-center shrink-0">
              <Layers size={20} strokeWidth={2.2} />
            </span>
            <span className="text-[19px] font-bold tracking-tight text-slate-950 dark:text-white">
              SRE 知识百科
            </span>
          </button>

          {/* 中间：全局搜索框 */}
          <div className="flex-1 max-w-lg relative">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleGlobalSearchChange(e.target.value)}
              placeholder="搜索领域、工具、指标、术语、面试题..."
              className="w-full h-10.5 pl-10.5 pr-9 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/90 text-[15px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600 dark:focus:border-sky-400 focus:bg-white dark:focus:bg-slate-900 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="清空搜索"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* 右侧：深色 / 浅色模式切换 */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
              className="h-10 w-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* ==================== 视图路由切换：首页 vs 专属详情页 ==================== */}
      {route.view === 'home' ? (
        <HomeView
          articles={filteredArticles}
          totalCount={stats.total}
          fiveStarCount={stats.fiveStarCount}
          totalInterviews={stats.totalInterviews}
          totalFaq={stats.totalFaq}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          fiveStarOnly={fiveStarOnly}
          onToggleFiveStarOnly={() => setFiveStarOnly((v) => !v)}
          searchQuery={searchQuery}
          onClearFilters={() => {
            setActiveCategory('all');
            setFiveStarOnly(false);
            setSearchQuery('');
          }}
          onSelectArticle={navigateToArticle}
          onSelectTool={navigateToTool}
        />
      ) : route.view === 'article' && currentArticle ? (
        <ArticleDetailView
          article={currentArticle}
          onGoHome={navigateHome}
          onSelectArticle={navigateToArticle}
        />
      ) : route.view === 'tool' && currentToolBundle ? (
        <ToolDetailView
          tool={currentToolBundle.tool}
          guide={currentToolBundle.guide}
          onGoHome={navigateHome}
          onSelectTool={navigateToTool}
          onSelectArticle={navigateToArticle}
        />
      ) : (
        <NotFoundView onGoHome={navigateHome} />
      )}

      {/* ==================== 页脚 ==================== */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B0F14]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] text-slate-500 dark:text-slate-400">
          <p>SRE 知识百科 · 面向资深 SRE / 云原生 / AI 基础设施工程师的中文技术 Wiki</p>
          <div className="flex items-center gap-5 whitespace-nowrap">
            <span>全部 {stats.total} 大领域 · 模块化数据结构可随时扩充</span>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-slate-700 dark:text-slate-200 font-medium hover:underline underline-offset-4 cursor-pointer"
            >
              回到顶部 ↑
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ==================== 首页组件：知识卡片矩阵门户 ====================

interface HomeViewProps {
  articles: KnowledgeArticle[];
  totalCount: number;
  fiveStarCount: number;
  totalInterviews: number;
  totalFaq: number;
  activeCategory: CategoryKey;
  onCategoryChange: (key: CategoryKey) => void;
  fiveStarOnly: boolean;
  onToggleFiveStarOnly: () => void;
  searchQuery: string;
  onClearFilters: () => void;
  onSelectArticle: (id: string) => void;
  onSelectTool: (id: string) => void;
}

const SPOTLIGHT_IDS = ['k8s-core-architecture', 'ai-infra-finops'] as const;

function HomeView({
  articles,
  totalCount,
  fiveStarCount,
  totalInterviews,
  totalFaq,
  activeCategory,
  onCategoryChange,
  fiveStarOnly,
  onToggleFiveStarOnly,
  searchQuery,
  onClearFilters,
  onSelectArticle,
  onSelectTool,
}: HomeViewProps) {
  const isUnfilteredView =
    activeCategory === 'all' && !fiveStarOnly && searchQuery.trim().length === 0;

  // 默认未筛选时，顶部展示 2 篇双列焦点精读（带真实 SVG 架构图缩略预览），其余 14 篇进入网格
  const spotlightArticles = useMemo(() => {
    if (!isUnfilteredView) return [];
    return SPOTLIGHT_IDS.map((id) => articles.find((a) => a.id === id)).filter(
      (a): a is KnowledgeArticle => Boolean(a),
    );
  }, [articles, isUnfilteredView]);

  const gridArticles = useMemo(() => {
    if (!isUnfilteredView) return articles;
    return articles.filter((a) => !SPOTLIGHT_IDS.includes(a.id as (typeof SPOTLIGHT_IDS)[number]));
  }, [articles, isUnfilteredView]);

  // 点击 Hero 分层全景图：切换分类并平滑滚动至下方知识目录
  const handleJumpCategory = useCallback(
    (cat: CategoryKey) => {
      onCategoryChange(cat);
      const target = document.getElementById('catalog-section');
      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    },
    [onCategoryChange],
  );

  // 首页区块快捷锚点跳转
  const scrollToHomeSection = useCallback((elementId: string) => {
    const target = document.getElementById(elementId);
    if (target) {
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  return (
    <main className="flex-1 w-full">
      {/* ========== 非对称双栏建筑感 Hero（左侧价值主张 + 右侧交互式四层全景栈） ========== */}
      <section className="wiki-hero-surface border-b border-slate-200 dark:border-slate-800">
        {/* 柔和径向遮罩网格 + 极淡冷色环境光 */}
        <div aria-hidden="true" className="wiki-hero-grid pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="wiki-hero-glow pointer-events-none absolute inset-0" />

        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 py-12 sm:py-16 lg:py-18 grid grid-cols-1 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.88fr)] gap-10 xl:gap-14 items-stretch">
          {/* 左栏：主标题、价值定位、主行动点与实测规模指标 */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px] text-slate-500 dark:text-slate-400 mb-5 tabular-nums">
                <span className="font-semibold text-sky-700 dark:text-sky-400">
                  全部 {totalCount} 大领域已深度精编上线
                </span>
                <span aria-hidden="true">·</span>
                <span>面向后端 Java / Python 与 SRE 工程师</span>
              </div>

              <h1
                className="text-3xl sm:text-[44px] xl:text-[48px] font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.18] mb-5"
                style={{ textWrap: 'balance' }}
              >
                资深 SRE、云原生与 AI 基础设施知识百科
              </h1>

              <p className="text-[16px] sm:text-[17.5px] text-slate-600 dark:text-slate-300 leading-8 max-w-2xl mb-8">
                摒弃碎片化笔记与空洞概念。每篇长文均按真实生产视角沉淀 12 大固定板块——底层原理、专属 SVG 架构图、最佳实践清单、监控排障指标与高频面试真题，一站式打通体系化进阶路径。
              </p>

              {/* 主次分明的行动按钮 */}
              <div className="flex flex-wrap items-center gap-3.5 mb-10">
                <button
                  type="button"
                  onClick={() => onSelectArticle('k8s-core-architecture')}
                  className="h-12 px-6 rounded-xl bg-slate-900 dark:bg-sky-500 hover:bg-slate-800 dark:hover:bg-sky-400 text-white dark:text-slate-950 text-[15px] font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                >
                  <BookOpen size={17} />
                  <span>开始精读《Kubernetes 核心架构》</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleJumpCategory('all')}
                  className="h-12 px-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-[15px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>浏览 {totalCount} 大领域目录</span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* 底部无边框纯排版数字汇总行（紧贴主声明） */}
            <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-5 tabular-nums">
              <div>
                <div className="text-[26px] font-extrabold text-slate-950 dark:text-white leading-none font-mono">
                  {totalCount}
                </div>
                <div className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                  深度精编领域
                </div>
              </div>
              <div>
                <div className="text-[26px] font-extrabold text-slate-950 dark:text-white leading-none font-mono">
                  {totalCount * 12}
                </div>
                <div className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                  结构化知识板块
                </div>
              </div>
              <div>
                <div className="text-[26px] font-extrabold text-slate-950 dark:text-white leading-none font-mono">
                  {totalInterviews}
                </div>
                <div className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                  高频面试真题
                </div>
              </div>
              <div>
                <div className="text-[26px] font-extrabold text-slate-950 dark:text-white leading-none font-mono">
                  {totalFaq}
                </div>
                <div className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                  生产排障 FAQ
                </div>
              </div>
            </div>
          </div>

          {/* 右栏：可点击跳转分类的四层全景基础设施架构图 */}
          <div className="h-full">
            <HeroStackVisual onJumpCategory={handleJumpCategory} />
          </div>
        </div>
      </section>

      {/* ========== 默认首页导览条 + 思维导图 + 云平台 + 核心工具 + 学习路径 ========== */}
      {isUnfilteredView && (
        <>
          <div className="border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-[#0D1219]/90 backdrop-blur-sm">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-12 flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[12.5px] font-medium text-slate-400 dark:text-slate-500 mr-2 shrink-0 whitespace-nowrap">
                首页直达
              </span>
              {[
                { id: 'mindmap-section', label: '技能思维导图' },
                { id: 'cloud-section', label: '云平台与跨云对照' },
                { id: 'tools-section', label: '核心工具与 Logo 矩阵' },
                { id: 'tracks-section', label: '四阶段学习路径' },
                { id: 'catalog-section', label: `${totalCount} 大深度百科` },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => scrollToHomeSection(nav.id)}
                  className="px-3 py-1.5 rounded-md text-[13.5px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {nav.label}
                </button>
              ))}
            </div>
          </div>

          <TechStackMindMapSection onSelectArticle={onSelectArticle} />

          <CloudPlatformsSection onOpenFinOps={() => onSelectArticle('cloud-cost-finops')} />

          <CoreToolsMatrixSection onSelectTool={onSelectTool} />

          <div id="tracks-section" className="scroll-mt-20">
            <LearningTracksStrip onSelectArticle={onSelectArticle} />
          </div>
        </>
      )}

      {/* ========== 横向分类筛选栏 + 双列焦点精读 + 全景卡片网格 ========== */}
      <section id="catalog-section" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-9 scroll-mt-20">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 mb-8 border-b border-slate-200 dark:border-slate-800">
          {/* 横向领域标签栏 */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
            role="tablist"
            aria-label="知识领域分类筛选"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat.key)}
                  className={`px-3.5 py-2 rounded-lg text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* 右侧：筛选计数与「仅看 5 星核心」开关 */}
          <div className="flex items-center justify-between lg:justify-end gap-3.5 shrink-0">
            <span className="text-[14px] text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
              共 {articles.length} 篇长文
            </span>
            <button
              type="button"
              onClick={onToggleFiveStarOnly}
              className={`h-9 px-3.5 rounded-lg border text-[13.5px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                fiveStarOnly
                  ? 'bg-amber-500 border-amber-600 text-slate-950 font-semibold'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
              }`}
            >
              <Star
                size={14}
                className={
                  fiveStarOnly ? 'fill-slate-950 text-slate-950' : 'text-amber-500 fill-amber-400'
                }
              />
              <span>仅看 5 星核心 ({fiveStarCount})</span>
            </button>
          </div>
        </div>

        {/* 空搜索态 */}
        {articles.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/50 py-20 px-6 text-center">
            <p className="text-[16px] text-slate-600 dark:text-slate-300 mb-5">
              没有找到与「{searchQuery || '当前筛选'}」匹配的知识卡片。
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="h-10 px-5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-[14px] font-medium cursor-pointer"
            >
              重置筛选条件
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 双列焦点精读 Bento（内嵌真实 SVG 架构图缩略预览，打破千篇一律的卡片矩阵） */}
            {spotlightArticles.length > 0 && (
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                    必读核心标杆
                  </h2>
                  <span className="text-[13.5px] text-slate-500 dark:text-slate-400">
                    内含全站最详尽的架构图解与实战排障手册
                  </span>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  {spotlightArticles.map((item) => {
                    const accent = CATEGORY_ACCENTS[item.category];
                    const Icon = DOMAIN_ICONS[item.id] ?? BookOpen;
                    return (
                      <article
                        key={item.id}
                        onClick={() => onSelectArticle(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectArticle(item.id);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        className={`wiki-card-elevate group relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111720] overflow-hidden shadow-sm cursor-pointer hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-sky-600 ${accent.hoverBorder}`}
                      >
                        {/* 顶部极细分类色带 */}
                        <div className={`h-[3px] w-full ${accent.topLine}`} />

                        {/* 卡片上方文字区 */}
                        <div className="p-6 pb-4">
                          <div className="flex items-center justify-between gap-3 mb-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${accent.iconBox}`}
                              >
                                <Icon size={20} strokeWidth={2} />
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-[13px] text-slate-500 dark:text-slate-400 tabular-nums">
                                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                                    领域 {item.domainNumber}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <span className={`font-medium truncate ${accent.labelText}`}>
                                    {item.categoryLabel}
                                  </span>
                                </div>
                                <div className="mt-0.5">
                                  <StarRating count={item.stars} />
                                </div>
                              </div>
                            </div>

                            <span className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400 shrink-0 whitespace-nowrap">
                              <span>精读全文</span>
                              <ArrowRight
                                size={15}
                                className="transition-transform group-hover:translate-x-0.5"
                              />
                            </span>
                          </div>

                          <h3 className="text-[21px] sm:text-[22px] font-extrabold text-slate-950 dark:text-white leading-snug mb-2.5 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                            {item.title}
                          </h3>
                          <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-7 line-clamp-2">
                            {item.shortDesc}
                          </p>
                        </div>

                        {/* 内嵌真实 SVG 架构图可视化预览（低高度克制展示） */}
                        <div className="mx-6 mb-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-[#F9FBFD] dark:bg-[#0B1016] p-3 overflow-hidden pointer-events-none select-none">
                          <div className="max-h-[188px] overflow-hidden opacity-95 group-hover:opacity-100 transition-opacity">
                            <ArchitectureDiagram diagramId={item.architecture.diagramId} />
                          </div>
                        </div>

                        {/* 底部实测元数据行 */}
                        <div className="px-6 py-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/35 flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-600 dark:text-slate-400 tabular-nums">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[12.5px]">
                            {item.keywords.slice(0, 4).map((kw, i) => (
                              <span key={kw} className="inline-flex items-center gap-2.5">
                                {i > 0 && (
                                  <span
                                    className="text-slate-300 dark:text-slate-700"
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                )}
                                <span>{kw}</span>
                              </span>
                            ))}
                          </div>
                          <span className="font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                            {item.readingMinutes} 分钟 · {item.interviews.length} 题 · {item.faq.length} FAQ
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 标准全景领域卡片网格 */}
            <div>
              {spotlightArticles.length > 0 && (
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
                    其余全部领域（{gridArticles.length} 篇）
                  </h2>
                  <span className="text-[13.5px] text-slate-500 dark:text-slate-400">
                    涵盖底层内核、网络、交付、数据、稳定性与安全
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {gridArticles.map((item) => {
                  const accent = CATEGORY_ACCENTS[item.category];
                  const Icon = DOMAIN_ICONS[item.id] ?? BookOpen;
                  return (
                    <article
                      key={item.id}
                      onClick={() => onSelectArticle(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectArticle(item.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`wiki-card-elevate group flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#121820] overflow-hidden shadow-sm cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-sky-600 ${accent.hoverBorder}`}
                    >
                      {/* 顶部极细分类识别条 */}
                      <div className={`h-[2.5px] w-full ${accent.topLine}`} />

                      <div className="p-5.5 flex flex-col justify-between flex-1">
                        <div>
                          {/* 图标 + 分类序号 + 星级 */}
                          <div className="flex items-start justify-between gap-2 mb-4">
                            <span
                              className={`w-9.5 h-9.5 rounded-lg flex items-center justify-center shrink-0 ${accent.iconBox}`}
                            >
                              <Icon size={18} strokeWidth={2} />
                            </span>
                            <div className="flex flex-col items-end gap-1">
                              <StarRating count={item.stars} />
                              <span className="font-mono text-[12px] text-slate-400 dark:text-slate-500 tabular-nums">
                                领域 {item.domainNumber}
                              </span>
                            </div>
                          </div>

                          {/* 分类文字（无胶囊） */}
                          <div className={`text-[12.5px] font-semibold mb-1.5 ${accent.labelText}`}>
                            {item.categoryLabel}
                          </div>

                          {/* 标题 */}
                          <h3 className="text-[18px] font-bold text-slate-950 dark:text-white leading-snug mb-2.5 group-hover:text-sky-700 dark:group-hover:text-sky-400 transition-colors">
                            {item.title}
                          </h3>

                          {/* 简介 */}
                          <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3 mb-4">
                            {item.shortDesc}
                          </p>
                        </div>

                        <div>
                          {/* 核心关键词（克制行内文字） */}
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-mono text-slate-500 dark:text-slate-400 mb-4">
                            {item.keywords.slice(0, 3).map((kw, idx) => (
                              <span key={kw} className="inline-flex items-center gap-2">
                                {idx > 0 && (
                                  <span
                                    className="text-slate-300 dark:text-slate-700"
                                    aria-hidden="true"
                                  >
                                    ·
                                  </span>
                                )}
                                <span>{kw}</span>
                              </span>
                            ))}
                          </div>

                          {/* 底部元数据栏 */}
                          <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-[13px] tabular-nums">
                            <span className="text-slate-500 dark:text-slate-400">
                              {item.readingMinutes} 分钟 · {item.interviews.length} 题
                            </span>
                            <span className="inline-flex items-center gap-1 font-semibold text-slate-800 dark:text-slate-200 group-hover:text-sky-700 dark:group-hover:text-sky-400">
                              <span>阅读</span>
                              <ArrowRight
                                size={14}
                                className="transition-transform group-hover:translate-x-0.5"
                              />
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

/** 难度 / 重要度星级展示 */
function StarRating({ count }: { count: number }) {
  return (
    <span
      className="inline-flex items-center gap-0.5 shrink-0"
      aria-label={`重要度 ${count} 星`}
      title={`重要度 / 深度 ${count} / 5`}
    >
      {Array.from({ length: 5 }, (_, idx) => (
        <Star
          key={idx}
          size={13}
          className={
            idx < count
              ? 'fill-amber-400 text-amber-500'
              : 'text-slate-200 dark:text-slate-700'
          }
        />
      ))}
    </span>
  );
}

// ==================== 专属详情页组件：12 大完整硬核板块 ====================

interface ArticleDetailViewProps {
  article: KnowledgeArticle;
  onGoHome: () => void;
  onSelectArticle: (id: string) => void;
}

function ArticleDetailView({ article, onGoHome, onSelectArticle }: ArticleDetailViewProps) {
  // 目录滚动高亮状态
  const [activeSectionId, setActiveSectionId] = useState<string>(TOC_SECTIONS[0].id);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);

  // 术语搜索过滤状态
  const [glossaryFilter, setGlossaryFilter] = useState('');

  // FAQ 手风琴展开项（默认展开第 1 条引导阅读）
  const [openFaqIndices, setOpenFaqIndices] = useState<Set<number>>(() => new Set([0]));

  // 面试题展开项（支持逐题点击查看参考答案与一键全部展开）
  const [openInterviewIds, setOpenInterviewIds] = useState<Set<string>>(() => new Set());

  // 代码块一键复制反馈状态
  const [copiedCodeKey, setCopiedCodeKey] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // 切换不同文章时重置局部折叠状态
  useEffect(() => {
    setActiveSectionId(TOC_SECTIONS[0].id);
    setGlossaryFilter('');
    setOpenFaqIndices(new Set([0]));
    setOpenInterviewIds(new Set());
    setMobileTocOpen(false);
  }, [article.id]);

  /**
   * 浮动目录（TOC）滚动联动核心逻辑：
   * 使用 IntersectionObserver 监听 12 大正文板块进入视口顶部附近，自动高亮左侧对应目录项。
   */
  useEffect(() => {
    const elements = TOC_SECTIONS.map((s) => document.getElementById(s.id)).filter(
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
      {
        rootMargin: '-128px 0px -65% 0px',
        threshold: [0, 0.2],
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [article.id]);

  // 点击目录平滑跳转（预留固定顶栏与面包屑高度偏移）
  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY - 134;
    window.scrollTo({ top, behavior: 'smooth' });
    setActiveSectionId(sectionId);
    setMobileTocOpen(false);
  };

  // 复制命令/配置代码片段
  const handleCopySnippet = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedCodeKey(key);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedCodeKey(null), 1800);
  };

  // 术语过滤
  const filteredGlossary = useMemo(() => {
    const q = glossaryFilter.trim().toLowerCase();
    if (!q) return article.glossary;
    return article.glossary.filter(
      (g) =>
        g.term.toLowerCase().includes(q) ||
        (g.fullName ?? '').toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q),
    );
  }, [article.glossary, glossaryFilter]);

  // 切换 FAQ 折叠状态
  const toggleFaq = (idx: number) => {
    setOpenFaqIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  // 切换面试题参考答案展开状态
  const toggleInterview = (id: string) => {
    setOpenInterviewIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allInterviewsExpanded =
    article.interviews.length > 0 && openInterviewIds.size === article.interviews.length;

  const toggleAllInterviews = () => {
    if (allInterviewsExpanded) setOpenInterviewIds(new Set());
    else setOpenInterviewIds(new Set(article.interviews.map((q) => q.id)));
  };

  // 计算上一篇 / 下一篇领域文章
  const { prev: prevArticle, next: nextArticle } = useMemo(
    () => getAdjacentArticles(article.id),
    [article.id],
  );

  return (
    <main className="flex-1 w-full">
      {/* 顶部面包屑导航栏 */}
      <div className="sticky top-[72px] z-30 bg-[#F8FAFC]/95 dark:bg-[#0B0F14]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-4 text-[13.5px]">
          <nav
            aria-label="面包屑导航"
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
            <span className="truncate hidden sm:inline shrink-0">{article.categoryLabel}</span>
            <ChevronRight size={14} className="shrink-0 opacity-60 hidden sm:inline" />
            <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
              {article.title}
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

      {/* 移动端折叠式目录条 */}
      <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141B] px-4 py-3">
        <button
          type="button"
          onClick={() => setMobileTocOpen((v) => !v)}
          className="w-full flex items-center justify-between text-[14px] font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <List size={16} />
            <span>文章目录（12 大板块）</span>
          </span>
          <ChevronDown
            size={16}
            className={`transition-transform ${mobileTocOpen ? 'rotate-180' : ''}`}
          />
        </button>
        {mobileTocOpen && (
          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {TOC_SECTIONS.map((sec) => (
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

      {/* 主体两栏文档阅读布局：左侧加宽浮动目录 + 右侧舒适长文正文 */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-9 sm:py-12 grid grid-cols-1 lg:grid-cols-[264px_minmax(0,1fr)] gap-9 xl:gap-14 items-start">
        {/* 左侧 sticky 浮动目录 (TOC) */}
        <aside className="hidden lg:block sticky top-[142px] custom-scroll max-h-[calc(100vh-164px)] overflow-y-auto pr-2">
          <div className="text-[13px] font-bold text-slate-500 dark:text-slate-400 mb-3 px-3 flex items-center justify-between">
            <span>本页目录</span>
            <span className="font-mono text-[12px] font-normal tabular-nums">12 板块</span>
          </div>
          <nav aria-label="文章章节目录" className="space-y-0.5">
            {TOC_SECTIONS.map((sec) => {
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

          {/* 快捷回到顶部 */}
          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 px-3">
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 text-[13.5px] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <ArrowUp size={14} />
              <span>回到文章顶部</span>
            </button>
          </div>
        </aside>

        {/* 右侧长文正文区（更宽敞舒适的 15.5~16px 正文阅读尺度） */}
        <article className="min-w-0 max-w-[940px] space-y-14 pb-16">
          {/* 文章标题头部 */}
          <header className="pb-8 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13.5px] text-slate-500 dark:text-slate-400 mb-4 tabular-nums">
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                领域 {article.domainNumber} / {KNOWLEDGE_DATA.length}
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock size={14} />
                预计阅读 {article.readingMinutes} 分钟
              </span>
              <span aria-hidden="true">·</span>
              <span>{article.updatedAt}</span>
              <span aria-hidden="true">·</span>
              <StarRating count={article.stars} />
            </div>

            <h1
              className="text-3xl sm:text-[40px] font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.2] mb-4"
              style={{ textWrap: 'balance' }}
            >
              {article.title}
            </h1>

            <p className="text-[16.5px] sm:text-[17.5px] text-slate-600 dark:text-slate-300 leading-8 mb-5">
              {article.shortDesc}
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px] font-mono text-slate-500 dark:text-slate-400">
              {article.keywords.map((kw, i) => (
                <span key={kw} className="inline-flex items-center gap-3">
                  {i > 0 && <span className="text-slate-300 dark:text-slate-700">·</span>}
                  <span>{kw}</span>
                </span>
              ))}
            </div>
          </header>

          {/* ========== 01. 核心概述与定位 ========== */}
          <section id="sec-overview" className="scroll-mt-36">
            <SectionHeader number="01" title="核心概述与定位" />
            <p className="text-[16px] text-slate-700 dark:text-slate-300 leading-8 mb-7">
              {article.overview.lead}
            </p>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-6 mb-7">
              <h3 className="text-[16px] font-bold text-slate-950 dark:text-white mb-3.5">
                为什么资深 SRE 必须吃透它？
              </h3>
              <ul className="space-y-3 text-[15.5px] text-slate-700 dark:text-slate-300 leading-8">
                {article.overview.whySreMatters.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="mt-3 w-1.5 h-1.5 rounded-full bg-sky-600 dark:bg-sky-400 shrink-0" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <h3 className="text-[16px] font-bold text-slate-950 dark:text-white mb-3.5">
              真实生产环境中最典型的四大痛点
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-7">
              {article.overview.painPoints.map((pp) => (
                <div
                  key={pp.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5"
                >
                  <h4 className="text-[15.5px] font-bold text-slate-950 dark:text-white mb-2">
                    {pp.title}
                  </h4>
                  <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-7">
                    {pp.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-sky-200 dark:border-sky-900/70 bg-sky-50/70 dark:bg-sky-950/30 p-5 sm:p-6 text-[15.5px] text-slate-800 dark:text-slate-200 leading-8">
              <strong className="font-bold text-sky-900 dark:text-sky-300 mr-1.5">
                生产架构定位：
              </strong>
              {article.overview.productionRole}
            </div>
          </section>

          {/* ========== 02. 技术原理深度解析 ========== */}
          <section id="sec-principles" className="scroll-mt-36">
            <SectionHeader number="02" title="技术原理深度解析" />
            <div className="space-y-6">
              {article.principles.map((p, idx) => {
                const codeKey = `${article.id}-code-${idx}`;
                return (
                  <div
                    key={p.title}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
                      <h3 className="text-[18px] font-bold text-slate-950 dark:text-white leading-snug">
                        {idx + 1}. {p.title}
                      </h3>
                      <span className="text-[13px] font-semibold text-sky-700 dark:text-sky-400">
                        {p.badge}
                      </span>
                    </div>

                    <p className="text-[15.5px] text-slate-700 dark:text-slate-300 leading-8 mb-4">
                      {p.body}
                    </p>

                    <ul className="space-y-2.5 text-[15px] text-slate-700 dark:text-slate-300 leading-7 mb-4">
                      {p.keyPoints.map((kp, kIdx) => (
                        <li key={kIdx} className="flex items-start gap-2.5">
                          <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 shrink-0" />
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>

                    {/* 配套运维排障/配置代码片段 */}
                    {p.snippet && (
                      <div className="mt-5 rounded-lg border border-slate-200 dark:border-slate-700/80 overflow-hidden bg-slate-950 text-slate-100">
                        <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2 text-[13px] text-slate-300">
                          <span className="inline-flex items-center gap-2 truncate">
                            <FileCode2 size={15} className="text-sky-400 shrink-0" />
                            <span className="truncate">{p.snippet.label}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopySnippet(codeKey, p.snippet!.code)}
                            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white shrink-0 cursor-pointer"
                          >
                            {copiedCodeKey === codeKey ? (
                              <>
                                <Check size={14} className="text-emerald-400" />
                                <span className="text-emerald-400">已复制</span>
                              </>
                            ) : (
                              <>
                                <Copy size={14} />
                                <span>复制</span>
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="custom-scroll overflow-x-auto p-4.5 text-[13.5px] font-mono leading-7">
                          <code>{p.snippet.code}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ========== 03. 技术架构图（内联 SVG） ========== */}
          <section id="sec-architecture" className="scroll-mt-36">
            <SectionHeader number="03" title="技术架构图" />
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                  {article.architecture.title}
                </h3>
                <p className="text-[14px] text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {article.architecture.caption}
                </p>
              </div>

              {/* 内联 SVG 矢量架构图 */}
              <div className="p-4 sm:p-6 bg-[#FCFDFF] dark:bg-[#0D1218]">
                <ArchitectureDiagram diagramId={article.architecture.diagramId} />
              </div>

              {/* 数据流步骤解读 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D]">
                {article.architecture.flowNotes.map((note) => (
                  <div key={note.step}>
                    <div className="text-[13.5px] font-mono font-bold text-sky-700 dark:text-sky-400 mb-1.5">
                      {note.step}
                    </div>
                    <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-7">
                      {note.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ========== 04. 发展历程与演进（垂直时间轴） ========== */}
          <section id="sec-timeline" className="scroll-mt-36">
            <SectionHeader number="04" title="发展历程与演进" />
            <div className="relative pl-7 sm:pl-9 space-y-6 before:content-[''] before:absolute before:left-[8px] sm:before:left-[10px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200 dark:before:bg-slate-800">
              {article.timeline.map((item) => (
                <div key={item.year} className="relative">
                  <span className="absolute -left-[26px] sm:-left-[32px] top-2 w-4 h-4 rounded-full bg-white dark:bg-[#0B0F14] border-2 border-sky-600 dark:border-sky-400" />
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5 sm:p-5.5">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-mono text-[13.5px] font-bold text-sky-700 dark:text-sky-400 tabular-nums">
                        {item.year}
                      </span>
                      {item.milestoneTag && (
                        <span className="text-[12.5px] font-semibold text-amber-700 dark:text-amber-400">
                          · {item.milestoneTag}
                        </span>
                      )}
                    </div>
                    <h3 className="text-[16.5px] font-bold text-slate-950 dark:text-white mb-1.5">
                      {item.title}
                    </h3>
                    <p className="text-[15px] text-slate-600 dark:text-slate-300 leading-7">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ========== 05. 当下最热与主流选型（对比表） ========== */}
          <section id="sec-comparison" className="scroll-mt-36">
            <SectionHeader number="05" title="当下最热与主流选型" />
            <p className="text-[15.5px] text-slate-600 dark:text-slate-300 leading-8 mb-5">
              {article.comparison.intro}
            </p>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#11161D]">
              <div className="overflow-x-auto custom-scroll">
                <table className="w-full min-w-[780px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200">
                      {article.comparison.columns.map((col) => (
                        <th key={col} className="px-4.5 py-3.5 whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[14.5px]">
                    {article.comparison.rows.map((row) => (
                      <tr
                        key={row.option}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors align-top"
                      >
                        <td className="px-4.5 py-4 font-bold text-slate-950 dark:text-white whitespace-nowrap">
                          {row.option}
                        </td>
                        <td className="px-4.5 py-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {row.category}
                        </td>
                        <td className="px-4.5 py-4 text-slate-700 dark:text-slate-300 leading-7">
                          {row.pros}
                        </td>
                        <td className="px-4.5 py-4 text-slate-600 dark:text-slate-400 leading-7">
                          {row.cons}
                        </td>
                        <td className="px-4.5 py-4 text-sky-800 dark:text-sky-300 leading-7">
                          {row.bestFor}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ========== 06. 生产落地与最佳实践（新增） ========== */}
          <section id="sec-practices" className="scroll-mt-36">
            <SectionHeader number="06" title="生产落地与最佳实践" />
            <div className="grid grid-cols-1 gap-5">
              {article.bestPractices.map((group) => (
                <div
                  key={group.groupTitle}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-6"
                >
                  <h3 className="text-[16.5px] font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                    <CheckCircle2 size={18} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{group.groupTitle}</span>
                  </h3>
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {group.items.map((item) => {
                      const priorityClass =
                        item.priority === '必做'
                          ? 'text-rose-700 dark:text-rose-400 font-bold'
                          : item.priority === '推荐'
                            ? 'text-sky-700 dark:text-sky-400 font-semibold'
                            : 'text-violet-700 dark:text-violet-400 font-semibold';
                      return (
                        <li key={item.title} className="py-3.5 first:pt-1 last:pb-1">
                          <div className="flex flex-wrap items-baseline gap-2 mb-1">
                            <span className={`text-[12.5px] font-mono ${priorityClass}`}>
                              [{item.priority}]
                            </span>
                            <h4 className="text-[15.5px] font-bold text-slate-950 dark:text-white">
                              {item.title}
                            </h4>
                          </div>
                          <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-7 pl-0 sm:pl-[52px]">
                            {item.detail}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* ========== 07. 监控指标与排障速查（新增） ========== */}
          <section id="sec-metrics" className="scroll-mt-36">
            <SectionHeader number="07" title="监控指标与排障速查" />
            <p className="text-[15.5px] text-slate-600 dark:text-slate-300 leading-8 mb-5 flex items-start gap-2">
              <Activity size={18} className="text-sky-600 dark:text-sky-400 mt-1.5 shrink-0" />
              <span>{article.metricsAndTriage.intro}</span>
            </p>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-[#11161D]">
              <div className="overflow-x-auto custom-scroll">
                <table className="w-full min-w-[820px] text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800 text-[13.5px] font-semibold text-slate-700 dark:text-slate-200">
                      <th className="px-4.5 py-3.5 whitespace-nowrap">关键指标</th>
                      <th className="px-4.5 py-3.5 whitespace-nowrap">核心含义</th>
                      <th className="px-4.5 py-3.5 whitespace-nowrap">健康基线</th>
                      <th className="px-4.5 py-3.5 whitespace-nowrap">告警阈值</th>
                      <th className="px-4.5 py-3.5 whitespace-nowrap">第一排障动作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-[14px]">
                    {article.metricsAndTriage.rows.map((row) => (
                      <tr
                        key={row.metric}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors align-top"
                      >
                        <td className="px-4.5 py-4 font-mono font-bold text-slate-950 dark:text-white leading-6 min-w-[180px]">
                          {row.metric}
                        </td>
                        <td className="px-4.5 py-4 text-slate-700 dark:text-slate-300 leading-7">
                          {row.meaning}
                        </td>
                        <td className="px-4.5 py-4 text-emerald-700 dark:text-emerald-400 font-medium leading-7 whitespace-nowrap">
                          {row.healthyRange}
                        </td>
                        <td className="px-4.5 py-4 text-amber-700 dark:text-amber-400 font-medium leading-7 min-w-[140px]">
                          {row.alertThreshold}
                        </td>
                        <td className="px-4.5 py-4 text-slate-700 dark:text-slate-300 leading-7">
                          {row.firstAction}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ========== 08. 未来发展趋势 ========== */}
          <section id="sec-trends" className="scroll-mt-36">
            <SectionHeader number="08" title="未来发展趋势（3~5 年演进）" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {article.trends.map((trend) => (
                <div
                  key={trend.title}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5.5"
                >
                  <div className="text-[13px] font-mono font-semibold text-emerald-700 dark:text-emerald-400 mb-2">
                    {trend.horizon}
                  </div>
                  <h3 className="text-[16px] font-bold text-slate-950 dark:text-white leading-snug mb-2">
                    {trend.title}
                  </h3>
                  <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-7">
                    {trend.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* ========== 09. 相关知识与前置关联 ========== */}
          <section id="sec-related" className="scroll-mt-36">
            <SectionHeader number="09" title="相关知识与前置关联" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {article.related.map((rel) => {
                const target = rel.targetId ? getArticleById(rel.targetId) : undefined;
                return (
                  <button
                    key={rel.title}
                    type="button"
                    onClick={() => target && onSelectArticle(target.id)}
                    disabled={!target}
                    className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5 hover:border-sky-400 dark:hover:border-sky-600 transition-colors cursor-pointer disabled:cursor-default"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2 text-[13px]">
                      <span className="font-semibold text-sky-700 dark:text-sky-400">
                        {rel.relation}
                      </span>
                      {target && (
                        <span className="text-slate-400 dark:text-slate-500">
                          领域 {target.domainNumber} · 跳转阅读
                        </span>
                      )}
                    </div>
                    <h3 className="text-[16px] font-bold text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400 mb-1.5 flex items-center gap-1.5">
                      <span>{rel.title}</span>
                      {target && (
                        <ArrowRight
                          size={15}
                          className="transition-transform group-hover:translate-x-0.5 shrink-0"
                        />
                      )}
                    </h3>
                    <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-7">
                      {rel.reason}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ========== 10. 核心名词解释（双列词条卡片） ========== */}
          <section id="sec-glossary" className="scroll-mt-36">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-[22px] sm:text-[24px] font-bold text-slate-950 dark:text-white flex items-baseline gap-2.5">
                <span className="font-mono text-[15px] font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  10
                </span>
                <span>核心名词解释（Glossary）</span>
              </h2>
              <input
                type="text"
                value={glossaryFilter}
                onChange={(e) => setGlossaryFilter(e.target.value)}
                placeholder="筛选本篇术语..."
                className="h-9.5 w-full sm:w-52 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[14px] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredGlossary.map((g) => (
                <div
                  key={g.term}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5"
                >
                  <div className="flex flex-wrap items-baseline gap-2 mb-2">
                    <span className="font-mono text-[15.5px] font-bold text-slate-950 dark:text-white">
                      {g.term}
                    </span>
                    {g.fullName && (
                      <span className="text-[13px] text-slate-500 dark:text-slate-400">
                        {g.fullName}
                      </span>
                    )}
                  </div>
                  <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-7">
                    {g.definition}
                  </p>
                </div>
              ))}
            </div>
            {filteredGlossary.length === 0 && (
              <p className="text-[15px] text-slate-500 dark:text-slate-400 py-8 text-center">
                未找到包含「{glossaryFilter}」的词条。
              </p>
            )}
          </section>

          {/* ========== 11. 生产常见问题解答（手风琴 FAQ） ========== */}
          <section id="sec-faq" className="scroll-mt-36">
            <SectionHeader number="11" title="生产常见问题解答（FAQ）" />
            <div className="space-y-3.5">
              {article.faq.map((faq, idx) => {
                const isOpen = openFaqIndices.has(idx);
                return (
                  <div
                    key={faq.question}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4.5 text-left flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer"
                    >
                      <div>
                        <h3 className="text-[16px] font-bold text-slate-950 dark:text-white leading-snug">
                          Q{idx + 1}. {faq.question}
                        </h3>
                        <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1.5">
                          典型现象：{faq.symptom}
                        </p>
                      </div>
                      <ChevronDown
                        size={20}
                        className={`text-slate-400 shrink-0 mt-0.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-sky-600 dark:text-sky-400' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-6 pb-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-4">
                        <p className="text-[15.5px] text-slate-700 dark:text-slate-300 leading-8">
                          <strong className="font-semibold text-slate-950 dark:text-white mr-1">
                            根因剖析：
                          </strong>
                          {faq.answer}
                        </p>
                        <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-4.5 border border-slate-200/80 dark:border-slate-800">
                          <div className="text-[14px] font-bold text-slate-900 dark:text-slate-100 mb-2.5">
                            线上排查与解决步骤
                          </div>
                          <ol className="list-decimal list-inside space-y-2 text-[14.5px] text-slate-700 dark:text-slate-300 leading-7">
                            {faq.steps.map((step, sIdx) => (
                              <li key={sIdx}>{step}</li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ========== 12. 资深 SRE 高频面试题（可展开参考答案） ========== */}
          <section id="sec-interviews" className="scroll-mt-36">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6 pb-3 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-[22px] sm:text-[24px] font-bold text-slate-950 dark:text-white flex items-baseline gap-2.5">
                <span className="font-mono text-[15px] font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
                  12
                </span>
                <span>资深 SRE 高频面试题（{article.interviews.length} 题）</span>
              </h2>
              <button
                type="button"
                onClick={toggleAllInterviews}
                className="text-[14px] font-semibold text-sky-700 dark:text-sky-400 hover:underline underline-offset-4 cursor-pointer"
              >
                {allInterviewsExpanded ? '全部收起答案' : '全部展开答案'}
              </button>
            </div>

            <div className="space-y-3.5">
              {article.interviews.map((q, idx) => {
                const isOpen = openInterviewIds.has(q.id);
                const levelColor =
                  q.level === '架构专家'
                    ? 'text-violet-700 dark:text-violet-400'
                    : q.level === '资深进阶'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-emerald-700 dark:text-emerald-400';

                return (
                  <div
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleInterview(q.id)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-4.5 text-left flex items-start justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[13px] mb-1.5">
                          <span className="font-mono font-bold text-slate-500 dark:text-slate-400 tabular-nums">
                            #{String(idx + 1).padStart(2, '0')}
                          </span>
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            ·
                          </span>
                          <span className={`font-semibold ${levelColor}`}>{q.level}</span>
                        </div>
                        <h3 className="text-[16px] font-bold text-slate-950 dark:text-white leading-snug">
                          {q.question}
                        </h3>
                      </div>
                      <span className="text-[13.5px] font-semibold text-sky-700 dark:text-sky-400 whitespace-nowrap shrink-0 mt-1">
                        {isOpen ? '收起' : '查看答案'}
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-6 pb-6 pt-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/35 space-y-3.5">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            采分关键词：
                          </span>
                          {q.keyPoints.map((kp, kIdx) => (
                            <span key={kp} className="inline-flex items-center gap-2">
                              {kIdx > 0 && <span aria-hidden="true">/</span>}
                              <span className="font-mono text-slate-800 dark:text-slate-200">
                                {kp}
                              </span>
                            </span>
                          ))}
                        </div>
                        <p className="text-[15.5px] text-slate-700 dark:text-slate-300 leading-8">
                          {q.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* ========== 文末上一篇 / 下一篇连续阅读导航 ========== */}
          <section className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prevArticle ? (
                <button
                  type="button"
                  onClick={() => onSelectArticle(prevArticle.id)}
                  className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5 hover:border-sky-400 dark:hover:border-sky-500 transition-colors cursor-pointer"
                >
                  <div className="text-[13px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1.5">
                    <ArrowLeft
                      size={14}
                      className="transition-transform group-hover:-translate-x-0.5"
                    />
                    <span>上一领域（{prevArticle.domainNumber}）</span>
                  </div>
                  <div className="text-[16px] font-bold text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400">
                    {prevArticle.title}
                  </div>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextArticle && (
                <button
                  type="button"
                  onClick={() => onSelectArticle(nextArticle.id)}
                  className="group text-left sm:text-right rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11161D] p-5 hover:border-sky-400 dark:hover:border-sky-500 transition-colors cursor-pointer"
                >
                  <div className="text-[13px] text-slate-500 dark:text-slate-400 flex items-center sm:justify-end gap-1.5 mb-1.5">
                    <span>下一领域（{nextArticle.domainNumber}）</span>
                    <ArrowRight
                      size={14}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </div>
                  <div className="text-[16px] font-bold text-slate-950 dark:text-white group-hover:text-sky-700 dark:group-hover:text-sky-400">
                    {nextArticle.title}
                  </div>
                </button>
              )}
            </div>

            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={onGoHome}
                className="h-11 px-5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-[14.5px] font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Home size={16} />
                <span>返回 {KNOWLEDGE_DATA.length} 大领域全景首页</span>
              </button>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}

/** 正文章节统一标题组件 */
function SectionHeader({ number, title }: { number: string; title: string }) {
  return (
    <h2 className="text-[22px] sm:text-[24px] font-bold text-slate-950 dark:text-white flex items-baseline gap-2.5 mb-6 pb-3 border-b border-slate-200 dark:border-slate-800">
      <span className="font-mono text-[15px] font-semibold text-sky-600 dark:text-sky-400 tabular-nums">
        {number}
      </span>
      <span>{title}</span>
    </h2>
  );
}

// ==================== 404 路由兜底视图 ====================

function NotFoundView({ onGoHome }: { onGoHome: () => void }) {
  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-2xl font-bold text-slate-950 dark:text-white mb-2.5">
        未找到对应的知识页面
      </h1>
      <p className="text-[15px] text-slate-500 dark:text-slate-400 mb-6">
        链接可能已变更或该词条尚未创建。
      </p>
      <button
        type="button"
        onClick={onGoHome}
        className="h-11 px-5 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-[15px] font-medium cursor-pointer"
      >
        返回知识百科首页
      </button>
    </main>
  );
}
