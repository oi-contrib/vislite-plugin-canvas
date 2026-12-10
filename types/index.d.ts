import CanvasConfigType from "vislite/types/CanvasConfig"
import CanvasType from "vislite/types/Canvas"

interface eventArgType {
    event: string
    x: number
    y: number
    id: string

    /**
     * 触发元素的 for 循环序号（没有 for 时为 -1）
     */
    $index?: number

    /**
     * 触发元素的 for 循环值
     */
    $value?: any

    /**
     * 触发元素的 key（模板里设置了 key 才有）
     */
    key?: string | number
}

interface eventBackType {
    (this: Canvas, event: eventArgType): void
}

type eventType = {

    /**
     * 点击
     */
    click?: eventBackType

    /**
     * 双击
     */
    dblclick?: eventBackType

    /**
     * 移动
     */
    mousemove?: eventBackType

}

interface _thisType extends Canvas {

    /**
     * for循环值
     */
    $value: any

    /**
     * for循环序号
     */
    $index: number

    /**
     * 当前作用域的 key（模板里设置了 key 才有）
     */
    $key?: string | number

    /**
     * 父级作用域
     */
    $parent: _thisType
}

interface templateItemType {
    name: string
    for?: any
    if?: any

    /**
     * 元素身份标识，用于在 for 列表增删/排序时保持补间连续
     */
    key?: string | number | ((_this: _thisType) => string | number)

    /**
     * 属性值，可以是常量，也可以是 (_this) => 值
     */
    attr?: {
        [key: string]: any
    }
    event?: eventType
    config?: CanvasConfigType | {
        [key: string]: (_this: _thisType) => any
    },
    children?: Array<templateItemType>
}

interface optionDataType {
    [key: string]: any
}

interface templateErrorInfoType {
    stage: "template" | "draw"
    id?: string
    name?: string
}

export default class Canvas {
    constructor(option: {
        el?: HTMLElement

        /**
         * 动画时长，可选；0 或负数表示不做补间、直接到终态
         */
        time?: number

        /**
         * 数据，可选
         */
        data?: optionDataType,

        /**
         * 生命周期，可选
         */
        lifecycle?: {

            /**
             * 画布大小改变后
             */
            resized?: (this: Canvas) => void
        }

        /**
         * 视图模板
         */
        template: Array<templateItemType>

        /**
         * 全局事件，可选
         */
        event?: eventType

        /**
         * 模板/绘制错误回调，可选；不设置时走 console.error
         */
        onError?: (error: Error, info: templateErrorInfoType) => void

        /**
         * 是否启用区域画布（元素命中检测），默认 true；
         * 关闭后元素事件失效，只有全局事件可用
         */
        region?: boolean

        /**
         * 画布缩放比例，默认 2（vislite 默认值），用于高清屏
         */
        scale?: number
    })

    /**
     * 数据值
     */
    data: optionDataType

    /**
     * 画笔
     */
    painter: CanvasType

    /**
     * 画布宽
     */
    width: number

    /**
     * 画布高
     */
    height: number

    /**
     * 动画时长
     */
    time: number

    /**
     * 修改数据
     * @param data
     */
    setData(data: {
        [key: string]: any
    }): this

    /**
     * 是否完成大小初始化
     */
    sized: boolean

    /**
     * 开启滴答轮询动画
     * @param time 可选，表示滴答轮询动画周期时长
     */
    startDida(time?: number): this

    /**
     * 关闭滴答轮询动画
     */
    stopDida(): this

    /**
     * 销毁实例：停止补间/滴答、解绑事件、移除画布并还原容器样式；
     * 销毁后再调用 setData/startDida/stopDida/destroy 都是安全的空操作
     */
    destroy(): this

    /**
     * 定义元素
     * @param name
     * @param draw
     * @param attr
     */
    static defineElement(name: string, draw: (this: Canvas, attr: {
        [key: string]: any
    }, deep?: number) => void, attr: {
        [key: string]: {
            type: string,
            default?: any
        }
    }): Canvas

    /**
     * 定义类型
     * @param name
     * @param animationFactory
     */
    static defineType(name: string, animationFactory: (newValue: any, oldValue: any) => ((deep: number) => any)): Canvas
}
