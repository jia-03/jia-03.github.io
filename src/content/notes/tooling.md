---
title: "前端工程化"
description: "模块化、构建工具与前端工程实践。"
category: "engineering"
order: 10
---

## 一、WebPack

### 1、作用：

- 模块打包。可以将不同模块的文件打包整合在一起，并且保证它们之间的引用正确，执行有序
- 编译兼容。通过webpack的Loader机制，不仅仅可以帮助我们对代码做polyfill，还可以编译转换诸如.less, .vue, .jsx这类在浏览器无法识别的格式文件
- 能力扩展。通过webpack的Plugin机制，我们在实现模块化打包和编译兼容的基础上，可以进一步实现诸如按需加载，代码压缩等一系列功能，帮助我们进一步提高自动化程度，工程效率以及打包输出的质量。

### 2、打包运行原理：

- 初始化：启动构建，读取与合并配置参数，加载 Plugin，实例化 Compiler
- 编译：从 Entry 出发，针对每个 Module 串行调用对应的 Loader 去翻译文件的内容，再找到该 Module 依赖的 Module，递归地进行编译处理
- hooks:  整个过程中webpack会通过发布订阅模式，向外抛出一些hooks，而webpack的插件即可通过监听这些关键的事件节点，执行插件任务进而达到干预输出结果的目的。
- 输出：将编译后的 Module 组合成Chunk，将 Chunk 转换成文件，输出到文件系统中

其中文件的解析与构建是一个比较复杂的过程，在webpack源码中主要依赖于compiler和compilation两个核心对象实现。

> **compiler****对象是一个全局单例****，他负责把控整个****webpack****打包的构建流程。****compilation****对象是每一次构建的****上下文对象****，它包含了当次构建所需要的所有信息, 每次热更新和重新构建，****compiler****都会重新生成一个新的****compilation****对象，负责此次更新的构建过程。**

> **而每个模块间的依赖关系，则依赖于****AST****语法树。每个模块文件在通过****Loader****解析完成之后，会通过****acorn****库****生成模块代码的****AST****语法树，通过语法树就可以分析这个模块是否还有依赖的模块，进而继续循环执行下一个模块的编译解析。**

> **最终****Webpack****打包出来的****bundle****文件是一个****IIFE****的执行函数。**

### 3、热更新原理

Webpack 的热更新又称热替换（Hot Module Replacement），缩写为 HMR。 这个机制可以做到不用刷新浏览器而将新变更的模块替换掉旧的模块。

- HMR的核心就是客户端从服务端拉去更新后的文件，准确的说是 chunk diff (chunk 需要更新的部分)，
- 实际上 WDS 与浏览器之间维护了一个 Websocket，
- 当本地资源发生变化时，WDS （webpack-dev-server）会向浏览器推送更新，并带上构建时的 hash，让客户端与上一次资源进行对比。
- 客户端对比出差异后会向 WDS 发起 Ajax 请求来获取更改内容(文件列表、hash)，
- 这样客户端就可以再借助这些信息继续向 WDS 发起 jsonp 请求获取该chunk的增量更新。
- HotModulePlugin 将会对新旧模块进行对比，决定是否更新模块，在决定更新模块后，检查模块之间的依赖关系，更新模块的同时更新模块间的依赖引用。，HotModulePlugin 提供了相关 API 以供开发者针对自身场景进行处理，像react-hot-loader 和 vue-loader 都是借助这些 API 实现 HMR。

### 4、Loader

内容：本质就是一个函数，在该函数中对接收到的内容进行转换，返回转换后的结果。对其他类型的资源进行转译的预处理工作。

使用：在 module.rules 中配置，作为模块的解析规则，类型为数组。每一项都是一个 Object，内部包含了 test(类型文件)、loader、options (参数)等属性。

思路：

- Loader 运行在 Node.js 中，我们可以调用任意 Node.js 自带的 API 或者安装第三方模块进行调用
- Webpack 传给 Loader 的原内容都是 UTF-8 格式编码的字符串，当某些场景下 Loader 处理二进制文件时，需要通过 exports.raw = true 告诉 Webpack 该 Loader 是否需要二进制数据
- 尽可能的异步化 Loader，如果计算量很小，同步也可以
- Loader 是无状态的，我们不应该在 Loader 中保留状态

### 5、Plugin

内容:  就是插件，基于事件流框架 Tapable，插件可以扩展 Webpack 的功能，在 Webpack 运行的生命周期中会广播出许多事件，Plugin 可以监听这些事件，在合适的时机通过 Webpack 提供的 API 改变输出结果。

使用:  类型为数组，每一项是一个 Plugin 的实例，参数都通过构造函数传入。

思路:

- compiler 暴露了和 Webpack 整个生命周期相关的钩子   compilation 暴露了与模块和依赖有关的粒度更小的事件钩子
- 插件需要在其原型上绑定apply方法，才能访问 compiler 实例
- 传给每个插件的 compiler 和 compilation对象都是同一个引用，若在一个插件中修改了它们身上的属性，会影响后面的插件
- 找出合适的事件点去完成想要的功能
- emit 事件发生时，可以读取到最终输出的资源、代码块、模块及其依赖，并进行修改(emit 事件是修改 Webpack 输出资源的最后时机)
- watch-run 当依赖的文件发生变化时会触发
- 异步的事件需要在插件处理完任务时调用回调函数通知 Webpack 进入下一个流程，不然会卡住

![前端工程化笔记配图](/images/notes/dfb7579190beea8355cf.png)

### 6、优化构建速度

- **使用****高版本****的 Webpack4**

- V8代理优化（for of 代替forEach、Map和Set代替Object ）
- 默认使用更快的Hash算法
- webpacksAST可直接从loader传送给AST，减少解析时间
- 使用字符串方法代替正则表达式
- 多进程/多实例构建：HappyPack(不维护了)、thread-loader（将loader放worker线程池）
- 缩小打包作用域：

- exclude/include (确定 loader 规则范围)
- resolve.modules 指明第三方模块的绝对路径 (减少不必要的查找)
- noParse 对完全不需要解析的库进行忽略 (不去解析但仍会打包到 bundle 中，注意被忽略掉的文件里不应该包含 import、require、define 等模块化语句)
- IgnorePlugin (忽略掉某些内容，不去解析依赖库内部部分引用内容)
- 合理使用alias (设置别名)

- DLL：

- 使用 DllPlugin 进行分包，使用 DllReferencePlugin(索引链接) 对 manifest.json 引用，让一些基本不会改动的代码先打包成静态资源，避免反复编译浪费时间。
- HashedModuleIdsPlugin 可以解决模块数字id问题

- 充分利用缓存提升二次构建速度：

- babel-loader 开启缓存
- terser-webpack-plugin 开启缓存
- 使用 cache-loader 或者 hard-source-webpack-plugin

### 7、优化打包体积

- 压缩代码
- 多进程并行压缩

- webpack-paralle-uglify-plugin
- uglifyjs-webpack-plugin 开启 parallel 参数 (不支持ES6)
- terser-webpack-plugin 开启 parallel 参数

- 通过 mini-css-extract-plugin 提取 Chunk 中的 CSS 代码到单独文件，通过 css-loader 的 minimize 选项开启 cssnano 压缩 CSS。
- 提取页面公共资源：

- 基础包分离：

- 使用 html-webpack-externals-plugin，将基础包通过 CDN 引入，不打入 bundle 中
- 使用 SplitChunksPlugin 进行(公共脚本、基础包、页面公共文件)分离(Webpack4内置) ，替代了 CommonsChunkPlugin 插件、

- Tree shaking
- 禁用 babel-loader 的模块依赖解析，否则 Webpack 接收到的就都是转换过的 CommonJS 形式的模块，无法
- 打包过程中检测工程中没有引用过的模块并进行标记，在资源压缩时将它们从最终的bundle中去掉(只能对ES6 Modlue生效) 开发中尽可能使用ES6 Module的模块，提高tree shaking效率进行 tree-shaking
- 使用 PurifyCSS(不在维护) 或者 uncss 去除无用 CSS 代码

- purgecss-webpack-plugin 和 mini-css-extract-plugin配合使用(建议)

- Scope hoisting

- 构建后的代码会存在大量闭包，造成体积增大，运行代码时创建的函数作用域变多，内存开销变大。Scope hoisting 将所有模块的代码按照引用顺序放在一个函数作用域里，然后适当的重命名一些变量以防止变量名冲突
- 必须是ES6的语法，因为有很多第三方库仍采用 CommonJS 语法，为了充分发挥 Scope hoisting 的作用，需要配置 mainFields 对第三方模块优先采用 jsnext:main 中指向的ES6模块化语法

- 动态Polyfill

- 建议采用 polyfill-service 只给用户返回需要的polyfill，社区维护。 (部分国内奇葩浏览器UA可能无法识别，但可以降级返回所需全部polyfill)

### 8、SourMap 原理

> 是保存源代码映射关系的文件

#### SourMap 选用

- 在开发环境中，通常我们关注的是构建速度快，质量高，以便于提升开发效率，而不关注生成文件的大小和访问方式。
- 在生产环境中，通常我们更关注是否需要提供线上 source map , 生成的文件大小和访问方式是否会对页面性能造成影响等，其次才是质量和构建速度。

![前端工程化笔记配图](/images/notes/79427ea209fa0ba22ac6.png)

### 其他：

#### 1、分包规则

- 在默认配置下，每个入口page和依赖的模块都会打包成独立的bundle。
- 当模块不是静态引用，而是被动态引用的时候，会被分割成一个单独的chunk
- 通过配置splitChunk，可以指定webpack如何分包。规则二是splitChunk的默认配置导致的结果

#### 2、[webpack4.splitChunks](https://www.cnblogs.com/kwzm/p/10314438.html)

[https://zhuanlan.zhihu.com/p/46284883](https://zhuanlan.zhihu.com/p/46284883)

> **module、chunk和bundle**

- module：就是js的模块化webpack支持commonJS、ES6等模块化规范，简单来说就是你通过import语句引入的代码。
- chunk: chunk是webpack根据功能拆分出来的，包含三种情况：

> 　　　　1、你的项目入口（entry）

> 　　　　2、通过import()动态引入的代码

> 　　　　3、通过splitChunks拆分出来的代码

> 　　　　chunk包含着module，可能是一对多也可能是一对一。

- bundle：bundle是webpack打包之后的各个文件，一般就是和chunk是一对一的关系，bundle就是对chunk进行编译压缩打包等处理之后的产出。

它内置的代码分割策略是这样的：

- 新的 chunk 是否被共享或者是来自 node\_modules 的模块
- 新的 chunk 体积在压缩之前是否大于 30kb
- 按需加载 chunk 的并发请求数量小于等于 5 个
- 页面初始加载时的并发请求数量小于等于 3 个

#### 3、hash contentHash chunkHash 区别

hash：工程级别，修改任何一个文件都会导致所有文件 hash 改变

chunkHash：模块级别的，根据不同的入口文件(Entry)进行依赖文件解析、构建对应的 chunk，生成对应的哈希值。

contentHash：文件内容级别的，内容不同产生的 hash 就不同。

#### 4、Webpack 5 优化细节

1. Persistent Caching 持久化缓存
2. Tree Shaking

嵌套模块的导出跟踪功能

导出项与导入项的依赖关系的功能

对一些 CommonJS 风格模块代码的静态分析功功能：

3. Logs  内部处理过程的日志

## 二、vite

Snowpack

### 打包部分

8.0前：

**开发阶段**：使用 **esbuild**

**生产环境：**使用 **Rollup**

8.0：

Rolldown 基于 Rust 编写

### 原理：

![前端工程化笔记配图](/images/notes/16ab50967e6b01ee7a2f.png)

- Vite 利用浏览器原生支持 ESM 这一特性，省略了对模块的打包，也就不需要生成 bundle，因此初次启动更快，HMR 特性友好。

- Vite 开发模式下，通过启动 koa（connect） 服务器，在服务端完成模块的改写（比如单文件的解析编译等）和请求处理，实现真正的按需编译。

- Vite Server 所有逻辑基本都依赖中间件实现。这些中间件，拦截请求之后，完成了如下内容：

- 处理 ESM 语法，比如将业务代码中的 import 第三方依赖路径转为浏览器可识别的依赖路径；

- 对 .ts、.vue 等文件进行即时编译；

- 对 Sass/Less 的需要预编译的模块进行编译；

- 和浏览器端建立 socket 连接，实现 HMR。

### 热更原理

![前端工程化笔记配图](/images/notes/79326c3b2adc696681f6.png)

- 通过 watcher 监听文件改动

- 通过 server 端编译资源，并推送新模块内容给浏览器

- 浏览器收到新的模块内容，执行框架层面的 rerender/reload

> 三步进行。

> 服务端通过 serverPluginHtml 插件向 HTML 内容注入一段脚本

> 请求通过serverPluginClient 插件处理

> 通过chokidar 监听变化

> 通过 serverPluginHmr 发布变动，通知浏览器。

## 三、babel

大多数JavaScript Parser遵循 estree 规范，Babel 最初基于 acorn 项目(轻量级现代 JavaScript 解析器) Babel大概分为三大部分：

- 解析：将代码转换成 AST

- 词法分析：将代码(字符串)分割为token流，即语法单元成的数组
- 语法分析：分析token流(上面生成的数组)并生成 AST

- 转换：访问 AST 的节点进行变换操作生产新的 AST

- [Taro](https://github.com/NervJS/taro/blob/master/packages/taro-transformer-wx/src/index.ts#L15)就是利用 babel 完成的小程序语法转换

- 生成：以新的 AST 为基础生成代码

## 四、各打包工具

Grunt、Gulp、FIS Grunt、Gulp他们的本质都是通过 JavaScript 语法实现了shell script 命令的一些功能， gulp引入Node中流的的概念来简化多任务之间的配置和输出，让任务更加简洁和容易上手。 fis 百度开发

Rollup官方解析：Rollup 是一个 JavaScript 模块打包器，可以将小块代码编译成大块复杂的代码，例如 library 或应用程序

**webpack官方解析：**webpack 是一个现代 JavaScript 应用程序的静态模块打包器(module bundler)。当 webpack 处理应用程序时，它会递归地构建一个依赖关系图(dependency graph)，其中包含应用程序需要的每个模块，然后将所有这些模块打包成一个或多个 bundle

从上面使用场景可以大概分析出，Rollup偏向应用于js库，webpack偏向应用于前端工程，UI库；如果你的应用场景中只是js代码，希望做ES转换，模块解析，可以使用Rollup。如果你的场景中涉及到css、html，涉及到复杂的代码拆分合并，建议使用webpack

## 五、模块加载

#### AMD

- 异步模块定义规范（Asynchronous Module Definition），人如其名，是异步加载的
- 是运行于浏览器之上的
- 此规范只有一个 API，即 define 函数：define(id?, dependencies?, factory);
- requireJs 就是它的实现、

#### CMD

- 通用模块定义规范（Common Module Definiton）
- 更简单，异步加载脚本，兼容 Nodejs
- 定义格式: define(factory);
- SeaJS 是它的实现

#### CommonJs

- 通常用于服务端的 Nodejs 中
- 每一个文件就是一个模块
- module 代表当前模块，module.exports 是对外的接口; require 方法用于加载模块

#### UMD

UMD（Universal Module Definition，通用模块定义）是一种跨环境的 JavaScript 模块包装格式。它的核心目标是让同一个模块代码能够在多种不同的运行环境中正常运行，而无需修改源码。

#### ES6 模块

- ES6 终于从语言层面定义了模块化规范
- import 加载模块，export 导出模块

CommonJS 模块输出的是一个值的拷贝，ES6 模块输出的是值的引用。

CommonJS 模块是运行时加载，ES6 模块是编译时输出接口。

CommonJs 是单个值导出，ES6 Module可以导出多个

CommonJs 是动态语法可以写在判断里，ES6 Module 静态语法只能写在顶层



### 引用：

[https://blog.csdn.net/liwusen/article/details/79414508](https://blog.csdn.net/liwusen/article/details/79414508)

[https://kaiwu.lagou.com/course/courseInfo.htm?courseId=416#/detail/pc?id=4417](https://kaiwu.lagou.com/course/courseInfo.htm?courseId=416#/detail/pc?id=4417)

[https://juejin.cn/post/6844904094281236487#heading-15](https://juejin.cn/post/6844904094281236487#heading-15)
