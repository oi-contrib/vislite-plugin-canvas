import { getStyle } from "oipage/web/style/index"

let helpEl

// 常见颜色（#hex / rgb() / rgba() / transparent）纯 JS 解析，避免每次触发样式重算；
// 解析不了的（hsl()、命名色、currentColor、var()、display-p3 等）仍回退给浏览器，
// 保证和 1.1.0 的颜色结果完全一致。
const cache = new Map()
const CACHE_MAX = 200

const clamp = function (value, min, max) {
    return value < min ? min : (value > max ? max : value)
}

// #rgb / #rgba / #rrggbb / #rrggbbaa
const parseHex = function (color) {
    let hex = color.slice(1)

    if (hex.length === 3 || hex.length === 4) {
        hex = hex.split("").map(function (char) {
            return char + char
        }).join("")
    }

    if (hex.length !== 6 && hex.length !== 8) return null
    if (!/^[0-9a-f]+$/.test(hex)) return null

    return [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
        hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
    ]
}

// rgb() / rgba()，逗号或空格分隔都支持，通道支持百分比
const parseRgb = function (color) {
    let match = /^rgba?\(([^)]+)\)$/.exec(color)
    if (!match) return null

    let parts = match[1].replace(/\//g, " ").split(/[\s,]+/).filter(Boolean)
    if (parts.length !== 3 && parts.length !== 4) return null

    let channels = []
    for (let index = 0; index < 3; index++) {
        let part = parts[index]
        let value = part.charAt(part.length - 1) === "%" ?
            Math.round(parseFloat(part) * 255 / 100) :
            Math.round(parseFloat(part))

        if (!isFinite(value)) return null
        channels.push(clamp(value, 0, 255))
    }

    let alpha = 1
    if (parts.length === 4) {
        let part = parts[3]
        alpha = part.charAt(part.length - 1) === "%" ?
            parseFloat(part) / 100 :
            parseFloat(part)

        if (!isFinite(alpha)) return null
        alpha = clamp(alpha, 0, 1)
    }

    return [channels[0], channels[1], channels[2], alpha]
}

const parse = function (color) {
    if (!color) return null
    if (color.charAt(0) === "#") return parseHex(color)
    if (color.indexOf("rgb") === 0) return parseRgb(color)
    if (color === "transparent") return [0, 0, 0, 0]
    return null
}

// 浏览器兜底，保持 1.1.0 的实现和行为（包括非法颜色沿用上一次有效值这一细节）
const resolveByDom = function (color) {
    if (!helpEl) {
        helpEl = document.createElement("div")
        helpEl.style.position = "fixed"
        helpEl.style.width = "1px"
        helpEl.style.height = "1px"
        helpEl.style.left = "-100px"
        ;(document.body || document.documentElement).appendChild(helpEl)
    }
    helpEl.style.color = color

    let colorArray = getStyle(helpEl, "color").replace(/^rgba{0,1}\(/, "").replace(/ /g, "").replace(")", ",1").split(",")
    return [+colorArray[0], +colorArray[1], +colorArray[2], +colorArray[3]]
}

export default function (color) {
    let key = typeof color === "string" ? color.trim().toLowerCase() : String(color)

    let cached = cache.get(key)
    if (cached) return cached

    let parsed = parse(key)
    if (!parsed) return resolveByDom(color)

    if (cache.size >= CACHE_MAX) cache.clear()
    cache.set(key, parsed)

    return parsed
}
