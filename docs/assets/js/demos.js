/* 12 个可交互示例：每个示例单独 try/catch 隔离，单个出错不影响其它 */
window.VL = window.VL || {};

(function (VL) {
    "use strict";

    var $ = VL.$, C = VL.C, rgbaOf = VL.rgbaOf;

    function safe(name, fn) {
        try { fn(); } catch (e) { console.error("[demo] " + name, e); }
    }

    /* 画布引擎就绪、实例登记完成后调用一次 */
    VL.bootDemos = function () {
    /* ================= Hero ================= */
    safe("hero", function () {
        Canvas.defineElement("heroField", function (attr, deep) {
            var p = this.painter, W = this.width, H = this.height;
            if (!W || !H) return;
            var mx = Math.min(W, H);
            var cx = W * 0.56, cy = H * 0.48;
            var t = (typeof deep === "number" && isFinite(deep)) ? deep : 0;

            // 星点
            var seed = 20260;
            var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
            var pts = [];
            for (var i = 0; i < 44; i++) {
                pts.push({ x: rnd() * W, y: rnd() * H, ph: rnd() * Math.PI * 2, r: 1 + rnd() * 1.9 });
            }

            // 连线
            p.config({ strokeStyle: rgbaOf(C.mint, .13), lineWidth: 1 });
            for (var a = 0; a < pts.length; a++) {
                for (var b = a + 1; b < pts.length; b++) {
                    var dx = pts[a].x - pts[b].x, dy = pts[a].y - pts[b].y;
                    if (dx * dx + dy * dy < mx * mx * 0.115) {
                        p.beginPath().moveTo(pts[a].x, pts[a].y).lineTo(pts[b].x, pts[b].y).stroke();
                    }
                }
            }

            // 星点脉冲
            for (var k = 0; k < pts.length; k++) {
                var pulse = (Math.sin(t * Math.PI * 2 + pts[k].ph) + 1) / 2;
                p.config({ fillStyle: rgbaOf(C.mint, (0.16 + pulse * 0.5)) });
                p.fillCircle(pts[k].x, pts[k].y, pts[k].r * (1 + pulse * 0.85));
            }

            // 雷达环
            var rings = 4, maxR = mx * 0.352;
            for (var ri = 1; ri <= rings; ri++) {
                p.config({ strokeStyle: rgbaOf(C.mint, (0.17 - ri * 0.028)), lineWidth: 1 });
                p.strokeCircle(cx, cy, maxR * ri / rings);
            }

            // 扫描线（细线组成的扇形，尾部淡出）
            var sweep = t * Math.PI * 2;
            for (var si = 0; si < 26; si++) {
                var ang = sweep - si * 1.9 * Math.PI / 180;
                var alpha = 0.20 * Math.pow(1 - si / 26, 2.2);
                p.config({ strokeStyle: rgbaOf(C.amber, alpha.toFixed(3)), lineWidth: 1 });
                p.beginPath()
                    .moveTo(cx + Math.cos(ang) * maxR * 0.10, cy + Math.sin(ang) * maxR * 0.10)
                    .lineTo(cx + Math.cos(ang) * maxR, cy + Math.sin(ang) * maxR)
                    .stroke();
            }

            // 扫描前沿
            p.config({ strokeStyle: rgbaOf(C.edge, .55), lineWidth: 1.5 });
            p.beginPath()
                .moveTo(cx + Math.cos(sweep) * maxR * 0.10, cy + Math.sin(sweep) * maxR * 0.10)
                .lineTo(cx + Math.cos(sweep) * maxR, cy + Math.sin(sweep) * maxR)
                .stroke();

            // 环上的轨道点
            for (var oi = 0; oi < 3; oi++) {
                var oang = sweep * (1 + oi * 0.35) + oi * 2.1;
                var orad = maxR * (1 - oi * 0.22);
                var ox = cx + Math.cos(oang) * orad, oy = cy + Math.sin(oang) * orad;
                p.config({ fillStyle: rgbaOf(C.mint, (0.35 - oi * 0.08)) });
                p.fillCircle(ox, oy, 6 - oi);
                p.config({ fillStyle: rgbaOf(C.core, .85) });
                p.fillCircle(ox, oy, 2);
            }

            // 中心脉冲
            var core = (Math.sin(t * Math.PI * 2) + 1) / 2;
            p.config({ fillStyle: rgbaOf(C.amber, (0.55 + core * 0.35)) });
            p.fillCircle(cx, cy, 3 + core * 2.4);
            p.config({ strokeStyle: rgbaOf(C.amber, .3), lineWidth: 1 });
            p.strokeCircle(cx, cy, 12 + core * 9);

            // 顶部细细的标尺
            p.config({ strokeStyle: rgbaOf(C.ink, .08), lineWidth: 1 });
            p.beginPath().moveTo(18, H - 1.5).lineTo(W - 18, H - 1.5).stroke();
        }, {});

        var hero = new Canvas({ el: $("heroCv"), template: [{ name: "heroField", attr: {} }] });
        hero.startDida(2600);
    });

    /* ================= 快速上手 ================= */
    safe("basic", function () {
        var c = new Canvas({
            el: $("demoBasic"),
            data: { radius: 92 },
            time: 620,
            template: [{
                name: "circle",
                attr: {
                    type: "fill",
                    cx: function (_this) { return _this.width / 2; },
                    cy: function (_this) { return _this.height / 2; },
                    radius: function (_this) { return _this.data.radius; }
                },
                config: { fillStyle: "red", shadowBlur: 34, shadowColor: "rgba(255,40,40,.45)" },
                event: {
                    click: function () {
                        var r = 46 + Math.round(Math.random() * 78);
                        this.setData({ radius: r });
                        $("basicRadius").textContent = r;
                    }
                }
            }]
        });
    });

    /* ================= 数据驱动 ================= */
    safe("data", function () {
        var INIT = [38, 62, 90, 54, 71, 45];
        var bars = new Canvas({
            el: $("demoData"),
            data: { series: INIT.slice() },
            time: 700,
            template: [
                {
                    for: function (_this) { return _this.data.series; },
                    name: "rect",
                    attr: {
                        type: "fill",
                        x: function (_this) {
                            return 34 + _this.$index * ((_this.width - 68) / _this.data.series.length);
                        },
                        y: function (_this) {
                            return _this.height - 34 - (_this.$value / 100) * (_this.height - 84);
                        },
                        width: function (_this) {
                            return (_this.width - 68) / _this.data.series.length - 14;
                        },
                        height: function (_this) {
                            return (_this.$value / 100) * (_this.height - 84);
                        }
                    },
                    config: {
                        fillStyle: function (_this) { return [C.mint, C.blue, C.amber][_this.$index % 3]; },
                        rectRadius: [6, 6, 0, 0]
                    }
                },
                {
                    for: function (_this) { return _this.data.series; },
                    name: "text",
                    attr: {
                        type: "fill",
                        text: function (_this) { return _this.$value; },
                        x: function (_this) {
                            var w = (_this.width - 68) / _this.data.series.length;
                            return 34 + _this.$index * w + (w - 14) / 2;
                        },
                        y: function (_this) {
                            return _this.height - 34 - (_this.$value / 100) * (_this.height - 84) - 11;
                        }
                    },
                    config: {
                        fillStyle: rgbaOf(C.ink, .6),
                        fontSize: 11,
                        fontFamily: "Consolas, monospace",
                        textAlign: "center"
                    }
                }
            ]
        });

        $("btnRandom").addEventListener("click", function () {
            var next = [];
            for (var i = 0; i < bars.data.series.length; i++) next.push(12 + Math.round(Math.random() * 86));
            bars.setData({ series: next });
        });
        $("btnReset").addEventListener("click", function () {
            bars.setData({ series: INIT.slice() });
        });
    });

    /* ================= 指令 ================= */
    safe("directive", function () {
        var VALUES = [26, 38, 52, 66, 80];
        var c = new Canvas({
            el: $("demoDirective"),
            data: { values: VALUES.slice(), onlyEven: false },
            time: 600,
            template: [{
                for: function (_this) { return _this.data.values; },
                if: function (_this) { return _this.data.onlyEven ? _this.$index % 2 === 0 : true; },
                name: "circle",
                attr: {
                    type: "full",
                    cx: function (_this) {
                        return _this.width / (_this.data.values.length + 1) * (_this.$index + 1);
                    },
                    cy: function (_this) { return _this.height / 2; },
                    radius: function (_this) { return _this.$value / 2; }
                },
                config: {
                    fillStyle: function (_this) {
                        return _this.$index % 2 ? rgbaOf(C.blue, .14) : rgbaOf(C.mint, .16);
                    },
                    strokeStyle: function (_this) {
                        return _this.$index % 2 ? rgbaOf(C.blue, .75) : rgbaOf(C.mint, .8);
                    },
                    lineWidth: 1.5
                },
                event: {
                    click: function () {
                        this.setData({ onlyEven: !this.data.onlyEven });
                    }
                }
            }]
        });

        $("btnFilter").addEventListener("click", function () {
            c.setData({ onlyEven: !c.data.onlyEven });
            this.textContent = c.data.onlyEven ? "显示全部" : "切换 if 条件";
        });
        $("btnShuffle").addEventListener("click", function () {
            var next = [];
            for (var i = 0; i < VALUES.length; i++) next.push(20 + Math.round(Math.random() * 66));
            c.setData({ values: next });
        });
    });

    /* ================= 事件 ================= */
    safe("event", function () {
        var logEl = $("eventLog");
        var printed = 0;

        var c = new Canvas({
            el: $("demoEvent"),
            data: { sizes: [30, 30, 30, 30, 30] },
            time: 420,
            template: [{
                for: function (_this) { return _this.data.sizes; },
                name: "circle",
                attr: {
                    type: "full",
                    cx: function (_this) {
                        return _this.width / (_this.data.sizes.length + 1) * (_this.$index + 1);
                    },
                    cy: function (_this) { return _this.height / 2; },
                    radius: function (_this) { return _this.$value; }
                },
                config: {
                    fillStyle: function () { return rgbaOf(C.blue, .10); },
                    strokeStyle: function (_this) {
                        return _this.data.sizes[_this.$index] > 30 ? C.amber : C.mint;
                    },
                    lineWidth: 1.5
                },
                event: {
                    click: function (event) {
                        printed++;
                        logEl.innerHTML =
                            '<span class="n">// ' + String(printed).padStart(2, "0") + ' · click</span>\n' +
                            '{\n' +
                            '  <span class="key">event</span>: <span class="v">"' + event.event + '"</span>,\n' +
                            '  <span class="key">x</span>: <span class="v">' + Math.round(event.x) + '</span>,\n' +
                            '  <span class="key">y</span>: <span class="v">' + Math.round(event.y) + '</span>,\n' +
                            '  <span class="key">id</span>: <span class="idv">"' + event.id + '"</span>\n' +
                            '}';

                        var idx = Number(String(event.id).split("for")[1]);
                        if (!isNaN(idx)) {
                            var next = this.data.sizes.slice();
                            next[idx] = next[idx] > 30 ? 30 : 46;
                            this.setData({ sizes: next });
                        }
                    }
                }
            }]
        });
    });

    /* ================= 动画 ================= */
    safe("animate", function () {
        Canvas.defineElement("disc", function (attr) {
            this.painter.config({ fillStyle: attr.fill }).fillCircle(attr.cx, attr.cy, attr.radius);
        }, {
            cx: { type: "number" },
            cy: { type: "number" },
            radius: { type: "number" },
            fill: { type: "color" }
        });

        var c = new Canvas({
            el: $("demoAnim"),
            data: { swapped: false },
            time: 800,
            template: [
                {
                    name: "disc",
                    attr: {
                        cx: function (_this) { return _this.data.swapped ? _this.width * .72 : _this.width * .28; },
                        cy: function (_this) { return _this.height / 2; },
                        radius: function (_this) { return _this.data.swapped ? 66 : 42; },
                        fill: function (_this) { return _this.data.swapped ? C.amber : C.mint; }
                    }
                },
                {
                    name: "disc",
                    attr: {
                        cx: function (_this) { return _this.data.swapped ? _this.width * .28 : _this.width * .72; },
                        cy: function (_this) { return _this.height / 2; },
                        radius: function (_this) { return _this.data.swapped ? 42 : 66; },
                        fill: function (_this) { return _this.data.swapped ? C.mint : C.amber; }
                    }
                }
            ]
        });

        $("btnSwap").addEventListener("click", function () { c.setData({ swapped: !c.data.swapped }); });
        $("timeRange").addEventListener("input", function () {
            c.time = Number(this.value);
            $("timeValue").textContent = this.value;
        });
    });

    /* ================= 内置图形 ================= */
    safe("shapes", function () {
        var c = new Canvas({
            el: $("demoShapes"),
            data: {},
            template: [
                {
                    name: "arc",
                    attr: {
                        type: "fill",
                        cx: function (_this) { return _this.width * .27; },
                        cy: function (_this) { return _this.height * .28; },
                        r1: 30, r2: 52,
                        beginDeg: 0.9, deg: 1.7
                    },
                    config: { fillStyle: function () { return rgbaOf(C.amber, .85); } }
                },
                {
                    name: "circle",
                    attr: {
                        type: "full",
                        cx: function (_this) { return _this.width * .73; },
                        cy: function (_this) { return _this.height * .28; },
                        radius: 38
                    },
                    config: {
                        fillStyle: function () { return rgbaOf(C.mint, .18); },
                        strokeStyle: function () { return C.mint; },
                        lineWidth: 2
                    }
                },
                {
                    name: "rect",
                    attr: {
                        type: "full",
                        x: function (_this) { return _this.width * .27 - 50; },
                        y: function (_this) { return _this.height * .70 - 29; },
                        width: 100, height: 58
                    },
                    config: {
                        fillStyle: function () { return rgbaOf(C.blue, .16); },
                        strokeStyle: function () { return rgbaOf(C.blue, .8); },
                        lineWidth: 2,
                        rectRadius: [10, 10, 10, 10]
                    }
                },
                {
                    name: "text",
                    attr: {
                        type: "fill",
                        text: function () { return "多行文本自动换行\n行距由 lineHeight 控制"; },
                        x: function (_this) { return _this.width * .73 - 84; },
                        y: function (_this) { return _this.height * .70 - 36; },
                        width: 172,
                        lineHeight: 1.7
                    },
                    config: {
                        fillStyle: function () { return rgbaOf(C.ink, .85); },
                        fontSize: 13,
                        fontFamily: "Consolas, monospace"
                    }
                },
                {
                    for: function () { return ["arc", "circle", "rect", "text"]; },
                    name: "text",
                    attr: {
                        type: "fill",
                        text: function (_this) { return _this.$value; },
                        x: function (_this) {
                            return _this.width * (_this.$index % 2 ? .73 : .27);
                        },
                        y: function (_this) {
                            return _this.height * (_this.$index < 2 ? .47 : .92);
                        }
                    },
                    config: {
                        fillStyle: function () { return rgbaOf(C.ink, .45); },
                        fontSize: 10,
                        fontFamily: "Consolas, monospace",
                        textAlign: "center"
                    }
                }
            ]
        });
    });

    /* ================= 自定义图形 ================= */
    safe("custom", function () {
        Canvas.defineElement("star", function (attr) {
            var p = this.painter;
            var base = (attr.rotate || 0) - 90;

            p.config({ fillStyle: rgbaOf(C.mint, .72) });
            p.beginPath();
            for (var i = 0; i < 10; i++) {
                var ang = (base + i * 36) * Math.PI / 180;
                var rad = i % 2 ? attr.radius * .44 : attr.radius;
                p.lineTo(attr.cx + Math.cos(ang) * rad, attr.cy + Math.sin(ang) * rad);
            }
            p.closePath().fill();

            p.config({ strokeStyle: rgbaOf(C.amber, .55), lineWidth: 1 });
            p.strokeCircle(attr.cx, attr.cy, attr.radius * .72);
        }, {
            cx: { type: "number" },
            cy: { type: "number" },
            radius: { type: "number" },
            rotate: { type: "number" }
        });

        var c = new Canvas({
            el: $("demoCustom"),
            data: { rotate: 0 },
            time: 700,
            template: [{
                name: "star",
                attr: {
                    cx: function (_this) { return _this.width / 2; },
                    cy: function (_this) { return _this.height / 2; },
                    radius: function (_this) {
                        return Math.min(_this.width, _this.height) * .30;
                    },
                    rotate: function (_this) { return _this.data.rotate; }
                },
                event: {
                    click: function () {
                        var next = this.data.rotate + 72;
                        this.setData({ rotate: next });
                        $("starRotate").textContent = next % 360;
                    }
                }
            }]
        });
    });

    /* ================= 自定义类型 ================= */
    safe("customType", function () {
        Canvas.defineType("pointList", function (newValue, oldValue) {
            return function (deep) {
                var out = [];
                for (var i = 0; i < newValue.length; i++) {
                    out.push([
                        (newValue[i][0] - oldValue[i][0]) * deep + oldValue[i][0],
                        (newValue[i][1] - oldValue[i][1]) * deep + oldValue[i][1]
                    ]);
                }
                return out;
            };
        });

        Canvas.defineElement("polyline", function (attr) {
            var p = this.painter, W = this.width, H = this.height;
            p.beginPath();
            attr.points.forEach(function (pt, i) {
                var x = pt[0] * W, y = pt[1] * H;
                i ? p.lineTo(x, y) : p.moveTo(x, y);
            });
            p.closePath().stroke();

            p.config({ fillStyle: rgbaOf(C.mint, .5) });
            attr.points.forEach(function (pt) {
                p.fillCircle(pt[0] * W, pt[1] * H, 3);
            });
        }, {
            points: { type: "pointList" }
        });

        var A = [[.30, .28], [.62, .16], [.78, .48], [.56, .78], [.26, .62]];
        var B = [[.50, .16], [.80, .40], [.66, .76], [.28, .74], [.20, .34]];
        var C3 = [[.24, .44], [.48, .18], [.74, .30], [.70, .68], [.38, .80]];

        var states = [A, B, C3], cur = 0;

        var c = new Canvas({
            el: $("demoType"),
            data: { points: A.slice() },
            time: 750,
            template: [{
                name: "polyline",
                attr: { points: function (_this) { return _this.data.points; } },
                config: { strokeStyle: function () { return C.mint; }, lineWidth: 1.6, lineJoin: "round" }
            }]
        });

        $("btnPoly").addEventListener("click", function () {
            cur = (cur + 1) % states.length;
            c.setData({ points: states[cur].slice() });
        });
    });

    /* ================= 滴答轮询 ================= */
    safe("dida", function () {
        Canvas.defineElement("ripple", function (attr, deep) {
            var p = this.painter, W = this.width, H = this.height;
            if (!W || !H) return;                       /* 尺寸还没就绪时直接跳过，避免画出非法半径 */
            var d0 = (typeof deep === "number" && isFinite(deep)) ? deep : 0;
            var cx = W / 2, cy = H / 2;
            var maxR = Math.max(6, Math.min(W, H) / 2 - 26);

            for (var i = 0; i < 4; i++) {
                var d = ((d0 + i / 4) % 1 + 1) % 1;
                p.config({
                    strokeStyle: rgbaOf(C.mint, ((1 - d) * .6).toFixed(3)),
                    lineWidth: 2
                });
                p.strokeCircle(cx, cy, 18 + d * maxR);
            }

            p.config({ strokeStyle: rgbaOf(C.amber, .9), lineWidth: 2 });
            p.strokeCircle(cx, cy, 16);
            p.config({ fillStyle: rgbaOf(C.amber, (0.25 + 0.5 * Math.cos(d0 * Math.PI * 2) * Math.cos(d0 * Math.PI * 2))) });
            p.fillCircle(cx, cy, 7);
        }, {});

        var c = new Canvas({
            el: $("demoDida"),
            data: {},
            template: [{ name: "ripple", attr: {} }]
        });

        c.startDida(2200);

        $("btnDidaStart").addEventListener("click", function () { c.startDida(2200); });
        $("btnDidaStop").addEventListener("click", function () { c.stopDida(); });
    });

    };
})(window.VL);
