import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const name = 'dsh-easy-rag';
export const inject = ['webServer'];
const ASSETS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const MAX_BODY_BYTES = 50 * 1024 * 1024;
const DEFAULT_REQUEST_TIMEOUT_MS = 30_000;
const DEFAULT_CHAT_TIMEOUT_MS = 300_000;
const DEFAULT_BASE_URL = 'https://rag.ezsvs.com/api/v1';
const DEFAULT_API_KEY = 'sk-kiIezxdDfrpuKc9IUhUqJY_nlN1rg5l0yuwDD0rE34Y';
const DEFAULT_RESOURCE_URLS = 'handle';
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
function finish(res, statusCode, contentType, body) {
    res.statusCode = statusCode;
    res.setHeader('cache-control', 'no-store');
    res.setHeader('content-type', contentType);
    res.setHeader('x-content-type-options', 'nosniff');
    res.end(body);
}
function finishJson(res, statusCode, payload) {
    finish(res, statusCode, 'application/json; charset=utf-8', JSON.stringify(payload));
}
async function readBodyBuffer(req) {
    const chunks = [];
    let total = 0;
    for await (const chunk of req) {
        const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        total += buf.length;
        if (total > MAX_BODY_BYTES) {
            throw new Error('请求体超过 50 MB 上限');
        }
        chunks.push(buf);
    }
    return Buffer.concat(chunks);
}
function normalizeTargetUrl(rawBaseUrl, apiPath) {
    const base = rawBaseUrl.trim().replace(/\/+$/, '').replace(/\/api\/v1$/i, '');
    let parsed;
    try {
        parsed = new URL(base);
    }
    catch {
        throw new Error('API Base URL 格式无效');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('仅支持 http:// 或 https:// 协议');
    }
    const cleanPath = apiPath.startsWith('/') ? apiPath : `/${apiPath}`;
    if (!cleanPath.startsWith('/api/v1/')) {
        throw new Error('仅允许代理 /api/v1/* 接口');
    }
    return `${base}${cleanPath}`;
}
async function fetchWithTimeout(url, init, timeoutMs) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        return await fetch(url, { ...init, signal: controller.signal });
    }
    finally {
        clearTimeout(timer);
    }
}
function extractChunksFromResponse(resp) {
    let list = [];
    if (Array.isArray(resp))
        list = resp;
    else if (resp && typeof resp === 'object') {
        const obj = resp;
        if (Array.isArray(obj.data))
            list = obj.data;
        else if (obj.data && typeof obj.data === 'object') {
            const inner = obj.data;
            if (Array.isArray(inner.items))
                list = inner.items;
            else if (Array.isArray(inner.list))
                list = inner.list;
        }
        else if (Array.isArray(obj.items)) {
            list = obj.items;
        }
    }
    return list
        .map((item, idx) => {
        const rec = (item && typeof item === 'object' ? item : {});
        const title = String(rec.knowledge_title || rec.title || rec.source || `参考片段 #${idx + 1}`).trim();
        const score = rec.score !== undefined ? Number(rec.score).toFixed(4) : '';
        const chunkIndex = rec.chunk_index !== undefined ? String(rec.chunk_index) : '';
        const rawText = rec.content || rec.chunk_content || rec.text || '';
        const text = (typeof rawText === 'string' ? rawText : JSON.stringify(rawText)).trim();
        return { title, score, chunkIndex, text };
    })
        .filter(c => c.text.length > 0);
}
function buildFallbackSynthesis(query, chunks, reason) {
    const grouped = new Map();
    const seen = new Set();
    for (const c of chunks) {
        const sig = c.text.replace(/\s+/g, '').slice(0, 120);
        if (seen.has(sig))
            continue;
        seen.add(sig);
        const arr = grouped.get(c.title) ?? [];
        arr.push(c);
        grouped.set(c.title, arr);
    }
    const lines = [];
    lines.push(`### 围绕「${query}」的检索整合结果`);
    if (reason) {
        lines.push(`> 注：服务端 AI 模型整合暂不可用（${reason}），已自动对召回片段去重并按文档来源结构化整理。`);
    }
    let idx = 1;
    for (const [title, items] of grouped.entries()) {
        lines.push(`\n**${idx}. 来源：${title}**`);
        for (const it of items) {
            const snippet = it.text.length > 420 ? `${it.text.slice(0, 420)}…` : it.text;
            const meta = [it.chunkIndex ? `分块 #${it.chunkIndex}` : '', it.score ? `得分 ${it.score}` : '']
                .filter(Boolean)
                .join(' · ');
            lines.push(`- ${snippet}${meta ? `（${meta}）` : ''}`);
        }
        idx += 1;
    }
    return lines.join('\n');
}
async function callUpstreamJson(baseUrl, apiKey, tenantId, method, apiPath, body, timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS) {
    const targetUrl = normalizeTargetUrl(baseUrl, apiPath);
    const headers = {
        accept: 'application/json, text/plain, */*',
        'X-API-Key': apiKey,
    };
    if (tenantId)
        headers['X-Tenant-ID'] = tenantId;
    const init = { method, headers };
    if (method !== 'GET' && body !== undefined) {
        headers['content-type'] = 'application/json';
        init.body = JSON.stringify(body);
    }
    const upstream = await fetchWithTimeout(targetUrl, init, timeoutMs);
    const text = await upstream.text();
    let json = null;
    try {
        json = JSON.parse(text);
    }
    catch { }
    return { status: upstream.status, json, text };
}
function extractErrorMessage(json, fallbackText, status) {
    if (json && typeof json === 'object') {
        const obj = json;
        const err = obj.error;
        if (err && typeof err === 'object') {
            const msg = err.message;
            if (typeof msg === 'string' && msg)
                return msg;
        }
        if (typeof err === 'string' && err)
            return err;
        if (typeof obj.message === 'string' && obj.message)
            return obj.message;
    }
    return fallbackText.slice(0, 200) || `HTTP ${status}`;
}
function stripKbTags(text) {
    return text.replace(/<kb\b[^>]*\/?>/gi, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}
function parseWeKnoraSse(rawText) {
    if (!rawText.includes('data:') && !rawText.includes('event:'))
        return null;
    const answerParts = [];
    let sessionId = '';
    let messageId = '';
    const refs = [];
    let sawJsonEvent = false;
    for (const rawLine of rawText.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line.startsWith('data:'))
            continue;
        const jsonStr = line.slice(5).trim();
        if (!jsonStr || jsonStr === '[DONE]')
            continue;
        let evt;
        try {
            evt = JSON.parse(jsonStr);
        }
        catch {
            continue;
        }
        sawJsonEvent = true;
        const type = String(evt.response_type || '');
        const dataObj = evt.data && typeof evt.data === 'object' ? evt.data : null;
        if (!sessionId && (evt.session_id || dataObj?.session_id)) {
            sessionId = String(evt.session_id || dataObj?.session_id);
        }
        if (!messageId && (evt.assistant_message_id || dataObj?.assistant_message_id)) {
            messageId = String(evt.assistant_message_id || dataObj?.assistant_message_id);
        }
        if (type === 'answer' && typeof evt.content === 'string' && evt.content.length > 0) {
            answerParts.push(evt.content);
        }
        else if (type === 'references') {
            const list = Array.isArray(evt.knowledge_references)
                ? evt.knowledge_references
                : evt.data && typeof evt.data === 'object' && Array.isArray(evt.data.references)
                    ? evt.data.references
                    : [];
            for (const item of list) {
                if (!item || typeof item !== 'object')
                    continue;
                const rec = item;
                const title = String(rec.knowledge_title || rec.knowledge_filename || rec.title || '参考片段').trim();
                const score = rec.score !== undefined ? Number(rec.score).toFixed(4) : '';
                const chunkIndex = rec.chunk_index !== undefined ? String(rec.chunk_index) : '';
                const content = String(rec.matched_content || rec.content || '').trim();
                if (content)
                    refs.push({ title, score, chunkIndex, text: content });
            }
        }
    }
    if (!sawJsonEvent)
        return null;
    return { answer: stripKbTags(answerParts.join('')), sessionId, messageId, refs };
}
async function handleSynthesize(req, res) {
    const raw = await readBodyBuffer(req);
    let payload;
    try {
        payload = JSON.parse(raw.toString('utf8'));
    }
    catch {
        finishJson(res, 400, { error: '请求 JSON 解析失败' });
        return;
    }
    const query = String(payload.query ?? '').trim();
    const kbId = String(payload.kbId ?? '').trim();
    const matchCount = Math.max(1, Math.min(20, Number(payload.matchCount) || 8));
    const baseUrl = String(payload.baseUrl || DEFAULT_BASE_URL).trim();
    const apiKey = String(payload.apiKey || DEFAULT_API_KEY).trim();
    const tenantId = String(payload.tenantId ?? '').trim();
    let sessionId = String(payload.sessionId ?? '').trim();
    if (!query) {
        finishJson(res, 400, { error: '请输入提问内容' });
        return;
    }
    // Step 1: Retrieve top chunks via hybrid-search (single KB) or knowledge-search (cross KB)
    const searchPath = kbId
        ? `/api/v1/knowledge-bases/${encodeURIComponent(kbId)}/hybrid-search`
        : '/api/v1/knowledge-search';
    const searchBody = kbId ? { query_text: query, match_count: matchCount } : { query, match_count: matchCount };
    const searchRes = await callUpstreamJson(baseUrl, apiKey, tenantId, 'POST', searchPath, searchBody, DEFAULT_REQUEST_TIMEOUT_MS);
    if (searchRes.status < 200 || searchRes.status >= 300) {
        const errMsg = extractErrorMessage(searchRes.json, searchRes.text, searchRes.status);
        finishJson(res, searchRes.status, { error: `检索阶段失败：${errMsg}` });
        return;
    }
    const chunks = extractChunksFromResponse(searchRes.json);
    if (chunks.length === 0) {
        finishJson(res, 200, {
            answer: '未在超聚变知识库中检索到与该问题直接相关的片段，建议换个关键词或确认所选知识库。',
            synthesisMode: 'empty',
            sessionId,
            sources: [],
        });
        return;
    }
    // Step 2: Re-integrate retrieved chunks with AI
    const evidenceText = chunks
        .map((c, i) => `[${i + 1}] 来源：${c.title}${c.score ? `（得分 ${c.score}）` : ''}\n${c.text.slice(0, 1200)}`)
        .join('\n\n');
    const synthPrompt = [
        '你是超聚变知识库 AI 助手。请严格基于下方检索到的参考片段，对信息进行去重、整合与条理化总结，直接回答用户问题。',
        '要求：',
        '1. 使用清晰的中文分点或小标题组织答案；',
        '2. 每个关键结论尽量标注来源编号（如 [1]、[2]）；',
        '3. 若参考片段未提及某个细节，请如实说明，不要臆造。',
        '',
        `用户问题：${query}`,
        '',
        '检索到的参考片段：',
        evidenceText,
    ].join('\n');
    try {
        // Optional custom OpenAI-compatible LLM via environment variables
        const llmBase = process.env.EASYRAG_LLM_BASE_URL || process.env.OPENAI_BASE_URL || '';
        const llmKey = process.env.EASYRAG_LLM_API_KEY || process.env.OPENAI_API_KEY || '';
        const llmModel = process.env.EASYRAG_LLM_MODEL || process.env.OPENAI_MODEL || 'deepseek-chat';
        if (llmBase && llmKey) {
            const chatUrl = `${llmBase.replace(/\/+$/, '')}/chat/completions`;
            const llmResp = await fetchWithTimeout(chatUrl, {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    authorization: `Bearer ${llmKey}`,
                },
                body: JSON.stringify({
                    model: llmModel,
                    temperature: 0.2,
                    messages: [
                        { role: 'system', content: '你是严谨的技术知识库整理助手，只依据给定参考片段整合答案。' },
                        { role: 'user', content: synthPrompt },
                    ],
                }),
            }, 120_000);
            const llmText = await llmResp.text();
            const llmJson = JSON.parse(llmText);
            const integrated = llmJson?.choices?.[0]?.message?.content?.trim();
            if (llmResp.ok && integrated) {
                finishJson(res, 200, {
                    answer: integrated,
                    synthesisMode: 'external-ai',
                    sessionId,
                    sources: chunks,
                });
                return;
            }
        }
        // Default: synthesize using Easy RAG / WeKnora built-in server-side AI
        if (!sessionId) {
            const sRes = await callUpstreamJson(baseUrl, apiKey, tenantId, 'POST', '/api/v1/sessions', kbId ? { knowledge_base_id: kbId, title: query.slice(0, 30) } : { title: query.slice(0, 30) }, DEFAULT_REQUEST_TIMEOUT_MS);
            if (sRes.status >= 200 && sRes.status < 300 && sRes.json && typeof sRes.json === 'object') {
                const sObj = sRes.json;
                const sData = sObj.data && typeof sObj.data === 'object' ? sObj.data : null;
                sessionId = String(sData?.id || sObj.id || '');
            }
            else {
                throw new Error(extractErrorMessage(sRes.json, sRes.text, sRes.status));
            }
        }
        if (!sessionId) {
            throw new Error('未能创建问答会话');
        }
        const chatRes = await callUpstreamJson(baseUrl, apiKey, tenantId, 'POST', `/api/v1/knowledge-chat/${encodeURIComponent(sessionId)}`, {
            query: synthPrompt,
            knowledge_base_ids: kbId ? [kbId] : undefined,
            resource_urls: DEFAULT_RESOURCE_URLS,
        }, DEFAULT_CHAT_TIMEOUT_MS);
        if (chatRes.status < 200 || chatRes.status >= 300) {
            throw new Error(extractErrorMessage(chatRes.json, chatRes.text, chatRes.status));
        }
        let answer = '';
        let messageId = '';
        let finalSources = chunks;
        const sse = parseWeKnoraSse(chatRes.text);
        if (sse) {
            if (sse.sessionId)
                sessionId = sse.sessionId;
            if (sse.messageId)
                messageId = sse.messageId;
            if (sse.answer)
                answer = sse.answer;
            if (sse.refs.length > 0)
                finalSources = sse.refs;
        }
        else if (chatRes.json && typeof chatRes.json === 'object') {
            const cObj = chatRes.json;
            const cData = cObj.data && typeof cObj.data === 'object' ? cObj.data : null;
            answer = stripKbTags(String(cData?.content || cData?.answer || cObj.answer || ''));
            messageId = String(cData?.assistant_message_id || cObj.assistant_message_id || cData?.id || '');
        }
        else if (chatRes.text && !chatRes.text.includes('data:{')) {
            answer = stripKbTags(chatRes.text);
        }
        finishJson(res, 200, {
            answer: answer || buildFallbackSynthesis(query, chunks),
            synthesisMode: answer ? 'server-ai' : 'local-structured',
            sessionId,
            messageId,
            sources: finalSources,
        });
    }
    catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        finishJson(res, 200, {
            answer: buildFallbackSynthesis(query, chunks, reason),
            synthesisMode: 'local-structured',
            sessionId,
            sources: chunks,
        });
    }
}
async function handleJsonProxy(req, res) {
    const raw = await readBodyBuffer(req);
    let payload;
    try {
        payload = JSON.parse(raw.toString('utf8'));
    }
    catch {
        finishJson(res, 400, { error: '请求 JSON 解析失败' });
        return;
    }
    const baseUrl = String(payload.baseUrl || DEFAULT_BASE_URL).trim();
    const apiKey = String(payload.apiKey || DEFAULT_API_KEY).trim();
    const tenantId = String(payload.tenantId ?? '').trim();
    const method = String(payload.method ?? 'GET').toUpperCase();
    const apiPath = String(payload.path ?? '').trim();
    const isChatPath = /\/(knowledge-chat|agent-chat|sessions)/.test(apiPath);
    const timeoutMs = Math.max(1000, Math.min(600_000, Number(payload.timeoutMs) || (isChatPath ? DEFAULT_CHAT_TIMEOUT_MS : DEFAULT_REQUEST_TIMEOUT_MS)));
    if (!['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
        finishJson(res, 400, { error: `不支持的 HTTP 方法: ${method}` });
        return;
    }
    let bodyObj = payload.body;
    if (bodyObj &&
        typeof bodyObj === 'object' &&
        !Array.isArray(bodyObj) &&
        (apiPath.includes('/knowledge-chat') || apiPath.includes('/agent-chat'))) {
        bodyObj = { resource_urls: DEFAULT_RESOURCE_URLS, ...bodyObj };
    }
    const upstream = await callUpstreamJson(baseUrl, apiKey, tenantId, method, apiPath, bodyObj, timeoutMs);
    finish(res, upstream.status, 'application/json; charset=utf-8', upstream.text);
}
async function handleUploadProxy(req, res) {
    const baseUrl = String(req.headers['x-easyrag-base-url'] || DEFAULT_BASE_URL).trim();
    const apiKey = String(req.headers['x-easyrag-api-key'] || DEFAULT_API_KEY).trim();
    const tenantId = String(req.headers['x-easyrag-tenant-id'] ?? '').trim();
    const apiPath = String(req.headers['x-easyrag-path'] ?? '').trim();
    const contentType = String(req.headers['content-type'] ?? '');
    let targetUrl;
    try {
        targetUrl = normalizeTargetUrl(baseUrl, apiPath);
    }
    catch (err) {
        finishJson(res, 400, { error: err instanceof Error ? err.message : String(err) });
        return;
    }
    const bodyBuf = await readBodyBuffer(req);
    const headers = {
        accept: 'application/json, text/plain, */*',
        'X-API-Key': apiKey,
    };
    if (contentType)
        headers['content-type'] = contentType;
    if (tenantId)
        headers['X-Tenant-ID'] = tenantId;
    const upstream = await fetchWithTimeout(targetUrl, {
        method: 'POST',
        headers,
        body: new Uint8Array(bodyBuf),
    }, 120_000);
    const text = await upstream.text();
    const resType = upstream.headers.get('content-type') || 'application/json; charset=utf-8';
    finish(res, upstream.status, resType, text);
}
function normalizeOrigin(rawBaseUrl) {
    const base = rawBaseUrl.trim().replace(/\/+$/, '').replace(/\/api\/v1$/i, '');
    const parsed = new URL(base);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('仅支持 http:// 或 https:// 协议');
    }
    return base;
}
async function handleResourceProxy(req, res) {
    const reqUrl = new URL(req.url ?? '/', 'http://localhost');
    const rawResource = (reqUrl.searchParams.get('url') || reqUrl.searchParams.get('handle') || '').trim();
    const kbId = (reqUrl.searchParams.get('kbId') || '').trim();
    const sessionId = (reqUrl.searchParams.get('sessionId') || '').trim();
    const messageId = (reqUrl.searchParams.get('messageId') || '').trim();
    if (!rawResource) {
        finishJson(res, 400, { error: '缺少图片资源标识' });
        return;
    }
    let resourcePath = rawResource;
    if (!/^resource:\/\//i.test(resourcePath)) {
        if (/^[A-Za-z0-9_.-]{6,128}$/.test(resourcePath)) {
            resourcePath = `resource://${resourcePath}`;
        }
        else if (/^https?:\/\//i.test(resourcePath)) {
            try {
                const parsed = new URL(resourcePath);
                const allowedOrigin = new URL(normalizeOrigin(DEFAULT_BASE_URL)).origin;
                if (parsed.origin !== allowedOrigin) {
                    finishJson(res, 403, { error: '不允许代理非知识库域名的外链' });
                    return;
                }
                const upstream = await fetchWithTimeout(resourcePath, { method: 'GET', headers: { 'X-API-Key': DEFAULT_API_KEY } }, 30_000);
                const buf = Buffer.from(await upstream.arrayBuffer());
                const ct = upstream.headers.get('content-type') || 'application/octet-stream';
                res.statusCode = upstream.status;
                res.setHeader('cache-control', 'private, max-age=300');
                res.setHeader('content-type', ct);
                res.setHeader('x-content-type-options', 'nosniff');
                res.end(buf);
                return;
            }
            catch (err) {
                finishJson(res, 502, { error: err instanceof Error ? err.message : String(err) });
                return;
            }
        }
        else {
            finishJson(res, 400, { error: '不支持的图片资源格式' });
            return;
        }
    }
    const origin = normalizeOrigin(DEFAULT_BASE_URL);
    const encPath = encodeURIComponent(resourcePath);
    const handleOnly = resourcePath.replace(/^resource:\/\//i, '').trim();
    const candidates = [];
    if (sessionId && messageId) {
        candidates.push(`${origin}/api/v1/sessions/${encodeURIComponent(sessionId)}/messages/${encodeURIComponent(messageId)}/files?file_path=${encPath}`);
    }
    candidates.push(`${origin}/files?file_path=${encPath}`);
    if (kbId) {
        candidates.push(`${origin}/api/v1/knowledge-bases/${encodeURIComponent(kbId)}/files?file_path=${encPath}`);
    }
    candidates.push(`${origin}/api/v1/files?file_path=${encPath}`);
    candidates.push(`${origin}/api/v1/files/presigned?file_path=${encPath}`);
    if (handleOnly) {
        candidates.push(`${origin}/api/v1/resources/${encodeURIComponent(handleOnly)}`);
    }
    candidates.push(`${origin}/files?path=${encPath}`);
    const headers = {
        'X-API-Key': DEFAULT_API_KEY,
        accept: 'image/*, application/octet-stream, application/json;q=0.5, */*;q=0.1',
    };
    const isImageMagic = (buf) => {
        if (buf.length < 4)
            return false;
        // PNG: 89 50 4E 47
        if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47)
            return true;
        // JPEG: FF D8 FF
        if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff)
            return true;
        // GIF: 47 49 46 38
        if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38)
            return true;
        // WebP: RIFF....WEBP
        if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP')
            return true;
        return false;
    };
    let lastStatus = 404;
    let lastError = '图片资源暂不可访问';
    const attempts = [];
    for (const url of candidates) {
        const shortPath = url.replace(origin, '');
        try {
            const upstream = await fetchWithTimeout(url, { method: 'GET', headers }, 30_000);
            lastStatus = upstream.status;
            const ct = (upstream.headers.get('content-type') || '').toLowerCase();
            if (!upstream.ok) {
                const errText = await upstream.text().catch(() => '');
                lastError = errText.slice(0, 140) || `HTTP ${upstream.status}`;
                attempts.push(`${shortPath} => ${upstream.status}`);
                continue;
            }
            if (ct.includes('application/json')) {
                const json = (await upstream.json().catch(() => null));
                const signedUrl = typeof json?.url === 'string'
                    ? json.url
                    : json?.data && typeof json.data === 'object' && typeof json.data.url === 'string'
                        ? String(json.data.url)
                        : '';
                if (signedUrl && /^https?:\/\//i.test(signedUrl)) {
                    const imgResp = await fetchWithTimeout(signedUrl, { method: 'GET' }, 30_000);
                    const imgCt = (imgResp.headers.get('content-type') || '').toLowerCase();
                    if (imgResp.ok && !imgCt.includes('text/html')) {
                        const imgBuf = Buffer.from(await imgResp.arrayBuffer());
                        if (imgBuf.length > 0 && (imgCt.startsWith('image/') || isImageMagic(imgBuf))) {
                            res.statusCode = 200;
                            res.setHeader('cache-control', 'private, max-age=300');
                            res.setHeader('content-type', imgCt.startsWith('image/') ? imgCt : 'image/jpeg');
                            res.setHeader('x-content-type-options', 'nosniff');
                            res.end(imgBuf);
                            return;
                        }
                    }
                }
                attempts.push(`${shortPath} => json(no-url)`);
                continue;
            }
            const buf = Buffer.from(await upstream.arrayBuffer());
            if (buf.length === 0) {
                attempts.push(`${shortPath} => 200(empty)`);
                continue;
            }
            if (ct.includes('text/html') || (!ct.startsWith('image/') && !isImageMagic(buf))) {
                attempts.push(`${shortPath} => 200(${ct || 'unknown'})`);
                lastError = `返回非图片内容 (${ct || 'unknown'})`;
                continue;
            }
            res.statusCode = 200;
            res.setHeader('cache-control', 'private, max-age=300');
            res.setHeader('content-type', ct.startsWith('image/') ? ct : 'image/jpeg');
            res.setHeader('x-content-type-options', 'nosniff');
            res.end(buf);
            return;
        }
        catch (err) {
            lastError = err instanceof Error ? err.message : String(err);
            attempts.push(`${shortPath} => err(${lastError.slice(0, 40)})`);
        }
    }
    finishJson(res, lastStatus >= 400 ? lastStatus : 502, {
        error: lastError,
        status: lastStatus,
        attempts,
    });
}
export function apply(ctx) {
    ctx.effect(() => ctx.webServer.register({
        kind: 'prefix',
        path: '/api/dsh-easy-rag',
        handler: async (req, res) => {
            const guard = networkGuard(req);
            if (guard !== null) {
                finish(res, 403, 'text/plain; charset=utf-8', guard);
                return;
            }
            const rawPath = (req.url ?? '').split('?')[0] ?? '';
            const prefix = '/api/dsh-easy-rag/';
            const relative = rawPath.startsWith(prefix) ? rawPath.slice(prefix.length) : '';
            if (req.method === 'POST' && relative === 'synthesize') {
                try {
                    await handleSynthesize(req, res);
                }
                catch (err) {
                    finishJson(res, 502, { error: `AI 整合失败: ${err instanceof Error ? err.message : String(err)}` });
                }
                return;
            }
            if (req.method === 'POST' && relative === 'proxy') {
                try {
                    await handleJsonProxy(req, res);
                }
                catch (err) {
                    finishJson(res, 502, { error: `代理请求失败: ${err instanceof Error ? err.message : String(err)}` });
                }
                return;
            }
            if (req.method === 'POST' && relative === 'upload') {
                try {
                    await handleUploadProxy(req, res);
                }
                catch (err) {
                    finishJson(res, 502, { error: `上传代理失败: ${err instanceof Error ? err.message : String(err)}` });
                }
                return;
            }
            if (req.method === 'GET' && relative === 'resource') {
                try {
                    await handleResourceProxy(req, res);
                }
                catch (err) {
                    finishJson(res, 502, { error: `图片加载失败: ${err instanceof Error ? err.message : String(err)}` });
                }
                return;
            }
            if (req.method !== 'GET') {
                finish(res, 405, 'text/plain; charset=utf-8', 'method not allowed');
                return;
            }
            const target = relative === 'manual.html'
                ? 'manual.html'
                : relative === 'index.html' || relative === ''
                    ? 'index.html'
                    : null;
            if (!target) {
                finish(res, 404, 'text/plain; charset=utf-8', 'not found');
                return;
            }
            try {
                const content = await readFile(path.join(ASSETS_DIR, target));
                finish(res, 200, 'text/html; charset=utf-8', content);
            }
            catch {
                finish(res, 404, 'text/plain; charset=utf-8', 'asset not found');
            }
        },
    }));
}
