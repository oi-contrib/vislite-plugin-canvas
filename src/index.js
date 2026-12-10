import VISCanvas from "vislite/lib/Canvas/index.es"
import { animation } from "oipage/web/animation/index"
import { throttle } from "oipage/web/throttle/index"
import elementFactroy from "./element/index"
import animationMap from "./animation/index"
import useTemplate from "./template"
import resizeObserver from "./tool/resizeObserver"

// 元素集合
let elementMap = {}

// 事件列表
const EVENT_LIST = ["click", "dblclick", "mousemove"]

// 对象
export default function Canvas(option) {
    option = option || {}

    if (!option.el) throw new Error("Canvas: option.el 必须是一个 HTMLElement")

    // 记录原始 overflow，destroy 时还原
    let prevOverflow = option.el.style.overflow
    option.el.style.overflow = "hidden"

    // 只把用户显式设置的配置透传给 VISLite，其余走 VISLite 默认值
    let visOption = {}
    if (option.scale !== undefined) visOption.scale = option.scale
    if (option.region === false) visOption.region = false

    let painter = new VISCanvas(option.el, visOption)
    let info = painter.getInfo()

    let instance = {
        painter,
        data: option.data || {},
        width: info.width,
        height: info.height,
        // 只有显式的 0 表示“立即到终态”，其余假值仍按 1.1.0 的规则回退到 500
        time: option.time === 0 ? 0 : (option.time || 500),
        sized: false
    }

    // 运行状态
    // render：已经提交的目标态（事件、滴答绘制都以它为准）
    // drawn：id -> 上一帧实际画出的 attr，作为下一次补间的起点
    // revision：每次 setData/resize/destroy 自增，用来作废过期的动画回调
    let state = {
        render: {
            els: [],
            events: {}
        },
        drawn: Object.create(null),
        revision: 0,
        needDida: true,
        tween: null,
        dida: {
            token: 0,
            had: false,
            time: 500,
            stop: null,
            deep: 0
        },
        destroyed: false,
        hadWill: false,
        pendingId: 0,
        errorKeys: Object.create(null)
    }

    let unobserve = null

    let lifecycle = function (hookName) {
        let _lifecycle = option.lifecycle || {}
        if (_lifecycle[hookName]) {
            _lifecycle[hookName].call(instance)
        }
    }

    // 错误上报：默认 console.error，可通过 option.onError 接管
    let reportError = function (error, info) {
        if (typeof option.onError === "function") {
            try {
                option.onError(error, info || {})
            } catch (onErrorError) {
                console.error(onErrorError)
            }
        } else {
            console.error(error)
        }
    }

    // 同一元素同一错误只报一次，避免滴答动画里刷屏
    let reportOnce = function (error, info, key) {
        if (state.errorKeys[key]) return
        state.errorKeys[key] = true
        reportError(error, info)
    }

    // 事件
    let dispatch = function (eventName, regionName, x, y) {
        let event = {
            event: eventName,
            x, y,
            id: regionName || ""
        }

        if (regionName) {
            let entry = state.render.events[regionName]
            if (entry) {
                event.$index = entry.$index
                event.$value = entry.$value
                event.key = entry.key
                if (entry.handlers && typeof entry.handlers[eventName] === "function") {
                    entry.handlers[eventName].call(instance, event)
                }
            }
        }

        // 全局事件
        if (option.event && typeof option.event[eventName] === "function") {
            option.event[eventName].call(instance, event)
        }
    }

    for (let eventName of EVENT_LIST) {
        painter.bind(eventName, function (regionName, x, y) {
            dispatch(eventName, regionName, x, y)
        })
    }

    // region 关闭时元素事件无法命中，提前提示
    let hasEvent = function (template) {
        if (!Array.isArray(template)) return false
        for (let item of template) {
            if (!item) continue
            if (item.event) return true
            if (hasEvent(item.children)) return true
        }
        return false
    }
    if (option.region === false && hasEvent(option.template)) {
        console.warn("Canvas: option.region 为 false 时元素事件无法命中，只有全局事件可用")
    }

    // 构建模板（任何异常都不抛穿，返回 null 表示本次构建失败，保留上一帧）
    let buildRender = function () {
        state.errorKeys = Object.create(null)
        try {
            let result = useTemplate.call(instance, option.template, elementMap)
            for (let error of result.errors) reportError(error, { stage: "template" })
            return result
        } catch (error) {
            reportError(error, { stage: "template" })
            return null
        }
    }

    // 绘制一帧：deep >= 1 表示画目标态，否则按补间进度取值
    let paintEls = function (els, deep, didaDeep) {
        let useTarget = deep >= 1

        instance.painter.clearRect(0, 0, instance.width, instance.height)

        for (let elIndex = 0; elIndex < els.length; elIndex++) {
            let el = els[elIndex]
            let element = elementMap[el.name]

            // 元素可能在构建后被注销（defineElement 是全局的），跳过而不是中断整帧
            if (!element) continue

            let attrValue = el.attr

            if (!useTarget && el.tween) {
                // 复用同一个对象，逐帧只做赋值，不产生新的临时对象
                if (!el.__frame) el.__frame = {}
                attrValue = el.__frame
                for (let key in element.attr) {
                    let tween = el.tween[key]
                    attrValue[key] = tween ? tween(deep) : el.attr[key]
                }
            }

            try {
                instance.painter.reset().config(el.config)
                element.draw.call(instance, el.id, attrValue, didaDeep)
            } catch (error) {
                // 单个元素画错不影响其它元素
                reportOnce(error, {
                    stage: "draw",
                    id: el.id,
                    name: el.name
                }, "draw:" + el.id + ":" + error.message)
            }

            // 记录这一帧真正画出的值，作为下一次补间的起点
            let drawnItem = el.__drawn || (el.__drawn = { attr: null })
            drawnItem.attr = attrValue
            state.drawn[el.id] = drawnItem
        }
    }

    // 清掉已经不在当前模板里的 id，避免 key 变化时无限增长
    let pruneDrawn = function (els) {
        let live = Object.create(null)
        for (let elIndex = 0; elIndex < els.length; elIndex++) {
            live[els[elIndex].id] = true
        }
        for (let id in state.drawn) {
            if (!live[id]) delete state.drawn[id]
        }
    }

    // 依据上一帧实际画出的值生成补间函数（每个元素每个属性只生成一次）
    let buildTweens = function (newRender) {
        for (let elIndex = 0; elIndex < newRender.els.length; elIndex++) {
            let el = newRender.els[elIndex]
            let element = elementMap[el.name]
            if (!element) continue

            let oldEl = state.drawn[el.id]
            if (!oldEl) continue

            let tween = null

            for (let key in element.attr) {
                let animationFactory = element.attr[key].animation
                if (!animationFactory) continue

                let newValue = el.attr[key], oldValue = oldEl.attr[key]
                if (newValue === void 0 || oldValue === void 0) continue

                if (!tween) tween = Object.create(null)
                tween[key] = animationFactory(newValue, oldValue)
            }

            if (tween) el.tween = tween
        }
    }

    // 停止补间：只负责让旧回调失效，画面停在最后一帧
    let stopTween = function () {
        if (state.tween) {
            let tween = state.tween
            state.tween = null
            if (tween.stop) tween.stop()
        }
    }

    // 提交一次目标态：render/needDida/画面 一次性到位
    let commit = function (newRender, revision) {
        if (state.destroyed || revision !== state.revision) return

        state.render = newRender
        state.tween = null
        state.needDida = true

        paintEls(newRender.els, 1, state.dida.deep)
        pruneDrawn(newRender.els)
    }

    // 修改数据
    instance.setData = function (newData) {
        if (state.destroyed) return instance

        for (let key in newData) {
            instance.data[key] = newData[key]
        }

        // 优化多次 setData 性能问题：同一轮里只渲染一次
        if (state.hadWill) return instance
        state.hadWill = true

        state.pendingId = setTimeout(function () {
            state.hadWill = false
            state.pendingId = 0

            if (state.destroyed) return

            let newRender = buildRender()
            if (!newRender) return

            startTween(newRender)
        }, 0)

        return instance
    }

    let startTween = function (newRender) {
        stopTween()

        let revision = ++state.revision
        state.needDida = false

        // time <= 0，或容器完全塌陷：直接到终态
        if (instance.time <= 0 || (instance.width === 0 && instance.height === 0)) {
            commit(newRender, revision)
            return
        }

        buildTweens(newRender)

        let handle = animation(function (deep) {
            if (state.destroyed || revision !== state.revision) return
            // deep=1 由完成回调统一提交并绘制，避免重复绘制
            if (deep < 1) paintEls(newRender.els, deep, state.dida.deep)
        }, instance.time, function () {
            commit(newRender, revision)
        })

        state.tween = {
            stop: handle.stop
        }
    }

    // 滴答轮询：token 保证 stop 之后旧循环不会再续帧
    let stopDidaInner = function () {
        state.dida.had = false
        state.dida.token++

        if (state.dida.stop) {
            let stop = state.dida.stop
            state.dida.stop = null
            stop()
        }
    }

    let runDida = function (token) {
        if (state.destroyed || token !== state.dida.token) return

        let handle = animation(function (deep) {
            if (state.destroyed || token !== state.dida.token) return

            state.dida.deep = deep

            if (instance.width === 0 && instance.height === 0) {
                stopDidaInner()
                return
            }

            if (state.needDida) paintEls(state.render.els, 1, deep)
        }, state.dida.time, function () {
            if (state.destroyed || token !== state.dida.token || !state.dida.had) return
            runDida(token)
        })

        state.dida.stop = handle.stop
    }

    // 开启滴答轮询动画
    instance.startDida = function (time) {
        if (state.destroyed) return instance

        state.dida.time = time || 500

        if (!state.dida.had) {
            state.dida.had = true
            runDida(++state.dida.token)
        }

        return instance
    }

    // 停止滴答轮询动画
    instance.stopDida = function () {
        if (state.destroyed) return instance
        stopDidaInner()
        return instance
    }

    // 销毁：停掉所有异步任务、解绑事件、移除画布、还原容器样式
    instance.destroy = function () {
        if (state.destroyed) return instance
        state.destroyed = true
        state.revision++

        if (state.pendingId) {
            clearTimeout(state.pendingId)
            state.pendingId = 0
        }
        state.hadWill = false

        stopTween()
        stopDidaInner()

        if (unobserve) {
            unobserve()
            unobserve = null
        }

        try {
            instance.painter.off()
        } catch (error) {
            // 忽略：VISLite 版本差异
        }
        try {
            instance.painter.destroy()
        } catch (error) {
            // 忽略：VISLite 版本差异
        }

        option.el.style.overflow = prevOverflow

        return instance
    }

    // 监听画布大小改变
    // 说明：这里只重建一次 VISLite（复用底层 canvas），instance.painter 保持原对象，
    // 这样用户已有的 painter 引用、区域命中列表都不会失效。
    unobserve = resizeObserver(option.el, throttle(function () {
        if (state.destroyed) return

        // 让进行中的补间回调失效，避免用旧尺寸算出来的值回写
        stopTween()
        state.revision++

        let probe = new VISCanvas(option.el, visOption)
        let nextInfo = probe.getInfo()

        instance.width = nextInfo.width
        instance.height = nextInfo.height

        lifecycle("resized")
        instance.sized = true

        let newRender = buildRender()
        if (!newRender) return

        state.render = newRender
        state.needDida = true

        paintEls(newRender.els, 1, state.dida.deep)
        pruneDrawn(newRender.els)
    }, {
        keep: true
    }))

    return instance
}

// 挂载元素
Canvas.defineElement = elementFactroy(function (name, draw, attr) {

    let _attr = {}
    for (let key in attr) {
        let item = attr[key]

        _attr[key] = {
            required: !("default" in item) // 是否必输
        }

        // 默认值
        if ("default" in item) _attr[key].default = item.default

        // 过渡动画
        if (animationMap[item.type]) _attr[key].animation = animationMap[item.type]
    }

    elementMap[name] = {
        draw: function (uniqueId, attrValue, deep) {
            this.painter.setRegion(uniqueId)
            draw.call(this, attrValue, deep)
        },
        attr: _attr
    }
    return Canvas
})

Canvas.defineType = function (typeName, animationFactory) {
    animationMap[typeName] = animationFactory
    return Canvas
}
