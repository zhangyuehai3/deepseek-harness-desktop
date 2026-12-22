import { useSyncExternalStore, type ReactElement } from 'react'
import { en, normalizeToolboxLocale, NS, zh, type ToolboxLocaleKey } from './locales.ts'
import { ToolboxPage, type ToolboxTranslate } from './ToolboxPage.tsx'

export const TOOLBOX_PANEL_ID = 'dsh-toolbox'

function ToolboxSidebarIcon({ size = 16 }: { size?: number }): ReactElement {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5.5 4.5V3.2A1.2 1.2 0 0 1 6.7 2h2.6a1.2 1.2 0 0 1 1.2 1.2v1.3" />
      <rect x="1.75" y="4.5" width="12.5" height="9.25" rx="1.75" />
      <path d="M1.75 8.5h12.5" />
      <path d="M6.75 8.5v1.5h2.5V8.5" />
    </svg>
  )
}

interface LocaleService {
  register: (ns: string, dicts: Record<'zh' | 'en', Record<string, string>>) => () => void
  bind: (ns: string) => (key: string, params?: Record<string, string | number>) => string
  getSnapshot?: () => { active?: string }
  subscribe?: (fn: () => void) => () => void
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
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'dsh-toolbox: dictionaries')

  const boundTranslate = ctx.locale.bind(NS)
  const t: ToolboxTranslate = (key: ToolboxLocaleKey, params?: Record<string, string | number>) =>
    boundTranslate(key, params)

  const subscribeLocale = (listener: () => void) =>
    typeof ctx.locale.subscribe === 'function' ? ctx.locale.subscribe(listener) : () => {}
  const getActiveLocaleId = () => ctx.locale.getSnapshot?.()?.active ?? 'en'

  function LocalizedToolboxPage(): ReactElement {
    const active = useSyncExternalStore(subscribeLocale, getActiveLocaleId, getActiveLocaleId)
    return <ToolboxPage locale={normalizeToolboxLocale(active)} t={t} />
  }

  ctx.slots.inject('main', () => {
    const unregisterPage = ctx.slots.register({
      name: 'main',
      key: TOOLBOX_PANEL_ID,
      locale: NS,
    }, LocalizedToolboxPage)
    const unregisterSidebar = ctx.slots.inject('sidebar.panellist', () =>
      ctx.slots.register({
        name: 'sidebar.panellist',
        id: TOOLBOX_PANEL_ID,
        order: 20,
        locale: NS,
        label: () => t('sidebarLabel'),
      }, ToolboxSidebarIcon),
    )
    return () => {
      unregisterSidebar()
      unregisterPage()
    }
  })
}
