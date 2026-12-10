(function () {
    var baseTitle = document.title
    var logs = []

    function hasFail() {
        return logs.some(function (line) {
            return line.indexOf("FAIL") === 0
        })
    }

    function render() {
        var box = document.getElementById("result")
        if (box) {
            box.textContent = logs.join("\n")
            box.className = hasFail() ? "fail" : "pass"
        }
        document.title = (hasFail() ? "FAIL" : "PASS") + " · " + baseTitle
    }

    window.T = {
        logs: logs,

        ok: function (name, cond, extra) {
            logs.push((cond ? "PASS " : "FAIL ") + name + (
                extra === undefined ? "" : " :: " + JSON.stringify(extra)
            ))
            render()
        },

        fail: function (where, error) {
            window.T.ok(where + " 抛异常", false, (error && error.message) || String(error))
        },

        // 读取画布像素（默认 scale=2，入参是模板里的逻辑坐标）
        pixel: function (root, x, y, scale) {
            var view = root.querySelector("canvas")
            if (!view) return [0, 0, 0, 0]
            var data = view.getContext("2d").getImageData(x * (scale || 2), y * (scale || 2), 1, 1).data
            return [data[0], data[1], data[2], data[3]]
        },

        // 在画布逻辑坐标 (x, y) 处派发一次 click
        click: function (root, x, y) {
            var view = root.querySelector("canvas")
            if (!view) return
            var rect = view.getBoundingClientRect()
            view.dispatchEvent(new MouseEvent("click", {
                bubbles: true,
                clientX: rect.left + x,
                clientY: rect.top + y
            }))
        }
    }
})()
