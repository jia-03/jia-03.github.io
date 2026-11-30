---
title: "透明流转换"
description: "透明流转换的背景、处理过程和实现记录。"
category: "engineering"
order: 12
---

透明流转换的完整流程可以概括为：
```text
TRTC 拉到普通视频流
  -> 判断 authInfo.alpha 是否为透明流
  -> 原始 video 挂载到 remoteStreamContainer
  -> TransparentVideo 获取原始 video DOM
  -> 检测 WebGL，选择 three 或 canvas2d
  -> 每帧读取原始视频
  -> 将下半区蒙版转成上半区 alpha
  -> 输出半高透明 canvas
  -> canvas 按数字人在画布中的位置、尺寸和 zIndex 叠加到业务页面
```

面试时可以这样表达：

> 透明流转换本质上是一个播放端的 Alpha 通道还原能力。服务端给到的不是浏览器原生透明视频，而是一个普通视频流，里面上半区是 RGB，下半区是 Alpha 蒙版。SDK 拉到 RTC 视频后，前端通过 WebGL shader 或 Canvas2D 逐帧把下半区蒙版写入上半区的 alpha 通道，最终输出一个透明 canvas 覆盖在业务画布上。WebGL 模式走 GPU，性能更好；Canvas2D 是兼容兜底。这个方案把服务端无法直接处理或传输透明通道的问题转移到前端播放层解决，同时保持宿主只需要接入 SDK，不需要理解透明流细节。

### 透明视频转换能力
实现方式是“RGB + Alpha 蒙版上下拼帧”的透明流还原：
- 服务端或流侧输出一个普通视频帧。
- 视频帧上半部分是数字人的 RGB 画面。
- 视频帧下半部分是 Alpha 蒙版信息。
- 前端只展示上半部分画面，并把下半部分像素转换成上半部分的透明度。

更准确地表述为：

> 服务端输出带蒙版信息的普通视频流，前端 SDK 在播放端通过 WebGL/Canvas 将蒙版还原为 Alpha 通道，从而实现透明数字人叠加展示。

#### 输入格式

视频帧被编码为上下两部分：

- 上半部分：实际 RGB 画面。
- 下半部分：Alpha 蒙版信息。

最终渲染时只展示上半部分，并用下半部分像素计算透明度。

可以理解为：

```text
原始视频帧高度 = H

0      ~ H/2：RGB 画面区，是真正要展示的数字人画面
H/2    ~ H  ：Alpha 蒙版区，用来决定上半部分每个像素的透明度

最终展示高度 = H/2
最终输出像素 = rgba(上半区.rgb, 下半区.r)
```
这里要求视频 DOM 的高度必须是偶数，因为代码需要把视频高度精确切成上下两半。如果高度是奇数，会直接报错：`height 必须为偶数`。

#### 运行触发流程

也就是说：
- 浏览器支持 WebGL：优先走 GPU 渲染。
- 浏览器不支持 WebGL 或 WebGL 异常：降级到 Canvas2D。

这保证了性能优先，同时保留兼容性。

#### WebGL / Three.js 模式

WebGL 可用时，SDK 使用 Three.js：
- 创建 `WebGLRenderer`，透明背景。
- 创建 `Scene` 和 `OrthographicCamera`。
- 将原视频 DOM 创建为 `VideoTexture`。
- 使用 `ShaderMaterial`，在 fragment shader 中读取视频纹理。
- 当 `vUv.y > 0.5` 时，从下半区读取 alpha。
- 输出 `vec4(color.rgb, alpha)`。

关键 shader 逻辑可以理解为：

```glsl
vec4 color = texture2D(videoTexture, vUv);

float alpha = 1.0;
if (vUv.y > 0.5) {
  vec4 lowerColor = texture2D(videoTexture, vec2(vUv.x, vUv.y - 0.5));
  alpha = lowerColor.r;
}

gl_FragColor = vec4(color.rgb, alpha);
```

从业务含义上看：

- `color.rgb` 取当前像素的 RGB 颜色。
- `lowerColor.r` 取下半区对应位置的红色通道作为透明度。
- 最终输出 `rgba`。

这里的核心不是绘制一个普通视频，而是把视频纹理拆成“颜色层”和“透明层”。WebGL 模式把这件事放到 GPU shader 里做，每帧只需要渲染纹理，性能更好，适合实时 RTC 场景。

需要注意一个坐标细节：

- 原视频纹理高度是完整高度。
- 画面展示区域只需要半高。
- 当前 Three.js 实现通过半高 renderer 和正交相机只渲染可见画面区；shader 中 `vUv.y > 0.5` 对应当前可见半区，再通过 `vUv.y - 0.5` 读取蒙版区对应位置。
- 面试时不需要纠结纹理坐标方向，只要说明“颜色区和蒙版区按固定规则一一对应，最终把蒙版值写入 Alpha 通道”即可。

优点：

- GPU 处理，性能相对更好。
- 不需要 JS 每帧遍历像素。
- 更适合实时拉流和高分辨率场景。

风险点：

- 依赖浏览器 WebGL 支持。
- 部分低端设备、内嵌 WebView 或安全策略可能禁用 WebGL。
- WebGL 上下文丢失时需要有降级或重启能力。

#### Canvas2D 降级模式

WebGL 不可用时，SDK 降级到 Canvas2D：

- 创建隐藏 canvas，尺寸等于原视频宽高。
- 创建展示 canvas，高度为原视频一半。
- 每帧 `drawImage(videoDom)` 后读取 `ImageData`。
- 将后半段像素写入前半段 alpha 通道。
- 使用 `putImageData` 输出最终透明画面。

核心逻辑可以理解为：

```ts
hideCt.drawImage(videoDom, 0, 0, width, height)
const imgData = hideCt.getImageData(0, 0, width, height)

const halfLength = imgData.data.length / 2
for (let i = 0; i < halfLength; i += 4) {
  const targetIndex = halfLength + i
  imgData.data[i + 3] = imgData.data[targetIndex]
}

realCt.putImageData(imgData, 0, 0)
```

这里的像素数据是 RGBA 数组，每 4 个值代表一个像素：

```text
[R, G, B, A, R, G, B, A, ...]
```

转换过程：

1. 把完整视频帧画到隐藏 canvas。
2. 读取整帧像素数据。
3. 遍历前半部分像素。
4. 找到下半部分对应位置的像素。
5. 取下半区像素的 R 通道，写入上半区像素的 A 通道。
6. 把处理后的 ImageData 输出到展示 canvas。

展示 canvas 的高度是 `height / 2`，所以用户最终只能看到上半区 RGB 画面，但这个画面已经带上了从下半区计算出的透明度。

优点：

- 兼容性更好。
- 不依赖 WebGL。
- 逻辑直观，方便排查问题。

缺点：

- 每帧都要 `getImageData` 和遍历像素，CPU 压力较高。
- 高分辨率或高帧率下更容易卡顿。
- 对实时互动场景来说，更适合作为兜底方案。

#### 渲染模式和调试

支持配置：

- `renderMode`: `auto`、`three`、`canvas2d`。
- `fps`: 限制渲染帧率。
- `debug`: 开启日志和 Stats。
- `debugStatsMode`: 查看 FPS 或单帧渲染耗时。
- `debugStatsFpsChange` / `debugStatsMsChange`: 观测渲染性能。

关键约束：

- 原视频 DOM 高度必须为偶数，否则无法按一半高度切分 RGB 和 Alpha。
- `getVideoDom` 必须能拿到真实的原始视频标签，否则转换无法启动。
- 每次重新开始转换前会先停止旧的 `requestAnimationFrame` 循环，避免重复渲染。
- `fps` 可以限制转换频率，例如 RTCPreview 中配置为 `fps={16}`，降低前端持续渲染压力。
- 转换输出的是 canvas，不是修改原始 video；原始 TRTC 视频容器在透明流模式下会被隐藏到屏幕外或透明处理。
