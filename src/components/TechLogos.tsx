/**
 * 主流云平台、云原生组件与 SRE 高频工具的内联 SVG 品牌 Logo 库
 *
 * 设计说明：
 * - 全部采用本地内联矢量 SVG，避免外部 CDN 图片在离线或受限环境下加载失败。
 * - 所有 Logo 均针对 24~32px 方形容器优化几何比例，并兼容浅色 / 深色双主题辨识度。
 * - 扩展新工具时，只需在 LogoId 联合类型与 LOGO_MAP 中补充一条 SVG 渲染项即可。
 */

import type { ReactNode } from 'react';

export type LogoId =
  // 云平台
  | 'aws'
  | 'gcp'
  | 'azure'
  | 'aliyun'
  | 'tencent'
  | 'huawei'
  | 'volcengine'
  | 'cloudflare'
  // 系统、容器与编排
  | 'linux'
  | 'docker'
  | 'kubernetes'
  | 'containerd'
  | 'helm'
  | 'harbor'
  // IaC 与 CI/CD
  | 'terraform'
  | 'ansible'
  | 'argocd'
  | 'git'
  | 'gitlab'
  | 'github'
  | 'jenkins'
  // 网络与服务网格
  | 'nginx'
  | 'envoy'
  | 'cilium'
  | 'istio'
  // 可观测性与告警
  | 'prometheus'
  | 'grafana'
  | 'otel'
  | 'loki'
  | 'elk'
  | 'jaeger'
  // 数据库与中间件
  | 'mysql'
  | 'postgres'
  | 'redis'
  | 'kafka'
  | 'clickhouse'
  | 'etcd'
  // 语言与脚本
  | 'python'
  | 'go'
  | 'java'
  | 'bash'
  // 安全与 AI 算力
  | 'vault'
  | 'trivy'
  | 'falco'
  | 'nvidia'
  | 'vllm'
  | 'ray';

interface LogoSpec {
  /** 浅色/深色统一的微底色类名，提升单色或亮色标志的辨识度 */
  bg: string;
  render: () => ReactNode;
}

const LOGO_MAP: Record<LogoId, LogoSpec> = {
  // ==================== 云平台 ====================
  aws: {
    bg: 'bg-[#232F3E] text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <text
          x="16"
          y="16.5"
          textAnchor="middle"
          fontSize="10.2"
          fontWeight="800"
          fill="#FFFFFF"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-0.4"
        >
          aws
        </text>
        <path
          d="M6.5 21.2c5.3 3.9 13.7 3.9 18.8 0.3"
          fill="none"
          stroke="#FF9900"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M23.5 19.8l2.6 0.6-0.8 2.6"
          fill="none"
          stroke="#FF9900"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  gcp: {
    bg: 'bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M20.6 11.4l2.9-2.9a9.2 9.2 0 0 0-12.7 1.3A8 8 0 0 0 8.5 14l4.1 1.4a4.7 4.7 0 0 1 8-4z"
          fill="#EA4335"
        />
        <path
          d="M23.5 8.5l-2.9 2.9a4.7 4.7 0 0 1 1.2 4.1h3.5a3.7 3.7 0 0 1-.8 7.3v4a7.7 7.7 0 0 0 .9-15.3 9.2 9.2 0 0 0-1.9-3z"
          fill="#4285F4"
        />
        <path
          d="M9.6 26.8h14.9v-4H9.6a3.4 3.4 0 0 1-1.3-.3l-2.8 2.8a7.4 7.4 0 0 0 4.1 1.5z"
          fill="#34A853"
        />
        <path
          d="M9.6 13.7A7.4 7.4 0 0 0 5.5 25.3l2.8-2.8a3.4 3.4 0 0 1 1.3-6.5l3-.6L8.5 14a7.4 7.4 0 0 0 1.1-.3z"
          fill="#FBBC05"
        />
      </svg>
    ),
  },
  azure: {
    bg: 'bg-sky-50 dark:bg-sky-950/60 border border-sky-200/70 dark:border-sky-800/60',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M12.6 6.5h6.2l-6.4 18.8H5.8L12.6 6.5z" fill="#0089D6" />
        <path d="M19.3 6.5h-4.7l5.7 16.5-8.9 2.3H26.2L19.3 6.5z" fill="#005BA1" />
        <path d="M18.8 17.5l-4.5-6.2-2.7 7.9 7.2-1.7z" fill="#32B8F4" opacity="0.9" />
      </svg>
    ),
  },
  aliyun: {
    bg: 'bg-[#FF6A00]/10 dark:bg-[#FF6A00]/20 border border-[#FF6A00]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M11.2 9.5H7.6c-1.4 0-2.6 1.2-2.6 2.6v7.8c0 1.4 1.2 2.6 2.6 2.6h3.6l1.8-2.4H7.9v-8.2h5.1l-1.8-2.4zM20.8 9.5h3.6c1.4 0 2.6 1.2 2.6 2.6v7.8c0 1.4-1.2 2.6-2.6 2.6h-3.6L19 20.1h5.1v-8.2H19l1.8-2.4z"
          fill="#FF6A00"
        />
        <rect x="11.5" y="14.7" width="9" height="2.6" rx="1.2" fill="#FF6A00" />
      </svg>
    ),
  },
  tencent: {
    bg: 'bg-[#0052D9]/10 dark:bg-[#0052D9]/25 border border-[#0052D9]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M16.2 7.5c3.9 0 7.1 2.7 7.9 6.3 2.7.5 4.7 2.8 4.7 5.6 0 3.2-2.6 5.6-5.8 5.6H9.6c-3.5 0-6.4-2.8-6.4-6.2 0-3.1 2.3-5.7 5.4-6.1 1.2-3.1 4.1-5.2 7.6-5.2z"
          fill="#00A4FF"
        />
        <path
          d="M10.4 22.2h12.2c2 0 3.5-1.4 3.5-3.3 0-1.6-1.1-3-2.7-3.3l-1.4-.3-.3-1.4c-.5-2.2-2.4-3.8-4.7-3.8-1.9 0-3.6 1.1-4.3 2.8l-.6 1.3-1.4.2c-1.8.2-3.2 1.7-3.2 3.6 0 2.3 1.2 4.2 2.9 4.2z"
          fill="#0052D9"
        />
      </svg>
    ),
  },
  huawei: {
    bg: 'bg-[#CF0A2C]/10 dark:bg-[#CF0A2C]/22 border border-[#CF0A2C]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M16 20.8c-1.7-3.3-2.3-6.7-.9-10.3.3-.8.9-1.5.9-1.5s.6.7.9 1.5c1.4 3.6.8 7-.9 10.3z" fill="#CF0A2C" />
        <path d="M14.7 21.1c-3.2-1.8-5.4-4.7-5.8-8.3-.1-.8 0-1.6 0-1.6s1 .3 1.8.9c2.7 2.2 4.2 5.4 4 9z" fill="#E61C2E" />
        <path d="M17.3 21.1c-.2-3.6 1.3-6.8 4-9 .8-.6 1.8-.9 1.8-.9s.1.8 0 1.6c-.4 3.6-2.6 6.5-5.8 8.3z" fill="#E61C2E" />
        <path d="M13.5 22.3c-3.4.3-6.8-1-8.8-3.8-.5-.7-.8-1.4-.8-1.4s1-.2 1.9 0c3.3.8 6.1 2.6 7.7 5.2z" fill="#A8071A" />
        <path d="M18.5 22.3c1.6-2.6 4.4-4.4 7.7-5.2.9-.2 1.9 0 1.9 0s-.3.7-.8 1.4c-2 2.8-5.4 4.1-8.8 3.8z" fill="#A8071A" />
      </svg>
    ),
  },
  volcengine: {
    bg: 'bg-[#1664FF]/10 dark:bg-[#1664FF]/25 border border-[#1664FF]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M11.6 7.5L5.2 24h5.1l3.8-10.3L11.6 7.5z" fill="#1664FF" />
        <path d="M16 14.5L12.5 24h5.6l3.4-9.5H16z" fill="#00C4FF" />
        <path d="M20.4 7.5l6.4 16.5h-5.1l-3.9-10.3 2.6-6.2z" fill="#3B82F6" />
      </svg>
    ),
  },
  cloudflare: {
    bg: 'bg-[#F38020]/10 dark:bg-[#F38020]/20 border border-[#F38020]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M21.9 22.3H8.7c-2.4 0-4.2-1.8-4.2-4 0-1.9 1.4-3.6 3.3-3.9.9-3 3.7-5.1 7-5.1 3.7 0 6.8 2.8 7.2 6.4h.4c2.1 0 3.7 1.5 3.7 3.3 0 1.9-1.7 3.3-4.2 3.3z"
          fill="#F38020"
        />
        <path
          d="M23.8 14.7c-.2 0-.5 0-.7.1a4.7 4.7 0 0 1 1.6 3.6v.1h2.2c1.1 0 2-.8 2-1.9s-.9-1.9-2-1.9h-3.1z"
          fill="#FAAE40"
        />
      </svg>
    ),
  },

  // ==================== OS、容器与编排 ====================
  linux: {
    bg: 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <ellipse cx="16" cy="18.2" rx="7.2" ry="8.2" fill="#1E293B" />
        <ellipse cx="16" cy="19.3" rx="4.7" ry="6" fill="#F8FAFC" />
        <circle cx="16" cy="9.6" r="4.6" fill="#1E293B" />
        <circle cx="14.2" cy="9" r="1.1" fill="#F8FAFC" />
        <circle cx="17.8" cy="9" r="1.1" fill="#F8FAFC" />
        <circle cx="14.4" cy="9.1" r="0.55" fill="#0F172A" />
        <circle cx="17.6" cy="9.1" r="0.55" fill="#0F172A" />
        <path d="M13.6 11.4c1.6 1.2 3.2 1.2 4.8 0-.8 1.5-4 1.5-4.8 0z" fill="#F59E0B" />
        <ellipse cx="12.2" cy="25.6" rx="2.9" ry="1.6" fill="#F59E0B" />
        <ellipse cx="19.8" cy="25.6" rx="2.9" ry="1.6" fill="#F59E0B" />
      </svg>
    ),
  },
  docker: {
    bg: 'bg-[#2496ED]/10 dark:bg-[#2496ED]/20 border border-[#2496ED]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <rect x="7" y="13.2" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <rect x="10.7" y="13.2" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <rect x="14.4" y="13.2" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <rect x="18.1" y="13.2" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <rect x="10.7" y="9.9" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <rect x="14.4" y="9.9" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <rect x="14.4" y="6.6" width="3.1" height="2.7" rx="0.4" fill="#2496ED" />
        <path
          d="M4.5 16.9h19c1.2-.2 2.4-.9 2.9-2.1 1.3.3 2.3 1.1 2.4 2.1-.6 1.2-1.8 1.9-3.1 2.1-1.3 3.7-5 6.4-10.3 6.4-6.3 0-10.9-3.4-10.9-8.5z"
          fill="#1D84D6"
        />
        <circle cx="9.2" cy="20.4" r="0.9" fill="#FFFFFF" />
      </svg>
    ),
  },
  kubernetes: {
    bg: 'bg-[#326CE5] text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="16" r="6.4" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="16" cy="16" r="2.2" fill="#FFFFFF" />
        {[0, 51.4, 102.8, 154.2, 205.7, 257.1, 308.5].map((deg) => (
          <line
            key={deg}
            x1="16"
            y1="16"
            x2="16"
            y2="5.7"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
            transform={`rotate(${deg} 16 16)`}
          />
        ))}
      </svg>
    ),
  },
  containerd: {
    bg: 'bg-slate-900 dark:bg-slate-800 text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <rect x="7" y="5.5" width="18" height="21" rx="2" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
        <path d="M18.2 12.2h-4.6a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4.6v-8z" fill="#38BDF8" />
        <rect x="16.2" y="9.5" width="2.2" height="10.7" fill="#FFFFFF" />
      </svg>
    ),
  },
  helm: {
    bg: 'bg-[#0F1689] text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="#FFFFFF" strokeWidth="2.1" />
        <circle cx="16" cy="16" r="2.3" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="16"
            y1="13.7"
            x2="16"
            y2="5.4"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinecap="round"
            transform={`rotate(${deg} 16 16)`}
          />
        ))}
      </svg>
    ),
  },
  harbor: {
    bg: 'bg-[#60B932]/12 dark:bg-[#60B932]/22 border border-[#60B932]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M13 6h6l2 14H11L13 6z" fill="#4495D1" />
        <path d="M12 11h8v3h-8v-3zm-.5 5h9v3h-9v-3z" fill="#60B932" />
        <path d="M6 23c3-2 7-2 10 0s7 2 10 0v2.5c-3 2-7 2-10 0s-7-2-10 0V23z" fill="#1E4E79" />
      </svg>
    ),
  },

  // ==================== IaC 与 CI/CD ====================
  terraform: {
    bg: 'bg-[#7B42BC]/12 dark:bg-[#7B42BC]/25 border border-[#7B42BC]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="7,6 13,9.5 13,16.5 7,13" fill="#7B42BC" />
        <polygon points="14,10 20,13.5 20,20.5 14,17" fill="#7B42BC" />
        <polygon points="14,18.2 20,21.7 20,27.2 14,23.7" fill="#7B42BC" />
        <polygon points="21,13.5 26.2,10.5 26.2,17.5 21,20.5" fill="#4040B2" />
      </svg>
    ),
  },
  ansible: {
    bg: 'bg-[#EE0000] text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="16" r="10.2" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
        <path
          d="M16.1 8.8l5.8 14-2.4-.7-3.4-8.5-4.3 9.2-2.2-.9 6.5-13.1z"
          fill="#FFFFFF"
        />
        <path d="M13.6 16.5l4.9 3.6" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  argocd: {
    bg: 'bg-[#EF7B4D]/12 dark:bg-[#EF7B4D]/25 border border-[#EF7B4D]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="16" r="9" fill="#EF7B4D" />
        <path d="M11 16.5a5 5 0 0 1 10 0v3.5H11v-3.5z" fill="#FFFFFF" />
        <circle cx="14" cy="15.5" r="1.3" fill="#0F172A" />
        <circle cx="18" cy="15.5" r="1.3" fill="#0F172A" />
        <path d="M12.5 20.5l-1 4.5M19.5 20.5l1 4.5M16 20.5v5" stroke="#D94B2B" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  git: {
    bg: 'bg-[#F05032]/12 dark:bg-[#F05032]/22 border border-[#F05032]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <rect
          x="7.4"
          y="7.4"
          width="17.2"
          height="17.2"
          rx="3"
          transform="rotate(45 16 16)"
          fill="#F05032"
        />
        <line x1="12.5" y1="10.2" x2="18.6" y2="16.3" stroke="#FFFFFF" strokeWidth="1.8" />
        <line x1="15.6" y1="13.4" x2="15.6" y2="20.4" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="15.6" cy="13.2" r="1.8" fill="#FFFFFF" />
        <circle cx="19.3" cy="16.7" r="1.8" fill="#FFFFFF" />
        <circle cx="15.6" cy="20.6" r="1.8" fill="#FFFFFF" />
      </svg>
    ),
  },
  gitlab: {
    bg: 'bg-[#FC6D26]/10 dark:bg-[#FC6D26]/22 border border-[#FC6D26]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="16,25.5 6,18 9.2,7.5 13,17.2 19,17.2 22.8,7.5 26,18" fill="#E24329" />
        <polygon points="16,25.5 13,17.2 19,17.2" fill="#FC6D26" />
        <polygon points="16,25.5 6,18 11,17.2" fill="#FCA326" />
        <polygon points="16,25.5 26,18 21,17.2" fill="#FCA326" />
      </svg>
    ),
  },
  github: {
    bg: 'bg-slate-900 dark:bg-slate-800 text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M16 6.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.9c-2.7.6-3.3-1.2-3.3-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-1.9 1-2.6-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.5 1 2.6 0 3.8-2.3 4.6-4.5 4.9.4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A9.8 9.8 0 0 0 16 6.2z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  jenkins: {
    bg: 'bg-[#D24939]/12 dark:bg-[#D24939]/25 border border-[#D24939]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="14" r="7.2" fill="#F0D6B7" stroke="#335061" strokeWidth="1.3" />
        <path d="M10.5 25c0-3.2 2.4-5.2 5.5-5.2s5.5 2 5.5 5.2H10.5z" fill="#335061" />
        <path d="M14.2 20.4l1.8 2 1.8-2-1.8 5.2-1.8-5.2z" fill="#FFFFFF" />
        <path d="M14 21.6l2-1 2 1-2 1-2-1z" fill="#D24939" />
        <circle cx="13.8" cy="13.4" r="0.9" fill="#335061" />
        <circle cx="18.2" cy="13.4" r="0.9" fill="#335061" />
      </svg>
    ),
  },

  // ==================== 网络与服务网格 ====================
  nginx: {
    bg: 'bg-[#009639]/12 dark:bg-[#009639]/25 border border-[#009639]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="16,5 25.5,10.5 25.5,21.5 16,27 6.5,21.5 6.5,10.5" fill="#009639" />
        <path
          d="M11.6 21V11h2.1l4.8 6.4V11h2v10h-2l-4.9-6.6V21h-2z"
          fill="#FFFFFF"
        />
      </svg>
    ),
  },
  envoy: {
    bg: 'bg-[#AC6199]/12 dark:bg-[#AC6199]/25 border border-[#AC6199]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="16,5.5 25.5,11 25.5,21 16,26.5 6.5,21 6.5,11" fill="#AC6199" />
        <polygon points="16,10 21,12.8 21,19.2 16,22 11,19.2 11,12.8" fill="#FFFFFF" opacity="0.92" />
        <circle cx="16" cy="16" r="2.6" fill="#AC6199" />
      </svg>
    ),
  },
  cilium: {
    bg: 'bg-[#F8C517]/15 dark:bg-[#F8C517]/22 border border-[#F8C517]/35',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="16,6 21,9 21,14.5 16,17.5 11,14.5 11,9" fill="#6B9E36" />
        <polygon points="10.2,15.8 15,18.6 15,24 10.2,26.8 5.4,24 5.4,18.6" fill="#F8C517" />
        <polygon points="21.8,15.8 26.6,18.6 26.6,24 21.8,26.8 17,24 17,18.6" fill="#E67E22" />
      </svg>
    ),
  },
  istio: {
    bg: 'bg-[#466BB0] text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="15.2,6 15.2,20.8 8.5,22" fill="#FFFFFF" opacity="0.88" />
        <polygon points="16.8,9 23.5,20.8 16.8,20.8" fill="#FFFFFF" />
        <polygon points="8,23.2 24,23.2 20.5,26 11.5,26" fill="#FFFFFF" />
      </svg>
    ),
  },

  // ==================== 可观测性 ====================
  prometheus: {
    bg: 'bg-[#E6522C]/12 dark:bg-[#E6522C]/22 border border-[#E6522C]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="16" r="10.2" fill="#E6522C" />
        <path
          d="M16 8.2c1.2 2.4 3.4 3.2 3.2 6.5-.1 1.6-1 3.1-3.2 3.1s-3.1-1.5-3.2-3.1c-.2-3.3 2-4.1 3.2-6.5z"
          fill="#FFFFFF"
        />
        <rect x="10.5" y="19.6" width="11" height="2" rx="0.8" fill="#FFFFFF" />
        <path d="M12.6 22.8h6.8c-.4 1.6-1.7 2.4-3.4 2.4s-3-.8-3.4-2.4z" fill="#FFFFFF" />
      </svg>
    ),
  },
  grafana: {
    bg: 'bg-[#F46800]/12 dark:bg-[#F46800]/22 border border-[#F46800]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M16 6.5c5.2 0 9.4 4 9.5 9.1 0 4.5-3.1 8-7.4 8.6-3.7.5-7.2-1.8-7.7-5.3-.5-3 1.4-5.9 4.2-6.3 2.4-.3 4.6 1.2 4.9 3.4.2 1.6-.8 3.2-2.4 3.4-1.3.2-2.5-.7-2.6-1.9"
          fill="none"
          stroke="#F46800"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  otel: {
    bg: 'bg-[#425CC7]/12 dark:bg-[#425CC7]/25 border border-[#425CC7]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="10.5" cy="21" r="3.4" fill="none" stroke="#F5A800" strokeWidth="2.3" />
        <circle cx="20.6" cy="11.2" r="4.1" fill="#425CC7" />
        <line x1="13" y1="18.6" x2="17.8" y2="14" stroke="#425CC7" strokeWidth="2.2" />
        <circle cx="22.8" cy="22.3" r="2.2" fill="#F5A800" />
        <line x1="21.5" y1="15.1" x2="22.4" y2="20.2" stroke="#F5A800" strokeWidth="1.9" />
      </svg>
    ),
  },
  loki: {
    bg: 'bg-[#F46800]/10 dark:bg-[#F46800]/20 border border-[#F46800]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <rect x="7" y="10" width="4" height="14" rx="1" fill="#F46800" />
        <rect x="13" y="14" width="4" height="10" rx="1" fill="#F99F1B" />
        <rect x="19" y="7" width="4" height="17" rx="1" fill="#F46800" />
        <rect x="7" y="25.5" width="18" height="2" rx="1" fill="#F99F1B" />
      </svg>
    ),
  },
  elk: {
    bg: 'bg-[#005571]/12 dark:bg-[#00BFB3]/20 border border-[#005571]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="16" cy="16" r="9.5" fill="#00BFB3" opacity="0.22" />
        <path d="M9.5 13h11.5a4 4 0 0 0-8-4H10a2.5 2.5 0 0 0-.5 4z" fill="#F0B400" />
        <rect x="8.5" y="14.5" width="15" height="3.2" rx="1.6" fill="#00BFB3" />
        <path d="M9.5 19.2h12.5a3.5 3.5 0 0 1-3.5 3.5H12a2.5 2.5 0 0 1-2.5-3.5z" fill="#0077CC" />
      </svg>
    ),
  },
  jaeger: {
    bg: 'bg-[#60D0E4]/15 dark:bg-[#60D0E4]/22 border border-[#60D0E4]/35',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="11" cy="11" r="2.6" fill="#0E88A8" />
        <circle cx="21" cy="11" r="2.6" fill="#60D0E4" />
        <circle cx="16" cy="21" r="3" fill="#0E88A8" />
        <line x1="13" y1="12.5" x2="15" y2="18.3" stroke="#0E88A8" strokeWidth="1.9" />
        <line x1="19" y1="12.5" x2="17" y2="18.3" stroke="#60D0E4" strokeWidth="1.9" />
        <line x1="13.6" y1="11" x2="18.4" y2="11" stroke="#0E88A8" strokeWidth="1.7" />
      </svg>
    ),
  },

  // ==================== 数据库与中间件 ====================
  mysql: {
    bg: 'bg-[#00758F]/12 dark:bg-[#00758F]/25 border border-[#00758F]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M7 22c3-7 8-12 16-13-1 3-3 5-5 6 2 1 5 2 7 5-4-1-6 0-8 2-2-2-4-2-6-1 1-2 1-3-.5-3.5-1.5 1-2.5 2.5-3.5 4.5z"
          fill="#00758F"
        />
        <circle cx="18.5" cy="13" r="0.9" fill="#F29111" />
        <path d="M6.5 24.5h19" stroke="#F29111" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  postgres: {
    bg: 'bg-[#336791]/12 dark:bg-[#336791]/25 border border-[#336791]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M16 7.5c-4.8 0-8.2 3-8.2 7.2 0 2.8 1.5 5 3.6 6v4.1c0 .9.8 1.7 1.7 1.7h.8c.9 0 1.6-.7 1.7-1.6l.4-4.2c1.2.1 2.5-.1 3.7-.6.8 1.6 1.5 3.4 1.5 5.4h2.5c0-3.2-1.1-5.8-2.3-7.6 1.7-1.5 2.8-3.6 2.8-6 0-2.6-1.8-4.4-4.5-4.4-1.3 0-2.6.5-3.7 0z"
          fill="#336791"
        />
        <circle cx="13.5" cy="14" r="1" fill="#FFFFFF" />
        <circle cx="18.7" cy="14" r="1" fill="#FFFFFF" />
      </svg>
    ),
  },
  redis: {
    bg: 'bg-[#DC382D]/10 dark:bg-[#DC382D]/22 border border-[#DC382D]/28',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="16,20.5 6,16.5 16,12.5 26,16.5" fill="#A41E11" />
        <polygon points="16,16.5 6,12.5 16,8.5 26,12.5" fill="#DC382D" />
        <polygon points="16,24 6,20 9.5,18.6 16,21.2 22.5,18.6 26,20" fill="#D82C20" />
        <circle cx="16" cy="12" r="1.2" fill="#FFFFFF" />
        <polygon points="11.5,12.4 13,11.6 14,12.9" fill="#FFFFFF" />
      </svg>
    ),
  },
  kafka: {
    bg: 'bg-slate-900 dark:bg-slate-800 text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <line x1="12.5" y1="9" x2="12.5" y2="23" stroke="#FFFFFF" strokeWidth="1.9" />
        <line x1="14" y1="14" x2="20" y2="10.2" stroke="#FFFFFF" strokeWidth="1.8" />
        <line x1="14" y1="16" x2="20.4" y2="16" stroke="#FFFFFF" strokeWidth="1.8" />
        <line x1="14" y1="18" x2="20" y2="21.8" stroke="#FFFFFF" strokeWidth="1.8" />
        <circle cx="12.5" cy="8.5" r="2.1" fill="#FFFFFF" />
        <circle cx="12.5" cy="16" r="2.8" fill="#FFFFFF" />
        <circle cx="12.5" cy="23.5" r="2.1" fill="#FFFFFF" />
        <circle cx="21.5" cy="9.5" r="2.1" fill="#FFFFFF" />
        <circle cx="21.8" cy="16" r="2.1" fill="#FFFFFF" />
        <circle cx="21.5" cy="22.5" r="2.1" fill="#FFFFFF" />
      </svg>
    ),
  },
  clickhouse: {
    bg: 'bg-[#FFCC01]/18 dark:bg-[#FFCC01]/22 border border-[#FFCC01]/40',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <rect x="6" y="7" width="3.2" height="18" fill="#FFCC01" />
        <rect x="6" y="21.8" width="3.2" height="3.2" fill="#E63946" />
        <rect x="11" y="7" width="3.2" height="18" fill="#FFCC01" />
        <rect x="16" y="7" width="3.2" height="18" fill="#FFCC01" />
        <rect x="21" y="7" width="3.2" height="18" fill="#FFCC01" />
        <rect x="25.8" y="13.2" width="2.4" height="5.6" fill="#FFCC01" />
      </svg>
    ),
  },
  etcd: {
    bg: 'bg-[#419EDA]/12 dark:bg-[#419EDA]/25 border border-[#419EDA]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="16,5.5 25,10.7 25,21.3 16,26.5 7,21.3 7,10.7" fill="none" stroke="#419EDA" strokeWidth="2.2" />
        <circle cx="16" cy="12" r="2" fill="#419EDA" />
        <circle cx="11.8" cy="19.3" r="2" fill="#419EDA" />
        <circle cx="20.2" cy="19.3" r="2" fill="#419EDA" />
        <line x1="16" y1="12" x2="11.8" y2="19.3" stroke="#419EDA" strokeWidth="1.6" />
        <line x1="16" y1="12" x2="20.2" y2="19.3" stroke="#419EDA" strokeWidth="1.6" />
        <line x1="11.8" y1="19.3" x2="20.2" y2="19.3" stroke="#419EDA" strokeWidth="1.6" />
      </svg>
    ),
  },

  // ==================== 语言与脚本 ====================
  python: {
    bg: 'bg-[#3776AB]/10 dark:bg-[#3776AB]/22 border border-[#3776AB]/28',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M15.8 6c-4 0-3.8 1.8-3.8 1.8v2.4h4v1h-5.6S7.5 11 7.5 15s2.5 4 2.5 4h1.6v-2s-.1-2.5 2.5-2.5h4.2s2.4 0 2.4-2.4V8.4S21 6 15.8 6zm-2.3 1.5a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"
          fill="#3776AB"
        />
        <path
          d="M16.2 26c4 0 3.8-1.8 3.8-1.8v-2.4h-4v-1h5.6s2.9.2 2.9-3.8-2.5-4-2.5-4h-1.6v2s.1 2.5-2.5 2.5h-4.2s-2.4 0-2.4 2.4v3.7S11 26 16.2 26zm2.3-1.5a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z"
          fill="#FFD43B"
        />
      </svg>
    ),
  },
  go: {
    bg: 'bg-[#00ADD8]/12 dark:bg-[#00ADD8]/24 border border-[#00ADD8]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <text
          x="16"
          y="20.5"
          textAnchor="middle"
          fontSize="13.5"
          fontWeight="800"
          fontStyle="italic"
          fill="#00ADD8"
          fontFamily="Plus Jakarta Sans, sans-serif"
          letterSpacing="-0.8"
        >
          GO
        </text>
      </svg>
    ),
  },
  java: {
    bg: 'bg-[#ED8B00]/10 dark:bg-[#ED8B00]/22 border border-[#ED8B00]/28',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M13 13c-.8-1.8 1.6-2.8 1.4-5.2 2 1.6.6 3.5.3 5.2" fill="none" stroke="#EA2D2E" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M17.5 13c-.6-1.5 1.4-2.2 1.2-4 1.6 1.2.4 2.6.2 4" fill="none" stroke="#EA2D2E" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M9.5 16h11v4a4.5 4.5 0 0 1-4.5 4.5H14A4.5 4.5 0 0 1 9.5 20v-4z" fill="#5382A1" />
        <path d="M20.5 17.2h1.6a2 2 0 0 1 0 4h-1.6" fill="none" stroke="#5382A1" strokeWidth="1.7" />
        <path d="M8.5 25.5h13.5" stroke="#5382A1" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    ),
  },
  bash: {
    bg: 'bg-[#293138] text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M9 11.5l4.8 4.5L9 20.5" fill="none" stroke="#4EAA25" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="15.5" y1="20.5" x2="22.8" y2="20.5" stroke="#FFFFFF" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
    ),
  },

  // ==================== 安全与 AI 算力 ====================
  vault: {
    bg: 'bg-slate-900 dark:bg-slate-800 text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <polygon points="7.5,7.5 24.5,7.5 16,25.5" fill="#FFEC6E" />
        <circle cx="16" cy="13.5" r="1.4" fill="#0F172A" />
        <circle cx="13" cy="13.5" r="1.1" fill="#0F172A" />
        <circle cx="19" cy="13.5" r="1.1" fill="#0F172A" />
        <circle cx="16" cy="17" r="1.2" fill="#0F172A" />
      </svg>
    ),
  },
  trivy: {
    bg: 'bg-[#1904DA]/10 dark:bg-[#5B7CFF]/25 border border-[#1904DA]/25',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M16 5.8l8.5 3.6v7.4c0 5-3.4 8.6-8.5 10.2-5.1-1.6-8.5-5.2-8.5-10.2V9.4L16 5.8z" fill="#1976D2" />
        <path d="M12.5 16.3l2.4 2.5 4.8-5.1" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  falco: {
    bg: 'bg-[#00AEC7]/12 dark:bg-[#00AEC7]/25 border border-[#00AEC7]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M6.5 18c4-6 10-10 18-10-2.5 3-3.5 6-2 10-4 1-7 4-9 8-1-3-3-6-7-8z" fill="#00AEC7" />
        <circle cx="17.5" cy="13" r="1.3" fill="#FFFFFF" />
      </svg>
    ),
  },
  nvidia: {
    bg: 'bg-[#76B900]/12 dark:bg-[#76B900]/22 border border-[#76B900]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path
          d="M6.5 15.8C8.8 11.4 12.7 9 17.8 9c3.8 0 6.8 2 8.2 4.8-2.3 1-5 1.5-7.8 1.5-2.7 0-4.9-.6-6.2-1.6 1 3.3 3.7 5.7 7.2 5.7 2.2 0 4-.7 5.5-2.1v2.8c-1.8 1.3-3.9 2-6.2 2-5.4 0-9.6-3.1-12-6.3z"
          fill="#76B900"
        />
        <circle cx="17.2" cy="15.2" r="2.1" fill="#76B900" />
      </svg>
    ),
  },
  vllm: {
    bg: 'bg-indigo-600 text-white',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <path d="M7.5 8.5l8 16h2.2L12.5 8.5H7.5z" fill="#38BDF8" />
        <path d="M18.6 8.5l-3.4 9.5 2.5 6.5 6.8-16h-5.9z" fill="#FDE047" />
      </svg>
    ),
  },
  ray: {
    bg: 'bg-[#028CF0]/12 dark:bg-[#028CF0]/25 border border-[#028CF0]/30',
    render: () => (
      <svg viewBox="0 0 32 32" className="w-full h-full" aria-hidden="true">
        <circle cx="10.2" cy="21.2" r="3" fill="#028CF0" />
        <circle cx="21.8" cy="10.8" r="3" fill="#028CF0" />
        <circle cx="10.2" cy="10.8" r="2.4" fill="#38BDF8" />
        <circle cx="21.8" cy="21.2" r="2.4" fill="#38BDF8" />
        <line x1="12.6" y1="19" x2="19.4" y2="13" stroke="#028CF0" strokeWidth="2.1" />
        <line x1="12.2" y1="12.6" x2="19.8" y2="19.4" stroke="#38BDF8" strokeWidth="1.7" />
      </svg>
    ),
  },
};

export interface TechLogoProps {
  id: LogoId;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<TechLogoProps['size']>, string> = {
  xs: 'w-5 h-5 rounded-md p-[2px]',
  sm: 'w-7 h-7 rounded-lg p-[3px]',
  md: 'w-9.5 h-9.5 rounded-xl p-[4px]',
  lg: 'w-11 h-11 rounded-xl p-[5px]',
};

/** 渲染带克制微底色容器的品牌矢量 Logo */
export function TechLogo({ id, size = 'md', label, className = '' }: TechLogoProps) {
  const spec = LOGO_MAP[id];
  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 select-none ${SIZE_CLASSES[size]} ${spec.bg} ${className}`}
      title={label}
      aria-label={label}
    >
      {spec.render()}
    </span>
  );
}
