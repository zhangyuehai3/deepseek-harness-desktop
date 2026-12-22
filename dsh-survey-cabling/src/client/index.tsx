import { useState, useSyncExternalStore, type ReactElement } from 'react'

export const SURVEY_PANEL_ID = 'dsh-survey-cabling'
const NS = 'dsh-survey-cabling'

const zh = {
  sidebarLabel: '工勘布线生成',
  title: '工勘布线关系表工具 v1.0.2',
  tabTool: '工勘布线工具',
  tabManual: '使用说明书',
  reload: '刷新',
}

const en = {
  sidebarLabel: 'Survey Cabling',
  title: 'Survey Cabling Tool v1.0.2',
  tabTool: 'Cabling Tool',
  tabManual: 'User Manual',
  reload: 'Reload',
}

function SurveySidebarIcon({ size = 16 }: { size?: number }): ReactElement {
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
      <path d="M2.5 3.5h11M2.5 8h11M2.5 12.5h11" />
      <circle cx="5" cy="3.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="11" cy="8" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="6.5" cy="12.5" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

interface LocaleService {
  register: (ns: string, dicts: Record<'zh' | 'en', Record<string, string>>) => () => void
  bind: (ns: string) => (key: string) => string
  getSnapshot?: () => { active?: string }
  subscribe?: (fn: () => void) => () => void
}

function SurveyCablingPage({ t }: { t: (key: keyof typeof zh) => string }): ReactElement {
  const [activeTab, setActiveTab] = useState<'tool' | 'manual'>('tool')
  const [reloadSeed, setReloadSeed] = useState(0)

  const iframeSrc =
    activeTab === 'manual'
      ? `/api/dsh-survey-cabling/manual.html?v=${reloadSeed}`
      : `/api/dsh-survey-cabling/index.html?v=${reloadSeed}`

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
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-survey-cabling: dictionaries')

  const boundTranslate = ctx.locale.bind(NS)
  const t = (key: keyof typeof zh) => boundTranslate(key)

  const subscribeLocale = (listener: () => void) =>
    typeof ctx.locale.subscribe === 'function' ? ctx.locale.subscribe(listener) : () => {}
  const getActiveLocaleId = () => ctx.locale.getSnapshot?.()?.active ?? 'zh'

  function LocalizedSurveyCablingPage(): ReactElement {
    useSyncExternalStore(subscribeLocale, getActiveLocaleId, getActiveLocaleId)
    return <SurveyCablingPage t={t} />
  }

  ctx.slots.inject('main', () => {
    const unregisterPage = ctx.slots.register(
      {
        name: 'main',
        key: SURVEY_PANEL_ID,
        locale: NS,
      },
      LocalizedSurveyCablingPage,
    )
    const unregisterSidebar = ctx.slots.inject('sidebar.panellist', () =>
      ctx.slots.register(
        {
          name: 'sidebar.panellist',
          id: SURVEY_PANEL_ID,
          order: 26,
          locale: NS,
          label: () => t('sidebarLabel'),
        },
        SurveySidebarIcon,
      ),
    )
    return () => {
      unregisterSidebar()
      unregisterPage()
    }
  })
}
