<p align="center">
    <img src="docs/images/logo-mark.svg" width="76" height="76" alt="@vislite/canvas">
</p>

<h1 align="center">@vislite/canvas</h1>

<p align="center"><b>数据驱动的画布 —— 写一次模板，让数据自己动起来</b></p>

<p align="center">
    <a href="https://www.npmjs.com/package/@vislite/canvas"><img src="https://img.shields.io/npm/v/@vislite/canvas.svg" alt="npm"></a>
    <a href="https://zxl20070701.github.io/toolbox/#/npm-download?packages=@vislite/canvas&interval=7"><img src="https://img.shields.io/npm/dm/@vislite/canvas.svg" alt="downloads"></a>
    <a href="https://github.com/oi-contrib/vislite-plugin-canvas/issues"><img src="https://img.shields.io/github/issues/oi-contrib/vislite-plugin-canvas" alt="issues"></a>
    <a href="https://github.com/oi-contrib/vislite-plugin-canvas"><img src="https://img.shields.io/github/stars/oi-contrib/vislite-plugin-canvas?style=social" alt="stars"></a>
    <a href="https://github.com/oi-contrib/vislite-plugin-canvas"><img src="https://img.shields.io/github/forks/oi-contrib/vislite-plugin-canvas" alt="forks"></a>
    <a href="https://gitee.com/oi-contrib/vislite-plugin-canvas"><img src="https://gitee.com/oi-contrib/vislite-plugin-canvas/badge/star.svg" alt="Gitee stars"></a>
    <a href="https://gitee.com/oi-contrib/vislite-plugin-canvas"><img src="https://gitee.com/oi-contrib/vislite-plugin-canvas/badge/fork.svg" alt="Gitee forks"></a>
</p>

<p align="center">
    <a href="https://oi-contrib.github.io/vislite-plugin-canvas"><b>📖 完整文档与在线示例</b></a> &nbsp;·&nbsp;
    <a href="https://github.com/oi-contrib/vislite-plugin-canvas">GitHub</a> &nbsp;·&nbsp;
    <a href="https://gitee.com/oi-contrib/vislite-plugin-canvas">Gitee</a> &nbsp;·&nbsp;
    <a href="https://www.npmjs.com/package/@vislite/canvas">npm</a>
</p>

<p align="center">
    <img src="docs/images/preview.png" alt="@vislite/canvas 文档站" width="880">
</p>

---

## 这是什么？

用**一棵 `template` 描述视图结构**，用**一份 `data` 驱动它渲染**。属性怎么算、动画怎么补间、点击命中的是哪一个、容器变大后要不要重绘——画布本该有的复杂度，`@vislite/canvas` 都替你省掉。

```js
const canvas = new Canvas({
    el: document.getElementById("root"),
    data: { radius: 100 },
    template: [{
        name: "circle",
        attr: { type: "fill", cx: 200, cy: 200, radius: _this => _this.data.radius },
        config: { fillStyle: "red" }
    }]
})

canvas.setData({ radius: 200 })   // 只改数据，视图自己跟上
```

**为什么值得一试：**

- **数据即状态**：模板里的每个属性都可以写成函数，`data` 一变，视图跟着变，不用手写 `clearRect` 和重绘逻辑。
- **自动补间**：`number` 走数值插值、`color` 走 RGBA 通道插值，一行 `setData` 就是一段动画（`time` 控制时长，随时可改）。
- **精确命中**：每个元素都参与事件检测，`click` / `dblclick` / `mousemove` 直接挂在**元素**上，回调里拿得到 `event.id`。
- **尺寸自适应**：容器尺寸变化后自动重新布局，也能通过 `lifecycle.resized` 拿到回调。
- **零框架依赖**：UMD 压缩后约 30 KB，`<script>` 直接引，也能 `import`；画笔能力全部来自 [VISLite](https://oi-contrib.github.io/VISLite/#/api/canvas/api)，`config` 与原版 canvas 画笔配置完全一致。

## 安装

这个库只在浏览器端运行，包入口会按构建工具自动分流：`import` 走 ESM，`require` 走 UMD，UMD 同时挂在 `window.Canvas` 上。也可以显式选择其中一种：

```js
// 1. 默认入口：打包工具按 import / require 自动选 ESM 或 UMD
import Canvas from "@vislite/canvas"

// 2. 显式走 ESM：浏览器原生 import、vite / rollup / webpack / esbuild
import Canvas from "@vislite/canvas/dist/canvas.esm.mjs"

// 3. 显式走 UMD：CommonJS、老构建链
const Canvas = require("@vislite/canvas/dist/canvas.min.js")
```

不打包，直接走 CDN（UMD 版本会挂到 `window.Canvas`）：

```html
<script src="https://unpkg.com/@vislite/canvas@1.2.0/dist/canvas.min.js"></script>
```

浏览器里也可以原生 `import`，不需要任何构建：

```html
<script type="module">
    import Canvas from "https://unpkg.com/@vislite/canvas@1.2.0/dist/canvas.esm.mjs"
</script>
```

## 三步画出第一个圆

**1. 准备渲染位置（画布尺寸 = 容器尺寸）**

```html
<div id="root" style="width:400px;height:400px"></div>
```

**2. 建一个画布实例**

```js
import Canvas from "@vislite/canvas"

let canvas = new Canvas({
    el: document.getElementById("root"),
    data: { radius: 100 },
    time: 200,                      // 补间时长，可选（v1.1.0 新增）
    lifecycle: {                    // 生命周期，可选（v1.1.0 新增）
        resized() { }               // 画布尺寸改变后触发
    },
    template: [{
        name: "circle",
        attr: {
            type: "fill",           // fill / stroke / full
            cx: _this => _this.width / 2,
            cy: _this => _this.height / 2,
            radius: _this => _this.data.radius
        },
        config: { fillStyle: "red" },
        event: {
            click(event) {
                this.setData({ radius: 200 })   // this 就是画布实例
            }
        },
        children: []
    }]
})
```

**3. 改数据（或者点一下它）**

```js
canvas.setData({ radius: 200 })
```

<p align="center">
    <img src="docs/images/demo-basic.png" alt="第一个圆：点击后 setData 放大" width="520">
</p>

## 数据驱动：一份 data 就是全部状态

给 `template` 加一个 `for`，柱状图就出来了——柱子数量、位置、高度、颜色全部由 `data.series` 推导：

<p align="center">
    <img src="docs/images/demo-data.png" alt="数据驱动的柱状图" width="880">
</p>

```js
const barW = _this => (_this.width - 68) / _this.data.series.length
const barH = _this => (_this.$value / 100) * (_this.height - 84)

new Canvas({
    el: document.getElementById("root"),
    data: { series: [38, 62, 90, 54, 71, 45] },
    time: 700,
    template: [{
        for: _this => _this.data.series,
        name: "rect",
        attr: {
            type: "fill",
            x: _this => 34 + _this.$index * barW(_this),
            y: _this => _this.height - 34 - barH(_this),
            width: _this => barW(_this) - 14,
            height: _this => barH(_this)
        },
        config: {
            fillStyle: _this => ["#3ce8c2", "#7db3ff", "#ffb84d"][_this.$index % 3],
            rectRadius: [6, 6, 0, 0]
        }
    }]
})
```

`for` 会为当前作用域注入 `$value`（当前项的值）和 `$index`（序号），嵌套时用 `$parent` 逐层回溯。

## 事件：点到的，正是你画的那一个

事件挂在元素上，命中检测由内部完成，回调参数是一个干净的事件对象：

```js
event: {
    // 可用事件：click、dblclick、mousemove
    click(event) {
        // event = {
        //     event: "click",
        //     x: 260, y: 119,
        //     id: "id-0for2",
        //     $index: 2,                 // for 序号（没有 for 时为 -1）
        //     $value: 42,                // for 当前项
        //     key: undefined             // 模板里设置了 key 才有
        // }
    }
}
```

也可以给**整块画布**注册（v1.1.0 新增）：

```js
new Canvas({ el, event: { click(event) { } }, ... })
```

<p align="center">
    <img src="docs/images/demo-event.png" alt="命中检测与事件对象" width="520">
</p>

## 动画：改数据，而不是改动画

`setData` 后，内置类型会自动补间；想换规则，就自己定义一套：

```js
// 具有 color 类型的属性会做颜色补间
Canvas.defineElement("disc", function (attr) {
    this.painter
        .config({ fillStyle: attr.fill })
        .fillCircle(attr.cx, attr.cy, attr.radius)
}, {
    cx:     { type: "number" },
    cy:     { type: "number" },
    radius: { type: "number" },
    fill:   { type: "color" }
})

// 补间规则也能自定义（v1.1.0 新增）：返回 (deep) => 此刻的值
Canvas.defineType("number", function (newValue, oldValue) {
    return deep => (newValue - oldValue) * deep + oldValue
})
```

> 同一时间只有一段动画在跑：中途再 `setData`，新动画会从当前值平滑接着走；`time <= 0` 则直接跳到终态。

<p align="center">
    <img src="docs/images/demo-custom.png" alt="自定义图形 star + rotate 补间" width="520">
</p>

## 内置图形

| 图形 | 关键属性 | 说明 |
| --- | --- | --- |
| `arc` | `cx` `cy` `r1` `r2` `beginDeg` `deg` | 环形扇区，内半径 + 外半径 |
| `circle` | `cx` `cy` `radius` | 圆 |
| `rect` | `x` `y` `width` `height` | 矩形，可配合 `rectRadius` 出圆角 |
| `text` | `text` `x` `y` `deg` `width` `lineHeight` | 文字，指定 `width` 后自动换行 |

所有图形都支持 `type: "fill" | "stroke" | "full"`（填充 / 描边 / 填充加描边），内部会拼成 `fillCircle`、`strokeRect` 等方法调用。

<p align="center">
    <img src="docs/images/demo-shapes.png" alt="四种内置图形" width="880">
</p>

## 更多能力

<table>
  <tr>
    <td width="50%"><img src="docs/images/demo-type.png" alt="自定义类型 pointList"><br><b>自定义类型</b>：连补间规则都能换成自己的（如点集、矩阵）</td>
    <td width="50%"><img src="docs/images/demo-dida.png" alt="滴答轮询动画"><br><b>滴答轮询</b>：需要每帧变化时，用 <code>startDida</code> 自己掌控时间</td>
  </tr>
</table>

```js
canvas.startDida(500)   // 开启滴答轮询，每 500ms 推进一帧
canvas.stopDida()       // 停止
```

## 构造参数与模板

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `el` | HTMLElement | 渲染容器，**必填**，画布尺寸由它决定 |
| `template` | Array | 视图模板，**必填** |
| `data` | Object | 数据源，通过 `_this.data` 访问；可选，默认 `{}` |
| `time` | number | 补间时长，默认 `500`（v1.1.0）；`0` 或负数表示不做补间、直接到终态 |
| `lifecycle.resized` | function | 画布尺寸变化后的回调（v1.1.0） |
| `event` | Object | 整块画布的事件（v1.1.0） |
| `onError` | function | 模板/绘制错误回调 `(error, { stage, id, name })`，不设置时走 `console.error`（v1.2.0） |
| `region` | boolean | 是否启用区域画布（元素命中检测），默认 `true`；设为 `false` 可省一块画布，但元素事件失效（v1.2.0） |
| `scale` | number | 画布缩放比例，默认 `2`，用于高清屏（v1.2.0 透传 VISLite） |

模板项字段：

| 字段 | 说明 |
| --- | --- |
| `name` | 图形名称（内置或 `defineElement` 注册的） |
| `attr` | 图形属性，可写常量，也可写函数 `_this => value` |
| `config` | 画笔配置，与 [VISLite canvas 画笔](https://oi-contrib.github.io/VISLite/#/api/canvas/api) 一致 |
| `for` | 循环指令，注入 `$value` / `$index` |
| `if` | 条件指令，决定这个元素画不画 |
| `key` | 元素身份标识（v1.2.0），配合 `for` 使用；列表增删/排序时补间不会“换人”，`event.key` 可拿到它 |
| `event` | 元素级事件：`click` / `dblclick` / `mousemove` |
| `children` | 子元素，可继续嵌套，用 `$parent` 访问父作用域 |

## 实例成员

| 成员 | 类型 | 说明 |
| --- | --- | --- |
| `painter` | 只读 | VISLite 画笔，和原版 canvas 画笔 API 一致 |
| `width` / `height` | 只读 | 当前画布宽高 |
| `sized` | 只读 | 是否完成画布初始化（v1.1.0） |
| `time` | 可读写 | 当前补间时长，改它即可控制下一次动画（v1.1.0） |
| `data` | 只读 | 当前数据 |
| `setData(data)` | 方法 | 更新数据并触发重绘（同轮多次调用会合并），返回实例 |
| `startDida(time = 500)` | 方法 | 开启滴答轮询（v1.1.0），返回实例 |
| `stopDida()` | 方法 | 停止滴答轮询（v1.1.0），返回实例 |
| `destroy()` | 方法 | 销毁实例（v1.2.0）：停止补间与滴答、解绑事件、移除画布、还原容器 `overflow`；之后调用其它方法都是安全空操作 |

静态方法：

```js
Canvas.defineElement(name, draw, attr)   // 注册自定义图形
Canvas.defineType(name, factory)         // 注册自定义补间类型（v1.1.0）
```

## 文档

完整文档：[`docs/index.html`](./docs/index.html)——12 个可交互示例、图形属性表、API 参考、明暗主题切换（默认深色）都在里面，克隆到本地后用浏览器直接打开即可，不依赖构建产物（本地没有 `dist` 时会自动回退到 CDN 版本）。

文档站按职责拆成了几个文件，方便改样式或加示例：

```
docs/
├─ index.html            页面结构 + 各区块的示例代码块
├─ assets/css/base.css    基础样式（深色为默认主题）
├─ assets/css/theme-light.css  浅色主题覆写
├─ assets/js/theme.js     明暗主题切换（head 内同步执行，避免闪屏）
├─ assets/js/palette.js   主题感知调色板 + 画布实例登记
├─ assets/js/code.js      代码高亮与复制按钮
├─ assets/js/demos.js     12 个可交互示例
└─ assets/js/ui.js        侧栏导航、滚动高亮、启动顺序
```

## 几个容易踩的坑

- **`arc` 的角度是弧度**：`beginDeg` 与 `deg` 都按弧度计（`deg >= 2π` 会被当成整圆），`text` 的 `deg`、画笔的 `rotate()` 同理。
- **`config` 里别塞不支持的键**：写了画笔不认识的配置（例如 `globalAlpha`）会让这个元素绘制失败；v1.2.0 起错误按元素隔离并通过 `onError` / `console.error` 上报，不会再连累整块画布。颜色仍请走 `fillStyle` / `strokeStyle`。
- **颜色补间需要声明类型**：内置图形没有 `type: "color"` 的属性，颜色变化是瞬切；想颜色平滑过渡，用 `defineElement` 把某个属性声明成 `color`。
- **SPA 卸载记得 `destroy()`**：`ResizeObserver`、画布事件、滴答轮询不会随 DOM 移除自动回收，`destroy()` 会把它们一并清掉。

## 本地开发

```bash
npm install

npm run dev     # 起本地示例服务（test/ 目录，端口 20000）
npm run build   # rollup 打包 + terser 压缩，产出 dist/canvas.js / canvas.min.js / canvas.esm.mjs / canvas.esm.min.mjs
```

`test/` 下每个回归点一个页面，页面自带 PASS/FAIL 断言：先 `npm run build`，再用静态服务器打开 `test/index.html`（直接 `file://` 打开会导致 `esm.html` 加载失败）。

## 版权

MIT License

Copyright (c) [zxl20070701](https://zxl20070701.github.io/notebook/home.html) 走一步，再走一步
