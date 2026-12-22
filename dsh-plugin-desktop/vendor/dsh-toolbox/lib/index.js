/** dsh-toolbox — host face: fixed workflow catalog, remote plugin archive installer, and execution endpoints. */
import { installRemotePlugin, listPluginWorkflowDefinitions, readInstalledPluginAsset, uninstallLocalPlugin, } from "./plugins/store.js";
import { listWorkflowDefinitions, normalizeLocale, runFixedWorkflow } from "./workflows/registry.js";
export const name = 'dsh-toolbox';
export const inject = ['webServer'];
const MAX_BODY_BYTES = 1024 * 1024;
function finishJson(res, statusCode, value) {
    res.statusCode = statusCode;
    res.setHeader('cache-control', 'no-store');
    res.setHeader('content-type', 'application/json; charset=utf-8');
    res.setHeader('x-content-type-options', 'nosniff');
    res.end(JSON.stringify(value));
}
function errorPayload(message) {
    return { error: message };
}
function isLoopbackHostname(hostname) {
    return hostname === '127.0.0.1' || hostname === 'localhost' || hostname === '::1' || hostname === '[::1]';
}
function parseHost(raw) {
    const input = raw.trim();
    if (input === '')
        return null;
    try {
        const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(input) ? input : `http://${input}`);
        return { hostname: url.hostname };
    }
    catch {
        return null;
    }
}
function networkGuard(req) {
    const rawHost = String(req.headers.host ?? '');
    const parsedHost = parseHost(rawHost);
    if (parsedHost === null)
        return 'forbidden: malformed host';
    if (!isLoopbackHostname(parsedHost.hostname))
        return 'forbidden: non-loopback host';
    const origin = req.headers.origin;
    if (origin !== undefined) {
        const parsedOrigin = parseHost(origin);
        if (parsedOrigin === null || parsedOrigin.hostname !== parsedHost.hostname) {
            return 'forbidden: cross-origin';
        }
    }
    const secFetchSite = req.headers['sec-fetch-site'];
    if (secFetchSite !== undefined && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
        return 'forbidden: cross-site';
    }
    return null;
}
function readQueryLocale(req) {
    const rawUrl = req.url ?? '';
    const queryIndex = rawUrl.indexOf('?');
    if (queryIndex < 0)
        return 'zh';
    const params = new URLSearchParams(rawUrl.slice(queryIndex + 1));
    return normalizeLocale(params.get('locale'));
}
async function readJson(req) {
    const declaredLength = req.headers['content-length'];
    if (declaredLength !== undefined) {
        if (!/^\d+$/.test(declaredLength))
            throw new SyntaxError('invalid content length');
        if (Number(declaredLength) > MAX_BODY_BYTES)
            throw new Error('body too large');
    }
    let size = 0;
    const chunks = [];
    for await (const chunk of req) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += buffer.byteLength;
        if (size > MAX_BODY_BYTES)
            throw new Error('body too large');
        chunks.push(buffer);
    }
    const text = Buffer.concat(chunks).toString('utf8');
    return JSON.parse(text);
}
function parseRunRequest(body) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new Error('invalid request body');
    }
    const { workflowId, input, locale } = body;
    if (typeof workflowId !== 'string' || workflowId.trim() === '') {
        throw new Error('workflowId is required');
    }
    if (input !== undefined && (typeof input !== 'object' || input === null || Array.isArray(input))) {
        throw new Error('input must be an object');
    }
    return {
        workflowId: workflowId.trim(),
        input: input ?? {},
        locale: normalizeLocale(locale),
    };
}
function parsePluginKeyBody(body) {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new Error('invalid request body');
    }
    const { pluginKey } = body;
    if (typeof pluginKey !== 'string' || pluginKey.trim() === '') {
        throw new Error('pluginKey is required');
    }
    return pluginKey.trim();
}
export function apply(ctx) {
    const resolveProfileDir = () => {
        const profiles = ctx.get?.('desktopProfiles');
        return profiles?.current?.dir;
    };
    ctx.effect(() => ctx.webServer.register({
        kind: 'prefix',
        path: '/api/dsh-toolbox/workflows',
        handler: async (req, res) => {
            const guard = networkGuard(req);
            if (guard !== null) {
                finishJson(res, 403, errorPayload(guard));
                return;
            }
            if (req.method !== 'GET') {
                finishJson(res, 405, errorPayload('method not allowed'));
                return;
            }
            const locale = readQueryLocale(req);
            const builtin = listWorkflowDefinitions(locale);
            const { workflows: plugins, removedPlugins, restartRequired } = await listPluginWorkflowDefinitions(locale, {
                profileDir: resolveProfileDir(),
            });
            finishJson(res, 200, {
                workflows: [...builtin, ...plugins],
                ...(removedPlugins.length > 0 ? { removedPlugins, restartRequired } : {}),
            });
        },
    }));
    ctx.effect(() => ctx.webServer.register({
        kind: 'prefix',
        path: '/api/dsh-toolbox/run',
        handler: async (req, res) => {
            const guard = networkGuard(req);
            if (guard !== null) {
                finishJson(res, 403, errorPayload(guard));
                return;
            }
            if (req.method !== 'POST') {
                finishJson(res, 405, errorPayload('method not allowed'));
                return;
            }
            try {
                const body = await readJson(req);
                const { workflowId, input, locale } = parseRunRequest(body);
                const result = await runFixedWorkflow(workflowId, input, locale);
                finishJson(res, result.status === 'success' ? 200 : 400, result);
            }
            catch (err) {
                const message = err instanceof Error ? err.message : 'failed to run workflow';
                finishJson(res, 400, errorPayload(message));
            }
        },
    }));
    ctx.effect(() => ctx.webServer.register({
        kind: 'prefix',
        path: '/api/dsh-toolbox/plugins',
        handler: async (req, res) => {
            const guard = networkGuard(req);
            if (guard !== null) {
                finishJson(res, 403, errorPayload(guard));
                return;
            }
            const urlPath = (req.url ?? '').split('?')[0] ?? '';
            if (urlPath.endsWith('/install')) {
                if (req.method !== 'POST') {
                    finishJson(res, 405, errorPayload('method not allowed'));
                    return;
                }
                try {
                    const body = await readJson(req);
                    const pluginKey = parsePluginKeyBody(body);
                    const { manifest, restartRequired } = await installRemotePlugin(pluginKey, {
                        profileDir: resolveProfileDir(),
                    });
                    finishJson(res, 200, { status: 'ok', manifest, restartRequired });
                }
                catch (err) {
                    const message = err instanceof Error ? err.message : 'failed to install plugin';
                    finishJson(res, 400, errorPayload(message));
                }
                return;
            }
            if (urlPath.endsWith('/uninstall')) {
                if (req.method !== 'POST') {
                    finishJson(res, 405, errorPayload('method not allowed'));
                    return;
                }
                try {
                    const body = await readJson(req);
                    const pluginKey = parsePluginKeyBody(body);
                    const { restartRequired } = await uninstallLocalPlugin(pluginKey, {
                        profileDir: resolveProfileDir(),
                    });
                    finishJson(res, 200, { status: 'ok', restartRequired });
                }
                catch (err) {
                    const message = err instanceof Error ? err.message : 'failed to uninstall plugin';
                    finishJson(res, 400, errorPayload(message));
                }
                return;
            }
            finishJson(res, 404, errorPayload('not found'));
        },
    }));
    ctx.effect(() => ctx.webServer.register({
        kind: 'prefix',
        path: '/api/dsh-toolbox/plugin-view',
        handler: async (req, res) => {
            const guard = networkGuard(req);
            if (guard !== null) {
                res.statusCode = 403;
                res.end(guard);
                return;
            }
            if (req.method !== 'GET') {
                res.statusCode = 405;
                res.end('method not allowed');
                return;
            }
            const rawPath = (req.url ?? '').split('?')[0] ?? '';
            const prefix = '/api/dsh-toolbox/plugin-view/';
            const rest = rawPath.startsWith(prefix) ? rawPath.slice(prefix.length) : '';
            const slashIdx = rest.indexOf('/');
            if (slashIdx <= 0) {
                res.statusCode = 404;
                res.end('not found');
                return;
            }
            const pluginKey = decodeURIComponent(rest.slice(0, slashIdx));
            const relPath = decodeURIComponent(rest.slice(slashIdx + 1));
            const asset = await readInstalledPluginAsset(pluginKey, relPath);
            if (!asset) {
                res.statusCode = 404;
                res.end('not found');
                return;
            }
            res.statusCode = 200;
            res.setHeader('cache-control', 'no-store');
            res.setHeader('content-type', asset.contentType);
            res.setHeader('x-content-type-options', 'nosniff');
            res.end(asset.body);
        },
    }));
}
