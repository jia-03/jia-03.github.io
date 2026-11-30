---
title: "复习大纲"
description: "按题型和技术方向梳理复习顺序，快速定位各个专题。"
category: "overview"
order: 0
---

1. [HTML&CSS](/notes/html-css/)
2. [JS](/notes/javascript/)
3. [Vue](/notes/vue/)
4. [React](/notes/react/)
5. [浏览器](/notes/browser/)
6. [性能优化](/notes/performance/)
7. [HTTP](/notes/http/)
8. [hybrid](/notes/hybrid/)
9. [工程化](/notes/tooling/)
10. [手写](/notes/handwritten/)
11. [算法](/notes/algorithms/)
12. **面经**
13. **项目**

**前端框架的趋势与实践** [https://mp.weixin.qq.com/s/iZ3JR0OVnlUi0asyJ6OFtA](https://mp.weixin.qq.com/s/iZ3JR0OVnlUi0asyJ6OFtA)，

掘金总纲：[https://juejin.cn/post/7330065707358208010](https://juejin.cn/post/7330065707358208010)

##### 框架设计：元框架

**Remix** loader + action 的数据加载机制

**svelte Kit**

**Fresh** 0JS + deno + 真 bundless。

##### 构建和Bundless

1、情理之中的 Turbopack (rust )   Next.js 13

2、Vite 大热

3、Webpack 依旧是生产构建的主力

4、真 Bundless 只存于企业内  云端 打包， 下

#### 新一代的编译工具 SWC（rust）

##### Headless UI  [https://zhuanlan.zhihu.com/p/578736019](https://zhuanlan.zhihu.com/p/578736019)

目前社区还在探索实践阶段，这里我对它做了个简单定义：**Headless UI 一套基于 React Hooks 的组件开发设计理念，强调只负责组件的状态及交互逻辑，而不管标签和样式。**其本质思想其实就是**关注点分离：将组件的“状态及交互逻辑”和“UI 展示层”实现解耦。**

##### Bundle-less [https://mp.weixin.qq.com/s/nk5SN8AKwyFkUTEOiLCBdQ](https://mp.weixin.qq.com/s/nk5SN8AKwyFkUTEOiLCBdQ)

#### Esbuild(go) ： 类似webpack构建工具。它的构建速度是 webpack 的几十倍。

1. js是单线程串行，esbuild是新开一个进程，然后多线程并行，充分发挥多核优势
2. go是纯机器码，肯定要比JIT快
3. 不使用 AST，优化了构建流程。
4. 没有提供 AST 的操作能力。所以一些通过 AST 处理代码的 babel-plugin 没有很好的方法过渡到 esbuild 中。babel-plugin-import 无法很好的解决

#### Turbopack(rust)

#### Bun [https://mp.weixin.qq.com/s/8WhfBrOt\_gu58Xwj7w1\_Eg](https://mp.weixin.qq.com/s/8WhfBrOt_gu58Xwj7w1_Eg)

是用 Zig 开发的。Zig 是一种通用的编程语言和工具链，用于开发和维护健壮、优化和可重用的软件。

1. 提供了自己的 Node 模块解析器实

[https://mp.weixin.qq.com/s/-eEMSn2WpDiMbNSBgY3-pg](https://mp.weixin.qq.com/s/-eEMSn2WpDiMbNSBgY3-pg)  字节前端监控 SDK

[https://mp.weixin.qq.com/s/GVts2QW3H\_aTrB9anGwl5g](https://mp.weixin.qq.com/s/GVts2QW3H_aTrB9anGwl5g)   React Streaming SSR 原理解析

### Islands

：对于静态组件，即不可交互的组件，我们可以让其不参与 hydration 过程，直接复用服务端下发的 HTML 内容。

可交互的组件就犹如整个页面中的孤岛 (Island)，因此这种模式叫做 Islands 架构。

[https://mp.weixin.qq.com/s/hLDtOz2AEbLCdRVBHkb3MQ](https://mp.weixin.qq.com/s/hLDtOz2AEbLCdRVBHkb3MQ)

## WebAssembly

[https://juejin.cn/post/7013286944553566215](https://juejin.cn/post/7013286944553566215)

webAssembly 是一种新的编码方式，可以在现代的网络浏览器中运行 － 它是一种低级的类汇编语言，具有紧凑的二进制格式，可以接近原生的性能运行，并为诸如 C / C ++等语言提供一个编译目标，以便它们可以在 Web 上运行。它也被设计为可以与 JavaScript 共存，允许两者一起工作。

## WebGPU：下一代 Web 图形与计算 API

WebGPU 是由 W3C 联合各大浏览器厂商（如苹果、微软、Mozilla 等）从头设计的底层 Web 标准，旨在彻底取代老旧的 WebGL，成为未来 Web 3D、网页游戏、数据可视化和元宇宙应用的核心渲染底层。

**核心特点：**

- **对接现代原生 API**：它直接映射底层的 Vulkan、Direct3D 12、Metal 等现代原生图形 API，实现了“一次编写，随处高性能运行”。
- **多线程与低开销**：打破了 WebGL 的单线程瓶颈，支持在 Web Worker 中录制指令，充分利用多核 CPU 进行多线程渲染，大幅降低 CPU 开销。
- **强大的通用计算能力（GPGPU）**：内置 Compute Shader（计算着色器）管线，不仅用于图形渲染，还能让浏览器直接调用 GPU 强大的并行计算能力，用于网页端 AI 推理、物理模拟、视频处理等。
- **显式资源管理与新语言**：采用面向对象的显式命令模式，并引入了专属的 WGSL 着色器语言，比 WebGL 的隐式状态机更安全、更高效。

[https://mp.weixin.qq.com/s/i9uduikZQbwLegIqasyRJA](https://mp.weixin.qq.com/s/i9uduikZQbwLegIqasyRJA)  web xR

面经大全相关链接：

[https://www.yuque.com/cuggz/interview/pkg93q](https://www.yuque.com/cuggz/interview/pkg93q)

[https://febook.hzfe.org/awesome-interview/](https://febook.hzfe.org/awesome-interview/) （比较垃圾）

[https://www.yuque.com/xiehaitao-chu4x/fysg08/mkenxo](https://www.yuque.com/xiehaitao-chu4x/fysg08/mkenxo)
