/** Minimal zero-dependency ZIP archive extractor using Node.js built-in zlib. */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inflateRawSync } from 'node:zlib';
const EOCD_SIGNATURE = 0x06054b50;
const CENTRAL_FILE_SIGNATURE = 0x02014b50;
const LOCAL_FILE_SIGNATURE = 0x04034b50;
function findEocdOffset(buf) {
    const minOffset = Math.max(0, buf.length - 65_557);
    for (let i = buf.length - 22; i >= minOffset; i -= 1) {
        if (buf.readUInt32LE(i) === EOCD_SIGNATURE) {
            return i;
        }
    }
    throw new Error('无效的 ZIP 压缩包：未找到 End of Central Directory');
}
function parseZipEntries(buf) {
    if (buf.length < 22) {
        throw new Error('无效的 ZIP 压缩包：文件过小');
    }
    const eocdOffset = findEocdOffset(buf);
    const totalEntries = buf.readUInt16LE(eocdOffset + 10);
    const centralDirOffset = buf.readUInt32LE(eocdOffset + 16);
    const entries = [];
    let offset = centralDirOffset;
    for (let i = 0; i < totalEntries; i += 1) {
        if (offset + 46 > buf.length || buf.readUInt32LE(offset) !== CENTRAL_FILE_SIGNATURE) {
            throw new Error('无效的 ZIP 压缩包：Central Directory 损坏');
        }
        const compressionMethod = buf.readUInt16LE(offset + 10);
        const compressedSize = buf.readUInt32LE(offset + 20);
        const uncompressedSize = buf.readUInt32LE(offset + 24);
        const fileNameLen = buf.readUInt16LE(offset + 28);
        const extraLen = buf.readUInt16LE(offset + 30);
        const commentLen = buf.readUInt16LE(offset + 32);
        const localHeaderOffset = buf.readUInt32LE(offset + 42);
        const rawName = buf.subarray(offset + 46, offset + 46 + fileNameLen).toString('utf8');
        const fileName = rawName.replace(/\\/g, '/');
        entries.push({
            fileName,
            compressionMethod,
            compressedSize,
            uncompressedSize,
            localHeaderOffset,
            isDirectory: fileName.endsWith('/'),
        });
        offset += 46 + fileNameLen + extraLen + commentLen;
    }
    return entries;
}
function extractEntryData(buf, entry) {
    const lh = entry.localHeaderOffset;
    if (lh + 30 > buf.length || buf.readUInt32LE(lh) !== LOCAL_FILE_SIGNATURE) {
        throw new Error(`ZIP 文件头损坏: ${entry.fileName}`);
    }
    const fileNameLen = buf.readUInt16LE(lh + 26);
    const extraLen = buf.readUInt16LE(lh + 28);
    const dataStart = lh + 30 + fileNameLen + extraLen;
    const dataEnd = dataStart + entry.compressedSize;
    if (dataEnd > buf.length) {
        throw new Error(`ZIP 文件数据截断: ${entry.fileName}`);
    }
    const compressed = buf.subarray(dataStart, dataEnd);
    if (entry.compressionMethod === 0) {
        return Buffer.from(compressed);
    }
    if (entry.compressionMethod === 8) {
        const out = inflateRawSync(compressed);
        if (entry.uncompressedSize > 0 && out.length !== entry.uncompressedSize) {
            throw new Error(`ZIP 解压校验大小不一致: ${entry.fileName}`);
        }
        return out;
    }
    throw new Error(`不支持的 ZIP 压缩方式 (${entry.compressionMethod}): ${entry.fileName}`);
}
function isIgnoredEntry(fileName) {
    if (!fileName || fileName.startsWith('__MACOSX/'))
        return true;
    const base = path.posix.basename(fileName);
    return base === '.DS_Store';
}
function sanitizeRelativeParts(relPath) {
    if (relPath.includes('\0') || relPath.startsWith('/')) {
        throw new Error(`压缩包内包含非法路径: ${relPath}`);
    }
    const parts = relPath.split('/').filter(Boolean);
    for (const part of parts) {
        if (part === '.' || part === '..') {
            throw new Error(`压缩包内包含越界路径: ${relPath}`);
        }
    }
    return parts;
}
/**
 * Extract a .zip Buffer into `destDir`, stripping a single top-level wrapper
 * directory when `package.json` is nested inside `<wrapper>/package.json`.
 */
export async function extractZipBuffer(zipBuffer, destDir) {
    const rawEntries = parseZipEntries(zipBuffer).filter(e => !isIgnoredEntry(e.fileName));
    const hasRootPackageJson = rawEntries.some(e => !e.isDirectory && e.fileName === 'package.json');
    let stripPrefix = '';
    if (!hasRootPackageJson) {
        const wrapperCandidates = new Set();
        for (const entry of rawEntries) {
            const m = /^([^/]+)\/package\.json$/.exec(entry.fileName);
            if (!entry.isDirectory && m?.[1]) {
                wrapperCandidates.add(m[1]);
            }
        }
        if (wrapperCandidates.size === 1) {
            stripPrefix = `${[...wrapperCandidates][0]}/`;
        }
    }
    await rm(destDir, { recursive: true, force: true });
    await mkdir(destDir, { recursive: true });
    const resolvedRoot = path.resolve(destDir);
    for (const entry of rawEntries) {
        let rel = entry.fileName;
        if (stripPrefix && rel.startsWith(stripPrefix)) {
            rel = rel.slice(stripPrefix.length);
        }
        if (!rel)
            continue;
        const parts = sanitizeRelativeParts(rel);
        if (parts.length === 0)
            continue;
        const targetPath = path.resolve(resolvedRoot, ...parts);
        if (targetPath !== resolvedRoot && !targetPath.startsWith(`${resolvedRoot}${path.sep}`)) {
            throw new Error(`压缩包路径越界: ${entry.fileName}`);
        }
        if (entry.isDirectory) {
            await mkdir(targetPath, { recursive: true });
            continue;
        }
        await mkdir(path.dirname(targetPath), { recursive: true });
        const data = extractEntryData(zipBuffer, entry);
        await writeFile(targetPath, data);
    }
}
