/* 代码高亮与复制按钮：把 <pre><code> 里的源码着色，并接管"复制"按钮 */
window.VL = window.VL || {};

(function (VL) {
    "use strict";
    /* ================= 代码高亮 ================= */
    var KEYWORDS = ["const", "let", "var", "function", "return", "if", "else", "for", "of", "in",
        "new", "this", "true", "false", "null", "undefined", "import", "from", "export", "default",
        "class", "static", "typeof", "void"];

    function esc(s) {
        return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }

    function highlight(code) {
        var out = [], i = 0, n = code.length;
        var isIdStart = function (c) { return /[A-Za-z_$]/.test(c); };
        var isIdPart = function (c) { return /[A-Za-z0-9_$]/.test(c); };

        while (i < n) {
            var c = code[i];

            if (c === "/" && code[i + 1] === "/") {
                var e1 = code.indexOf("\n", i); if (e1 < 0) e1 = n;
                out.push([code.slice(i, e1), "com"]); i = e1; continue;
            }
            if (c === "/" && code[i + 1] === "*") {
                var e2 = code.indexOf("*/", i + 2); e2 = e2 < 0 ? n : e2 + 2;
                out.push([code.slice(i, e2), "com"]); i = e2; continue;
            }
            if (c === '"' || c === "'" || c === "`") {
                var j = i + 1;
                while (j < n && code[j] !== c) { if (code[j] === "\\") j++; j++; }
                j++;
                out.push([code.slice(i, Math.min(j, n)), "str"]); i = Math.min(j, n); continue;
            }
            if (/[0-9]/.test(c)) {
                var k = i;
                while (k < n && /[0-9.xXa-fA-F]/.test(code[k])) k++;
                out.push([code.slice(i, k), "num"]); i = k; continue;
            }
            if (isIdStart(c)) {
                var m = i;
                while (m < n && isIdPart(code[m])) m++;
                var w = code.slice(i, m), p = m;
                while (code[p] === " ") p++;
                var cls = KEYWORDS.indexOf(w) >= 0 ? "kw" : (code[p] === "(" ? "fn" : "plain");
                out.push([w, cls]); i = m; continue;
            }
            out.push([c, "plain"]); i++;
        }

        return out.map(function (t) {
            return t[1] === "plain" ? esc(t[0]) : '<span class="tok-' + t[1] + '">' + esc(t[0]) + "</span>";
        }).join("");
    }

    [].forEach.call(document.querySelectorAll(".code pre code"), function (el) {
        el.innerHTML = highlight(el.textContent);
    });

    /* ================= 复制 ================= */
    function flash(btn) {
        var old = btn.textContent;
        btn.textContent = "已复制";
        btn.classList.add("done");
        setTimeout(function () { btn.textContent = old; btn.classList.remove("done"); }, 1400);
    }

    function copyText(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).catch(function () { });
        } else {
            var ta = document.createElement("textarea");
            ta.value = text; document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); } catch (e) { }
            document.body.removeChild(ta);
        }
    }

    [].forEach.call(document.querySelectorAll(".code"), function (block) {
        var btn = block.querySelector(".copy"), code = block.querySelector("code");
        if (!btn || !code) return;
        btn.addEventListener("click", function () { copyText(code.textContent); flash(btn); });
    });

    [].forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
        btn.addEventListener("click", function () {
            var target = document.querySelector(btn.getAttribute("data-copy"));
            if (target) { copyText(target.textContent); flash(btn); }
        });
    });
    /* 页面加载后调用一次 */
    VL.initCode = function () {
        [].forEach.call(document.querySelectorAll(".code pre code"), function (el) {
            el.innerHTML = highlight(el.textContent);
        });

        [].forEach.call(document.querySelectorAll(".code"), function (block) {
            var btn = block.querySelector(".copy"), code = block.querySelector("code");
            if (!btn || !code) return;
            btn.addEventListener("click", function () { copyText(code.textContent); flash(btn); });
        });

        [].forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
            btn.addEventListener("click", function () {
                var target = document.querySelector(btn.getAttribute("data-copy"));
                if (target) { copyText(target.textContent); flash(btn); }
            });
        });
    };
})(window.VL);
