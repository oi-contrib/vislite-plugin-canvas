let observer

const attrValueToCallback = {}
let uniqueid = 0

export default function (el, callback) {

    try {

        if (!observer) {
            observer = new ResizeObserver(entries => {
                for (const entry of entries) {
                    // 实例销毁后回调可能已被注销，这里要判空
                    let cb = attrValueToCallback[(entry.target)._resize_observer_]
                    if (cb) cb()
                }
            })
        }

        uniqueid++
        let id = uniqueid

        el._resize_observer_ = id
        attrValueToCallback[id] = callback

        observer.observe(el)

        return function () {
            if (!observer) return

            observer.unobserve(el)
            delete attrValueToCallback[id]

            if (el._resize_observer_ === id) {
                el._resize_observer_ = undefined
            }
        }

    } catch (e) {
        callback()

        // 如果浏览器不支持此接口
        console.error("ResizeObserver undefined!")

        // 保证调用方拿到的永远是一个可调用的注销函数
        return function () { }
    }
}
