import { execFile } from 'node:child_process';
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import { promisify } from 'node:util';
import os from 'node:os';
import process from 'node:process';
const execFileAsync = promisify(execFile);
export function normalizeLocale(raw) {
    if (typeof raw === 'string' && raw.toLowerCase().startsWith('en')) {
        return 'en';
    }
    return 'zh';
}
function pick(text, locale) {
    return text[locale] ?? text.zh;
}
async function probeVersion(cmd, args, locale) {
    try {
        const { stdout, stderr } = await execFileAsync(cmd, [...args], { timeout: 3000 });
        const text = (stdout || stderr).trim().split('\n')[0]?.trim();
        return text || 'unknown';
    }
    catch {
        return locale === 'en' ? 'Not installed' : '未安装';
    }
}
function formatBytes(bytes) {
    const gb = bytes / (1024 ** 3);
    return `${gb.toFixed(1)} GB`;
}
async function probeHttpEndpoint(rawUrl, timeoutMs = 3000) {
    let parsed;
    try {
        parsed = new URL(rawUrl);
    }
    catch {
        return { url: rawUrl, dnsResolved: false, reachable: false, error: 'invalid url' };
    }
    const startedAt = Date.now();
    let resolvedIp;
    try {
        const lookup = await dns.lookup(parsed.hostname);
        resolvedIp = lookup.address;
    }
    catch (err) {
        return {
            url: rawUrl,
            dnsResolved: false,
            reachable: false,
            latencyMs: Date.now() - startedAt,
            error: err instanceof Error ? err.message : 'dns lookup failed',
        };
    }
    return new Promise((resolve) => {
        const client = parsed.protocol === 'https:' ? https : http;
        const req = client.request(rawUrl, { method: 'HEAD', timeout: timeoutMs, headers: { 'user-agent': 'dsh-toolbox/0.1.0' } }, (res) => {
            res.resume();
            resolve({
                url: rawUrl,
                dnsResolved: true,
                resolvedIp,
                reachable: true,
                statusCode: res.statusCode ?? 0,
                latencyMs: Date.now() - startedAt,
            });
        });
        req.on('timeout', () => {
            req.destroy(new Error(`timeout after ${timeoutMs}ms`));
        });
        req.on('error', (err) => {
            resolve({
                url: rawUrl,
                dnsResolved: true,
                resolvedIp,
                reachable: false,
                latencyMs: Date.now() - startedAt,
                error: err instanceof Error ? err.message : 'request failed',
            });
        });
        req.end();
    });
}
async function probeMacSystemProxy() {
    if (process.platform !== 'darwin')
        return null;
    try {
        const { stdout } = await execFileAsync('scutil', ['--proxy'], { timeout: 2000 });
        const readFlag = (key) => new RegExp(`\\b${key}\\s*:\\s*1\\b`).test(stdout);
        const readVal = (key) => {
            const m = new RegExp(`\\b${key}\\s*:\\s*([^\\n]+)`).exec(stdout);
            return m?.[1]?.trim();
        };
        const httpEnabled = readFlag('HTTPEnable');
        const httpsEnabled = readFlag('HTTPSEnable');
        const socksEnabled = readFlag('SOCKSEnable');
        if (!httpEnabled && !httpsEnabled && !socksEnabled) {
            return { enabled: false };
        }
        return {
            enabled: true,
            ...(httpEnabled ? { http: `${readVal('HTTPProxy') ?? ''}:${readVal('HTTPPort') ?? ''}` } : {}),
            ...(httpsEnabled ? { https: `${readVal('HTTPSProxy') ?? ''}:${readVal('HTTPSPort') ?? ''}` } : {}),
            ...(socksEnabled ? { socks: `${readVal('SOCKSProxy') ?? ''}:${readVal('SOCKSPort') ?? ''}` } : {}),
        };
    }
    catch {
        return null;
    }
}
async function probeNetworkEnvironment(locale) {
    const ifaces = os.networkInterfaces();
    const activeInterfaces = [];
    for (const [name, list] of Object.entries(ifaces)) {
        for (const item of list ?? []) {
            if (item.internal)
                continue;
            if (item.family === 'IPv4' || item.family === 'IPv6') {
                activeInterfaces.push({ name, family: item.family, address: item.address });
            }
        }
    }
    const envProxy = {
        httpProxy: process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || null,
        allProxy: process.env.ALL_PROXY || process.env.all_proxy || null,
        noProxy: process.env.NO_PROXY || process.env.no_proxy || null,
    };
    const systemProxy = await probeMacSystemProxy();
    const ezaiBaseUrl = (process.env.EZAI_BASE_URL || 'https://www.ezsvsbox.com').trim().replace(/\/+$/, '');
    const [ezaiProbe, consoleProbe] = await Promise.all([
        probeHttpEndpoint(ezaiBaseUrl),
        probeHttpEndpoint('https://www.ezsvsbox.com'),
    ]);
    const hasInterface = activeInterfaces.length > 0;
    const status = !hasInterface
        ? 'offline'
        : ezaiProbe.reachable
            ? 'online'
            : 'degraded';
    const summaryLabel = status === 'online'
        ? (locale === 'en' ? `Online (${ezaiProbe.latencyMs ?? 0}ms)` : `正常 (${ezaiProbe.latencyMs ?? 0}ms)`)
        : status === 'degraded'
            ? (locale === 'en' ? 'Restricted / EZAI Unreachable' : '受限 / 服务端不可达')
            : (locale === 'en' ? 'Offline' : '无可用网络');
    return {
        summaryLabel,
        details: {
            status,
            activeInterfaces,
            envProxy,
            ...(systemProxy ? { systemProxy } : {}),
            ezaiServer: ezaiProbe,
            consoleServer: consoleProbe,
        },
    };
}
function formatJsonValue(value, indent) {
    return JSON.stringify(value, null, indent);
}
function transformLines(lines, action, pattern, replacement, locale) {
    const sortLocale = locale === 'en' ? 'en-US' : 'zh-CN';
    switch (action) {
        case 'dedupe':
            return [...new Set(lines)];
        case 'sort-asc':
            return [...lines].sort((a, b) => a.localeCompare(b, sortLocale));
        case 'sort-desc':
            return [...lines].sort((a, b) => b.localeCompare(a, sortLocale));
        case 'trim-empty':
            return lines.map(line => line.trim()).filter(line => line.length > 0);
        case 'line-numbers':
            return lines.map((line, index) => `${index + 1}. ${line}`);
        case 'upper':
            return lines.map(line => line.toUpperCase());
        case 'lower':
            return lines.map(line => line.toLowerCase());
        case 'regex-replace': {
            if (!pattern) {
                throw new Error(locale === 'en'
                    ? 'Regex Pattern is required for Regex Replace'
                    : '正则替换模式需要填写“匹配正则”字段');
            }
            const regex = new RegExp(pattern, 'g');
            return lines.map(line => line.replace(regex, replacement));
        }
        default:
            throw new Error(locale === 'en'
                ? `Unsupported batch action: ${action}`
                : `不支持的批处理操作: ${action}`);
    }
}
export const WORKFLOW_REGISTRY = [
    {
        id: 'system-diagnostics',
        name: { zh: '本机环境体检', en: 'System Diagnostics' },
        category: { zh: '系统运维', en: 'System' },
        description: {
            zh: '一键检测当前设备的操作系统、CPU、内存负载、Node / Git / Python 工具链版本及当前网络环境状态，直接在面板内输出结构化结果。',
            en: 'Inspect OS, CPU, memory usage, Node / Git / Python toolchain versions, and current network status with structured inline output.',
        },
        badge: { zh: '内置', en: 'Built-in' },
        fields: [
            {
                key: 'includeEnvSummary',
                label: {
                    zh: '附带运行环境摘要（Shell / Home / 时区）',
                    en: 'Include runtime environment summary (Shell / Home / Timezone)',
                },
                type: 'boolean',
                defaultValue: true,
            },
            {
                key: 'includeNetworkCheck',
                label: {
                    zh: '检测当前网络环境状态（网卡 / 代理 / DNS / 服务端连通性）',
                    en: 'Check network environment (interfaces / proxy / DNS / server reachability)',
                },
                type: 'boolean',
                defaultValue: true,
            },
        ],
        async execute(input, locale) {
            const includeEnv = input.includeEnvSummary !== false;
            const includeNetwork = input.includeNetworkCheck !== false;
            const [gitVersion, pythonVersion, networkInfo] = await Promise.all([
                probeVersion('git', ['--version'], locale),
                probeVersion('python3', ['--version'], locale),
                includeNetwork ? probeNetworkEnvironment(locale) : Promise.resolve(null),
            ]);
            const totalMem = os.totalmem();
            const freeMem = os.freemem();
            const usedMem = totalMem - freeMem;
            const cpus = os.cpus();
            const report = {
                platform: `${os.type()} ${os.release()} (${os.arch()})`,
                hostname: os.hostname(),
                nodeVersion: process.version,
                gitVersion,
                pythonVersion,
                cpuModel: cpus[0]?.model ?? 'unknown',
                cpuCores: cpus.length,
                memory: {
                    total: formatBytes(totalMem),
                    used: formatBytes(usedMem),
                    free: formatBytes(freeMem),
                },
                uptimeMinutes: Math.round(os.uptime() / 60),
            };
            if (includeEnv) {
                report.runtime = {
                    shell: process.env.SHELL || 'unknown',
                    homeDir: os.homedir(),
                    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
                };
            }
            if (networkInfo) {
                report.network = networkInfo.details;
            }
            const metrics = [
                { label: 'Node', value: process.version },
                {
                    label: locale === 'en' ? 'CPU Cores' : 'CPU 核心',
                    value: locale === 'en' ? `${cpus.length} cores` : `${cpus.length} 核`,
                },
                { label: locale === 'en' ? 'Free Memory' : '可用内存', value: formatBytes(freeMem) },
                { label: 'Git', value: gitVersion.replace(/^git version\s+/i, '') },
            ];
            if (networkInfo) {
                metrics.push({
                    label: locale === 'en' ? 'Network' : '网络环境',
                    value: networkInfo.summaryLabel,
                });
            }
            return {
                summary: locale === 'en'
                    ? `Diagnostics complete: ${os.platform()} (${os.arch()}), Node ${process.version}, ${formatBytes(freeMem)} free memory${networkInfo ? `, Network: ${networkInfo.summaryLabel}` : ''}`
                    : `已完成本机体检：${os.platform()} (${os.arch()})，Node ${process.version}，可用内存 ${formatBytes(freeMem)}${networkInfo ? `，网络环境：${networkInfo.summaryLabel}` : ''}`,
                output: JSON.stringify(report, null, 2),
                metrics,
            };
        },
    },
    {
        id: 'json-formatter',
        name: { zh: 'JSON 校验与格式化', en: 'JSON Validator & Formatter' },
        category: { zh: '开发工具', en: 'DevTools' },
        description: {
            zh: '对输入的 JSON 文本进行语法校验、美化缩进、压缩单行或按键名排序，适合快速排查接口返回与配置文件。',
            en: 'Validate, pretty-print, minify, or sort keys of JSON payloads for quick API and config inspection.',
        },
        badge: { zh: '常用', en: 'Popular' },
        fields: [
            {
                key: 'mode',
                label: { zh: '处理模式', en: 'Mode' },
                type: 'select',
                defaultValue: 'pretty',
                options: [
                    { label: { zh: '美化格式化（2 空格缩进）', en: 'Pretty Print (2 spaces)' }, value: 'pretty' },
                    { label: { zh: '美化格式化（4 空格缩进）', en: 'Pretty Print (4 spaces)' }, value: 'pretty-4' },
                    { label: { zh: '压缩为单行', en: 'Minify (Single line)' }, value: 'minify' },
                    { label: { zh: '按键名排序并格式化', en: 'Sort Keys & Format' }, value: 'sort-keys' },
                ],
            },
            {
                key: 'source',
                label: { zh: 'JSON 原文', en: 'JSON Input' },
                type: 'textarea',
                required: true,
                placeholder: {
                    zh: '粘贴需要校验或格式化的 JSON 字符串，例如 {"b":1,"a":2}',
                    en: 'Paste JSON string to validate or format, e.g. {"b":1,"a":2}',
                },
                defaultValue: '{\n  "service": "ezai-toolbox",\n  "status": "ready",\n  "items": [3, 1, 2]\n}',
            },
        ],
        async execute(input, locale) {
            const raw = typeof input.source === 'string' ? input.source.trim() : '';
            if (!raw) {
                throw new Error(locale === 'en'
                    ? 'Please enter JSON input to process'
                    : '请输入需要处理的 JSON 原文');
            }
            const parsed = JSON.parse(raw);
            const mode = typeof input.mode === 'string' ? input.mode : 'pretty';
            const sortDeep = (val) => {
                if (Array.isArray(val))
                    return val.map(sortDeep);
                if (val !== null && typeof val === 'object') {
                    return Object.fromEntries(Object.entries(val)
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([k, v]) => [k, sortDeep(v)]));
                }
                return val;
            };
            let output;
            if (mode === 'minify') {
                output = JSON.stringify(parsed);
            }
            else if (mode === 'pretty-4') {
                output = formatJsonValue(parsed, 4);
            }
            else if (mode === 'sort-keys') {
                output = formatJsonValue(sortDeep(parsed), 2);
            }
            else {
                output = formatJsonValue(parsed, 2);
            }
            const keyCount = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
                ? Object.keys(parsed).length
                : Array.isArray(parsed)
                    ? parsed.length
                    : 1;
            const lineCount = output.split('\n').length;
            return {
                summary: locale === 'en'
                    ? `Valid JSON (mode: ${mode}), ${lineCount} lines`
                    : `JSON 校验通过（模式：${mode}），共 ${lineCount} 行`,
                output,
                metrics: [
                    {
                        label: locale === 'en' ? 'Status' : '状态',
                        value: locale === 'en' ? 'Valid JSON' : '合法 JSON',
                    },
                    { label: locale === 'en' ? 'Top-level Items' : '顶层项数', value: String(keyCount) },
                    { label: locale === 'en' ? 'Output Chars' : '输出字符', value: String(output.length) },
                ],
            };
        },
    },
    {
        id: 'text-batch-transform',
        name: { zh: '文本批处理工作流', en: 'Text Batch Transform' },
        category: { zh: '文本处理', en: 'Text' },
        description: {
            zh: '对多行文本执行去重、排序、去空行、添加行号、大小写转换或正则批量替换，无需切换到对话界面。',
            en: 'Deduplicate, sort, trim empty lines, number lines, change case, or regex-replace multiline text inline.',
        },
        badge: { zh: '效率', en: 'Utility' },
        fields: [
            {
                key: 'action',
                label: { zh: '批处理动作', en: 'Action' },
                type: 'select',
                defaultValue: 'dedupe',
                options: [
                    { label: { zh: '按行去重（保留首次出现）', en: 'Deduplicate lines (keep first)' }, value: 'dedupe' },
                    { label: { zh: '升序排序', en: 'Sort Ascending' }, value: 'sort-asc' },
                    { label: { zh: '降序排序', en: 'Sort Descending' }, value: 'sort-desc' },
                    { label: { zh: '去除首尾空格与空行', en: 'Trim & Remove Empty Lines' }, value: 'trim-empty' },
                    { label: { zh: '添加序号', en: 'Add Line Numbers' }, value: 'line-numbers' },
                    { label: { zh: '全部转大写', en: 'UPPERCASE' }, value: 'upper' },
                    { label: { zh: '全部转小写', en: 'lowercase' }, value: 'lower' },
                    { label: { zh: '正则批量替换', en: 'Regex Replace' }, value: 'regex-replace' },
                ],
            },
            {
                key: 'pattern',
                label: {
                    zh: '匹配正则（仅“正则批量替换”时需要）',
                    en: 'Regex Pattern (for Regex Replace)',
                },
                type: 'text',
                placeholder: { zh: '例如 \\s+ 或 ^prefix_', en: 'e.g. \\s+ or ^prefix_' },
                defaultValue: '',
            },
            {
                key: 'replacement',
                label: {
                    zh: '替换为（仅“正则批量替换”时需要）',
                    en: 'Replacement (for Regex Replace)',
                },
                type: 'text',
                placeholder: { zh: '替换后的文本', en: 'Replacement text' },
                defaultValue: '',
            },
            {
                key: 'text',
                label: { zh: '待处理文本', en: 'Input Text' },
                type: 'textarea',
                required: true,
                placeholder: { zh: '输入多行文本...', en: 'Enter multiline text...' },
                defaultValue: 'alpha\nbeta\nalpha\ngamma',
            },
        ],
        async execute(input, locale) {
            const raw = typeof input.text === 'string' ? input.text : '';
            if (!raw.trim()) {
                throw new Error(locale === 'en'
                    ? 'Please enter input text'
                    : '请输入待处理文本');
            }
            const action = typeof input.action === 'string' ? input.action : 'dedupe';
            const pattern = typeof input.pattern === 'string' ? input.pattern : '';
            const replacement = typeof input.replacement === 'string' ? input.replacement : '';
            const inputLines = raw.replace(/\r\n/g, '\n').split('\n');
            const outputLines = transformLines(inputLines, action, pattern, replacement, locale);
            const output = outputLines.join('\n');
            return {
                summary: locale === 'en'
                    ? `Batch transform complete: ${inputLines.length} input lines -> ${outputLines.length} output lines`
                    : `文本批处理完成：输入 ${inputLines.length} 行，输出 ${outputLines.length} 行`,
                output,
                metrics: [
                    { label: locale === 'en' ? 'Input Lines' : '输入行数', value: String(inputLines.length) },
                    { label: locale === 'en' ? 'Output Lines' : '输出行数', value: String(outputLines.length) },
                    { label: locale === 'en' ? 'Action' : '动作', value: action },
                ],
            };
        },
    },
];
function serializeField(field, locale) {
    return {
        key: field.key,
        label: pick(field.label, locale),
        type: field.type,
        ...(field.required !== undefined ? { required: field.required } : {}),
        ...(field.placeholder ? { placeholder: pick(field.placeholder, locale) } : {}),
        ...(field.defaultValue !== undefined ? { defaultValue: field.defaultValue } : {}),
        ...(field.options
            ? {
                options: field.options.map(opt => ({
                    label: pick(opt.label, locale),
                    value: opt.value,
                })),
            }
            : {}),
    };
}
export function listWorkflowDefinitions(locale = 'zh') {
    const resolved = normalizeLocale(locale);
    return WORKFLOW_REGISTRY.map(wf => ({
        id: wf.id,
        name: pick(wf.name, resolved),
        category: pick(wf.category, resolved),
        description: pick(wf.description, resolved),
        ...(wf.badge ? { badge: pick(wf.badge, resolved) } : {}),
        ...(wf.kind ? { kind: wf.kind } : {}),
        fields: wf.fields.map(field => serializeField(field, resolved)),
    }));
}
export async function runFixedWorkflow(workflowId, input, locale = 'zh') {
    const resolved = normalizeLocale(locale);
    const startedAt = Date.now();
    const workflow = WORKFLOW_REGISTRY.find(item => item.id === workflowId);
    if (!workflow) {
        return {
            workflowId,
            workflowName: workflowId,
            status: 'error',
            summary: resolved === 'en'
                ? `Workflow not found: ${workflowId}`
                : `未找到工作流: ${workflowId}`,
            output: '',
            durationMs: Date.now() - startedAt,
            executedAt: new Date().toISOString(),
        };
    }
    const localizedName = pick(workflow.name, resolved);
    try {
        const outcome = await workflow.execute(input, resolved);
        return {
            workflowId: workflow.id,
            workflowName: localizedName,
            status: 'success',
            summary: outcome.summary,
            output: outcome.output,
            ...(outcome.metrics ? { metrics: outcome.metrics } : {}),
            durationMs: Date.now() - startedAt,
            executedAt: new Date().toISOString(),
        };
    }
    catch (cause) {
        const message = cause instanceof Error ? cause.message : String(cause);
        return {
            workflowId: workflow.id,
            workflowName: localizedName,
            status: 'error',
            summary: resolved === 'en'
                ? `Execution failed: ${message}`
                : `执行失败：${message}`,
            output: message,
            durationMs: Date.now() - startedAt,
            executedAt: new Date().toISOString(),
        };
    }
}
