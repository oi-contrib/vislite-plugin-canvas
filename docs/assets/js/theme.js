/* 主题开关：写 <html data-theme>，在 head 里同步执行，避免刷新闪一下。
 * 首次访问默认深色；用户手动切换后用 localStorage 记住。
 */
(function () {
    "use strict";

    var root = document.documentElement;
    var lastMode = null;

    function apply(mode) {
        root.setAttribute("data-theme", mode);
        root.setAttribute("data-mode", mode);

        var meta = document.getElementById("themeColor");
        if (meta) meta.setAttribute("content", mode === "light" ? "#ffffff" : "#08090d");

        var labels = document.querySelectorAll("[data-theme-label]");
        for (var i = 0; i < labels.length; i++) labels[i].textContent = mode === "light" ? "浅色主题" : "深色主题";

        var titles = document.querySelectorAll("[data-theme-title]");
        for (var j = 0; j < titles.length; j++) {
            titles[j].setAttribute("title", mode === "light" ? "切换到深色主题" : "切换到浅色主题");
        }

        var changed = lastMode !== mode;
        lastMode = mode;
        if (changed && window.__onThemeChange) window.__onThemeChange();
    }

    var saved = null;
    try { saved = localStorage.getItem("vl-theme"); } catch (e) { }
    apply(saved === "light" ? "light" : "dark");

    window.__toggleTheme = function () {
        var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
        apply(next);
        try { localStorage.setItem("vl-theme", next); } catch (e) { }
    };

    // 按钮文案在 body 里，等 DOM 就绪后再同步一次
    document.addEventListener("DOMContentLoaded", function () {
        apply(root.getAttribute("data-theme") || "dark");
    });
})();
