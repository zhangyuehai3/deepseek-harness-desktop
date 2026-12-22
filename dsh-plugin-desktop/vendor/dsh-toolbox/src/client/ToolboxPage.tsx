import { useCallback, useEffect, useMemo, useState, type ReactElement } from 'react'
import type {
  ToolboxLocale,
  WorkflowCatalogResponse,
  WorkflowDefinition,
  WorkflowField,
  WorkflowRunResult,
} from '../shared/protocol.ts'
import type { ToolboxLocaleKey } from './locales.ts'

export type ToolboxTranslate = (key: ToolboxLocaleKey, params?: Record<string, string | number>) => string

export interface ToolboxPageProps {
  locale: ToolboxLocale
  t: ToolboxTranslate
}

const TOOLBOX_CSS = `
.dshToolboxRoot,
.dshToolboxRoot *,
.dshToolboxRoot *::before,
.dshToolboxRoot *::after{
  box-sizing:border-box;
}
.dshToolboxRoot{
  display:flex;
  flex-direction:column;
  width:100%;
  height:100%;
  min-width:0;
  min-height:0;
  overflow:hidden;
  color:#182423;
  background:#f6f8f8;
  --tb-dark:#265C5A;
  --tb-dark-hover:#1d4846;
  --tb-dark-soft:#f1f6f5;
  --tb-dark-tint:#e7f0ee;
  --tb-dark-border:#cddcd9;
  --tb-lime:#98C455;
  --tb-lime-soft:#f3f8eb;
  --tb-lime-border:#c9e0a1;
  --tb-lime-text:#2d470d;
  --tb-line:#e6eceb;
  --tb-muted:#5c6b69;
  --tb-subtle:#82918f;
  --tb-danger:#b83c3c;
  --tb-danger-bg:#fff7f7;
  --tb-danger-border:#efd0d0;
}
.dshToolboxHeader{
  position:relative;
  display:flex;
  align-items:center;
  justify-content:space-between;
  flex-shrink:0;
  padding:16px 24px 14px;
  border-bottom:1px solid var(--tb-line);
  background:#ffffff;
}
.dshToolboxHeader::before{
  content:'';
  position:absolute;
  top:0;
  left:0;
  right:0;
  height:2px;
  background:var(--tb-lime);
}
.dshToolboxTitleRow{
  display:flex;
  align-items:center;
  gap:9px;
}
.dshToolboxTitleDot{
  width:8px;
  height:8px;
  border-radius:3px;
  background:var(--tb-lime);
  flex-shrink:0;
}
.dshToolboxTitle{
  margin:0;
  font-size:17px;
  font-weight:700;
  letter-spacing:-0.01em;
  line-height:1.3;
  color:#182423;
}
.dshToolboxSubtitle{
  margin:3px 0 0;
  font-size:12px;
  color:var(--tb-muted);
}
.dshToolboxBody{
  display:grid;
  grid-template-columns:304px minmax(0, 1fr);
  flex:1;
  width:100%;
  min-width:0;
  min-height:0;
  overflow:hidden;
}
.dshToolboxList{
  padding:14px 12px;
  border-right:1px solid var(--tb-line);
  background:#ffffff;
  overflow-y:auto;
  overflow-x:hidden;
  display:flex;
  flex-direction:column;
  gap:8px;
  min-width:0;
  min-height:0;
}
.dshToolboxCard{
  position:relative;
  display:flex;
  flex-direction:column;
  gap:6px;
  width:100%;
  min-width:0;
  text-align:left;
  padding:12px 13px;
  border-radius:10px;
  border:1px solid var(--tb-line);
  background:#ffffff;
  color:#182423;
  cursor:pointer;
  transition:border-color 0.16s ease, background-color 0.16s ease, box-shadow 0.16s ease;
}
.dshToolboxCard:hover{
  border-color:var(--tb-lime-border);
  background:#fafcf6;
}
.dshToolboxCardActive{
  border-color:var(--tb-lime);
  background:var(--tb-lime-soft);
  box-shadow:0 1px 4px rgba(152,196,85,0.16);
}
.dshToolboxCardActive:hover{
  border-color:var(--tb-lime);
  background:var(--tb-lime-soft);
}
.dshToolboxToneDark,
.dshToolboxToneLime{
  /* 统一左侧卡片配色，无左边条，使用浅绿 #98C455 */
}
.dshToolboxCardTop{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  min-width:0;
}
.dshToolboxCardName{
  font-size:13.5px;
  font-weight:600;
  color:#182423;
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  min-width:0;
}
.dshToolboxBadge{
  font-size:11px;
  font-weight:600;
  padding:2px 8px;
  border-radius:999px;
  background:var(--tb-lime-soft);
  border:1px solid var(--tb-lime-border);
  color:var(--tb-lime-text);
  white-space:nowrap;
  flex-shrink:0;
}
.dshToolboxCardActive .dshToolboxBadge{
  background:#ffffff;
  border-color:var(--tb-lime-border);
  color:var(--tb-lime-text);
}
.dshToolboxCardDesc{
  font-size:12px;
  line-height:1.5;
  color:var(--tb-muted);
  word-break:break-word;
  overflow-wrap:anywhere;
}
.dshToolboxCardMeta{
  font-size:11px;
  color:var(--tb-subtle);
  overflow:hidden;
  text-overflow:ellipsis;
  white-space:nowrap;
  padding-top:2px;
}
.dshToolboxCardActions{
  display:flex;
  align-items:center;
  gap:6px;
  margin-top:4px;
  padding-top:8px;
  border-top:1px dashed var(--tb-line);
  flex-wrap:wrap;
}
.dshToolboxCardActive .dshToolboxCardActions{
  border-top-color:var(--tb-dark-border);
}
.dshToolboxMiniPrimaryBtn{
  padding:4px 11px;
  border-radius:6px;
  border:1px solid var(--tb-dark);
  background:var(--tb-dark);
  color:#ffffff;
  font-size:11px;
  font-weight:600;
  cursor:pointer;
  transition:background-color 0.15s ease, border-color 0.15s ease;
}
.dshToolboxMiniPrimaryBtn:hover:not(:disabled){
  background:var(--tb-dark-hover);
  border-color:var(--tb-dark-hover);
}
.dshToolboxMiniPrimaryBtn:disabled{
  opacity:0.58;
  cursor:not-allowed;
}
.dshToolboxMiniUpdateBtn{
  padding:4px 11px;
  border-radius:6px;
  border:1px solid #82ab42;
  background:var(--tb-lime);
  color:#173836;
  font-size:11px;
  font-weight:600;
  cursor:pointer;
  transition:filter 0.15s ease;
}
.dshToolboxMiniUpdateBtn:hover:not(:disabled){
  filter:brightness(0.95);
}
.dshToolboxMiniUpdateBtn:disabled{
  opacity:0.58;
  cursor:not-allowed;
}
.dshToolboxMiniBtn{
  padding:4px 10px;
  border-radius:6px;
  border:1px solid var(--tb-dark-border);
  background:#ffffff;
  color:var(--tb-dark);
  font-size:11px;
  font-weight:500;
  cursor:pointer;
  transition:background-color 0.15s ease, border-color 0.15s ease;
}
.dshToolboxMiniBtn:hover:not(:disabled){
  background:var(--tb-dark-tint);
  border-color:#adc4c0;
}
.dshToolboxMiniBtn:disabled{
  opacity:0.55;
  cursor:not-allowed;
}
.dshToolboxMiniDangerBtn{
  padding:4px 10px;
  border-radius:6px;
  border:1px solid var(--tb-danger-border);
  background:var(--tb-danger-bg);
  color:var(--tb-danger);
  font-size:11px;
  font-weight:500;
  cursor:pointer;
  transition:background-color 0.15s ease, border-color 0.15s ease;
}
.dshToolboxMiniDangerBtn:hover:not(:disabled){
  background:#fdeaea;
  border-color:#e8bcbc;
}
.dshToolboxMiniDangerBtn:disabled{
  opacity:0.55;
  cursor:not-allowed;
}
.dshToolboxDetail{
  padding:26px 32px;
  overflow-y:auto;
  display:flex;
  flex-direction:column;
  gap:20px;
  min-width:0;
  min-height:0;
  background:#f6f8f8;
}
.dshToolboxDetailHeader{
  display:flex;
  flex-direction:column;
  gap:6px;
}
.dshToolboxDetailTitleRow{
  display:flex;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
}
.dshToolboxRuntimePane{
  display:flex;
  flex-direction:column;
  width:100%;
  height:100%;
  min-width:0;
  min-height:0;
  overflow:hidden;
  background:#ffffff;
}
.dshToolboxRuntimeBar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
  padding:9px 16px;
  border-bottom:1px solid var(--tb-line);
  background:#fafcfc;
  flex-shrink:0;
}
.dshToolboxRuntimeTabs{
  display:flex;
  align-items:center;
  gap:6px;
}
.dshToolboxTabBtn{
  padding:4px 12px;
  border-radius:7px;
  border:1px solid var(--tb-dark-border);
  background:#ffffff;
  color:var(--tb-dark);
  font-size:12px;
  font-weight:500;
  cursor:pointer;
  transition:all 0.15s ease;
}
.dshToolboxTabBtn:hover{
  background:var(--tb-dark-soft);
}
.dshToolboxTabBtnActive{
  border-color:var(--tb-dark);
  background:var(--tb-dark);
  color:#ffffff;
  font-weight:600;
}
.dshToolboxIframe{
  flex:1;
  width:100%;
  height:100%;
  border:none;
  background:#ffffff;
}
.dshToolboxEmptyRuntime{
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  text-align:center;
  height:100%;
  padding:32px;
  gap:12px;
  background:#f6f8f8;
}
.dshToolboxForm{
  display:flex;
  flex-direction:column;
  gap:14px;
  padding:20px 22px;
  border-radius:12px;
  border:1px solid var(--tb-line);
  border-top:2px solid var(--tb-dark);
  background:#ffffff;
  box-shadow:0 1px 3px rgba(24,36,35,0.04);
}
.dshToolboxField{
  display:flex;
  flex-direction:column;
  gap:6px;
}
.dshToolboxFieldRow{
  display:flex;
  align-items:center;
  gap:9px;
  font-size:13px;
  color:#182423;
  cursor:pointer;
  padding:2px 0;
}
.dshToolboxFieldRow input[type="checkbox"]{
  width:15px;
  height:15px;
  accent-color:var(--tb-dark);
  cursor:pointer;
}
.dshToolboxLabel{
  font-size:13px;
  font-weight:600;
  color:#182423;
}
.dshToolboxInput,.dshToolboxTextarea,.dshToolboxSelect{
  width:100%;
  box-sizing:border-box;
  padding:9px 12px;
  border-radius:8px;
  border:1px solid #d5e0de;
  background:#ffffff;
  color:#182423;
  font-size:13px;
  font-family:inherit;
  transition:border-color 0.15s ease, box-shadow 0.15s ease;
}
.dshToolboxInput:focus,.dshToolboxTextarea:focus,.dshToolboxSelect:focus{
  outline:none;
  border-color:var(--tb-dark);
  box-shadow:0 0 0 3px rgba(38,92,90,0.12);
}
.dshToolboxTextarea{
  min-height:116px;
  resize:vertical;
  font-family:ui-monospace, SFMono-Regular, Menlo, monospace;
}
.dshToolboxActions{
  display:flex;
  align-items:center;
  gap:10px;
  flex-wrap:wrap;
  padding-top:2px;
}
.dshToolboxPrimaryBtn{
  padding:8px 20px;
  border-radius:8px;
  border:1px solid var(--tb-dark);
  background:var(--tb-dark);
  color:#ffffff;
  font-size:13px;
  font-weight:600;
  cursor:pointer;
  transition:background-color 0.15s ease, border-color 0.15s ease;
}
.dshToolboxPrimaryBtn:hover:not(:disabled){
  background:var(--tb-dark-hover);
  border-color:var(--tb-dark-hover);
}
.dshToolboxPrimaryBtn:disabled{
  opacity:0.58;
  cursor:not-allowed;
}
.dshToolboxSecondaryBtn{
  padding:6px 14px;
  border-radius:8px;
  border:1px solid var(--tb-dark-border);
  background:#ffffff;
  color:var(--tb-dark);
  font-size:12px;
  font-weight:600;
  cursor:pointer;
  transition:background-color 0.15s ease, border-color 0.15s ease;
}
.dshToolboxSecondaryBtn:hover:not(:disabled){
  background:var(--tb-dark-soft);
  border-color:#adc4c0;
}
.dshToolboxSecondaryBtn:disabled{
  opacity:0.58;
  cursor:not-allowed;
}
.dshToolboxResult{
  display:flex;
  flex-direction:column;
  gap:12px;
  padding:18px 20px;
  border-radius:12px;
  border:1px solid var(--tb-line);
  background:#ffffff;
  box-shadow:0 1px 3px rgba(24,36,35,0.04);
}
.dshToolboxResultOk{
  border-color:var(--tb-dark-border);
  border-left:3px solid var(--tb-lime);
}
.dshToolboxResultErr{
  border-color:var(--tb-danger-border);
  border-left:3px solid var(--tb-danger);
}
.dshToolboxResultHeader{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:12px;
}
.dshToolboxStatusOk{
  font-size:13px;
  font-weight:700;
  color:var(--tb-dark);
}
.dshToolboxStatusErr{
  font-size:13px;
  font-weight:700;
  color:var(--tb-danger);
}
.dshToolboxMetrics{
  display:flex;
  flex-wrap:wrap;
  gap:8px;
}
.dshToolboxMetricItem{
  padding:5px 11px;
  border-radius:8px;
  background:var(--tb-dark-soft);
  border:1px solid var(--tb-dark-border);
  color:var(--tb-dark);
  font-size:12px;
}
.dshToolboxPre{
  margin:0;
  padding:12px 14px;
  border-radius:8px;
  border:1px solid var(--tb-line);
  background:#f8fafa;
  color:#182423;
  font-family:ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size:12px;
  line-height:1.55;
  white-space:pre-wrap;
  word-break:break-word;
  max-height:360px;
  overflow:auto;
}
.dshToolboxRestartNotice{
  display:flex;
  flex-direction:column;
  gap:6px;
  padding:9px 11px;
  border-radius:9px;
  border:1px solid var(--tb-lime-border);
  background:var(--tb-lime-soft);
  color:var(--tb-dark);
  font-size:11px;
  font-weight:500;
  line-height:1.45;
}
@keyframes dshToolboxSpin{
  to{ transform:rotate(360deg); }
}
@keyframes dshToolboxShimmer{
  0%{ background-position:200% 0; }
  100%{ background-position:-200% 0; }
}
.dshToolboxLoadingCenter{
  flex:1;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:14px;
  min-height:220px;
  color:var(--tb-muted);
  font-size:13px;
  font-weight:500;
}
.dshToolboxSpinner{
  width:28px;
  height:28px;
  border-radius:999px;
  border:2.5px solid rgba(38,92,90,0.14);
  border-top-color:var(--tb-dark);
  animation:dshToolboxSpin 0.8s linear infinite;
}
.dshToolboxMiniSpinner{
  display:inline-block;
  width:12px;
  height:12px;
  border-radius:999px;
  border:2px solid rgba(38,92,90,0.16);
  border-top-color:var(--tb-dark);
  animation:dshToolboxSpin 0.75s linear infinite;
  vertical-align:-2px;
  margin-right:6px;
}
.dshToolboxSkeletonCard{
  display:flex;
  flex-direction:column;
  gap:8px;
  width:100%;
  padding:12px 13px;
  border-radius:10px;
  border:1px solid var(--tb-line);
  background:#ffffff;
}
.dshToolboxSkeletonLine{
  height:11px;
  border-radius:6px;
  background:linear-gradient(90deg, var(--tb-dark-soft) 25%, #ffffff 50%, var(--tb-dark-soft) 75%);
  background-size:200% 100%;
  animation:dshToolboxShimmer 1.4s ease-in-out infinite;
}
@media (max-width: 760px){
  .dshToolboxBody{
    grid-template-columns:1fr;
  }
  .dshToolboxList{
    border-right:none;
    border-bottom:1px solid var(--tb-line);
    max-height:240px;
  }
}
`

function buildInitialValues(fields: readonly WorkflowField[]): Record<string, unknown> {
  const values: Record<string, unknown> = {}
  for (const field of fields) {
    if (field.defaultValue !== undefined) {
      values[field.key] = field.defaultValue
    } else if (field.type === 'boolean') {
      values[field.key] = false
    } else if (field.type === 'select') {
      values[field.key] = field.options?.[0]?.value ?? ''
    } else {
      values[field.key] = ''
    }
  }
  return values
}

function formatPackageSize(bytes?: number): string {
  const size = Number(bytes ?? 0)
  if (!Number.isFinite(size) || size <= 0) return '0 B'
  if (size < 1024) return `${size} B`
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`
  return `${(size / (1024 * 1024)).toFixed(2)} MB`
}

const TONE_CLASSES = [
  'dshToolboxToneDark',
] as const

function getWorkflowToneClass(_wf: WorkflowDefinition): string {
  return 'dshToolboxToneDark'
}

export function ToolboxPage({ locale, t }: ToolboxPageProps): ReactElement {
  const [workflows, setWorkflows] = useState<readonly WorkflowDefinition[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string>('')
  const [formValues, setFormValues] = useState<Record<string, Record<string, unknown>>>({})
  const [running, setRunning] = useState(false)
  const [resultsById, setResultsById] = useState<Record<string, WorkflowRunResult>>({})
  const [copied, setCopied] = useState(false)
  const [busyPluginId, setBusyPluginId] = useState<string | null>(null)
  const [busyAction, setBusyAction] = useState<'install' | 'uninstall' | null>(null)
  const [pluginError, setPluginError] = useState<string | null>(null)
  const [restartNotice, setRestartNotice] = useState(false)
  const [restartStatus, setRestartStatus] = useState<'idle' | 'restarting' | 'manual'>('idle')
  const [removedPluginNames, setRemovedPluginNames] = useState<readonly string[]>([])
  const [pluginViewModeById, setPluginViewModeById] = useState<Record<string, 'entry' | 'manual'>>({})
  const [iframeReloadSeed, setIframeReloadSeed] = useState(0)

  const requestDesktopRestart = useCallback(async () => {
    setRestartNotice(true)
    setRestartStatus('restarting')
    try {
      const response = await fetch('/api/desktop/restart', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: '{}',
      })
      if (!response.ok) {
        setRestartStatus('manual')
      }
    } catch {
      setRestartStatus('manual')
    }
  }, [])

  const loadWorkflows = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const response = await fetch(`/api/dsh-toolbox/workflows?locale=${encodeURIComponent(locale)}`, {
        headers: { accept: 'application/json' },
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      const data = (await response.json()) as WorkflowCatalogResponse
      const items = Array.isArray(data.workflows) ? data.workflows : []
      setWorkflows(items)
      if (items.length > 0) {
        setSelectedId(prev => (prev && items.some(item => item.id === prev) ? prev : items[0]!.id))
        setFormValues((prev) => {
          const next = { ...prev }
          for (const wf of items) {
            if (!next[wf.id]) {
              next[wf.id] = buildInitialValues(wf.fields)
            }
          }
          return next
        })
      }
      if (data.restartRequired && Array.isArray(data.removedPlugins) && data.removedPlugins.length > 0) {
        setRemovedPluginNames(data.removedPlugins)
        setRestartNotice(true)
        setRestartStatus('restarting')
        setTimeout(() => {
          void requestDesktopRestart()
        }, 350)
      }
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : t('loadFailedFallback'))
    } finally {
      setLoading(false)
    }
  }, [locale, requestDesktopRestart, t])

  useEffect(() => {
    void loadWorkflows()
  }, [loadWorkflows])

  const selectedWorkflow = useMemo(
    () => workflows.find(item => item.id === selectedId) ?? workflows[0],
    [workflows, selectedId],
  )

  const currentValues = selectedWorkflow
    ? (formValues[selectedWorkflow.id] ?? buildInitialValues(selectedWorkflow.fields))
    : {}

  const currentResult = selectedWorkflow ? resultsById[selectedWorkflow.id] : undefined

  const updateFieldValue = (workflowId: string, key: string, value: unknown) => {
    setFormValues(prev => ({
      ...prev,
      [workflowId]: {
        ...(prev[workflowId] ?? {}),
        [key]: value,
      },
    }))
  }

  const handleRun = async () => {
    if (!selectedWorkflow || running) return
    setRunning(true)
    setCopied(false)
    try {
      const response = await fetch('/api/dsh-toolbox/run', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          workflowId: selectedWorkflow.id,
          input: currentValues,
          locale,
        }),
      })
      const payload = (await response.json()) as WorkflowRunResult | { error?: string }
      if ('workflowId' in payload) {
        setResultsById(prev => ({ ...prev, [selectedWorkflow.id]: payload }))
      } else {
        setResultsById(prev => ({
          ...prev,
          [selectedWorkflow.id]: {
            workflowId: selectedWorkflow.id,
            workflowName: selectedWorkflow.name,
            status: 'error',
            summary: payload.error || t('requestFailed', { status: response.status }),
            output: payload.error || '',
            durationMs: 0,
            executedAt: new Date().toISOString(),
          },
        }))
      }
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : t('executionError')
      setResultsById(prev => ({
        ...prev,
        [selectedWorkflow.id]: {
          workflowId: selectedWorkflow.id,
          workflowName: selectedWorkflow.name,
          status: 'error',
          summary: t('executionFailed', { message: msg }),
          output: msg,
          durationMs: 0,
          executedAt: new Date().toISOString(),
        },
      }))
    } finally {
      setRunning(false)
    }
  }

  const handleCopy = async () => {
    if (!currentResult?.output) return
    try {
      await navigator.clipboard.writeText(currentResult.output)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // ignore clipboard errors
    }
  }

  const handleInstallPlugin = async (pluginKey: string) => {
    if (busyPluginId) return
    setBusyPluginId(pluginKey)
    setBusyAction('install')
    setPluginError(null)
    setRemovedPluginNames([])
    try {
      const response = await fetch('/api/dsh-toolbox/plugins/install', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ pluginKey }),
      })
      const payload = (await response.json()) as { error?: string; restartRequired?: boolean }
      if (!response.ok) {
        throw new Error(payload.error || `HTTP ${response.status}`)
      }
      setSelectedId(pluginKey)
      setIframeReloadSeed(n => n + 1)
      await loadWorkflows()
      if (payload.restartRequired !== false) {
        setRestartNotice(true)
        setRestartStatus('restarting')
        setTimeout(() => {
          void requestDesktopRestart()
        }, 350)
      }
    } catch (cause) {
      setPluginError(cause instanceof Error ? cause.message : t('executionError'))
    } finally {
      setBusyPluginId(null)
      setBusyAction(null)
    }
  }

  const handleUninstallPlugin = async (pluginKey: string) => {
    if (busyPluginId) return
    setBusyPluginId(pluginKey)
    setBusyAction('uninstall')
    setPluginError(null)
    try {
      const response = await fetch('/api/dsh-toolbox/plugins/uninstall', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ pluginKey }),
      })
      const payload = (await response.json()) as { error?: string; restartRequired?: boolean }
      if (!response.ok) {
        throw new Error(payload.error || `HTTP ${response.status}`)
      }
      await loadWorkflows()
      if (payload.restartRequired) {
        setRestartNotice(true)
        setRestartStatus('restarting')
        setTimeout(() => {
          void requestDesktopRestart()
        }, 350)
      }
    } catch (cause) {
      setPluginError(cause instanceof Error ? cause.message : t('executionError'))
    } finally {
      setBusyPluginId(null)
      setBusyAction(null)
    }
  }

  const metricSep = locale === 'zh' ? '：' : ': '

  return (
    <div className="dshToolboxRoot">
      <style>{TOOLBOX_CSS}</style>
      <header className="dshToolboxHeader">
        <div>
          <div className="dshToolboxTitleRow">
            <span className="dshToolboxTitleDot" aria-hidden="true" />
            <h1 className="dshToolboxTitle">{t('title')}</h1>
          </div>
          <p className="dshToolboxSubtitle">{t('subtitle')}</p>
        </div>
        <button type="button" className="dshToolboxSecondaryBtn" onClick={() => void loadWorkflows()} disabled={loading}>
          {loading ? (<><span className="dshToolboxMiniSpinner" aria-hidden="true" />{t('refreshing')}</>) : t('refresh')}
        </button>
      </header>

      {loadError && (
        <div className="dshToolboxDetail">
          <div className="dshToolboxResult">
            <span className="dshToolboxStatusErr">{t('loadError', { message: loadError })}</span>
          </div>
        </div>
      )}

      {!loadError && (
        <div className="dshToolboxBody">
          <aside className="dshToolboxList" aria-label={t('workflowListAria')}>
            {pluginError && <div className="dshToolboxStatusErr">{pluginError}</div>}
            {restartNotice && (
              <div className="dshToolboxRestartNotice">
                <span>
                  {removedPluginNames.length > 0
                    ? t(
                        restartStatus === 'restarting'
                          ? 'pluginAutoRemovedRestartingHint'
                          : 'pluginAutoRemovedRestartHint',
                        { names: removedPluginNames.join(locale === 'zh' ? '、' : ', ') },
                      )
                    : (restartStatus === 'restarting' ? t('pluginRestartingHint') : t('pluginRestartHint'))}
                </span>
                {restartStatus === 'manual' && (
                  <div className="dshToolboxCardActions">
                    <button
                      type="button"
                      className="dshToolboxMiniPrimaryBtn"
                      onClick={() => void requestDesktopRestart()}
                    >
                      {t('restartDesktopNow')}
                    </button>
                  </div>
                )}
              </div>
            )}

            {workflows.map((wf) => {
              const active = selectedWorkflow?.id === wf.id
              const isPlugin = wf.kind === 'dsh-plugin'
              const status = wf.pluginStatus ?? 'not_installed'
              const isInstalled = status === 'installed' || status === 'update_available'
              const hasUpdate = status === 'update_available' && Boolean(wf.remoteVersion)
              const isBusy = busyPluginId === wf.id
              const toneClass = getWorkflowToneClass(wf)

              return (
                <div
                  key={wf.id}
                  role="button"
                  tabIndex={0}
                  className={`dshToolboxCard ${toneClass} ${active ? 'dshToolboxCardActive' : ''}`}
                  onClick={() => setSelectedId(wf.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      setSelectedId(wf.id)
                    }
                  }}
                >
                  <div className="dshToolboxCardTop">
                    <span className="dshToolboxCardName">{wf.name}</span>
                    <span className="dshToolboxBadge">{wf.badge || wf.category}</span>
                  </div>
                  <div className="dshToolboxCardDesc">{wf.description}</div>

                  {isPlugin && (
                    <>
                      <div className="dshToolboxCardActions" onClick={e => e.stopPropagation()}>
                        {!isInstalled && (
                          <button
                            type="button"
                            className="dshToolboxMiniPrimaryBtn"
                            disabled={Boolean(busyPluginId)}
                            onClick={() => void handleInstallPlugin(wf.id)}
                          >
                            {isBusy && busyAction === 'install' ? t('installingPlugin') : t('installPluginShort')}
                          </button>
                        )}
                        {hasUpdate && wf.remoteVersion && (
                          <button
                            type="button"
                            className="dshToolboxMiniUpdateBtn"
                            disabled={Boolean(busyPluginId)}
                            onClick={() => void handleInstallPlugin(wf.id)}
                          >
                            {isBusy && busyAction === 'install'
                              ? t('installingPlugin')
                              : t('updatePluginShort', { version: wf.remoteVersion })}
                          </button>
                        )}
                        {isInstalled && !hasUpdate && (
                          <button
                            type="button"
                            className="dshToolboxMiniBtn"
                            disabled={Boolean(busyPluginId)}
                            onClick={() => void handleInstallPlugin(wf.id)}
                          >
                            {isBusy && busyAction === 'install' ? t('installingPlugin') : t('reinstallPluginShort')}
                          </button>
                        )}
                        {isInstalled && (
                          <button
                            type="button"
                            className="dshToolboxMiniDangerBtn"
                            disabled={Boolean(busyPluginId)}
                            onClick={() => void handleUninstallPlugin(wf.id)}
                          >
                            {isBusy && busyAction === 'uninstall' ? t('uninstallingPlugin') : t('uninstallPluginShort')}
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
            {loading && workflows.length === 0 && (
              <>
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className={`dshToolboxSkeletonCard ${TONE_CLASSES[i % TONE_CLASSES.length]}`} aria-hidden="true">
                    <div className="dshToolboxSkeletonLine" style={{ width: '58%', height: '13px' }} />
                    <div className="dshToolboxSkeletonLine" style={{ width: '92%' }} />
                    <div className="dshToolboxSkeletonLine" style={{ width: '74%' }} />
                  </div>
                ))}
              </>
            )}
            {!loading && workflows.length === 0 && (
              <div className="dshToolboxCardDesc">{t('emptyWorkflows')}</div>
            )}
          </aside>

          {selectedWorkflow ? (
            selectedWorkflow.kind === 'dsh-plugin' ? (
              (() => {
                const status = selectedWorkflow.pluginStatus ?? 'not_installed'
                const isInstalled = status === 'installed' || status === 'update_available'
                const isBusy = busyPluginId === selectedWorkflow.id
                const entryUrl = selectedWorkflow.runtimeEntryUrl
                const manualUrl = selectedWorkflow.runtimeManualUrl

                if (!isInstalled) {
                  return (
                    <section className="dshToolboxRuntimePane">
                      <div className="dshToolboxEmptyRuntime">
                        <h2 className="dshToolboxTitle">{selectedWorkflow.name}</h2>
                        <div className="dshToolboxCardDesc">{t('pluginRunNeedInstall')}</div>
                        <button
                          type="button"
                          className="dshToolboxPrimaryBtn"
                          disabled={Boolean(busyPluginId)}
                          onClick={() => void handleInstallPlugin(selectedWorkflow.id)}
                        >
                          {isBusy && busyAction === 'install' ? t('installingPlugin') : t('installPlugin')}
                        </button>
                      </div>
                    </section>
                  )
                }

                if (!entryUrl) {
                  return (
                    <section className="dshToolboxRuntimePane">
                      <div className="dshToolboxEmptyRuntime">
                        <h2 className="dshToolboxTitle">{selectedWorkflow.name}</h2>
                        <div className="dshToolboxCardDesc">{t('pluginLoadedNoUiHint')}</div>
                      </div>
                    </section>
                  )
                }

                const mode = pluginViewModeById[selectedWorkflow.id] ?? 'entry'
                const targetUrl = mode === 'manual' && manualUrl ? manualUrl : entryUrl
                const iframeSrc = `${targetUrl}?v=${iframeReloadSeed}`

                return (
                  <section className="dshToolboxRuntimePane">
                    <div className="dshToolboxRuntimeBar">
                      <div className="dshToolboxRuntimeTabs">
                        <strong style={{ fontSize: '13px', marginRight: '8px' }}>{selectedWorkflow.name}</strong>
                        {manualUrl && (
                          <>
                            <button
                              type="button"
                              className={`dshToolboxTabBtn ${mode === 'entry' ? 'dshToolboxTabBtnActive' : ''}`}
                              onClick={() => setPluginViewModeById(prev => ({ ...prev, [selectedWorkflow.id]: 'entry' }))}
                            >
                              {t('pluginViewTab')}
                            </button>
                            <button
                              type="button"
                              className={`dshToolboxTabBtn ${mode === 'manual' ? 'dshToolboxTabBtnActive' : ''}`}
                              onClick={() => setPluginViewModeById(prev => ({ ...prev, [selectedWorkflow.id]: 'manual' }))}
                            >
                              {t('pluginManualTab')}
                            </button>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        className="dshToolboxSecondaryBtn"
                        onClick={() => setIframeReloadSeed(n => n + 1)}
                      >
                        {t('pluginReload')}
                      </button>
                    </div>
                    <iframe
                      key={iframeSrc}
                      src={iframeSrc}
                      title={selectedWorkflow.name}
                      className="dshToolboxIframe"
                    />
                  </section>
                )
              })()
            ) : (
              <section className="dshToolboxDetail">
                <div className="dshToolboxDetailHeader">
                  <div className="dshToolboxDetailTitleRow">
                    <h2 className="dshToolboxTitle">{selectedWorkflow.name}</h2>
                    <span className={`dshToolboxBadge ${getWorkflowToneClass(selectedWorkflow)}`}>
                      {selectedWorkflow.badge || selectedWorkflow.category}
                    </span>
                  </div>
                  <p className="dshToolboxSubtitle">{selectedWorkflow.description}</p>
                </div>

                <div className={`dshToolboxForm ${getWorkflowToneClass(selectedWorkflow)}`}>
                  {selectedWorkflow.fields.map((field) => {
                    const value = currentValues[field.key]
                    if (field.type === 'boolean') {
                      return (
                        <label key={field.key} className="dshToolboxFieldRow">
                          <input
                            type="checkbox"
                            checked={Boolean(value)}
                            onChange={e => updateFieldValue(selectedWorkflow.id, field.key, e.target.checked)}
                          />
                          <span>{field.label}</span>
                        </label>
                      )
                    }
                    if (field.type === 'select') {
                      return (
                        <div key={field.key} className="dshToolboxField">
                          <label className="dshToolboxLabel">{field.label}</label>
                          <select
                            className="dshToolboxSelect"
                            value={String(value ?? '')}
                            onChange={e => updateFieldValue(selectedWorkflow.id, field.key, e.target.value)}
                          >
                            {(field.options ?? []).map(opt => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </div>
                      )
                    }
                    if (field.type === 'textarea') {
                      return (
                        <div key={field.key} className="dshToolboxField">
                          <label className="dshToolboxLabel">{field.label}</label>
                          <textarea
                            className="dshToolboxTextarea"
                            value={String(value ?? '')}
                            placeholder={field.placeholder}
                            onChange={e => updateFieldValue(selectedWorkflow.id, field.key, e.target.value)}
                          />
                        </div>
                      )
                    }
                    return (
                      <div key={field.key} className="dshToolboxField">
                        <label className="dshToolboxLabel">{field.label}</label>
                        <input
                          type="text"
                          className="dshToolboxInput"
                          value={String(value ?? '')}
                          placeholder={field.placeholder}
                          onChange={e => updateFieldValue(selectedWorkflow.id, field.key, e.target.value)}
                        />
                      </div>
                    )
                  })}

                  <div className="dshToolboxActions">
                    <button
                      type="button"
                      className="dshToolboxPrimaryBtn"
                      disabled={running}
                      onClick={() => void handleRun()}
                    >
                      {running ? t('runningWorkflow') : t('runWorkflow')}
                    </button>
                  </div>
                </div>

                {currentResult && (
                  <div className={`dshToolboxResult ${currentResult.status === 'success' ? 'dshToolboxResultOk' : 'dshToolboxResultErr'}`}>
                    <div className="dshToolboxResultHeader">
                      <span className={currentResult.status === 'success' ? 'dshToolboxStatusOk' : 'dshToolboxStatusErr'}>
                        {currentResult.summary}
                      </span>
                      <div className="dshToolboxActions">
                        <span className="dshToolboxSubtitle">
                          {t('durationMs', { ms: currentResult.durationMs })}
                        </span>
                        {currentResult.output && (
                          <button type="button" className="dshToolboxSecondaryBtn" onClick={() => void handleCopy()}>
                            {copied ? t('copied') : t('copyResult')}
                          </button>
                        )}
                      </div>
                    </div>

                    {currentResult.metrics && currentResult.metrics.length > 0 && (
                      <div className="dshToolboxMetrics">
                        {currentResult.metrics.map((metric, idx) => (
                          <div
                            key={metric.label}
                            className={`dshToolboxMetricItem ${TONE_CLASSES[idx % TONE_CLASSES.length]}`}
                          >
                            <strong>{metric.label}{metricSep}</strong>{metric.value}
                          </div>
                        ))}
                      </div>
                    )}

                    {currentResult.output && (
                      <pre className="dshToolboxPre">{currentResult.output}</pre>
                    )}
                  </div>
                )}
              </section>
            )
          ) : loading ? (
            <section className="dshToolboxDetail">
              <div className="dshToolboxLoadingCenter" role="status" aria-live="polite">
                <div className="dshToolboxSpinner" aria-hidden="true" />
                <span>{t('loadingWorkflows')}</span>
              </div>
            </section>
          ) : (
            <section className="dshToolboxDetail">
              <div className="dshToolboxCardDesc">{t('selectPrompt')}</div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
