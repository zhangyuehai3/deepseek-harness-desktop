import { useState, useSyncExternalStore, type ReactElement } from 'react'

export const EASY_RAG_PANEL_ID = 'dsh-easy-rag'
const NS = 'dsh-easy-rag'

const zh = {
  sidebarLabel: '超聚变知识库',
  title: '超聚变知识库 v2.1.6',
  tabTool: '知识库问答',
  tabManual: '使用说明书',
  reload: '刷新',
}

const en = {
  sidebarLabel: 'xFusion KB',
  title: 'xFusion Knowledge Base v2.1.6',
  tabTool: 'KB Q&A',
  tabManual: 'User Manual',
  reload: 'Reload',
}

function XFusionKbIcon({ size = 16 }: { size?: number }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.15}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="7" cy="7" r="4.25" />
      <path d="M10.1 10.1L13.5 13.5" />
      <path d="M5.5 7h3M7 5.5v3" />
    </svg>
  )
}

interface LocaleService {
  register: (ns: string, dicts: Record<'zh' | 'en', Record<string, string>>) => () => void
  bind: (ns: string) => (key: string) => string
  getSnapshot?: () => { active?: string }
  subscribe?: (fn: () => void) => () => void
}

function EasyRagPage({ t }: { t: (key: keyof typeof zh) => string }): ReactElement {
  const [activeTab, setActiveTab] = useState<'tool' | 'manual'>('tool')
  const [reloadSeed, setReloadSeed] = useState(0)

  const iframeSrc =
    activeTab === 'manual'
      ? `/api/dsh-easy-rag/manual.html?v=${reloadSeed}`
      : `/api/dsh-easy-rag/index.html?v=${reloadSeed}`

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        background: 'var(--bg-primary, #ffffff)',
        color: 'var(--text-primary, #1f2937)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 16px',
          borderBottom: '1px solid var(--border-color, #e5e7eb)',
          gap: '12px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <strong style={{ fontSize: '14px', fontWeight: 600 }}>{t('title')}</strong>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              type="button"
              onClick={() => setActiveTab('tool')}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                border: '1px solid var(--border-color, #d1d5db)',
                background: activeTab === 'tool' ? 'var(--dsw-static-deepseek-600, #265C5A)' : 'transparent',
                color: activeTab === 'tool' ? '#ffffff' : 'inherit',
              }}
            >
              {t('tabTool')}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('manual')}
              style={{
                padding: '4px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                border: '1px solid var(--border-color, #d1d5db)',
                background: activeTab === 'manual' ? 'var(--dsw-static-deepseek-600, #265C5A)' : 'transparent',
                color: activeTab === 'manual' ? '#ffffff' : 'inherit',
              }}
            >
              {t('tabManual')}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setReloadSeed(n => n + 1)}
          style={{
            padding: '4px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            cursor: 'pointer',
            border: '1px solid var(--border-color, #d1d5db)',
            background: 'transparent',
            color: 'inherit',
          }}
        >
          {t('reload')}
        </button>
      </div>
      <iframe
        key={iframeSrc}
        src={iframeSrc}
        title={t('title')}
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
          border: 'none',
          background: '#f7f8f8',
        }}
      />
    </div>
  )
}

export const inject = ['slots', 'locale']

export function apply(ctx: {
  effect: (fn: () => () => void, label?: string) => void
  locale: LocaleService
  slots: {
    inject: (name: string, body: () => unknown) => () => void
    register: (entry: Record<string, unknown>, component: unknown) => () => void
  }
}): void {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-easy-rag: dictionaries')

  const boundTranslate = ctx.locale.bind(NS)
  const t = (key: keyof typeof zh) => boundTranslate(key)

  const subscribeLocale = (listener: () => void) =>
    typeof ctx.locale.subscribe === 'function' ? ctx.locale.subscribe(listener) : () => {}
  const getActiveLocaleId = () => ctx.locale.getSnapshot?.()?.active ?? 'zh'

  function LocalizedEasyRagPage(): ReactElement {
    useSyncExternalStore(subscribeLocale, getActiveLocaleId, getActiveLocaleId)
    return <EasyRagPage t={t} />
  }

  ctx.slots.inject('main', () => {
    const unregisterPage = ctx.slots.register(
      {
        name: 'main',
        key: EASY_RAG_PANEL_ID,
        locale: NS,
      },
      LocalizedEasyRagPage,
    )
    const unregisterSidebar = ctx.slots.inject('sidebar.panellist', () =>
      ctx.slots.register(
        {
          name: 'sidebar.panellist',
          id: EASY_RAG_PANEL_ID,
          order: 27,
          locale: NS,
          label: () => t('sidebarLabel'),
        },
        XFusionKbIcon,
      ),
    )
    return () => {
      unregisterSidebar()
      unregisterPage()
    }
  })
}
