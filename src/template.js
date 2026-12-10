// 模板引擎：把 template 树展开成可绘制的元素列表
// 错误不抛穿，统一收集到 errors，由上层通过 onError 上报
export default function (templateArray, elementMap) {
    let _this = this
    let els = [], events = {}, errors = [], usedIds = Object.create(null)

    let pushError = function (code, message, link) {
        let error = new Error(message)
        error.name = "CanvasTemplateError"
        error.code = code
        error.link = link || ""
        errors.push(error)
    }

    let calcEl = function (templateArray, id, link, $parent) {
        if (!Array.isArray(templateArray)) {
            pushError("TEMPLATE_NOT_ARRAY", "template 必须是数组", link)
            return
        }

        for (let i = 0; i < templateArray.length; i++) {
            let item = templateArray[i]

            if (!item || typeof item !== "object") {
                pushError("TEMPLATE_ITEM_INVALID", link + "#" + i + " 不是合法的模板项", link)
                continue
            }

            let name = item.name
            if (!name) {
                pushError("ELEMENT_NAME_REQUIRED", link + "#" + i + " 缺少 name", link)
                continue
            }

            let element = elementMap[name]
            if (!element) {
                pushError("ELEMENT_NOT_FOUND", link + name + "#" + i + "\n元素 " + name + " 未注册", link)
                continue
            }

            // for 展开
            let forScope = [], isFor = "for" in item
            try {
                if (isFor) {
                    let forData = typeof item.for === "function" ? item.for(_this) : item.for
                    if (!Array.isArray(forData)) {
                        pushError("FOR_NOT_ARRAY", link + name + "#" + i + "\nfor 必须返回数组", link)
                        continue
                    }
                    for (let forIndex = 0; forIndex < forData.length; forIndex++) {
                        forScope.push({
                            $parent,
                            $value: forData[forIndex],
                            $index: forIndex
                        })
                    }
                } else {
                    forScope = [{
                        $parent,
                        $value: void 0,
                        $index: -1
                    }]
                }
            } catch (error) {
                pushError("FOR_EVAL_ERROR", link + name + "#" + i + "\nfor 执行异常：" + error.message, link)
                continue
            }

            for (let j = 0; j < forScope.length; j++) {
                let curLink = link + name + "#" + i + (isFor ? "for" + j : "") + " "

                let _this2 = { ..._this, ...forScope[j] }

                try {
                    if ("if" in item) {
                        if (!(typeof item.if === "function" ? item.if(_this2) : item.if)) {
                            continue
                        }
                    }

                    // key：用 key 替换 for 序号作为身份，列表增删/排序时元素不会“换人”
                    let key, hasKey = false
                    if ("key" in item) {
                        key = typeof item.key === "function" ? item.key(_this2) : item.key
                        if (key !== void 0 && key !== null) {
                            hasKey = true
                            forScope[j].$key = key
                            _this2.$key = key
                        }
                    }

                    let curId = id + "-" + i + (
                        hasKey ? "#" + key : (isFor ? "for" + j : "")
                    )

                    if (usedIds[curId]) {
                        pushError("DUPLICATE_KEY", curLink + "\n同一作用域下 key 重复：" + curId, curLink)
                        continue
                    }

                    // 用户设置的属性
                    let attr = {}
                    for (let key in item.attr) {
                        if (typeof item.attr[key] === "function") attr[key] = item.attr[key](_this2)
                        else attr[key] = item.attr[key]
                    }

                    // 未设置的检查是否有缺省值
                    let missing = []
                    for (let key in element.attr) {
                        if (!(key in attr)) {
                            if (element.attr[key].required) {
                                missing.push(key)
                            } else {
                                attr[key] = element.attr[key].default
                            }
                        }
                    }
                    if (missing.length > 0) {
                        pushError("ATTR_REQUIRED", curLink + "\n属性 " + missing.join("、") + " 为必输项，未设置值", curLink)
                        continue
                    }

                    let config = {}
                    for (let key in item.config) {
                        if (typeof item.config[key] === "function") config[key] = item.config[key](_this2)
                        else config[key] = item.config[key]
                    }

                    usedIds[curId] = true
                    els.push({
                        name,
                        id: curId,
                        attr,
                        config
                    })

                    if (item.event) {
                        events[curId] = {
                            handlers: item.event,
                            $index: forScope[j].$index,
                            $value: forScope[j].$value,
                            key: forScope[j].$key
                        }
                    }

                    if (Array.isArray(item.children)) {
                        calcEl(item.children, curId, curLink, forScope[j])
                    }
                } catch (error) {
                    pushError("ELEMENT_EVAL_ERROR", curLink + "\n元素求值异常：" + error.message, curLink)
                }
            }
        }
    }

    calcEl(templateArray, "id", "", {})
    return { els, events, errors }
}
