window.__ModuleLoader__.load({ id: "dsh-easy-rag", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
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
  EASY_RAG_PANEL_ID: () => EASY_RAG_PANEL_ID,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var EASY_RAG_PANEL_ID = "dsh-easy-rag";
var NS = "dsh-easy-rag";
var zh = {
  sidebarLabel: "超聚变知识库",
  title: "超聚变知识库 v2.2.0",
  tabTool: "知识库问答",
  tabManual: "使用说明书",
  reload: "刷新"
};
var en = {
  sidebarLabel: "xFusion KB",
  title: "xFusion Knowledge Base v2.2.0",
  tabTool: "KB Q&A",
  tabManual: "User Manual",
  reload: "Reload"
};
function XFusionKbIcon({ size = 16 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "svg",
    {
      "aria-hidden": "true",
      focusable: "false",
      width: size,
      height: size,
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.15,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "7", cy: "7", r: "4.25" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.1 10.1L13.5 13.5" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 7h3M7 5.5v3" })
      ]
    }
  );
}
function EasyRagPage({ t }) {
  const [activeTab, setActiveTab] = (0, import_react.useState)("tool");
  const [reloadSeed, setReloadSeed] = (0, import_react.useState)(0);
  const iframeSrc = activeTab === "manual" ? `/api/dsh-easy-rag/manual.html?v=${reloadSeed}` : `/api/dsh-easy-rag/index.html?v=${reloadSeed}`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        background: "var(--bg-primary, #ffffff)",
        color: "var(--text-primary, #1f2937)"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 16px",
              borderBottom: "1px solid var(--border-color, #e5e7eb)",
              gap: "12px",
              flexShrink: 0
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "12px" }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontSize: "14px", fontWeight: 600 }, children: t("title") }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", gap: "6px" }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      onClick: () => setActiveTab("tool"),
                      style: {
                        padding: "4px 12px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: 500,
                        cursor: "pointer",
                        border: "1px solid var(--border-color, #d1d5db)",
                        background: activeTab === "tool" ? "var(--dsw-static-deepseek-600, #265C5A)" : "transparent",
                        color: activeTab === "tool" ? "#ffffff" : "inherit"
                      },
                      children: t("tabTool")
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "button",
                    {
                      type: "button",
                      onClick: () => setActiveTab("manual"),
                      style: {
                        padding: "4px 12px",
                        borderRadius: "6px",
                        fontSize: "12px",
                        fontWeight: 500,
                        cursor: "pointer",
                        border: "1px solid var(--border-color, #d1d5db)",
                        background: activeTab === "manual" ? "var(--dsw-static-deepseek-600, #265C5A)" : "transparent",
                        color: activeTab === "manual" ? "#ffffff" : "inherit"
                      },
                      children: t("tabManual")
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "button",
                {
                  type: "button",
                  onClick: () => setReloadSeed((n) => n + 1),
                  style: {
                    padding: "4px 10px",
                    borderRadius: "6px",
                    fontSize: "12px",
                    cursor: "pointer",
                    border: "1px solid var(--border-color, #d1d5db)",
                    background: "transparent",
                    color: "inherit"
                  },
                  children: t("reload")
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "iframe",
          {
            src: iframeSrc,
            title: t("title"),
            style: {
              flex: 1,
              width: "100%",
              height: "100%",
              border: "none",
              background: "#f7f8f8"
            }
          },
          iframeSrc
        )
      ]
    }
  );
}
var inject = ["slots", "locale"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-easy-rag: dictionaries");
  const boundTranslate = ctx.locale.bind(NS);
  const t = (key) => boundTranslate(key);
  const subscribeLocale = (listener) => typeof ctx.locale.subscribe === "function" ? ctx.locale.subscribe(listener) : () => {
  };
  const getActiveLocaleId = () => ctx.locale.getSnapshot?.()?.active ?? "zh";
  function LocalizedEasyRagPage() {
    (0, import_react.useSyncExternalStore)(subscribeLocale, getActiveLocaleId, getActiveLocaleId);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EasyRagPage, { t });
  }
  ctx.slots.inject("main", () => {
    const unregisterPage = ctx.slots.register(
      {
        name: "main",
        key: EASY_RAG_PANEL_ID,
        locale: NS
      },
      LocalizedEasyRagPage
    );
    const unregisterSidebar = ctx.slots.inject(
      "sidebar.panellist",
      () => ctx.slots.register(
        {
          name: "sidebar.panellist",
          id: EASY_RAG_PANEL_ID,
          order: 27,
          locale: NS,
          label: () => t("sidebarLabel")
        },
        XFusionKbIcon
      )
    );
    return () => {
      unregisterSidebar();
      unregisterPage();
    };
  });
}
return module.exports; } });
//# sourceMappingURL=client.js.map
