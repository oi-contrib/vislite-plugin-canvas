const pkg = require("./package.json")
const pluginNodeResolve = require("@rollup/plugin-node-resolve")

const banner = `/*!
 * @vislite/canvas v${pkg.version}
 * git+https://github.com/oi-contrib/vislite-plugin-canvas.git
 */`

module.exports = {
    input: "./src/index.js",
    output: [
        {
            file: "./dist/canvas.js",
            format: "umd",
            name: "Canvas",
            banner
        },
        // 给现代构建工具（vite / webpack / rollup / esbuild）用的 ESM 产物
        {
            file: "./dist/canvas.esm.mjs",
            format: "es",
            banner
        }
    ],
    plugins: [pluginNodeResolve()]
}
