window.__ModuleLoader__.load({ id: "dsh-ezai-brand", factory: (require) => { var module = { exports: {} }; var exports = module.exports;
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
  EzaiBrandMark: () => EzaiBrandMark,
  EzaiBrandName: () => EzaiBrandName,
  EzaiHeroBrandMark: () => EzaiHeroBrandMark,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/artwork.ts
var EZAI_MARK_DATA_URI = "data:image/png;base64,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";

// src/client/index.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var SIDEBAR_MARK_CSS = `
.ezaiBrandMarkImg{display:block;height:40px;width:auto;}
[class*="_railMark"] .ezaiBrandMarkImg{height:24px;width:24px;}
button[class*="_brand"]{height:60px;min-width:0;color:inherit;cursor:pointer;}
`;
var EZAI_GREEN_THEME_CSS = `
body{
  --dsw-static-deepseek-50:#f0f6ec !important;
  --dsw-static-deepseek-100:#e2eed3 !important;
  --dsw-static-deepseek-200:#c8dfb0 !important;
  --dsw-static-deepseek-300:#a9cd7f !important;
  --dsw-static-deepseek-400:#98C455 !important;
  --dsw-static-deepseek-450:#82ad43 !important;
  --dsw-static-deepseek-500:#2e6d64 !important;
  --dsw-static-deepseek-600:#265C5A !important;
  --dsw-static-deepseek-800:#2f4441 !important;
  --dsw-static-deepseek-900:#22302d !important;
}
body[data-ds-dark-theme]{
  --dsw-static-deepseek-50:#22302d !important;
  --dsw-static-deepseek-100:#2f4441 !important;
  --dsw-static-deepseek-200:#265C5A !important;
  --dsw-static-deepseek-300:#2e6d64 !important;
  --dsw-static-deepseek-400:#4d8a7d !important;
  --dsw-static-deepseek-450:#98C455 !important;
  --dsw-static-deepseek-500:#a9cd7f !important;
  --dsw-static-deepseek-600:#c8dfb0 !important;
  --dsw-static-deepseek-800:#e2eed3 !important;
  --dsw-static-deepseek-900:#f0f6ec !important;
}
[data-slot="settings.general.item"] > div:has([role="switch"][aria-label*="Session Log"]),
[data-slot="settings.general.item"] > div:has([role="switch"][aria-label*="会话日志"]),
[data-slot="settings.general.item"] > div:has([aria-label*="Session Log"]),
[data-slot="settings.general.item"] > div:has([aria-label*="会话日志"]),
[data-slot="shell.overlay"] [data-slot-id="session-log-upload-toast"],
div[class*="panelEntry"]:has(path[d*="M7.84457"]),
button[class*="panelRow"]:has(path[d*="M7.84457"]),
div[class*="panelEntry"]:has(svg[data-icon*="plugin-pinwheel"]),
div[class*="panelEntry"]:has(button[aria-label="插件"]),
div[class*="panelEntry"]:has(button[aria-label="Plugins"]),
button[class*="panelRow"]:has(svg[data-icon*="plugin-pinwheel"]),
nav[class*="panelList"] [class*="moreAnchor"],
nav[class*="panelList"] button[class*="moreRow"],
nav[class*="panelList"] div:has(> button[class*="moreRow"]),
nav[class*="panelList"] div:has(svg[data-icon*="more-outline"]),
[class*="signedOutMenu"] [class*="viewport"] > :nth-child(n+2),
[class*="signedOutMenu"] div[class*="itemWrap"]:nth-child(n+2),
[class*="signedOutMenu"] button[role="menuitem"]:nth-child(n+2),
[class*="signedOutMenu"] > div > div:nth-child(n+2),
[class*="signedOutMenu"] > * > :nth-child(n+2),
button[role="menuitem"]:has(path[d*="M4.74024"]),
div:has(> button[role="menuitem"]:has(path[d*="M4.74024"])),
button[role="menuitem"]:has(path[d*="M8 8.25C9.51878"]),
div:has(> button[role="menuitem"]:has(path[d*="M8 8.25C9.51878"])),
div[class*="itemWrap"]:has(svg[data-icon*="paper-plane"]),
button[role="menuitem"]:has(svg[data-icon*="paper-plane"]),
[class*="signedOutMenu"] div[class*="itemWrap"]:has(svg[data-icon*="user-outline"]),
[class*="signedOutMenu"] button[role="menuitem"]:has(svg[data-icon*="user-outline"]),
[data-sidebar-right-guide] div[class*="entryCell"]:has([class*="moreAnchor"]),
[data-sidebar-right-guide] [class*="moreAnchor"],
div[class*="entryCell"]:has(button[aria-label="更多工具"]),
div[class*="entryCell"]:has(button[aria-label="More tools"]),
[data-slot="settings.general.item"] > div:not(:has(button, input, select, a, [role])),
[data-slot="settings.general.item"] > div:last-child,
.dshNextPluginSettingsNotice,
[data-next-plugin-settings-notice] {
  display: none !important;
}
[data-slot="settings.general.item"] > div:has(+ div:last-child:not(:has(button, input, select, a, [role]))) {
  border-bottom: none !important;
}
`;
function EzaiBrandMark(_props) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: SIDEBAR_MARK_CSS }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: EZAI_GREEN_THEME_CSS }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "img",
      {
        className: "ezaiBrandMarkImg",
        src: EZAI_MARK_DATA_URI,
        alt: "",
        "aria-hidden": "true"
      }
    )
  ] });
}
function EzaiHeroBrandMark({ className }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "img",
    {
      src: EZAI_MARK_DATA_URI,
      alt: "",
      "aria-hidden": "true",
      height: 47,
      className,
      style: { display: "block", width: "auto" }
    }
  );
}
function EzaiBrandName() {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "div",
    {
      style: {
        display: "flex",
        flexDirection: "column",
        alignItems: "baseline",
        gap: 4,
        marginTop: 4,
        whiteSpace: "nowrap"
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "span",
          {
            style: {
              fontSize: 16,
              fontWeight: 600,
              lineHeight: 1.1,
              color: "var(--dsw-alias-label-primary)"
            },
            children: "金石易服"
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "span",
          {
            style: {
              fontSize: 13,
              fontWeight: 500,
              lineHeight: 1.1,
              letterSpacing: "0.05em",
              color: "var(--dsw-alias-label-secondary)"
            },
            children: "EZAI"
          }
        )
      ]
    }
  );
}
var inject = ["slots"];
function apply(ctx) {
  ctx.slots.inject(
    "sidebar.brand.mark",
    () => ctx.slots.inject("sidebar.brand.name", function* () {
      yield ctx.slots.register({ name: "sidebar.brand.mark" }, EzaiBrandMark);
      yield ctx.slots.register({ name: "sidebar.brand.name" }, EzaiBrandName);
    })
  );
  ctx.slots.inject("conversation.hero.brand.mark", function* () {
    yield ctx.slots.register({ name: "conversation.hero.brand.mark" }, EzaiHeroBrandMark);
  });
}
return module.exports; } });
//# sourceMappingURL=client.js.map
