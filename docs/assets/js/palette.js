/* 主题感知调色板 + 画布实例登记
 * 深色主题与浅色主题各有一套色板；切换主题时换色板并重绘所有实例。
 * 依赖全局 window.Canvas（由 ../dist/canvas.js 或 CDN 提供）。
 */
window.VL = window.VL || {};

(function (VL) {
    "use strict";

    var $ = function (id) { return document.getElementById(id); };
    VL.$ = $;

    /* 深色：与 logo 同族的冷靛蓝；浅色：白底 + 靛蓝 */
    var PALETTE = {
        dark: {
            mint: "#7c8dff", blue: "#5b73f5", amber: "#c8d2ff",
            lime: "#4f63f0", pink: "#a9a2ff",
            ink: "#e7ebff", core: "#ffffff", edge: "#9bb0ff"
        },
        light: {
            mint: "#1d3fe0", blue: "#5b73f5", amber: "#a3adff",
            lime: "#0f1f9e", pink: "#7b87f7",
            ink: "#101216", core: "#101216", edge: "#1d3fe0"
        }
    };

    /* 当前生效的色板（就地更新，示例里闭包持有的引用始终有效） */
    var C = {};
    VL.C = C;

    function applyPalette() {
        var mode = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
        var p = PALETTE[mode], k;
        for (k in p) { if (Object.prototype.hasOwnProperty.call(p, k)) C[k] = p[k]; }
    }
    VL.applyPalette = applyPalette;

    /* #rrggbb + 透明度 -> rgba() */
    function rgbaOf(hex, a) {
        var h = String(hex).replace("#", "");
        if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
        var n = parseInt(h, 16);
        var al = Number(a);
        if (!isFinite(al)) al = 1;
        al = Math.max(0, Math.min(1, al));
        return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + (Math.round(al * 1000) / 1000) + ")";
    }
    VL.rgbaOf = rgbaOf;

    /* 主题切换后：让所有已创建的实例按新色板重绘（setData({}) 只触发重绘，不改数据） */
    function redrawAll() {
        var list = (window.Canvas && window.Canvas.__instances) || [], i;
        for (i = 0; i < list.length; i++) {
            try { list[i].setData({}); } catch (e) { }
        }
    }
    VL.redrawAll = redrawAll;

    window.__onThemeChange = function () { applyPalette(); redrawAll(); };

    /* 把 window.Canvas 包一层，只记录实例，行为完全透传 */
    VL.wrapCanvas = function () {
        var Real = window.Canvas;
        if (!Real || Real.__instances) return;

        var list = [];
        var Wrap = function (option) {
            var inst = new Real(option);
            list.push(inst);
            return inst;
        };
        Wrap.defineElement = function () { return Real.defineElement.apply(Real, arguments); };
        Wrap.defineType = function () { return Real.defineType.apply(Real, arguments); };
        Wrap.__instances = list;
        window.Canvas = Wrap;
    };

    applyPalette();
})(window.VL);
