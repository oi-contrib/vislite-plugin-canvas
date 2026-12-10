/* 站点外壳：侧栏导航、滚动高亮、回到顶部、主题按钮，以及整体启动顺序
 * 启动顺序：图形引擎（本地 dist 或 CDN）→ 登记实例 → 启动示例
 */
window.VL = window.VL || {};

(function (VL) {
    "use strict";

    var $ = VL.$;

    /* ---------- 进度条 / 侧栏 / 回到顶部 ---------- */
    var progress = $("progressbar"), totop = $("totop");
    var sidebar = $("sidebar"), scrim = $("scrim"), navToggle = $("navToggle");
    var navLinks = [].slice.call(document.querySelectorAll("#nav a"));

    function onScroll() {
        var st = window.pageYOffset || document.documentElement.scrollTop;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? (st / h) * 100 : 0) + "%";
        totop.classList.toggle("show", st > 600);

        var current = "top", offset = 140;
        navLinks.forEach(function (a) {
            var id = a.getAttribute("data-nav");
            var sec = $(id === "top" ? "top" : id);
            if (sec && sec.getBoundingClientRect().top <= offset) current = id;
        });
        navLinks.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("data-nav") === current);
        });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    totop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });

    function closeNav() { sidebar.classList.remove("open"); scrim.classList.remove("show"); }
    navToggle.addEventListener("click", function () {
        sidebar.classList.toggle("open");
        scrim.classList.toggle("show");
    });
    scrim.addEventListener("click", closeNav);
    navLinks.forEach(function (a) { a.addEventListener("click", closeNav); });

    /* ---------- 主题切换按钮（真正的开关在 theme.js） ---------- */
    [].forEach.call(document.querySelectorAll("[data-theme-toggle]"), function (btn) {
        btn.addEventListener("click", function () { if (window.__toggleTheme) window.__toggleTheme(); });
    });

    /* ---------- 图形引擎缺失时的提示 ---------- */
    function showFallback() {
        [].forEach.call(document.querySelectorAll(".cv"), function (el) {
            el.innerHTML = '<div style="position:absolute;inset:0;display:grid;place-items:center;color:#77839b;font:12px/1.6 Consolas,monospace;text-align:center">' +
                "图形引擎未加载<br>请先执行 npm run build，或检查网络</div>";
        });
    }

    /* ---------- 启动 ---------- */
    function start() {
        if (!window.Canvas) { showFallback(); return; }
        VL.wrapCanvas();
        VL.bootDemos();
    }

    VL.initCode();

    if (window.Canvas) {
        start();
    } else {
        window.__loadCanvas(start);
    }
})(window.VL);
