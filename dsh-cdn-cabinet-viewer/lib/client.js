window.__ModuleLoader__.load({ id: "dsh-cdn-cabinet-viewer", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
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
  CDN_PANEL_ID: () => CDN_PANEL_ID,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var CDN_PANEL_ID = "dsh-cdn-cabinet-viewer";
var NS = "dsh-cdn-cabinet-viewer";
var zh = {
  sidebarLabel: "CDN 机柜布线",
  title: "CDN 机柜布线工具",
  version: "v1.1.4",
  subtitle: "自动解析机柜图与布线说明 · 生成材料清单与线缆标签",
  tabViewer: "机柜布线工具",
  tabManual: "使用说明书",
  reload: "刷新"
};
var en = {
  sidebarLabel: "CDN Cabling",
  title: "CDN Cabinet Cabling Viewer",
  version: "v1.1.4",
  subtitle: "Parse rack layouts & cabling notes · Generate BOM and labels",
  tabViewer: "Cabinet Viewer",
  tabManual: "User Manual",
  reload: "Reload"
};
function CdnSidebarIcon({ size = 16 }) {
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
      strokeWidth: 1.1,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "2.5", y: "1.75", width: "11", height: "12.5", rx: "1.5" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M4.75 5h6.5M4.75 8h6.5M4.75 11h3.5" }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "10.75", cy: "11", r: "0.6", fill: "currentColor", stroke: "none" })
      ]
    }
  );
}
function CdnViewerPage({ t }) {
  const [activeTab, setActiveTab] = (0, import_react.useState)("viewer");
  const [reloadSeed, setReloadSeed] = (0, import_react.useState)(0);
  const iframeSrc = activeTab === "manual" ? `/api/dsh-cdn-cabinet-viewer/manual.html?v=${reloadSeed}` : `/api/dsh-cdn-cabinet-viewer/index.html?v=${reloadSeed}`;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        height: "100%",
        width: "100%",
        background: "#f4f7f6",
        color: "#1a2b29"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "div",
          {
            style: {
              height: "3px",
              width: "100%",
              background: "linear-gradient(90deg, #265C5A 0%, #98C455 100%)",
              flexShrink: 0
            }
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            style: {
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 18px",
              background: "#ffffff",
              borderBottom: "1px solid #dfe6e3",
              gap: "12px",
              flexShrink: 0
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }, children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "div",
                    {
                      style: {
                        width: "30px",
                        height: "30px",
                        borderRadius: "8px",
                        background: "linear-gradient(135deg, #265C5A 0%, #327572 100%)",
                        color: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        boxShadow: "0 2px 6px rgba(38, 92, 90, 0.2)"
                      },
                      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CdnSidebarIcon, { size: 16 })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }, children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { style: { fontSize: "14px", fontWeight: 600, color: "#1a2b29", whiteSpace: "nowrap" }, children: t("title") }),
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "span",
                      {
                        style: {
                          fontSize: "11px",
                          fontWeight: 600,
                          padding: "2px 7px",
                          borderRadius: "999px",
                          background: "rgba(152, 196, 85, 0.18)",
                          color: "#265C5A",
                          border: "1px solid rgba(152, 196, 85, 0.45)",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap"
                        },
                        children: t("version")
                      }
                    )
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                  "div",
                  {
                    style: {
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "3px",
                      borderRadius: "9px",
                      background: "#eef3f1",
                      border: "1px solid #dfe6e3",
                      gap: "2px"
                    },
                    children: [
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          type: "button",
                          onClick: () => setActiveTab("viewer"),
                          style: {
                            padding: "5px 13px",
                            borderRadius: "7px",
                            fontSize: "12px",
                            fontWeight: activeTab === "viewer" ? 600 : 500,
                            cursor: "pointer",
                            border: "none",
                            transition: "all 0.15s ease",
                            background: activeTab === "viewer" ? "#265C5A" : "transparent",
                            color: activeTab === "viewer" ? "#ffffff" : "#4d615e",
                            boxShadow: activeTab === "viewer" ? "0 1px 3px rgba(38, 92, 90, 0.25)" : "none",
                            whiteSpace: "nowrap"
                          },
                          children: t("tabViewer")
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                        "button",
                        {
                          type: "button",
                          onClick: () => setActiveTab("manual"),
                          style: {
                            padding: "5px 13px",
                            borderRadius: "7px",
                            fontSize: "12px",
                            fontWeight: activeTab === "manual" ? 600 : 500,
                            cursor: "pointer",
                            border: "none",
                            transition: "all 0.15s ease",
                            background: activeTab === "manual" ? "#265C5A" : "transparent",
                            color: activeTab === "manual" ? "#ffffff" : "#4d615e",
                            boxShadow: activeTab === "manual" ? "0 1px 3px rgba(38, 92, 90, 0.25)" : "none",
                            whiteSpace: "nowrap"
                          },
                          children: t("tabManual")
                        }
                      )
                    ]
                  }
                )
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "button",
                {
                  type: "button",
                  onClick: () => setReloadSeed((n) => n + 1),
                  style: {
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "5px 12px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: 500,
                    cursor: "pointer",
                    border: "1px solid #d5dfdc",
                    background: "#ffffff",
                    color: "#265C5A",
                    transition: "all 0.15s ease",
                    whiteSpace: "nowrap"
                  },
                  children: [
                    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                      "svg",
                      {
                        "aria-hidden": "true",
                        width: 13,
                        height: 13,
                        viewBox: "0 0 16 16",
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: 1.5,
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        children: [
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.5 8a5.5 5.5 0 1 1-1.6-3.9" }),
                          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13.5 3v3h-3" })
                        ]
                      }
                    ),
                    t("reload")
                  ]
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
              background: "#f4f7f6"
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
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "dsh-cdn-cabinet-viewer: dictionaries");
  const boundTranslate = ctx.locale.bind(NS);
  const t = (key) => boundTranslate(key);
  const subscribeLocale = (listener) => typeof ctx.locale.subscribe === "function" ? ctx.locale.subscribe(listener) : () => {
  };
  const getActiveLocaleId = () => ctx.locale.getSnapshot?.()?.active ?? "zh";
  function LocalizedCdnViewerPage() {
    (0, import_react.useSyncExternalStore)(subscribeLocale, getActiveLocaleId, getActiveLocaleId);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CdnViewerPage, { t });
  }
  ctx.slots.inject("main", () => {
    const unregisterPage = ctx.slots.register(
      {
        name: "main",
        key: CDN_PANEL_ID,
        locale: NS
      },
      LocalizedCdnViewerPage
    );
    const unregisterSidebar = ctx.slots.inject(
      "sidebar.panellist",
      () => ctx.slots.register(
        {
          name: "sidebar.panellist",
          id: CDN_PANEL_ID,
          order: 25,
          locale: NS,
          label: () => t("sidebarLabel")
        },
        CdnSidebarIcon
      )
    );
    return () => {
      unregisterSidebar();
      unregisterPage();
    };
  });
}
return module.exports; } });
