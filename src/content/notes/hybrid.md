---
title: "Hybrid 开发"
description: "WebView 场景、JSBridge 与混合应用通信。"
category: "engineering"
order: 9
---

## Hybrid

#### 背景：

> Hybrid App，俗称混合应用，即混合了 Native技术 与 Web技术 进行开发的移动应用。

- 基于 **WebView UI** 的基础方案，市面上大部分主流 App 都有采用，例如微信JS-SDK，通过 JSBridge 完成 H5 与 Native 的双向通讯，从而赋予H5一定程度的原生能力。

- 基于 **Native UI** 的方案，例如 React-Native、Weex。在赋予 H5 原生API能力的基础上，进一步通过 JSBridge 将js解析成的虚拟节点树(Virtual DOM)传递到 Native 并使用原生渲染。

- 另外还有近期比较流行的**小程序方案**，也是通过更加定制化的 JSBridge，并使用双 WebView 双线程的模式隔离了JS逻辑与UI渲染，形成了特殊的开发模式，加强了 H5 与 Native 混合程度，提高了页面性能及开发体验。

#### 技术原理：

> 核心的点就是 Native端 与 H5端 之间的**双向通讯层**，其实这里也可以理解为我们需要一套**跨语言通讯方案。**

##### (一) JavaScript 通知 Native

1. **API注入，**原理其实就是 Native 获取 JavaScript环境上下文，并直接在上面挂载对象或者方法，使 js 可以直接调用，Android 与 IOS 分别拥有对应的挂载方式。
2. WebView 中的 prompt/console/alert 拦截通常使用 prompt，因为这个方法在前端中使用频率低，比较不会出现冲突；
3. WebView URL Scheme 跳转拦截

> iO区分 UIWebView 和 **WKWebView****和** **WebView**：WKWebView 是 iOS8 之后出现的，目的是取代笨重的 UIWebView，它占用内存更少，大概是 UIWebView 的 1/3，支持更好的 HTML5 特性，性能更加强大 

> 但也有一些缺点，比如不支持缓存，需要自己注入 Cookie，发送 POST 请求的时候带不了参数，拦截 POST 请求的时候无法解析参数等等。

###### 注入上下文：

> PS：iOS 中的 Block 是 OC 对于闭包的实现，它本质上是个对象，定义 JS 里面的函数。

- iOS UIWebView:  JS调用同步可以立即拿到值
- iOS WKWebView：addScriptMessageHandler 来注入对象到 JS 上下文 返回不是同步的

- 前端调用：window.webkit.messageHandlers.nativeObj.postMessage(data);

- Android addJavascriptInterface

###### 弹窗拦截：

- Android: setWebChromeClient 里面的 onJsAlert、onJsConfirm、onJsPrompt 方法拦截并解析他们传来的消息。
- IOS:UIWebView  不支持，WKwebview 又有更好的scriptMessageHandler

###### 拦截方案：

- **实现原理：**在webview中发出的网络请求，客户端都能进行监听和捕获
- **协议指定：**URL Scheme 规则

- xxxcommand：//只是一种规则，可以根据业务进行指定，时器具有含义
- 不用location.href。会存在合并请求。**创建iframe**发送请求
- 安全性考虑，需要客户端设置域名白名单或限制，避免业务协议直接被三方调用

- **协议的拦截：**

- **IOS:**shouldStartLoadWithRequest
- **Android**:shouldOverrideUrlLoading

- **协议回调：**

- 协议本质就是发送请求，属于异步，处理回调机制。 **window.addEventListener** 和 **window.dispatchEvent**
- 发送协议时，通过 协议唯一标识注册自定义事件，并将回调绑定到对应的事件上
- 客户端完成对应的功能后，调用dispatch 触发该协议的自定义事件。

- **参数传递方式：**

- 参数过长，可能会截断，

##### (二) Native 通知 Javascript

>  **Native 可以通过 WebView API直接执行 Js 代码**。

- IOS: stringByEvaluatingJavaScriptFromString
- Android: loadUrl (4.4-)
- Android &&   WKWebView : evaluateJavascript (4.4+)

##### (三) JSBridge的接入

- **JS部分(bridge):**在JS环境中注入 bridge 的实现代码，包含了协议的拼装/发送/参数池/回调池等一些基础功能。

- **Native部分(SDK):**在客户端中 bridge 的功能映射代码，实现了URL拦截与解析/环境信息的注入/通用功能映射等功能。
- **方案：**

- 将这两部分一起封装成一个 **Native SDK**，由客户端统一引入。客户端在初始化一个 WebView 打开页面时，如果页面地址在白名单中，会**直接在 HTML 的头部注入对应的 bridge.js**。
- 双方的代码统一维护，避免出现版本分裂的情况。有更新时，只要由客户端更新SDK即可，不会出现版本兼容的问题；

- App的接入十分方便，只需要按文档接入最新版本的SDK，即可直接运行整套Hybrid方案，便于在多个App中快速的落地；
- H5端无需关注，这样有利于将 bridge 开放给第三方页面使用。

- **一定是需要确保执行在bridge.js 成功注入后**。H5可以通过window.addEventListener 初始化

##### (四)  App中 H5 的接入方式

- **在线H5: webview 打开URL**
- **优点**

- 独立性强，有非常独立的开发/调试/更新/上线能力；

- 资源放在服务器上，完全不会影响客户端的包体积；
- 接入成本很低，完全的热更新机制。

- **缺点**

- 完全的网络依赖，在离线的情况下无法打开页面；

- 首屏加载速度依赖于网络，网络较慢时，首屏加载也较慢；

- **内置包H5****:**本地化的嵌入
- **优点**

- 由于其本地化，首屏加载速度快，用户体验更为接近原生

- 可以不依赖网络，离线运行

- **缺点**

- 开发流程/更新机制复杂化，需要客户端，甚至服务端的共同协作；

- 会相应的增加 App 包体积；

#### Bridge.JS 架构

![Hybrid 开发笔记配图](/images/notes/fbb9a6c7a2eec20ac1a9.png)

###### 包更新机制

> **资源：**

- H5: 每个代码包都有一个**唯一且递增的版本号**；
- Native: 提供**包下载且解压到对应目录**的服务，前端可以由下面这个协议来调用该功能。
- 服务端: 提供一个接口，可以**获取线上最新代码包的版本号和下载地址**。

> **流程**

- 前端更新代码打包后按版本号**上传至指定的服务器上**；

- 每次打开页面时，H5请求接口**获取线上最新代码包版本号**，并与本地包进行**版本号比对**，当线上的版本号 大于 本地包版本号时，**发起包下载协议**：

- 客户端接受到协议后，直接去线上地址**下载最新的代码包，并解压替换到当前目录文件**。

###### 事件中转站

Native 可能需要控制 H5 页面（页面弹窗或SPA、安卓返回实体按键应该能回退而不是关闭）定制一个事件中心

![Hybrid 开发笔记配图](/images/notes/aebe4737532622070840.png)

[https://juejin.cn/post/6916316666208976904#heading-1](https://juejin.cn/post/6916316666208976904#heading-1)  等和 adapter 一起度

## React Native原理之跨端通信机制

[https://juejin.cn/post/7069687439949824031](https://juejin.cn/post/7069687439949824031)

![Hybrid 开发笔记配图](/images/notes/557825bb28ca74753a79.png)

- 平台层负责原生组件的渲染和提供各式各样的原生能力，由原生语言实现；
- 桥接模块负责解析 JS 代码，JS 和 Java/OC 代码互调，由 C++ 语言实现；
- JS 层负责跨端页面具体的业务逻辑。

Native 模块和 JS 模块实际上都只是在和 C++ 模块进行通信。

- C++ 和 JS 通信

- JSCore 可以让 C++ 拿到 JS 运行环境的 global 对象并能操作它的属性，而 JS 代码会在 global 对象中注入一些原生模块需要的 API，这是 JS 向 C++ 提供操作 API 的主要方式。

- 平台（Java）和 C++ 的通信

- ava 跟 C++ 的互相调用通过 JNI（Java Native Interface），通过 JNI，C++ 层会暴露出来一些 API 来给 Java 层调用，来让 Java 能跟 JS 层进行通信。

## 小程序跨端原理

[https://juejin.cn/post/6881597846307635214#heading-0](https://juejin.cn/post/6881597846307635214#heading-0)

![Hybrid 开发笔记配图](/images/notes/1f9bd7b676cb6f111e64.png)

小程序容器并没有提供操作小程序节点的 API 方法，这是因为小程序隔离了渲染进程 （渲染层）和逻辑进程 （逻辑层），如上图所示：

|  | remax | Taro next | Taro 1/2 | megalo | mpvue | uni-app | chameloen |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 语法 | react | react | 类 react （nerve） | vue | vue | vue | 类 vue |
| 厂家 | 蚂蚁金服 | 京东 | 京东 | 网易考拉 | 美团 | Hbuilder | 滴滴 |

分类：

语法分类：Vue ||  React 语法 / 类 React 语法

实现原理分类：

- compile time  \*\* 编译时\*\*

- 主要的工作量在编译阶段。他们框架约定了一套自己的 DSL ，在编译打包的过程中，利用 babel 工具通过 AST 进行转译，生成符合小程序规则的代码。
- 这种方式容易出现 BUG ，而且开发限制过多。早期的\*\* Taro 1.0 和 2.0\*\* 的版本就是采用的这种方案，下文会有更具体的介绍。

- runtime    \*\* 运行时\*\*

- 跨端框架**真正的在小程序的逻辑层中运行起来 React 或者是 Vue 的运行时**，然后通过适配层，实现自定义渲染器。这种方式比静态编译有天然的优势，所以 Taro 的最新 Next 版本和 Remax 采用的是这种方案。

**小程序的****setData()****API 方法**

##### Vue 跨端处理：

- **template -> .wxml** :mpvue、megalo、uni-app 的框架是采用了 ast 来解析转化模板的。
- script -> .JS

- 小程序平台规定.Page() 方法生成一个 page 实例，是必须有 Page() 方法的
- 跨端框架直接初始化的时候，调用page()

![Hybrid 开发笔记配图](/images/notes/a6a8244f761fc14bb964.png)

uni-app 模型 （和mp Vue 相同）

![Hybrid 开发笔记配图](/images/notes/6351952d88f362b22b4e.png)

Megalo 小程序实例上数据，既不是 vue 实例上原模原样的数据，也不是 vue 生成那颗 Vnode 树，

而是 Megao 从 Vnode 树上摘取后再经过扁平化压缩后得到的数据结构。这样可以带来性能上的提升。

##### react跨端处理：

> 如何把灵活的 jsx 和动态的 react 语法转为静态的小程序模板语法。

- 静态编译型(AST)。 代表有：京东的 Taro 1/2 , 去哪儿的 Nanachi，淘宝的rax
- 运行时型。代表有: 京东的 Taro Next ，蚂蚁的 remax

Taro 1/2 的弯路:**JSX 的语法过于灵活。**

###### 运行时型原理：

![Hybrid 开发笔记配图](/images/notes/c2bab9a9e59ea74f9651.png)

在第一次 mount 时，Remax 运行时初始化时会通过小程序的 setData **初始化**小程序的 **JSON 树状数据, 在小程序加载完毕后， Remax 通过递归模板的形式，把JSON 树状数据**渲染为小程序的页面，用户就可以看到页面啦。

然后，Remax 运行时在数据发生更新时，就会通过小程序的 setData 去**更新**上面小程序的 **JSON 树状数据， JSON 树状数据被更新了，小程序自然会触发更新数据对应的那块视图的渲染。**

Remax 创造性的用递归模板的方式，用相对静态的小程序模板语言实现了动态的模板渲染的特性。

#### uni-app 与 FinClip

[https://juejin.cn/post/7049379742474059807#heading-6](https://juejin.cn/post/7049379742474059807#heading-6)

微信的 dount

[https://dev.weixin.qq.com/info-docs/framework/](https://dev.weixin.qq.com/info-docs/framework/)

uni-app 是一款前端应用开发框架，

而 FinClip 则是一款轻应用平台。

#### 引用：

[https://juejin.cn/post/6844903640520474637](https://juejin.cn/post/6844903640520474637)

NEW

[http://t.zoukankan.com/liuyongqi-p-15262550.html](http://t.zoukankan.com/liuyongqi-p-15262550.html)

[https://juejin.cn/post/7069687439949824031](https://juejin.cn/post/7069687439949824031)

[https://juejin.cn/post/6881597846307635214#heading-0](https://juejin.cn/post/6881597846307635214#heading-0)
