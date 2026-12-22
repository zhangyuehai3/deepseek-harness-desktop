import assert from 'node:assert/strict'
import { access, mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { listWorkflowDefinitions, runFixedWorkflow } from '../lib/workflows/registry.js'
import {
  listPluginWorkflowDefinitions,
  uninstallLocalPlugin,
} from '../lib/plugins/store.js'
import { extractZipBuffer } from '../lib/plugins/zip.js'

function buildMinimalZip(entries) {
  const localParts = []
  const centralParts = []
  let offset = 0

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8')
    const dataBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data, 'utf8')
    const localHeader = Buffer.alloc(30)
    localHeader.writeUInt32LE(0x04034b50, 0)
    localHeader.writeUInt16LE(20, 4)
    localHeader.writeUInt16LE(0, 6)
    localHeader.writeUInt16LE(0, 8) // stored
    localHeader.writeUInt16LE(0, 10)
    localHeader.writeUInt16LE(0, 12)
    localHeader.writeUInt32LE(0, 14) // crc32 ignored by extractor
    localHeader.writeUInt32LE(dataBuf.length, 18)
    localHeader.writeUInt32LE(dataBuf.length, 22)
    localHeader.writeUInt16LE(nameBuf.length, 26)
    localHeader.writeUInt16LE(0, 28)

    localParts.push(localHeader, nameBuf, dataBuf)

    const centralHeader = Buffer.alloc(46)
    centralHeader.writeUInt32LE(0x02014b50, 0)
    centralHeader.writeUInt16LE(20, 4)
    centralHeader.writeUInt16LE(20, 6)
    centralHeader.writeUInt16LE(0, 8)
    centralHeader.writeUInt16LE(0, 10)
    centralHeader.writeUInt16LE(0, 12)
    centralHeader.writeUInt16LE(0, 14)
    centralHeader.writeUInt32LE(0, 16)
    centralHeader.writeUInt32LE(dataBuf.length, 20)
    centralHeader.writeUInt32LE(dataBuf.length, 24)
    centralHeader.writeUInt16LE(nameBuf.length, 28)
    centralHeader.writeUInt16LE(0, 30)
    centralHeader.writeUInt16LE(0, 32)
    centralHeader.writeUInt16LE(0, 34)
    centralHeader.writeUInt16LE(0, 36)
    centralHeader.writeUInt32LE(0, 38)
    centralHeader.writeUInt32LE(offset, 42)

    centralParts.push(centralHeader, nameBuf)
    offset += localHeader.length + nameBuf.length + dataBuf.length
  }

  const centralSize = centralParts.reduce((sum, b) => sum + b.length, 0)
  const eocd = Buffer.alloc(22)
  eocd.writeUInt32LE(0x06054b50, 0)
  eocd.writeUInt16LE(0, 4)
  eocd.writeUInt16LE(0, 6)
  eocd.writeUInt16LE(entries.length, 8)
  eocd.writeUInt16LE(entries.length, 10)
  eocd.writeUInt32LE(centralSize, 12)
  eocd.writeUInt32LE(offset, 16)
  eocd.writeUInt16LE(0, 20)

  return Buffer.concat([...localParts, ...centralParts, eocd])
}

test('listWorkflowDefinitions returns fixed workflows in zh and en without skill dependency', () => {
  const zhWorkflows = listWorkflowDefinitions('zh')
  assert.ok(zhWorkflows.length >= 3)
  assert.equal(zhWorkflows.find(item => item.id === 'system-diagnostics')?.name, '本机环境体检')
  assert.equal(zhWorkflows.find(item => item.id === 'json-formatter')?.name, 'JSON 校验与格式化')
  assert.equal(zhWorkflows.find(item => item.id === 'text-batch-transform')?.name, '文本批处理工作流')

  const enWorkflows = listWorkflowDefinitions('en')
  assert.ok(enWorkflows.length >= 3)
  assert.equal(enWorkflows.find(item => item.id === 'system-diagnostics')?.name, 'System Diagnostics')
  assert.equal(enWorkflows.find(item => item.id === 'json-formatter')?.name, 'JSON Validator & Formatter')
  assert.equal(enWorkflows.find(item => item.id === 'text-batch-transform')?.name, 'Text Batch Transform')
})

test('json-formatter formats and validates JSON inline in zh and en', async () => {
  const okResult = await runFixedWorkflow('json-formatter', {
    mode: 'sort-keys',
    source: '{"b":1,"a":2}',
  }, 'zh')
  assert.equal(okResult.status, 'success')
  assert.equal(okResult.output, '{\n  "a": 2,\n  "b": 1\n}')
  assert.match(okResult.summary, /JSON 校验通过/)

  const enResult = await runFixedWorkflow('json-formatter', {
    mode: 'sort-keys',
    source: '{"b":1,"a":2}',
  }, 'en')
  assert.equal(enResult.status, 'success')
  assert.match(enResult.summary, /Valid JSON/)

  const errResult = await runFixedWorkflow('json-formatter', {
    mode: 'pretty',
    source: '{bad json}',
  }, 'en')
  assert.equal(errResult.status, 'error')
  assert.match(errResult.summary, /Execution failed:/)
})

test('text-batch-transform deduplicates lines in zh and en', async () => {
  const result = await runFixedWorkflow('text-batch-transform', {
    action: 'dedupe',
    text: 'a\nb\na\nc',
  }, 'en')
  assert.equal(result.status, 'success')
  assert.equal(result.output, 'a\nb\nc')
  assert.match(result.summary, /Batch transform complete:/)
})

test('unknown workflow returns localized error status cleanly', async () => {
  const zhResult = await runFixedWorkflow('non-existent-workflow', {}, 'zh')
  assert.equal(zhResult.status, 'error')
  assert.match(zhResult.summary, /未找到工作流/)

  const enResult = await runFixedWorkflow('non-existent-workflow', {}, 'en')
  assert.equal(enResult.status, 'error')
  assert.match(enResult.summary, /Workflow not found/)
})

test('extractZipBuffer extracts wrapper dir and blocks path traversal', async () => {
  const tmpRoot = await mkdtemp(path.join(os.tmpdir(), 'dsh-toolbox-zip-'))
  try {
    const zipBuf = buildMinimalZip([
      { name: 'my-plugin/package.json', data: '{"name":"dsh-plugin-demo","version":"1.0.0"}' },
      { name: 'my-plugin/dsh.patch.yaml', data: '[]\n' },
      { name: '__MACOSX/._package.json', data: 'junk' },
    ])
    const targetDir = path.join(tmpRoot, 'extracted')
    await extractZipBuffer(zipBuf, targetDir)
    const pkgRaw = await readFile(path.join(targetDir, 'package.json'), 'utf8')
    assert.match(pkgRaw, /dsh-plugin-demo/)

    const badZip = buildMinimalZip([
      { name: '../evil.txt', data: 'nope' },
    ])
    await assert.rejects(() => extractZipBuffer(badZip, path.join(tmpRoot, 'bad')), /压缩包内包含越界路径/)
  } finally {
    await rm(tmpRoot, { recursive: true, force: true })
  }
})

test('local installed standard DSH plugin store discovers and uninstalls cleanly', async () => {
  const tmpRoot = await mkdtemp(path.join(os.tmpdir(), 'dsh-toolbox-test-'))
  const prevPluginsDir = process.env.DSH_TOOLBOX_PLUGINS_DIR
  const prevDshHome = process.env.DSH_HOME
  process.env.DSH_TOOLBOX_PLUGINS_DIR = path.join(tmpRoot, '.dsh-toolbox', 'plugins')
  process.env.DSH_HOME = tmpRoot

  try {
    const pluginDir = path.join(tmpRoot, '.dsh-toolbox', 'plugins', 'cdn-cabinet-viewer')
    const pkgDir = path.join(pluginDir, 'package')
    await mkdir(pkgDir, { recursive: true })
    await writeFile(path.join(pkgDir, 'package.json'), JSON.stringify({
      name: '@ezai/cdn-cabinet-viewer',
      version: '1.1.0',
      dsh: { bundle: { patch: 'dsh.patch.yaml' } },
    }), 'utf8')
    await writeFile(path.join(pluginDir, 'manifest.json'), JSON.stringify({
      plugin_key: 'cdn-cabinet-viewer',
      package_name: '@ezai/cdn-cabinet-viewer',
      name: 'CDN 机柜布线工具',
      description: 'Test DSH plugin',
      category: '机房运维',
      version: '1.1.0',
      package_size: 128,
      checksum: 'abc',
      extracted_dir: pkgDir,
      installed_at: new Date().toISOString(),
    }), 'utf8')

    const profileDir = path.join(tmpRoot, 'profiles', 'desktop')
    const profilePkgDir = path.join(profileDir, 'node_modules', '@ezai', 'cdn-cabinet-viewer')
    await mkdir(profilePkgDir, { recursive: true })
    await writeFile(path.join(profilePkgDir, 'package.json'), '{}', 'utf8')
    await writeFile(path.join(profileDir, 'package.json'), JSON.stringify({
      dependencies: { '@ezai/cdn-cabinet-viewer': 'file:../../.dsh-toolbox/plugins/cdn-cabinet-viewer/package' },
      dsh: { profile: { bundles: ['@deepseek-ai/dsh-web-app', '@ezai/cdn-cabinet-viewer'] } },
    }, null, 2), 'utf8')

    const list = await listPluginWorkflowDefinitions('zh')
    assert.equal(list.length, 1)
    assert.equal(list[0].id, 'cdn-cabinet-viewer')
    assert.equal(list[0].kind, 'dsh-plugin')
    assert.equal(list[0].packageName, '@ezai/cdn-cabinet-viewer')
    assert.equal(list[0].pluginStatus, 'installed')

    const uninstallRes = await uninstallLocalPlugin('cdn-cabinet-viewer', { profileDir })
    assert.equal(uninstallRes.restartRequired, true)
    const afterList = await listPluginWorkflowDefinitions('zh')
    assert.equal(afterList.length, 0)

    const updatedProfilePkg = JSON.parse(await readFile(path.join(profileDir, 'package.json'), 'utf8'))
    assert.equal(updatedProfilePkg.dependencies['@ezai/cdn-cabinet-viewer'], undefined)
    assert.deepEqual(updatedProfilePkg.dsh.profile.bundles, ['@deepseek-ai/dsh-web-app'])
    await assert.rejects(() => access(profilePkgDir))
  } finally {
    if (prevPluginsDir === undefined) delete process.env.DSH_TOOLBOX_PLUGINS_DIR
    else process.env.DSH_TOOLBOX_PLUGINS_DIR = prevPluginsDir
    if (prevDshHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = prevDshHome
    await rm(tmpRoot, { recursive: true, force: true })
  }
})
