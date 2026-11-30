---
title: "HTML 与 CSS"
description: "HTML 常见问题、CSS 布局、选择器与盒模型。"
category: "fundamentals"
order: 1
---

## HTML:

#### 1、defer(延迟)和async(异步)区别

执行顺序：多个async标签，不能保证加载顺序，defer按顺序加载

脚本执行：async:后续文档的加载与JS脚本的加载好执行是并行的，即异步执行。

defer:后续加载和JS加载好执行不是并行的，JS脚本要等到文档所有元素解析完成后执行，DOMContentLoaded之后

#### 2、img的srcset属性：

用于设置不同屏幕下，img会自动加载不同的图片

#### 3、Cavas与svg

- Canvas 主要是用笔刷来绘制 2D 图形的。

- SVG 主要是用标签来绘制不规则矢量图的。

- 相同点：都是主要用来画 2D 图形的。

- 不同点：Canvas 画的是位图，SVG 画的是矢量图。

- 不同点：SVG 节点过多时渲染慢，Canvas 性能更好一点，但写起来更复杂。

- 不同点：SVG 支持分层和事件，Canvas 不支持，但是可以用库实现。

#### 4、编码

![HTML 与 CSS笔记配图](/images/notes/6403a40bb6e2d0f81b10.png)

## CSS:

#### 1、容器概念

##### bfc（Block formatting contexts）

译成：块级格式化上下文，是一个独立的渲染区域，并且有一定的布局规则。 BFC 区域不会与 float box 重叠, BFC 是页面上的一个独立容器，子元素不会影响到外面 计算 BFC 的高度时，浮动元素也会参与计算

> 1、html 根元素  2、 float 浮动  3、绝对定位  4、overflow 不为 visiable 5、display 为表格布局或者弹性布局

IFC（Inline formatting contexts）： 内联格式上下文

GFC（GrideLayout formatting contexts）：网格格布局格式化上下文当为一个元素设置 display 值为 grid 的时候

FFC（Flex formatting contex）：自适应格式上下文 display 值为 flex 或者 inline-flex 的元素将会生

#### 2、GPU 快

[https://www.jianshu.com/p/204443580a40](https://www.jianshu.com/p/204443580a40)

不需要复杂的控制和缓存单元,拥有更多的逻辑运算单元.GPU采用**流式并行**计算模式

GPU具有多个处理器核，在一个时刻可以并行处理多个数据，真正意义上实现了高并行。我们所说的GPU加速其实原理就是利用了GPU的高并行计算能力

#### 3、伪类和伪元素

- 伪类和伪元素分别⽤单冒号:(:active)和双冒号::(::befor)来表示。

- 伪类和伪元素的区别，关键点在于如果没有伪元素(或伪类)，
- 是否需要添加元素才能达到效果，如果是则是伪元素，反之则是伪类。
- 伪类和伪元素都不出现在源⽂件和DOM树中。也就是说在html源⽂件中是看不到伪类和伪元素的。 不同之处：

- 伪类其实就是基于普通DOM元素⽽产⽣的不同状态，他是DOM元素的某⼀特征。
- 伪元素能够创建在DOM树中不存在的抽象对象，⽽且这些抽象对象是能够访问到的。

#### 4、 flex:1

**flex: 1; === flex: 1 1 auto;**

- 第一个参数表示:**flex-grow 定义项目的放大比例，默认为0，即如果存在剩余空间，也不放大**
- 第二个参数表示: **flex-shrink 定义了项目的缩小比例，默认为1，即如果空间不足，该项目将缩小**
- 第三个参数表示:**flex-basis给上面两个属性分配多余空间之前, 计算项目是否有多余空间, 默认值为 auto, 即项目本身的大小**

#### 5、link和@import区别

- **link是xhtml标签，除了加载css还能定义RSS等其他事务，@import 属于css范畴**
- **link加载css时在页面载入时同时加载，@import要页面完全载入后加载**

#### 6、window.requestAnimationFrame() 和requestldleCallback

**requestAnimationFrame**

告诉浏览器——你希望执行一个动画，并且要求浏览器在下次重绘之前调用指定的回调函数更新动画。

**requestIdleCallback**

会在帧结束时并且有空闲时间。或者用户不与网页交互时，执行回调。

#### 7、虚拟加载优化

##### 图片懒加载  getBoundingClientRect()

getBoundingClientRect()用于获得页面中某个元素的左，上，右和下分别相对浏览器视窗的位置。getBoundingClientRect()是DOM元素到浏览器可视范围的距离（不包含页面看不见的部分）。该函数返回一个Object对象，该对象有6个属性：top, left, bottom, right, width, height

##### 惰性加载   IntersectionObserver

[http://www.ruanyifeng.com/blog/2016/11/intersectionobserver\_api.html](http://www.ruanyifeng.com/blog/2016/11/intersectionobserver_api.html)

可以自动"观察"元素是否可见  所以这个 API 叫做"交叉观察器"。

我们希望某些静态资源（比如图片），只有用户向下滚动，它们进入视口时才加载，这样可以节省带宽，提高网页性能。这就叫做"惰性加载"。

#### 8、图片格式

![HTML 与 CSS笔记配图](/images/notes/81bd43f76cfaa01b0a68.png)
