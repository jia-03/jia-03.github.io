---
title: "性能优化"
description: "从资源加载到渲染与运行时的前端性能优化。"
category: "engineering"
order: 8
---

[https://mp.weixin.qq.com/s/de4TKMtiXZeZurE1GhxchQ](https://mp.weixin.qq.com/s/de4TKMtiXZeZurE1GhxchQ)

[https://juejin.cn/post/7249665163242307640](https://juejin.cn/post/7249665163242307640)

[https://mp.weixin.qq.com/s/9ZWJrbcQJCudJWQHBOnhWQ](https://mp.weixin.qq.com/s/9ZWJrbcQJCudJWQHBOnhWQ)   从浏览器底层 引申出的优化

## 性能优化

### 一、性能指标

- RAIL性能模型(响应、动画、空闲、加载)Google提出
- First Contentful Paint (FCP)、Largest Contentful Paint (LCP)、First Input Delay (FID)、Time to Interactive (TTI)、Total Blocking Time (TBT)、Cumulative Layout Shift (CLS)、SpeedIndex(页面可见区域内容填充速度) FMP(First MeaningfulPaint)
- Core Web Vitarls 20年Google  只选取 加载性能（LCP）、交互性（FID）、视觉稳定性（CLS）
- [https://www.cnblogs.com/gg-qq/p/16178277.html](https://www.cnblogs.com/gg-qq/p/16178277.html)

![性能优化笔记配图](/images/notes/781bf3cc3bf01dc7bd2b.png)

### 二、性能测试

- LightHouse灯塔 chrome扩展
- WebPageTest测试
- Chrome DevTools 测试
- 性能测试ApI [(Window.performanc](https://developer.mozilla.org/en-US/docs/Web/API/Window/performance) )

![性能优化笔记配图](/images/notes/5bd94e01e41edfecb06c.png)

### 三、如何分析性能问题

### 四、页面优化方案：

注：根据业务实际走

切入业务：

ABTest

#### 通用:

##### 1、请求相应优化

> > > - 更好的连接传输效率

> > > - 更少的请求数量

> > > - 更小的资源大小

> > > - 合适的缓存策略

- **DNS解析**

- 减少DNS查找（将资源划分为至少两个但不超过四个域名。这将在减少 DNS 查找和允许高度并行下载之间取得良好的折衷。）
- dns-prefetch (DNS预获取) 仅对跨域DNS有效

- **HTTP长连接**

- 短链接=>长连接=>管道机制=>content-Length(1.0)=>分块传输编码（Transfer-Encoding）
- “队头阻塞” 同一TCP传输按次序，前面慢回等待

- **HTTP2**

- 二进制协议
- 多工，在一个连接里，客户端和浏览器都可以同时发送多个请求或回应，而且不用按照顺序一一对应
- 数据流：每个数据流有特有编号。使用编号确定关系
- 头信息压缩：1、头信息使用gzip或compress压缩再发送，2、两端维护一个头信息表，仅传输索引号
- 服务器推送

- **避免重定向**

- 永久重定向 ：301、308
- 临时重定向：302、303、307
- 特殊重定向：300、304

- **压缩传输数据资源** （Accept-Encoding/Content-Encoding）

- HTTP响应/相应数据压缩  : 1.DEFLATE、2.ZLIB、3.GZIP

- **HTTP缓存**

- 不同资源使用不同缓存策略。HTML：协商缓存   图片：短时间强缓存   CSS&JS：强缓存
- 1、拆分源码，分包加载 2、预估资源的缓存时效 3、控制中间代理的缓存 4、避免网址的冗余 5、规划缓存的层次结构

- **service Worker****（alibaba使用的）**[https://juejin.cn/post/6950988377684443167](https://juejin.cn/post/6950988377684443167)
- **CDN缓存**

- 域名设置：1、避免静态资源携带不必要cookies信息  2、同一域名并发请求限制
- 阿里巴巴 （前置重定向，流式渲染）

- **push缓存（http2）**
- **服务端渲染**
- **ssr+内网请求**

##### 2、渲染优化

- 关键渲染路径优化

- DOM：减少无效注释，换行，空格
- CSSOM：避免使用@import，导致串行加载。降低关键路径长度
- JS：defer:等到 DOM 解析完毕，但在 DOMContentLoaded 事件之前执行,按照代码顺序加载。async：加载就绪运行，和代码顺序无关

- JS执行优化

- requestAnimationFrame：回调执行时机由系统决定。
- web Worker
- 节流防抖
- 优化JS代码

- 计算样式优化

- 减少计算样式数量：CSS 引擎在查找样式表时，对每条规则的匹配顺序是从右向左的。1、类选择器代替标配选择器   2、避免使用通配符
- 降低选择器复杂性
- BEM规范

- 页面布局与重绘优化  :避免对样式的频繁改动
- 合成处理  开启硬件加速

##### 3、资源加载优化

- 图片延迟加载
- 视频加载
- 资源优先级  [https://juejin.cn/post/7128400578467594248](https://juejin.cn/post/7128400578467594248)   [https://www.yuque.com/xiehaitao-chu4x/fysg08/pssx49](https://www.yuque.com/xiehaitao-chu4x/fysg08/pssx49)

- `<link rel="preload" as="XXX">` 预加载 (自定义字体)  用于提前加载用于当前页面的资源
- `<link rel="prefetch">` 用于加载未来（比如下一个页面）会用到的资源，并且告诉浏览器在空闲的时候去下载，它会将下载资源的优先级降到最低。
- `<link rel="preconnect">` 预链接 (流媒体) 通过 preconnect 提早建立和第三方源的连接，可以将资源的加载时间缩短 100ms ~ 500ms，这个时间虽然看起来微不足道，但是它是实实在在的优化了页面的性能，提升了用户的体验
- 预解析DNS,提前获取 IP 地址，以缩短后续请求的响应时间。（dns-prefetch）`<link rel="dns-prefetch" href="https://hzfe.org/" />` 20ms ~ 120ms
- prerender：预先渲染整个页面

##### 4、图片优化

- PNG&JPG :**1、png支持透明和半透明；jpg不支持。2、png为无损压缩；jpg为有损压缩，而且压缩比可以自定义。**
- **webP:10年推出，压缩体积更小**

![性能优化笔记配图](/images/notes/95ad706219225627b436.png)

> ##### 5、构建优化

webpack

> **6、Hybrid**

- **预渲染**
- **离线包和预加载**

- **资源预加载（启动app->加载1\*1webview->webview初始化，dns-prefetch preconnect）**

- **预请求与请求代理**
- **骨架图**
- **SPA模拟webview**

> ##### 7、特定场景优化方案

- **WebAssembly**[https://juejin.cn/post/7013286944553566215](https://juejin.cn/post/7013286944553566215) [https://zhuanlan.zhihu.com/p/339952783](https://zhuanlan.zhihu.com/p/339952783)
- **原子CSS**[https://juejin.cn/post/7092810240621543438](https://juejin.cn/post/7092810240621543438)
- **ESI（Edg Side Include）**
- **ESR 边缘流式计算 （先将静态内容和动态内容以流式方式返回给用户，在cdn节点上，再发起请求）**

- 骨架图
- [虚拟列表](https://juejin.cn/post/6948011958075392036#heading-0)

> > > [https://zhuanlan.zhihu.com/p/26022258](https://zhuanlan.zhihu.com/p/26022258)

> > > [https://zhuanlan.zhihu.com/p/34585166](https://zhuanlan.zhihu.com/p/34585166)

[https://juejin.cn/post/7108921365628977166](https://juejin.cn/post/7108921365628977166)   使用 content-visibility 优化渲染性能

- Vue

> > 长列表，Object.frezz()冻结数据

> > 1.使用首屏SSR + 跳转SPA方式来优化

> > 2.改单页应用为多页应用，需要修改webpack的entry

> > 3.改成多页以后使用应该使用prefetch的就使用

> > 4.处理加载的时间片，合理安排加载顺序，尽量不要有大面积空隙

> > 5.CDN资源还是很重要的，最好分开，也能减少一些不必要的资源损耗

> > 6.使用Quicklink，在网速好的时候 可以帮助你预加载页面资源

> > 7.骨架屏这种的用户体验的东西一定要上，最好借助stream先将这部分输出给浏览器解析

> > 8.合理使用web worker优化一些计算

> > 9.缓存一定要使用，但是请注意合理使用

#### 四、其他相关

###### 1、requestAnimationFrame：

raf的回调任务会在每一帧的开始执行消息队列引起队头阻塞：

- stage1:不同优先级消息队列
- stage2:根据任务类型划分任务优先级（静态）
- stage3:stage2的动态处理，不同场景的不同策略
- stage4:持续高任务加入导致任务饿死，连续执行高的某个权重到达后，会执行低的

###### 2、前端加载超大图片：

- 图片压缩
- 图片分割 [https://mp.weixin.qq.com/s/uq5ygydlJO7HSZo8BfBctw](https://mp.weixin.qq.com/s/uq5ygydlJO7HSZo8BfBctw)
- CDN 加速
- 懒加载
- WebP 格式
- HTTP/2
- 预加载
