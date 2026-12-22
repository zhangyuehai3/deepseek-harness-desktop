window.__ModuleLoader__.load({ id: "dsh-toolbox", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  TOOLBOX_PANEL_ID: () => TOOLBOX_PANEL_ID,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react2 = require("react");

// src/client/locales.ts
var NS = "dsh-toolbox";
var zh = {
  sidebarLabel: "工具箱",
  title: "工具箱",
  subtitle: "插件内置固定工作流 · 面板内直接运行并展示结果",
  refresh: "刷新列表",
  refreshing: "刷新中...",
  loadingWorkflows: "正在加载工作流与插件列表...",
  loadError: "工作流列表加载失败：{{message}}",
  loadFailedFallback: "加载工作流失败",
  workflowListAria: "固定工作流列表",
  emptyWorkflows: "暂无已注册的固定工作流。",
  selectPrompt: "请从左侧选择一个工作流。",
  runWorkflow: "运行工作流",
  runningWorkflow: "正在执行...",
  requestFailed: "请求失败 ({{status}})",
  executionError: "执行异常",
  executionFailed: "执行失败：{{message}}",
  durationMs: "耗时 {{ms}} ms",
  copyResult: "复制结果",
  copied: "已复制",
  installPlugin: "下载并解压安装插件",
  reinstallPlugin: "重新安装",
  installingPlugin: "正在下载解压并加载...",
  updatePlugin: "更新到 v{{version}}",
  uninstallPlugin: "删除插件",
  uninstallingPlugin: "正在删除...",
  pluginNotInstalledHint: "该插件为标准 EZAI 插件压缩包，由企业后台按人员授权分发。点击下方按钮将自动下载、解压并注册到当前运行环境。",
  pluginInstalledHint: "该标准 EZAI 插件已解压并注册到当前桌面 Profile。服务端上传新压缩包后，可在此一键更新或删除。",
  pluginRestartHint: "操作已完成，重启 EZAI 客户端后新插件变更将生效。",
  pluginRestartingHint: "插件已更新，正在自动重启 EZAI 客户端以加载最新变更...",
  pluginAutoRemovedRestartingHint: "检测到后台已移除或取消授权插件「{{names}}」，已自动卸载，正在重启 EZAI 客户端...",
  pluginAutoRemovedRestartHint: "检测到后台已移除或取消授权插件「{{names}}」，已自动卸载，请重启 EZAI 客户端生效。",
  restartDesktopNow: "立即重启 EZAI 客户端",
  pluginPackageNameLabel: "npm 包名",
  pluginVersionLabel: "版本",
  pluginRemoteVersionLabel: "最新版本",
  pluginSizeLabel: "压缩包大小",
  pluginStatusLabel: "状态",
  pluginStatusInstalled: "已安装",
  pluginStatusUpdateAvailable: "有新版本可更新",
  pluginStatusNotInstalled: "未安装",
  installPluginShort: "安装",
  updatePluginShort: "更新 v{{version}}",
  reinstallPluginShort: "重装",
  uninstallPluginShort: "删除",
  pluginViewTab: "运行界面",
  pluginManualTab: "使用说明书",
  pluginReload: "刷新",
  pluginRunNeedInstall: "请先在左侧点击「安装」该插件，安装完成后即可在此直接运行。",
  pluginLoadedNoUiHint: "该标准 EZAI 插件已安装到运行环境（无独立前端页面），重启后将在对应功能区生效。"
};
var en = {
  sidebarLabel: "Toolbox",
  title: "Toolbox",
  subtitle: "Built-in fixed workflows · Run and inspect results inline",
  refresh: "Refresh",
  refreshing: "Refreshing...",
  loadingWorkflows: "Loading workflows and plugins...",
  loadError: "Failed to load workflows: {{message}}",
  loadFailedFallback: "Failed to load workflows",
  workflowListAria: "Fixed workflow list",
  emptyWorkflows: "No fixed workflows registered.",
  selectPrompt: "Select a workflow from the left.",
  runWorkflow: "Run Workflow",
  runningWorkflow: "Running...",
  requestFailed: "Request failed ({{status}})",
  executionError: "Execution error",
  executionFailed: "Execution failed: {{message}}",
  durationMs: "{{ms}} ms",
  copyResult: "Copy",
  copied: "Copied",
  installPlugin: "Download, Extract & Install",
  reinstallPlugin: "Reinstall",
  installingPlugin: "Downloading & Extracting...",
  updatePlugin: "Update to v{{version}}",
  uninstallPlugin: "Delete Plugin",
  uninstallingPlugin: "Removing...",
  pluginNotInstalledHint: "This is a standard EZAI plugin archive assigned from the EZAI console. Click below to download, extract, and register it into your active profile.",
  pluginInstalledHint: "This standard EZAI plugin is extracted and registered in your active profile. You can update when a new archive is uploaded or delete it anytime.",
  pluginRestartHint: "Done! Restart EZAI Desktop for the plugin changes to take effect.",
  pluginRestartingHint: "Plugin updated. Restarting EZAI Desktop automatically to apply changes...",
  pluginAutoRemovedRestartingHint: 'Plugin(s) "{{names}}" were removed or revoked on the server and automatically uninstalled. Restarting EZAI Desktop...',
  pluginAutoRemovedRestartHint: 'Plugin(s) "{{names}}" were removed or revoked on the server and automatically uninstalled. Restart EZAI Desktop to apply.',
  restartDesktopNow: "Restart EZAI Desktop Now",
  pluginPackageNameLabel: "Package",
  pluginVersionLabel: "Version",
  pluginRemoteVersionLabel: "Latest",
  pluginSizeLabel: "Archive Size",
  pluginStatusLabel: "Status",
  pluginStatusInstalled: "Installed",
  pluginStatusUpdateAvailable: "Update Available",
  pluginStatusNotInstalled: "Not Installed",
  installPluginShort: "Install",
  updatePluginShort: "Update v{{version}}",
  reinstallPluginShort: "Reinstall",
  uninstallPluginShort: "Delete",
  pluginViewTab: "App View",
  pluginManualTab: "User Manual",
  pluginReload: "Reload",
  pluginRunNeedInstall: 'Click "Install" on the left first to extract and run this plugin here.',
  pluginLoadedNoUiHint: "This standard EZAI plugin is installed in your profile (no standalone web view). Restart to activate it."
};
function normalizeToolboxLocale(raw) {
  if (typeof raw === "string" && raw.toLowerCase().startsWith("zh")) {
    return "zh";
  }
  return "en";
}

// src/client/ToolboxPage.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var TOOLBOX_CSS = `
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
`;
function buildInitialValues(fields) {
  const values = {};
  for (const field of fields) {
    if (field.defaultValue !== void 0) {
      values[field.key] = field.defaultValue;
    } else if (field.type === "boolean") {
      values[field.key] = false;
    } else if (field.type === "select") {
      values[field.key] = field.options?.[0]?.value ?? "";
    } else {
      values[field.key] = "";
    }
  }
  return values;
}
var TONE_CLASSES = [
  "dshToolboxToneDark"
];
function getWorkflowToneClass(_wf) {
  return "dshToolboxToneDark";
}
function ToolboxPage({ locale, t }) {
  const [workflows, setWorkflows] = (0, import_react.useState)([]);
  const [loading, setLoading] = (0, import_react.useState)(true);
  const [loadError, setLoadError] = (0, import_react.useState)(null);
  const [selectedId, setSelectedId] = (0, import_react.useState)("");
  const [formValues, setFormValues] = (0, import_react.useState)({});
  const [running, setRunning] = (0, import_react.useState)(false);
  const [resultsById, setResultsById] = (0, import_react.useState)({});
  const [copied, setCopied] = (0, import_react.useState)(false);
  const [busyPluginId, setBusyPluginId] = (0, import_react.useState)(null);
  const [busyAction, setBusyAction] = (0, import_react.useState)(null);
  const [pluginError, setPluginError] = (0, import_react.useState)(null);
  const [restartNotice, setRestartNotice] = (0, import_react.useState)(false);
  const [restartStatus, setRestartStatus] = (0, import_react.useState)("idle");
  const [removedPluginNames, setRemovedPluginNames] = (0, import_react.useState)([]);
  const [pluginViewModeById, setPluginViewModeById] = (0, import_react.useState)({});
  const [iframeReloadSeed, setIframeReloadSeed] = (0, import_react.useState)(0);
  const requestDesktopRestart = (0, import_react.useCallback)(async () => {
    setRestartNotice(true);
    setRestartStatus("restarting");
    try {
      const response = await fetch("/api/desktop/restart", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: "{}"
      });
      if (!response.ok) {
        setRestartStatus("manual");
      }
    } catch {
      setRestartStatus("manual");
    }
  }, []);
  const loadWorkflows = (0, import_react.useCallback)(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch(`/api/dsh-toolbox/workflows?locale=${encodeURIComponent(locale)}`, {
        headers: { accept: "application/json" }
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      const items = Array.isArray(data.workflows) ? data.workflows : [];
      setWorkflows(items);
      if (items.length > 0) {
        setSelectedId((prev) => prev && items.some((item) => item.id === prev) ? prev : items[0].id);
        setFormValues((prev) => {
          const next = { ...prev };
          for (const wf of items) {
            if (!next[wf.id]) {
              next[wf.id] = buildInitialValues(wf.fields);
            }
          }
          return next;
        });
      }
      if (data.restartRequired && Array.isArray(data.removedPlugins) && data.removedPlugins.length > 0) {
        setRemovedPluginNames(data.removedPlugins);
        setRestartNotice(true);
        setRestartStatus("restarting");
        setTimeout(() => {
          void requestDesktopRestart();
        }, 350);
      }
    } catch (cause) {
      setLoadError(cause instanceof Error ? cause.message : t("loadFailedFallback"));
    } finally {
      setLoading(false);
    }
  }, [locale, requestDesktopRestart, t]);
  (0, import_react.useEffect)(() => {
    void loadWorkflows();
  }, [loadWorkflows]);
  const selectedWorkflow = (0, import_react.useMemo)(
    () => workflows.find((item) => item.id === selectedId) ?? workflows[0],
    [workflows, selectedId]
  );
  const currentValues = selectedWorkflow ? formValues[selectedWorkflow.id] ?? buildInitialValues(selectedWorkflow.fields) : {};
  const currentResult = selectedWorkflow ? resultsById[selectedWorkflow.id] : void 0;
  const updateFieldValue = (workflowId, key, value) => {
    setFormValues((prev) => ({
      ...prev,
      [workflowId]: {
        ...prev[workflowId] ?? {},
        [key]: value
      }
    }));
  };
  const handleRun = async () => {
    if (!selectedWorkflow || running) return;
    setRunning(true);
    setCopied(false);
    try {
      const response = await fetch("/api/dsh-toolbox/run", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({
          workflowId: selectedWorkflow.id,
          input: currentValues,
          locale
        })
      });
      const payload = await response.json();
      if ("workflowId" in payload) {
        setResultsById((prev) => ({ ...prev, [selectedWorkflow.id]: payload }));
      } else {
        setResultsById((prev) => ({
          ...prev,
          [selectedWorkflow.id]: {
            workflowId: selectedWorkflow.id,
            workflowName: selectedWorkflow.name,
            status: "error",
            summary: payload.error || t("requestFailed", { status: response.status }),
            output: payload.error || "",
            durationMs: 0,
            executedAt: (/* @__PURE__ */ new Date()).toISOString()
          }
        }));
      }
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : t("executionError");
      setResultsById((prev) => ({
        ...prev,
        [selectedWorkflow.id]: {
          workflowId: selectedWorkflow.id,
          workflowName: selectedWorkflow.name,
          status: "error",
          summary: t("executionFailed", { message: msg }),
          output: msg,
          durationMs: 0,
          executedAt: (/* @__PURE__ */ new Date()).toISOString()
        }
      }));
    } finally {
      setRunning(false);
    }
  };
  const handleCopy = async () => {
    if (!currentResult?.output) return;
    try {
      await navigator.clipboard.writeText(currentResult.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
    }
  };
  const handleInstallPlugin = async (pluginKey) => {
    if (busyPluginId) return;
    setBusyPluginId(pluginKey);
    setBusyAction("install");
    setPluginError(null);
    setRemovedPluginNames([]);
    try {
      const response = await fetch("/api/dsh-toolbox/plugins/install", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ pluginKey })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || `HTTP ${response.status}`);
      }
      setSelectedId(pluginKey);
      setIframeReloadSeed((n) => n + 1);
      await loadWorkflows();
      if (payload.restartRequired !== false) {
        setRestartNotice(true);
        setRestartStatus("restarting");
        setTimeout(() => {
          void requestDesktopRestart();
        }, 350);
      }
    } catch (cause) {
      setPluginError(cause instanceof Error ? cause.message : t("executionError"));
    } finally {
      setBusyPluginId(null);
      setBusyAction(null);
    }
  };
  const handleUninstallPlugin = async (pluginKey) => {
    if (busyPluginId) return;
    setBusyPluginId(pluginKey);
    setBusyAction("uninstall");
    setPluginError(null);
    try {
      const response = await fetch("/api/dsh-toolbox/plugins/uninstall", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify({ pluginKey })
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || `HTTP ${response.status}`);
      }
      await loadWorkflows();
      if (payload.restartRequired) {
        setRestartNotice(true);
        setRestartStatus("restarting");
        setTimeout(() => {
          void requestDesktopRestart();
        }, 350);
      }
    } catch (cause) {
      setPluginError(cause instanceof Error ? cause.message : t("executionError"));
    } finally {
      setBusyPluginId(null);
      setBusyAction(null);
    }
  };
  const metricSep = locale === "zh" ? "：" : ": ";
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxRoot", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: TOOLBOX_CSS }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dshToolboxHeader", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxTitleRow", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dshToolboxTitleDot", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { className: "dshToolboxTitle", children: t("title") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dshToolboxSubtitle", children: t("subtitle") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dshToolboxSecondaryBtn", onClick: () => void loadWorkflows(), disabled: loading, children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dshToolboxMiniSpinner", "aria-hidden": "true" }),
        t("refreshing")
      ] }) : t("refresh") })
    ] }),
    loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxDetail", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxResult", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dshToolboxStatusErr", children: t("loadError", { message: loadError }) }) }) }),
    !loadError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxBody", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", { className: "dshToolboxList", "aria-label": t("workflowListAria"), children: [
        pluginError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxStatusErr", children: pluginError }),
        restartNotice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxRestartNotice", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: removedPluginNames.length > 0 ? t(
            restartStatus === "restarting" ? "pluginAutoRemovedRestartingHint" : "pluginAutoRemovedRestartHint",
            { names: removedPluginNames.join(locale === "zh" ? "、" : ", ") }
          ) : restartStatus === "restarting" ? t("pluginRestartingHint") : t("pluginRestartHint") }),
          restartStatus === "manual" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxCardActions", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: "dshToolboxMiniPrimaryBtn",
              onClick: () => void requestDesktopRestart(),
              children: t("restartDesktopNow")
            }
          ) })
        ] }),
        workflows.map((wf) => {
          const active = selectedWorkflow?.id === wf.id;
          const isPlugin = wf.kind === "dsh-plugin";
          const status = wf.pluginStatus ?? "not_installed";
          const isInstalled = status === "installed" || status === "update_available";
          const hasUpdate = status === "update_available" && Boolean(wf.remoteVersion);
          const isBusy = busyPluginId === wf.id;
          const toneClass = getWorkflowToneClass(wf);
          return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              role: "button",
              tabIndex: 0,
              className: `dshToolboxCard ${toneClass} ${active ? "dshToolboxCardActive" : ""}`,
              onClick: () => setSelectedId(wf.id),
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedId(wf.id);
                }
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxCardTop", children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dshToolboxCardName", children: wf.name }),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dshToolboxBadge", children: wf.badge || wf.category })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxCardDesc", children: wf.description }),
                isPlugin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxCardActions", onClick: (e) => e.stopPropagation(), children: [
                  !isInstalled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dshToolboxMiniPrimaryBtn",
                      disabled: Boolean(busyPluginId),
                      onClick: () => void handleInstallPlugin(wf.id),
                      children: isBusy && busyAction === "install" ? t("installingPlugin") : t("installPluginShort")
                    }
                  ),
                  hasUpdate && wf.remoteVersion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dshToolboxMiniUpdateBtn",
                      disabled: Boolean(busyPluginId),
                      onClick: () => void handleInstallPlugin(wf.id),
                      children: isBusy && busyAction === "install" ? t("installingPlugin") : t("updatePluginShort", { version: wf.remoteVersion })
                    }
                  ),
                  isInstalled && !hasUpdate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dshToolboxMiniBtn",
                      disabled: Boolean(busyPluginId),
                      onClick: () => void handleInstallPlugin(wf.id),
                      children: isBusy && busyAction === "install" ? t("installingPlugin") : t("reinstallPluginShort")
                    }
                  ),
                  isInstalled && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "dshToolboxMiniDangerBtn",
                      disabled: Boolean(busyPluginId),
                      onClick: () => void handleUninstallPlugin(wf.id),
                      children: isBusy && busyAction === "uninstall" ? t("uninstallingPlugin") : t("uninstallPluginShort")
                    }
                  )
                ] }) })
              ]
            },
            wf.id
          );
        }),
        loading && workflows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: [0, 1, 2, 3].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `dshToolboxSkeletonCard ${TONE_CLASSES[i % TONE_CLASSES.length]}`, "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxSkeletonLine", style: { width: "58%", height: "13px" } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxSkeletonLine", style: { width: "92%" } }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxSkeletonLine", style: { width: "74%" } })
        ] }, i)) }),
        !loading && workflows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxCardDesc", children: t("emptyWorkflows") })
      ] }),
      selectedWorkflow ? selectedWorkflow.kind === "dsh-plugin" ? (() => {
        const status = selectedWorkflow.pluginStatus ?? "not_installed";
        const isInstalled = status === "installed" || status === "update_available";
        const isBusy = busyPluginId === selectedWorkflow.id;
        const entryUrl = selectedWorkflow.runtimeEntryUrl;
        const manualUrl = selectedWorkflow.runtimeManualUrl;
        if (!isInstalled) {
          return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", { className: "dshToolboxRuntimePane", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxEmptyRuntime", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "dshToolboxTitle", children: selectedWorkflow.name }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxCardDesc", children: t("pluginRunNeedInstall") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: "dshToolboxPrimaryBtn",
                disabled: Boolean(busyPluginId),
                onClick: () => void handleInstallPlugin(selectedWorkflow.id),
                children: isBusy && busyAction === "install" ? t("installingPlugin") : t("installPlugin")
              }
            )
          ] }) });
        }
        if (!entryUrl) {
          return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", { className: "dshToolboxRuntimePane", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxEmptyRuntime", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "dshToolboxTitle", children: selectedWorkflow.name }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxCardDesc", children: t("pluginLoadedNoUiHint") })
          ] }) });
        }
        const mode = pluginViewModeById[selectedWorkflow.id] ?? "entry";
        const targetUrl = mode === "manual" && manualUrl ? manualUrl : entryUrl;
        const iframeSrc = `${targetUrl}?v=${iframeReloadSeed}`;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dshToolboxRuntimePane", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxRuntimeBar", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxRuntimeTabs", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontSize: "13px", marginRight: "8px" }, children: selectedWorkflow.name }),
              manualUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `dshToolboxTabBtn ${mode === "entry" ? "dshToolboxTabBtnActive" : ""}`,
                    onClick: () => setPluginViewModeById((prev) => ({ ...prev, [selectedWorkflow.id]: "entry" })),
                    children: t("pluginViewTab")
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "button",
                  {
                    type: "button",
                    className: `dshToolboxTabBtn ${mode === "manual" ? "dshToolboxTabBtnActive" : ""}`,
                    onClick: () => setPluginViewModeById((prev) => ({ ...prev, [selectedWorkflow.id]: "manual" })),
                    children: t("pluginManualTab")
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                className: "dshToolboxSecondaryBtn",
                onClick: () => setIframeReloadSeed((n) => n + 1),
                children: t("pluginReload")
              }
            )
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "iframe",
            {
              src: iframeSrc,
              title: selectedWorkflow.name,
              className: "dshToolboxIframe"
            },
            iframeSrc
          )
        ] });
      })() : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dshToolboxDetail", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxDetailHeader", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxDetailTitleRow", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { className: "dshToolboxTitle", children: selectedWorkflow.name }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dshToolboxBadge ${getWorkflowToneClass(selectedWorkflow)}`, children: selectedWorkflow.badge || selectedWorkflow.category })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dshToolboxSubtitle", children: selectedWorkflow.description })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `dshToolboxForm ${getWorkflowToneClass(selectedWorkflow)}`, children: [
          selectedWorkflow.fields.map((field) => {
            const value = currentValues[field.key];
            if (field.type === "boolean") {
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dshToolboxFieldRow", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "input",
                  {
                    type: "checkbox",
                    checked: Boolean(value),
                    onChange: (e) => updateFieldValue(selectedWorkflow.id, field.key, e.target.checked)
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: field.label })
              ] }, field.key);
            }
            if (field.type === "select") {
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxField", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "dshToolboxLabel", children: field.label }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "select",
                  {
                    className: "dshToolboxSelect",
                    value: String(value ?? ""),
                    onChange: (e) => updateFieldValue(selectedWorkflow.id, field.key, e.target.value),
                    children: (field.options ?? []).map((opt) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: opt.value, children: opt.label }, opt.value))
                  }
                )
              ] }, field.key);
            }
            if (field.type === "textarea") {
              return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxField", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "dshToolboxLabel", children: field.label }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "textarea",
                  {
                    className: "dshToolboxTextarea",
                    value: String(value ?? ""),
                    placeholder: field.placeholder,
                    onChange: (e) => updateFieldValue(selectedWorkflow.id, field.key, e.target.value)
                  }
                )
              ] }, field.key);
            }
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxField", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "dshToolboxLabel", children: field.label }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "input",
                {
                  type: "text",
                  className: "dshToolboxInput",
                  value: String(value ?? ""),
                  placeholder: field.placeholder,
                  onChange: (e) => updateFieldValue(selectedWorkflow.id, field.key, e.target.value)
                }
              )
            ] }, field.key);
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxActions", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: "dshToolboxPrimaryBtn",
              disabled: running,
              onClick: () => void handleRun(),
              children: running ? t("runningWorkflow") : t("runWorkflow")
            }
          ) })
        ] }),
        currentResult && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `dshToolboxResult ${currentResult.status === "success" ? "dshToolboxResultOk" : "dshToolboxResultErr"}`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxResultHeader", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: currentResult.status === "success" ? "dshToolboxStatusOk" : "dshToolboxStatusErr", children: currentResult.summary }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxActions", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dshToolboxSubtitle", children: t("durationMs", { ms: currentResult.durationMs }) }),
              currentResult.output && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dshToolboxSecondaryBtn", onClick: () => void handleCopy(), children: copied ? t("copied") : t("copyResult") })
            ] })
          ] }),
          currentResult.metrics && currentResult.metrics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxMetrics", children: currentResult.metrics.map((metric, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              className: `dshToolboxMetricItem ${TONE_CLASSES[idx % TONE_CLASSES.length]}`,
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
                  metric.label,
                  metricSep
                ] }),
                metric.value
              ]
            },
            metric.label
          )) }),
          currentResult.output && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", { className: "dshToolboxPre", children: currentResult.output })
        ] })
      ] }) : loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", { className: "dshToolboxDetail", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dshToolboxLoadingCenter", role: "status", "aria-live": "polite", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxSpinner", "aria-hidden": "true" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("loadingWorkflows") })
      ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", { className: "dshToolboxDetail", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dshToolboxCardDesc", children: t("selectPrompt") }) })
    ] })
  ] });
}

// src/client/index.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var TOOLBOX_PANEL_ID = "dsh-toolbox";
function ToolboxSidebarIcon({ size = 16 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5.5 4.5V3.2A1.2 1.2 0 0 1 6.7 2h2.6a1.2 1.2 0 0 1 1.2 1.2v1.3" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "1.75", y: "4.5", width: "12.5", height: "9.25", rx: "1.75" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M1.75 8.5h12.5" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M6.75 8.5v1.5h2.5V8.5" })
      ]
    }
  );
}
var inject = ["slots", "locale"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-toolbox: dictionaries");
  const boundTranslate = ctx.locale.bind(NS);
  const t = (key, params) => boundTranslate(key, params);
  const subscribeLocale = (listener) => typeof ctx.locale.subscribe === "function" ? ctx.locale.subscribe(listener) : () => {
  };
  const getActiveLocaleId = () => ctx.locale.getSnapshot?.()?.active ?? "en";
  function LocalizedToolboxPage() {
    const active = (0, import_react2.useSyncExternalStore)(subscribeLocale, getActiveLocaleId, getActiveLocaleId);
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ToolboxPage, { locale: normalizeToolboxLocale(active), t });
  }
  ctx.slots.inject("main", () => {
    const unregisterPage = ctx.slots.register({
      name: "main",
      key: TOOLBOX_PANEL_ID,
      locale: NS
    }, LocalizedToolboxPage);
    const unregisterSidebar = ctx.slots.inject(
      "sidebar.panellist",
      () => ctx.slots.register({
        name: "sidebar.panellist",
        id: TOOLBOX_PANEL_ID,
        order: 20,
        locale: NS,
        label: () => t("sidebarLabel")
      }, ToolboxSidebarIcon)
    );
    return () => {
      unregisterSidebar();
      unregisterPage();
    };
  });
}
return module.exports; } });
//# sourceMappingURL=client.js.map
