/** Remote EZAI plugin discovery, zip download/extract, and standard DSH profile installation for dsh-toolbox. */

import { createHash } from 'node:crypto'
import { cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import http from 'node:http'
import https from 'node:https'
import os from 'node:os'
import path from 'node:path'
import type { PluginInstallStatus, ToolboxLocale, WorkflowDefinition } from '../shared/protocol.ts'
import { extractZipBuffer } from './zip.ts'

export interface RemotePluginMeta {
  readonly plugin_key: string
  readonly package_name?: string
  readonly name: string
  readonly description?: string
  readonly category?: string
  readonly version: string
  readonly archive_file?: string
  readonly oss_object?: string
  readonly download_url?: string | null
  readonly package_size?: number
  readonly checksum?: string
  readonly updated_at?: string
}

export interface InstalledPluginManifest {
  readonly plugin_key: string
  readonly package_name: string
  readonly name: string
  readonly description: string
  readonly category: string
  readonly version: string
  readonly package_size: number
  readonly checksum: string
  readonly extracted_dir: string
  readonly installed_at: string
}

export interface DesktopProfileContextInfo {
  readonly profileDir?: string
}

interface EzaiSessionSnapshot {
  readonly cookies?: string
  readonly decryptedApiKey?: string
  readonly user?: {
    readonly id?: string | number
    readonly email?: string
    readonly login_name?: string
  }
}

const DEFAULT_EZAI_BASE_URL = 'https://www.ezsvsbox.com'
const REQUEST_TIMEOUT_MS = 30000
const NPM_NAME_PATTERN = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/u

function resolveDshHome(): string {
  const raw = process.env.DSH_HOME?.trim()
  if (raw) return raw
  return os.homedir()
}

export function resolvePluginsRoot(): string {
  const override = process.env.DSH_TOOLBOX_PLUGINS_DIR?.trim()
  if (override) return override
  return path.join(resolveDshHome(), '.dsh-toolbox', 'plugins')
}

function resolveDefaultProfileDir(ctx?: DesktopProfileContextInfo): string {
  if (ctx?.profileDir && ctx.profileDir.trim() !== '') {
    return ctx.profileDir.trim()
  }
  return path.join(resolveDshHome(), 'profiles', 'desktop')
}

function resolveEzaiSessionPath(): string {
  return path.join(resolveDshHome(), '.dsh-ezai-auth', 'session.json')
}

function resolveEzaiBaseUrl(): string {
  let raw = (process.env.EZAI_BASE_URL || DEFAULT_EZAI_BASE_URL).trim().replace(/\/+$/, '')
  if (raw.startsWith('http://www.ezsvsbox.com') || raw.startsWith('http://ezsvsbox.com') || raw.startsWith('http://boxnew.yifucs.com')) {
    raw = raw.replace(/^http:\/\//, 'https://')
  }
  return raw
}

function sanitizeKey(raw: string): string | null {
  const trimmed = raw.trim()
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(trimmed)) return null
  return trimmed
}

function packageNodeModulesPath(profileDir: string, packageName: string): string {
  const parts = packageName.split('/')
  return path.join(profileDir, 'node_modules', ...parts)
}

async function fileExists(targetPath: string): Promise<boolean> {
  try {
    await stat(targetPath)
    return true
  } catch {
    return false
  }
}

async function readEzaiSession(): Promise<EzaiSessionSnapshot | null> {
  try {
    const text = await readFile(resolveEzaiSessionPath(), 'utf8')
    const parsed = JSON.parse(text) as EzaiSessionSnapshot
    if (parsed && typeof parsed === 'object') {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

function httpGetBuffer(
  url: string,
  headers: Record<string, string>,
  redirectCount = 0,
): Promise<{ statusCode: number; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https:') ? https : http
    const req = client.request(url, { method: 'GET', headers }, (res) => {
      if (
        (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 308) &&
        res.headers.location &&
        redirectCount < 3
      ) {
        const nextUrlObj = new URL(res.headers.location, url)
        const currentUrlObj = new URL(url)
        const nextHeaders = nextUrlObj.origin === currentUrlObj.origin
          ? headers
          : { 'user-agent': headers['user-agent'] || 'dsh-toolbox/0.1.0' }
        res.resume()
        httpGetBuffer(nextUrlObj.toString(), nextHeaders, redirectCount + 1).then(resolve, reject)
        return
      }
      const chunks: Buffer[] = []
      res.on('data', (chunk: Buffer) => chunks.push(chunk))
      res.on('end', () => {
        resolve({ statusCode: res.statusCode ?? 0, body: Buffer.concat(chunks) })
      })
    })
    const timer = setTimeout(() => {
      req.destroy(new Error(`request timeout after ${REQUEST_TIMEOUT_MS}ms`))
    }, REQUEST_TIMEOUT_MS)
    req.on('error', (err) => {
      clearTimeout(timer)
      reject(err)
    })
    req.on('close', () => clearTimeout(timer))
    req.end()
  })
}

function buildAuthHeaders(session: EzaiSessionSnapshot): Record<string, string> {
  const headers: Record<string, string> = {
    'accept': 'application/json',
    'user-agent': 'dsh-toolbox/0.1.0',
  }
  if (session.cookies) {
    headers.cookie = session.cookies
  }
  if (session.decryptedApiKey) {
    headers.authorization = `Bearer ${session.decryptedApiKey}`
    headers['x-ezai-api-key'] = session.decryptedApiKey
  }
  return headers
}

async function fetchRemotePluginsFromServer(session: EzaiSessionSnapshot): Promise<RemotePluginMeta[] | null> {
  if (!session.cookies && !session.decryptedApiKey) {
    return null
  }
  const baseUrl = resolveEzaiBaseUrl()
  const q = new URLSearchParams()
  if (session.user?.id !== undefined) q.set('user_id', String(session.user.id))
  if (session.user?.email) q.set('email', session.user.email)
  const query = q.toString()
  const url = `${baseUrl}/api/ezai/plugins${query ? `?${query}` : ''}`
  try {
    const res = await httpGetBuffer(url, buildAuthHeaders(session))
    if (res.statusCode < 200 || res.statusCode >= 300) {
      return null
    }
    const payload = JSON.parse(res.body.toString('utf8')) as { status_code?: number; data?: RemotePluginMeta[] }
    if (payload.status_code !== 200 || !Array.isArray(payload.data)) {
      return null
    }
    return payload.data
  } catch {
    return null
  }
}

export async function readInstalledManifests(): Promise<Map<string, InstalledPluginManifest>> {
  const root = resolvePluginsRoot()
  const map = new Map<string, InstalledPluginManifest>()
  let entries: string[]
  try {
    entries = await readdir(root)
  } catch {
    return map
  }
  for (const dirName of entries) {
    const key = sanitizeKey(dirName)
    if (!key) continue
    try {
      const manifestPath = path.join(root, key, 'manifest.json')
      const raw = await readFile(manifestPath, 'utf8')
      const parsed = JSON.parse(raw) as InstalledPluginManifest
      if (parsed && parsed.plugin_key === key && parsed.package_name) {
        map.set(key, parsed)
      }
    } catch {
      // ignore invalid manifest
    }
  }
  return map
}

const VIEW_CONTENT_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
}

async function detectInstalledPluginView(
  pluginKey: string,
  packageDir: string,
): Promise<{ entryUrl?: string; manualUrl?: string }> {
  const entryCandidates = ['assets/index.html', 'index.html']
  const manualCandidates = ['assets/manual.html', 'manual.html']
  let entryUrl: string | undefined
  let manualUrl: string | undefined
  for (const rel of entryCandidates) {
    if (await fileExists(path.join(packageDir, rel))) {
      entryUrl = `/api/dsh-toolbox/plugin-view/${encodeURIComponent(pluginKey)}/${rel}`
      break
    }
  }
  for (const rel of manualCandidates) {
    if (await fileExists(path.join(packageDir, rel))) {
      manualUrl = `/api/dsh-toolbox/plugin-view/${encodeURIComponent(pluginKey)}/${rel}`
      break
    }
  }
  return { entryUrl, manualUrl }
}

export async function readInstalledPluginAsset(
  pluginKey: string,
  requestedRelPath: string,
): Promise<{ body: Buffer; contentType: string } | null> {
  const key = sanitizeKey(pluginKey)
  if (!key) return null
  const packageDir = path.resolve(resolvePluginsRoot(), key, 'package')
  const cleaned = requestedRelPath.replace(/\\/g, '/').replace(/^\/+/, '')
  if (!cleaned || cleaned.includes('..')) return null
  const resolved = path.resolve(packageDir, cleaned)
  if (resolved !== packageDir && !resolved.startsWith(packageDir + path.sep)) {
    return null
  }
  const ext = path.extname(resolved).toLowerCase()
  const contentType = VIEW_CONTENT_TYPES[ext]
  if (!contentType) return null
  try {
    const body = await readFile(resolved)
    return { body, contentType }
  } catch {
    return null
  }
}

function toPluginWorkflowDefinition(
  meta: {
    plugin_key: string
    package_name?: string
    name: string
    description?: string
    category?: string
    version: string
    package_size?: number
  },
  status: PluginInstallStatus,
  locale: ToolboxLocale,
  remoteVersion?: string,
  viewUrls?: { entryUrl?: string; manualUrl?: string },
): WorkflowDefinition {
  const badgeText =
    status === 'not_installed'
      ? (locale === 'en' ? 'Install' : '可安装')
      : status === 'update_available'
        ? (locale === 'en' ? 'Update' : '有更新')
        : `v${meta.version}`

  return {
    id: meta.plugin_key,
    name: meta.name,
    category: meta.category || (locale === 'en' ? 'Plugin' : '扩展插件'),
    description: meta.description || '',
    badge: badgeText,
    kind: 'dsh-plugin',
    source: 'remote',
    pluginStatus: status,
    ...(meta.package_name ? { packageName: meta.package_name } : {}),
    version: meta.version,
    ...(remoteVersion ? { remoteVersion } : {}),
    ...(meta.package_size !== undefined ? { packageSize: meta.package_size } : {}),
    ...(viewUrls?.entryUrl ? { runtimeEntryUrl: viewUrls.entryUrl } : {}),
    ...(viewUrls?.manualUrl ? { runtimeManualUrl: viewUrls.manualUrl } : {}),
    fields: [],
  }
}

export async function listPluginWorkflowDefinitions(
  locale: ToolboxLocale,
  desktopCtx?: DesktopProfileContextInfo,
): Promise<{
  workflows: WorkflowDefinition[]
  removedPlugins: string[]
  restartRequired: boolean
}> {
  const [session, installedMap] = await Promise.all([
    readEzaiSession(),
    readInstalledManifests(),
  ])

  const remoteList = session ? await fetchRemotePluginsFromServer(session) : null
  const result: WorkflowDefinition[] = []
  const removedPlugins: string[] = []

  if (remoteList !== null) {
    const authorizedKeys = new Set<string>()
    for (const remote of remoteList) {
      const key = sanitizeKey(remote.plugin_key)
      if (!key) continue
      authorizedKeys.add(key)
      const local = installedMap.get(key)
      let status: PluginInstallStatus = 'not_installed'
      if (local) {
        const versionChanged = local.version !== remote.version
        const checksumChanged = Boolean(remote.checksum && local.checksum && remote.checksum !== local.checksum)
        status = versionChanged || checksumChanged ? 'update_available' : 'installed'
      }
      const viewUrls = local
        ? await detectInstalledPluginView(key, local.extracted_dir || path.join(resolvePluginsRoot(), key, 'package'))
        : undefined
      result.push(
        toPluginWorkflowDefinition(
          {
            ...remote,
            package_name: local?.package_name || remote.package_name,
            version: local?.version || remote.version,
          },
          status,
          locale,
          remote.version,
          viewUrls,
        ),
      )
    }

    // Automatically uninstall local plugins removed or revoked on the server
    for (const local of installedMap.values()) {
      const key = sanitizeKey(local.plugin_key)
      if (!key || authorizedKeys.has(key)) continue
      try {
        await uninstallLocalPlugin(key, desktopCtx)
        removedPlugins.push(local.name || local.package_name || key)
      } catch {
        // Ignore single cleanup failure so catalog refresh still succeeds
      }
    }

    return {
      workflows: result,
      removedPlugins,
      restartRequired: removedPlugins.length > 0,
    }
  }

  for (const local of installedMap.values()) {
    const viewUrls = await detectInstalledPluginView(
      local.plugin_key,
      local.extracted_dir || path.join(resolvePluginsRoot(), local.plugin_key, 'package'),
    )
    result.push(toPluginWorkflowDefinition(local, 'installed', locale, local.version, viewUrls))
  }
  return {
    workflows: result,
    removedPlugins: [],
    restartRequired: false,
  }
}

async function validateExtractedDshPlugin(packageDir: string): Promise<{
  packageName: string
  version: string
}> {
  const pkgJsonPath = path.join(packageDir, 'package.json')
  if (!(await fileExists(pkgJsonPath))) {
    throw new Error('解压后的插件缺少 package.json')
  }
  const raw = await readFile(pkgJsonPath, 'utf8')
  const parsed = JSON.parse(raw) as {
    name?: unknown
    version?: unknown
    dsh?: { bundle?: { patch?: unknown } }
  }

  const pkgName = typeof parsed.name === 'string' ? parsed.name.trim() : ''
  if (!pkgName || !NPM_NAME_PATTERN.test(pkgName)) {
    throw new Error('插件 package.json 中的 name 不符合 npm 包名规范')
  }

  const patchDecl = parsed.dsh?.bundle?.patch
  const patchList = typeof patchDecl === 'string'
    ? [patchDecl]
    : Array.isArray(patchDecl)
      ? patchDecl.filter((v): v is string => typeof v === 'string' && v.trim() !== '')
      : []

  if (patchList.length === 0) {
    throw new Error('插件 package.json 缺少 dsh.bundle.patch 声明，不是标准的 EZAI 插件')
  }

  for (const rel of patchList) {
    const normalized = rel.replace(/^\.\//, '')
    const full = path.resolve(packageDir, normalized)
    if (!full.startsWith(path.resolve(packageDir))) {
      throw new Error(`非法的 patch 路径: ${rel}`)
    }
    if (!(await fileExists(full))) {
      throw new Error(`插件缺少 dsh.bundle.patch 声明的配置文件: ${normalized}`)
    }
  }

  return {
    packageName: pkgName,
    version: typeof parsed.version === 'string' && parsed.version.trim() !== '' ? parsed.version.trim() : '1.0.0',
  }
}

async function writeProfilePackageJsonAtomic(profilePkgPath: string, data: Record<string, unknown>): Promise<void> {
  const tmpPath = `${profilePkgPath}.${process.pid}.${Date.now()}.tmp`
  await writeFile(tmpPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8')
  await rename(tmpPath, profilePkgPath)
}

async function registerPluginInProfile(
  profileDir: string,
  packageName: string,
  extractedDir: string,
): Promise<void> {
  const profilePkgPath = path.join(profileDir, 'package.json')
  if (!(await fileExists(profilePkgPath))) {
    return
  }

  const targetNodeModuleDir = packageNodeModulesPath(profileDir, packageName)
  await rm(targetNodeModuleDir, { recursive: true, force: true })
  await mkdir(path.dirname(targetNodeModuleDir), { recursive: true })
  await cp(extractedDir, targetNodeModuleDir, { recursive: true, force: true })

  const raw = await readFile(profilePkgPath, 'utf8')
  const manifest = JSON.parse(raw) as Record<string, unknown>
  const dependencies = (
    manifest.dependencies && typeof manifest.dependencies === 'object' && !Array.isArray(manifest.dependencies)
      ? { ...(manifest.dependencies as Record<string, string>) }
      : {}
  )
  dependencies[packageName] = `file:${extractedDir}`

  const dsh = (
    manifest.dsh && typeof manifest.dsh === 'object' && !Array.isArray(manifest.dsh)
      ? { ...(manifest.dsh as Record<string, unknown>) }
      : {}
  )
  const profileSection = (
    dsh.profile && typeof dsh.profile === 'object' && !Array.isArray(dsh.profile)
      ? { ...(dsh.profile as Record<string, unknown>) }
      : {}
  )
  const currentBundles = Array.isArray(profileSection.bundles)
    ? (profileSection.bundles as unknown[]).filter((v): v is string => typeof v === 'string')
    : []

  if (!currentBundles.includes(packageName)) {
    currentBundles.push(packageName)
  }

  profileSection.bundles = currentBundles
  dsh.profile = profileSection
  manifest.dependencies = dependencies
  manifest.dsh = dsh

  await writeProfilePackageJsonAtomic(profilePkgPath, manifest)
}

async function unregisterPluginFromProfile(profileDir: string, packageName: string): Promise<void> {
  if (!packageName || !NPM_NAME_PATTERN.test(packageName)) return

  const targetNodeModuleDir = packageNodeModulesPath(profileDir, packageName)
  await rm(targetNodeModuleDir, { recursive: true, force: true })

  const profilePkgPath = path.join(profileDir, 'package.json')
  if (!(await fileExists(profilePkgPath))) {
    return
  }

  const raw = await readFile(profilePkgPath, 'utf8')
  const manifest = JSON.parse(raw) as Record<string, unknown>

  if (manifest.dependencies && typeof manifest.dependencies === 'object' && !Array.isArray(manifest.dependencies)) {
    const deps = { ...(manifest.dependencies as Record<string, unknown>) }
    delete deps[packageName]
    manifest.dependencies = deps
  }

  if (manifest.dsh && typeof manifest.dsh === 'object' && !Array.isArray(manifest.dsh)) {
    const dsh = { ...(manifest.dsh as Record<string, unknown>) }
    if (dsh.profile && typeof dsh.profile === 'object' && !Array.isArray(dsh.profile)) {
      const profileSection = { ...(dsh.profile as Record<string, unknown>) }
      if (Array.isArray(profileSection.bundles)) {
        profileSection.bundles = (profileSection.bundles as unknown[]).filter(
          (v): v is string => typeof v === 'string' && v !== packageName,
        )
      }
      dsh.profile = profileSection
    }
    manifest.dsh = dsh
  }

  await writeProfilePackageJsonAtomic(profilePkgPath, manifest)
}

export async function installRemotePlugin(
  pluginKey: string,
  desktopCtx?: DesktopProfileContextInfo,
): Promise<{ manifest: InstalledPluginManifest; restartRequired: boolean }> {
  const key = sanitizeKey(pluginKey)
  if (!key) {
    throw new Error('Invalid plugin key')
  }
  const session = await readEzaiSession()
  if (!session || (!session.cookies && !session.decryptedApiKey)) {
    throw new Error('请先在左侧“我的账号”登录 EZAI 账号后再下载插件')
  }

  const remoteList = await fetchRemotePluginsFromServer(session)
  if (remoteList === null) {
    throw new Error('无法连接 EZAI 后台获取插件授权信息，请检查网络或登录状态')
  }

  const target = remoteList.find(item => item.plugin_key === key)
  if (!target) {
    throw new Error('当前账号未被授权使用该插件，或插件已下线')
  }

  const baseUrl = resolveEzaiBaseUrl()
  const headers = buildAuthHeaders(session)
  const qBase = new URLSearchParams({ plugin_key: key })
  if (session.user?.id !== undefined) qBase.set('user_id', String(session.user.id))
  if (session.user?.email) qBase.set('email', session.user.email)

  let archiveRes: { statusCode: number; body: Buffer } | null = null
  if (typeof target.download_url === 'string' && /^https?:\/\//i.test(target.download_url.trim())) {
    try {
      const directRes = await httpGetBuffer(target.download_url.trim(), { 'user-agent': 'dsh-toolbox/0.1.0' })
      if (directRes.statusCode >= 200 && directRes.statusCode < 300) {
        archiveRes = directRes
      }
    } catch {
      archiveRes = null
    }
  }
  if (archiveRes === null) {
    archiveRes = await httpGetBuffer(`${baseUrl}/api/ezai/plugins/download?${qBase.toString()}`, headers)
  }
  if (archiveRes.statusCode < 200 || archiveRes.statusCode >= 300) {
    throw new Error(`下载插件压缩包失败 (HTTP ${archiveRes.statusCode})`)
  }

  const actualChecksum = createHash('sha256').update(archiveRes.body).digest('hex')
  if (target.checksum && target.checksum !== actualChecksum) {
    throw new Error('插件压缩包校验失败 (SHA256 mismatch)')
  }

  const pluginRootDir = path.join(resolvePluginsRoot(), key)
  const extractedDir = path.join(pluginRootDir, 'package')
  await mkdir(pluginRootDir, { recursive: true })
  await extractZipBuffer(archiveRes.body, extractedDir)

  const validated = await validateExtractedDshPlugin(extractedDir)
  const profileDir = resolveDefaultProfileDir(desktopCtx)
  await registerPluginInProfile(profileDir, validated.packageName, extractedDir)

  const manifest: InstalledPluginManifest = {
    plugin_key: key,
    package_name: validated.packageName,
    name: target.name,
    description: target.description || '',
    category: target.category || '效率工具',
    version: target.version || validated.version,
    package_size: archiveRes.body.byteLength,
    checksum: actualChecksum,
    extracted_dir: extractedDir,
    installed_at: new Date().toISOString(),
  }
  await writeFile(path.join(pluginRootDir, 'manifest.json'), JSON.stringify(manifest, null, 2), 'utf8')
  return { manifest, restartRequired: true }
}

export async function uninstallLocalPlugin(
  pluginKey: string,
  desktopCtx?: DesktopProfileContextInfo,
): Promise<{ restartRequired: boolean }> {
  const key = sanitizeKey(pluginKey)
  if (!key) {
    throw new Error('Invalid plugin key')
  }
  const pluginRootDir = path.join(resolvePluginsRoot(), key)
  let packageName = ''
  try {
    const raw = await readFile(path.join(pluginRootDir, 'manifest.json'), 'utf8')
    const parsed = JSON.parse(raw) as Partial<InstalledPluginManifest>
    if (typeof parsed.package_name === 'string') {
      packageName = parsed.package_name
    }
  } catch {
    // ignore missing manifest
  }

  if (packageName) {
    const profileDir = resolveDefaultProfileDir(desktopCtx)
    await unregisterPluginFromProfile(profileDir, packageName)
  }

  await rm(pluginRootDir, { recursive: true, force: true })
  return { restartRequired: true }
}
