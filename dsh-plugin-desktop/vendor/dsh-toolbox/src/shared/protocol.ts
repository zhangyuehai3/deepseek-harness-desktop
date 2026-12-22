/** Shared protocol types between the dsh-toolbox host and browser client. */

export type ToolboxLocale = 'zh' | 'en'

export type WorkflowFieldType = 'text' | 'textarea' | 'select' | 'boolean'

export interface WorkflowFieldOption {
  readonly label: string
  readonly value: string
}

export interface WorkflowField {
  readonly key: string
  readonly label: string
  readonly type: WorkflowFieldType
  readonly required?: boolean
  readonly placeholder?: string
  readonly defaultValue?: string | boolean
  readonly options?: readonly WorkflowFieldOption[]
}

export type WorkflowKind = 'workflow' | 'dsh-plugin'
export type PluginInstallStatus = 'not_installed' | 'installed' | 'update_available'

export interface WorkflowDefinition {
  readonly id: string
  readonly name: string
  readonly category: string
  readonly description: string
  readonly badge?: string
  readonly kind?: WorkflowKind
  readonly source?: 'builtin' | 'remote'
  readonly pluginStatus?: PluginInstallStatus
  readonly packageName?: string
  readonly version?: string
  readonly remoteVersion?: string
  readonly packageSize?: number
  readonly runtimeEntryUrl?: string
  readonly runtimeManualUrl?: string
  readonly fields: readonly WorkflowField[]
}

export interface WorkflowRunRequest {
  readonly workflowId: string
  readonly input: Record<string, unknown>
  readonly locale?: ToolboxLocale
}

export interface WorkflowMetric {
  readonly label: string
  readonly value: string
}

export interface WorkflowRunResult {
  readonly workflowId: string
  readonly workflowName: string
  readonly status: 'success' | 'error'
  readonly summary: string
  readonly output: string
  readonly metrics?: readonly WorkflowMetric[]
  readonly durationMs: number
  readonly executedAt: string
}

export interface WorkflowCatalogResponse {
  readonly workflows: readonly WorkflowDefinition[]
  readonly removedPlugins?: readonly string[]
  readonly restartRequired?: boolean
}
