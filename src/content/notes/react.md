---
title: "React"
description: "组件、Hooks、渲染流程和 React 的使用细节。"
category: "frameworks"
order: 4
---

[https://aruseito.github.io/article/3f8812bd/](https://aruseito.github.io/article/3f8812bd/)

[https://react.iamkasong.com/](https://react.iamkasong.com/)

[https://mp.weixin.qq.com/s/2b-1QMT9Kmfa4jBGFoXaEg](https://mp.weixin.qq.com/s/2b-1QMT9Kmfa4jBGFoXaEg)**TODO**

**实践**

[https://juejin.cn/post/7252589598151458877#heading-0](https://juejin.cn/post/7252589598151458877#heading-0)

[https://www.yuque.com/jiango/code/good-bye-use-effect#EoryE](https://www.yuque.com/jiango/code/good-bye-use-effect#EoryE)**useEffec**

**react 的主要 核心关键点：schedule - render - commit**

## 源码相关：

### 一、理念篇：

构建**快速响应**的大型 Web 应用程序

**关键：**解决CPU的瓶颈与IO的瓶6颈。

**解决：**将**同步的更新**变为**可中断的异步更新**

#### React15架构

- Reconciler（协调器）—— 负责找出变化的组件
- Renderer（渲染器）—— 负责将变化的组件渲染到页面上

##### Reconciler（协调器）/ˈrekənsaɪlər/

- 调用函数组件、或class组件的render方法，将返回的JSX转化为虚拟DOM
- 将虚拟DOM和上次更新时的虚拟DOM对比 、通过对比找出本次更新中变化的虚拟DOM
- 通知**Renderer**将变化的虚拟DOM渲染到页面上

##### Renderer（渲染器）

- 在每次更新发生时，**Renderer**接到**Reconciler**通知，将变化的组件渲染在当前宿主环境。

##### 缺点：

递归更新子组件，1、过程无法中断 2、递归超过16ms 交互会卡顿

#### React16架构

- **Scheduler（调度器**）—— 调度任务的优先级，高优任务优先进入**Reconciler**
- Reconciler（协调器）—— 负责找出变化的组件，递归处理虚拟DOM
- Renderer（渲染器）—— 负责将变化的组件渲染到页面上

##### Scheduler（调度器） /ˈskedʒuːlər/

- 调需要一种机制，当浏览器有剩余时间时进行通知，requestIdleCallback(放弃：1、兼容性 2、不稳定 tab切换)
- **react 自行实现**[**Scheduler**](https://github.com/facebook/react/blob/1fb18e22ae66fdb1dc127347e169e73948778e5a/packages/scheduler/README.md)**（独立的库）**

##### Reconciler（协调器）

- 从递归变成可中断的循环过程，调用shouldYield判断是否有剩余时间
- 当**Scheduler**将任务交给**Reconciler**后，**Reconciler**会为变化的虚拟DOM打上代表增/删/更新的标记
- 整个**Scheduler**与**Reconciler**的工作都在内存中进行。只有当所有组件都完成**Reconciler**的工作，才会统一交给**Renderer**。（解决中断更新DOM不渲染）

##### Renderer（渲染器）

#### Fiber心智模型

- 代数效应能够将副作用从函数逻辑中分离，使函数关注点保持纯粹。Hooks 即代数效应在React中的应用
- Generator执行的中间状态是上下文关联的。 无法实现“高优先级任务插队”的情况，react 放弃
- 纤程(Fiber)、协程(Generator)理解为代数效应思想在JS中的体现。
- React Fiber可以理解为：

React内部实现的一套状态更新机制。支持任务不同优先级，可中断与恢复，并且恢复后可以复用之前的中间状态。

其中每个任务更新单元为React Element对应的Fiber节点。

#### Fiber实现原理

###### FIber的含义：

1. 作为架构来说，之前React15的Reconciler采用递归的方式执行，数据保存在递归调用栈中，所以被称为stack Reconciler。React16的Reconciler基于Fiber节点实现，被称为**Fiber Reconciler****。**
2. 作为静态的数据结构来说，每个Fiber节点对应一个React element，保存了该组件的类型（函数组件/类组件/原生组件...）、对应的DOM节点等信息。
3. 作为动态的工作单元来说，每个Fiber节点保存了本次更新中该组件改变的状态、要执行的工作（需要被删除/被插入页面中/被更新...）。

#### Fiber工作原理

###### 双缓存Fiber树

- current Fiber树：屏幕上显示内容对应的Fiber树
- workInProgress Fiber树：正在内存中构建的Fiber树
- React应用的根节点通过使current指针在不同Fiber树的rootFiber间切换来完成current Fiber树指向的切换。

### 二、架构篇

#### 1、render阶段：  Reconciler 工作阶段

##### 流程概览：

**递：beginWork**

- rootFiber向下深度优先遍历。每个节点BF
- BF根据传入fiber节点创造子节点，并连接起来。
- 遍历到叶子节点，进入归

**归：completeWork**

- 某个节点执行完CF

- 有兄弟Fiber节点 ，进入兄弟节点的“递”阶段
- 无兄弟节点 进入父级的“归”节点

“递”和“归”阶段会交错执行直到“归”到rootFiber。至此，render阶段的工作就结束

##### beginWork（递）

- update时：如果current存在，在满足一定条件时可以复用current节点，这样就能克隆current.child作为workInProgress.child，而不需要新建workInProgress.child。
- mount时：除fiberRootNode以外，current === null。会根据fiber.tag不同，创建不同类型的子Fiber节点。 常见组件进入**reconcileChildren**

**reconcileChildren （reconciler核心）**

- 对于mount的组件，他会创建新的子Fiber节点
- 对于update的组件，他会将当前组件与该组件在上次更新时对应的Fiber节点比较（也就是俗称的Diff算法），将比较的结果生成新Fiber节点

##### completeWork（归）

- update时 节点已经存在对应的Dom 节点（updateHostComponent），主要处理props。（onClick等事件的注册、处理childre prop等、、）
- mount时

- 为Fiber节点生成对应的Dom节点
- 将子孙Dom节点插入刚生产的Dom节点中
- 与updat一样处理props

**effectList:** react 团队成员：（effectList相较于Fiber树，就像圣诞树上挂的那一串彩灯）

执行completeWork存在effecTag的节点会被保存在一条单向链表中，后续commit阶段遍历effectList单向链表执行effect即可

**effectTag:**

render阶段的工作是在内存中进行，当工作结束后会通知Renderer需要执行的DOM操作。要执行DOM操作的具体类型就保存在fiber.effectTag中。

#### 2、commit阶段： Renderer阶段

commit阶段的主要工作（即Renderer的工作流程）分为三部分：

- before mutation阶段（执行DOM操作前）
- mutation阶段（执行DOM操作）
- layout阶段（执行DOM操作后）

##### before mutation

> 遍历effectList并调用commitBeforeMutationEffects函数处理。

- 处理Dom节点渲染/删除后的blur 等逻辑
- 调用XX生命钩子
- 调度useEffect

- 调度useEffect(异步)

- 异步的原因是为了防止同步执行阻塞浏览器渲染
- 分了三步 XXXX 没必要记

##### mutation

> 遍历effectList并调用commitMutationEffects函数处理。（根据effectTag调用不同的处理函数处理Fiber）

- 根据ContentReset effectTag重置文字节点
- 更新ref
- 根据effectTag分别处理，其中effectTag包括(Placement | Update | Deletion | Hydrating)

- Placement effect ：该Fiber节点对于的Dom需要插入到页面中
- Update effect：该Fiber节点需要更新，调用commitWork 根据Fiber.tag分别处理
- deletion effect：要删除

##### layout 阶段

> 因为该阶段的代码都是在DOM渲染完成（mutation阶段完成）后执行的。同样也是遍历effectList（根据effectTag调不同的处理函数处理Fiber并更新ref）

- 调用生命周期钩子和hook相关操作
- 赋值ref
- 获取dom实例，更新ref

### 三、实现篇

#### Diff算法

##### 概述：

**节点：**

1. current Fiber 如果该dom已经在页面，CF 代表dom对应的Fiber节点
2. workInProgress Fiber 如果该dom 将在本次更新到页面，WF代表dom对应的Fiber节点
3. DOM节点本身
4. JSX对象。即classComponent 或 FunctionComponent调用生成，JSX对象中包含描述Dom节点的信息

Diff本质是对比1和4生成2

**Diff预设限制：**

1. 仅做统计元素diff，跨级不复用
2. 不同元素产生不同树，销毁之前的节点
3. 开发者可以通过key Prop 暗示子元素在不同渲染下保持稳定

**Diff 分类：**根据newChild(JSX 对象)的类型

1. 类型为 object、number、string 代表统计只有一个节点
2. 类型为Array 同级多个节点

##### 单节点：

![React笔记配图](/images/notes/6339ad6181ecb909bb56.png)

是否可以复用：

- 是否key相同  key不同删除
- 是否type相同   key同type不同：标记删除当前fiber与兄弟fiber
- all 相同复用

**多节点：**

**情况：**

1. 节点更新
2. 节点新增或减少
3. 节点位置变化

**思路：**

注:因为同级的Fiber节点有由sibing指针形成的单链表，不支持双指针

两轮遍历：1、处理更新节点 2、处理不属于更新的节点

**第一遍：**

1. newChilren[i] 与 oldFiber.subling 相同能复用继续遍历
2. 不相同 ：1、可以不同跳出 2、key相同type不同，oldFiber标记删除 ，继续遍历
3. n 或者 o 遍历完跳出遍历

**结束：**

1. N与O 同时遍历完：进行组件更新完毕
2. N 没完 O完：有新的节点插入，遍历剩下的N生成WorkInProgress fiber 依次标记Placement
3. N 完 O没完：遍历剩下的O 标记Deletion
4. N 没完 O没完：有节点更新中改变了位置

[**处理移动的节点**](https://react.iamkasong.com/diff/multi.html#%E5%A4%84%E7%90%86%E7%A7%BB%E5%8A%A8%E7%9A%84%E8%8A%82%E7%82%B9)**：**

1. 利用key, 将未处理的O存入已K为Key,O为value的map中，后续遍历N 根据map对比
2. 标记节点是否移动：参照物为最后一个可复用的节点再O中的位置索引（用lastPlaceIndex表示）

![React笔记配图](/images/notes/c62edcd8f005bc3b701e.png)

#### [https://react.iamkasong.com/diff/multi.html#%E6%A0%87%E8%AE%B0%E8%8A%82%E7%82%B9%E6%98%AF%E5%90%A6%E7%A7%BB%E5%8A%A8](https://react.iamkasong.com/diff/multi.html#%E6%A0%87%E8%AE%B0%E8%8A%82%E7%82%B9%E6%98%AF%E5%90%A6%E7%A7%BB%E5%8A%A8)

#### 状态更新：

###### 1、流程概括：

**触发状态更新 -> 创建Update对象-> 从fiber到root -> 调度更新 -> render阶段 -> commit阶段**

###### 2、心智模型：可以并发更新React

###### 3、Update:

> 每次状态更新都会创建一个保存更新状态相关内容的对象，我们叫他Update。在render阶段的beginWork中会根据Update计算新的state。

> 可以将Update类比心智模型中的一次commit

**Update的分类：**

三种组件（HostRoot | ClassComponent | FunctionComponent）可以触发更新。FunctionComponent（Hooks）

**Update 与FIber 的联系：**

- Update存在一个连接其他Update形成**链表**的字段next，Fiber节点 最多同时存在两个updateQueue
- 类似Fiber节点组成Fiber树，Fiber节点上的多个Update会组成链表并被包含在fiber.updateQueue中。
- updateQueue

- **baseState:**本次更新前Fiber节点的State
- **firstBaseUpdate与lastBaseUpdate：**本次更新前该Fiber节点已保存的Update。以链表形式存在，链表头为firstBaseUpdate，链表尾为lastBaseUpdate。之所以在更新产生前该Fiber节点内就存在Update，是由于某些Update优先级较低所以在上次render阶段由Update计算state时被跳过。
- **shared.pending：**触发更新时，产生的Update会保存在shared.pending中形成单向环状链表。当由Update计算state时这个环会被剪开并连接在lastBaseUpdate后面。
- shared.pending是环状链表，**会保证始终指向最后插入的upadet ,更新调度完成后，**shared.pending的环被剪开并连接在updateQueue.lastBaseUpdate后面，接下来遍历updateQueue.baseUpdate 链表。依次遍历计算产生新的state
- effects：数组。保存update.callback !== null的Update。

###### 4、更新的优先级

- **什么是优先级：**

- 生命周期 同步
- 受控用户输入 同步
- 交互，动画等、高优先级
- 其他，请求等，低优先级

- **如何调度优先级：通过Scheduler**

- 需要调度任务时，调用Scheduler的runWithPriority方法，接受优先级常量、回调函数。回调函数会以优先级高低排列在一个定时器中再合适的时间触发
- 优先级最终会反映到update.lane的变量上，不同优先级的任务，render阶段，shared.pending会被剪开，链接在updateQueue.lastBaseUpdate后面，update时处理高优先级

- **如何保证状态正确**

- **保证Update不丢失：**

- shared.pending同时链接在workInProgress和current 的U.L后面，
- render中断后重新开始是，会基于current updateQueue克隆出workInprogress updateQueue, 由于CU保存了，不丢失
- commit 完成渲染，由workInProgress的UL后面保存了Update 所有W F树变成了CF树后也不会丢失

- **保证状态依赖的连续性：**

- 当某个Update由于优先级低而被跳过时，保存在baseUpdate中的不仅是该Update，还包括链表中该Update之后的所有Update。

###### 5、ReactDom.render流程

1. 创建fiber:  createFiberRoot方法完成fiberRootNode和rootFiber的创建以及关联。并初始化updateQueue。
2. 创建update:updateContainer
3. 从fiber 到 root：从触发状态更新的fiber一直向上遍历到rootFiber，并返回rootFiber。
4. 调度更新：某个Fiber数中某个Fiber节点包含一个Update,通知Scheduler 根据更新优先级，决定是同步还是异步调度更新，调度的回调函数为render阶段的入口函数
5. render阶段
6. commit 阶段：

###### 6、this.setState

1. 调用this.updater.enqueueSetState方法=>从创建update到调度update的流程。

#### Hooks:

> Concurrent Mode是React未来的发展方向，而Hooks是能够最大限度发挥Concurrent Mode潜力的Component构建方式。

###### Hooks的数据结构：

```text
const hook: Hook = {
  memoizedState: null,  //Hooks链表中保存的单一hook对应的数据。
  baseState: null,
  baseQueue: null,
  queue: null,
  next: null,
};
```

###### useState与useReducer

> 本质来说，useState只是预置了reducer的useReducer。

update时：找到对应的hook，根据update计算该hook的新state并返回。

调用时：创建update，将update加入queue.pending中，并开启调度

###### useEffect  （flushPassiveEffectsImpl）

- 调用该useEffect在上一次render时的销毁函数
- 调用该useEffect在本次render时的回调函数
- 如果存在同步任务，不需要等待下次事件循环的宏任务，提前执行他

###### useRef:[https://juejin.cn/post/7175174485534834749#heading-18](https://juejin.cn/post/7175174485534834749#heading-18)

- render阶段:   为含有ref属性的fiber添加Ref effectTag
- commit阶段:   为包含Ref effectTag的fiber执行对应操作

###### useMemo与useCallback

- mount:

- mountMemo   会将回调函数(nextCreate)的执行结果作为value保存
- mountCallback   会将回调函数作为value保存

- update时：这两个hook的唯一区别也是**是回调函数本身还是回调函数的执行结果作为value**。

### 四、Concurrent Mode:

> Concurrent 模式是一组 React 的新功能，可帮助应用保持响应，并根据用户的设备性能和网速进行适当的调整。

> 从源码层面讲，Concurrent Mode是一套可控的“多优先级更新架构”。

- 底层架构——Fiber架构：完成从递归遍历更新到循环遍历更新的跨越，让render阶段可中断；
- 架构驱动力——Scheduler：完成任务分片执行和中断恢复；
- 架构运行策略——lane模型 ：给不同任务事件添加优先级来定义任务的重要程度；

实现：

- **batchedUpdates**：合并处理更新
- **Suspense**:在组件请求数据时展示一个pending状态。请求成功后渲染数据。

本质上讲Suspense内的组件子树比组件树的其他部分拥有更低的优先级。

#### Scheduler的原理与实现

**时间切片原理**（本质是模拟实现[requestIdleCallback](https://developer.mozilla.org/zh-CN/docs/Web/API/Window/requestIdleCallback)）

浏览器一帧中可以用于执行JS的时机。

- 一个task(宏任务) --> 队列中全部job(微任务) --> requestAnimationFrame --> 浏览器重排/重绘 -- >requestIdleCallback
- requestIdleCallback是在“浏览器重排/重绘”后如果当前帧还有空余时间时被调用的。
- Scheduler的时间切片功能是通过task（宏任务）实现的。MessageChannel 比setTimeout 靠前，没S用M

在React的render阶段，开启Concurrent Mode时，每次遍历前，都会通过Scheduler提供的shouldYield方法判断是否需要中断遍历，使浏览器有时间渲染：

是否中断的依据，最重要的一点便是每个任务的剩余时间(Schdeduler 5ms)是否用完

**优先级调度** unstable\_runWithPriority

Scheduler内部存在5种优先级。

**优先级的意义**unstable\_scheduleCallback

以某个优先级注册回调函数。 不同优先级意味着不同时长的任务过期时间：

**不同优先级任务的排序： //todo 再细看**

1. timerQueue：保存未就绪任务 队列
2. taskQueue：保存已就绪任务 队列
3. 为了能再O(1)复杂度中找到两个队列中时间最早的任务，Scheduler使用小顶堆实现了优先级队列
4. 那么当shouldYield为true，以至于performUnitOfWork被中断后是如何重新启动？

1. 注册的回调函数执行后的xxxx
2. render阶段被调度时候，满足一定条件会将自己作为返回值

##### lane模型

React需要设计一套满足如下需要的优先级机制：

- 可以表示优先级的不同
- 可能同时存在几个同优先级的更新，所以还得能表示批的概念
- 方便进行优先级相关计算

**表示优先级的不同：**

lane模型借鉴了同样的概念，使用31位的二进制表示31条赛道，位数越小的赛道

优先级越高，某些相邻的赛道拥有相同优先级。

**表示批的概念：lanes**

- InputDiscreteLanes是“用户交互”触发更新会拥有的优先级范围。
- DefaultLanes是“请求数据返回后触发更新”拥有的优先级范围。
- TransitionLanes是Suspense、useTransition、useDeferredValue拥有的优先级范围。

**方便进行优先级相关计算：位运算**

### 五、总结部分：

1. **Fiber 架构的本质与设计目标**

Fiber 是 React 16+ 的**核心算法重写**，本质是**基于链表的增量式协调模型**。其核心目标并非单纯提升性能，而是重构架构以实现：

- **可中断的异步渲染**：将同步递归的调和过程拆解为可暂停/恢复的异步任务。
- **优先级调度**：高优先级任务（如用户输入）可打断低优先级任务（如数据更新）。
- **并发模式基础**：为 Suspense、useTransition 等特性提供底层支持。

2. **Fiber 节点的核心设计**

每个组件对应一个 **Fiber 节点**，构成**双向链表树结构**，包含以下关键信息：

- **组件类型**：函数组件、类组件或原生标签。
- **状态与副作用**：Hooks 状态（如 useState）、生命周期标记（如 useEffect）。
- **调度信息**：任务优先级（lane 模型）、到期时间（expirationTime）。
- **链表指针**：child（子节点）、sibling（兄弟节点）、return（父节点）。

3. **Fiber 协调流程（两阶段提交）**

**阶段 1：Reconciliation（协调/渲染阶段）**

- **可中断的增量计算**： React 将组件树遍历拆解为多个 **Fiber 工作单元**，通过循环（而非递归）逐个处理。

- 每次循环执行一个 Fiber 节点，生成子 Fiber 并连接成树。
- 通过 requestIdleCallback（或 Scheduler 包）在浏览器空闲时段执行，避免阻塞主线程。

- **对比策略**： 根据 key 和 type 复用节点，标记 Placement（新增）、Update（更新）、Deletion（删除）等副作用。

**阶段 2：Commit（提交阶段）**

- **不可中断的 DOM 更新**： 同步执行所有标记的副作用（如 DOM 操作、生命周期调用），确保 UI 一致性。
- **副作用分类**：

- **BeforeMutation**：getSnapshotBeforeUpdate。
- **Mutation**：DOM 插入/更新/删除。
- **Layout**：useLayoutEffect、componentDidMount/Update。

4. **优先级调度机制**

React 通过 **Lane 模型** 管理任务优先级（共 31 个优先级车道）：

- **事件优先级**：

```text
//优先级从高到低
ImmediatePriority（用户输入）
UserBlockingPriority（悬停、点击）
NormalPriority（数据请求）
LowPriority（分析日志）
IdlePriority（非必要任务）
```

- **调度策略**：

- 高优先级任务可抢占低优先级任务的执行权。
- 过期任务（如 Suspense 回退）会被强制同步执行。

1. **Fiber 架构的优势与局限性**

**优势**

- **流畅的用户体验**：异步渲染避免主线程阻塞，保障高优先级任务即时响应。
- **复杂场景优化**：支持大规模组件树的高效更新（如虚拟滚动、动画串联）。
- **未来特性基础**：为并发模式（Concurrent Mode）、离线渲染（SSR）提供底层支持。

**局限性**

- **学习成本高**：开发者需理解底层调度逻辑以优化性能。
- **内存开销**：Fiber 树的双向链表结构比传统虚拟 DOM 占用更多内存。

2. **与旧架构的关键差异**

| 特性 | Stack Reconciler（React 15-） | Fiber Reconciler（React 16+） |
| --- | --- | --- |
| **遍历方式** | 递归（不可中断） | 循环（可中断 + 恢复） |
| **任务调度** | 同步执行，阻塞主线程 | 异步分片，空闲时段执行 |
| **优先级控制** | 无 | 基于 Lane 模型的优先级抢占 |
| **数据结构** | 虚拟 DOM 树 | Fiber 链表树（含调度信息） |

相关文章：[https://zhuanlan.zhihu.com/p/386897467](https://zhuanlan.zhihu.com/p/386897467) —— React源码细读-UpdateQueue机制与Lane优先级模型

## 相关面试题：

##### 1、useReducer 比 redux 好在哪里？

- useContext 创建全局状态，不用一层一层的传递状态。

- useReducer 创建 reducer 根据不同的 dispatch 更新 state。

- 代码写到哪里状态就加到哪里，不用打断思路跳到 redux 里面去写。

- 全局状态分离，避免项目变大导致 Redux 状态树难以管理。
- redux: [https://juejin.cn/post/6940942549305524238#heading-2](https://juejin.cn/post/6940942549305524238#heading-2)

##### 2、useContext

useContext可以实现类似react-redux插件的功能，上层组件使用createContext创建一个context，并使用<MyContext.Provider>来传递context，下层组件使用useContext来接收context。

##### 2、usestate 闭包问题

[https://juejin.cn/post/6844904193044512782](https://juejin.cn/post/6844904193044512782)

**异步操作（如定时器、事件监听、Promise）持有了旧渲染周期的作用域引用，导致访问到了过期的状态值**。

- 常用的hook都有哪些?

- 用hook都遇到过哪些坑?  [https://juejin.cn/post/6844904157829136398](https://juejin.cn/post/6844904157829136398)

- 每次渲染都是独立闭包的坑  (xx)=>xx  setState
- useMemo是缓存的值，useCallback是缓存的函数，
- 在项目中我们需要在组件卸载时清除定时器、监听等，使用useEffect返回一个函数，这个函数会在组件卸载时调用完成componentWillUnmout的功能

- 了解useReducer吗

- **useReducer比useState**最大的优势就是增加了代码的复用性,可读性,但必须时,type有多种情况的时候,才会发挥否则,不如不用。

##### 3、react 使用组件优化：

- 组件卸载前进行清理操作
- React.memo想要复用最后一次渲染结果，就返回true，不想复用就返回false
- 组件懒加载  以减少 bundle 文件大小, 加快组件呈递速度.
- 使用 Fragment 避免额外标记
- 不要使用内联函数定义

- 在使用内联函数后, render 方法每次运行时都会创建该函数的新实例, 导致 React 在进行 Virtual DOM 比对时, 新旧函数比对不相等，导致 React 总是为元素绑定新的函数实例, 而旧的函数实例又要交给垃圾回收器处理.

- 避免使用内联样式属性   内联会被编译为 JavaScript 代码
- 优化条件渲染 减少组件挂载和卸载次数
- 为组件创建错误边界

##### 4、函数组件怎么实现 shouldComponentUpdate？

React.memo

##### 5、redux 和 mobx

[https://www.jianshu.com/p/64ac24f57c98](https://www.jianshu.com/p/64ac24f57c98)

mobx:透明函数响应式编程的状态管理库   面向对象

1、成本少 2、编程2、模版代码少：

但：1、过于自由、2、可拓展，可维护性不如redux

redux:函数式思想

1、单一store，plan object保存数据，

2、手动处理变化后的操作、使用不可变状态，意味着状态只读，

2、使用纯函数修改，返回的是一个新的状态

##### 6、class组件和函数组件的区别

区别：1、有无组件实例、2、有无生命周期 3、函数组件是一个纯函数，执行完即销毁，无法存储 state

class 问题：

- 大型组件很难拆分和重构，变得难以测试
- 相同业务逻辑分散到各个方法中，可能会变得混乱
- 复用逻辑可能变得复杂

##### 7、useState 为什么不能放到条件语句里面？

update 阶段，每次调用 useState，链表就会执行 next 向后移动一步。如果将 useState 写在条件判断中，假设条件判断不成立，没有执行里面的 useState 方法，会导致接下来所有的 useState 的取值出现偏移，从而导致异常发生。

##### 8、React事件机制

React并不是将click事件绑定到了div的真实DOM上，而是通过事件代理在document处监听了所有的事件，当事件发生并且冒泡到document处的时候，React将事件内容封装并交由真正的处理函数运行。这样的方式不仅仅减少了内存的消耗，还能在组件挂在销毁时统一订阅和移除事件。同时也赋予了跨浏览器开发的能力

##### 9、React 组件中怎么做事件代理？它的原理是什么？

React基于Virtual DOM实现了一个SyntheticEvent层（合成事件层），定义的事件处理器会接收到一个合成事件对象的实例，它符合W3C标准，且与原生的浏览器事件拥有同样的接口，支持冒泡机制，所有的事件都自动绑定在最外层上。

在React底层，主要对合成事件做了两件事：

事件委派：React会把所有的事件绑定到结构的最外层，使用统一的事件监听器，这个事件监听器上维持了一个映射来保存所有组件内部事件监听和处理函数。

自动绑定：React组件中，每个方法的上下文都会指向该组件的实例，即自动绑定this为当前组件。

##### 10、useEffect和useLayoutEffect的区别

useEffect 在 React 的渲染过程中是被异步调用的，而 useLayoutEffect 会在所有的 DOM 变更之后同步调用，主要用于处理 DOM 操作、调整样式、避免页面闪烁等问题。也正因为是同步处理，所以需要避免在 useLayoutEffect 做计算量较大的耗时任务从而造成阻塞。

useEffect是按照顺序执行代码的，改变屏幕像素之后执行（先渲染，后改变DOM），当改变屏幕内容时可能会产生闪烁；useLayoutEffect是改变屏幕像素之前就执行了（会推迟页面显示的事件，先改变DOM后渲染），不会产生闪烁。

##### 11、React-Router的实现原理是什么?

- 基于hash的路由:通过监听hashchange事件,感知hash的变化

- 改变hash可以直接通过location.hash=xxx

- 基于H5history路由:

- 改变url可以通过history.pushState和resplaceState等,会将URL压入堆栈,同时能够应用history.go()等API
- 监听url的变化可以通过自定义事件触发实现

##### 12、为啥React 要是使用JSX

JSX是一个JavaScript的语法扩展,结构类似XML。JSX主要用于声明React元素,但React中并不强制使

用JSX。即使使用了JSX,也会在构建过程中,通过Babel插件编译为React.createElement。所以JSX更像

是React.createElement的一种语法糖。

##### 13、Suspense 的作用

Suspense 本质是组件 render 时抛出 Promise，React 捕获后展示 fallback。

Suspense 的作用：

- 组件未准备好时展示 fallback。
- 常用于 React.lazy 代码分割。
- 数据请求 Suspense 在生产中通常结合框架或数据库使用，例如 Next.js、Relay、React Query 的 suspense 模式。

```tsx
import { Suspense, lazy } from 'react';
const UserPanel = lazy(() => import('./UserPanel'));
export function App() {
  return (
    <Suspense fallback={<div>loading...</div>}>
      <UserPanel />
    </Suspense>
  );
}
```

##### 14、React 受控组件

受控组件（Controlled Component） 是指表单元素（如 `<input>`、`<textarea>`、`<select>` 等）的值由 React 的状态（state）控制，而不是由 DOM 自身管理。换句话说，表单元素的值通过 value 属性绑定到 React 的状态，并通过 onChange 事件处理函数来更新状态。

优点：

1. 完全控制表单数据：React 状态是表单数据的唯一来源，可以轻松地对数据进行验证、格式化或处理。
2. 实时响应输入：可以在用户输入时实时更新 UI 或执行其他操作（如搜索建议）。
3. 易于集成：与其他 React 状态和逻辑无缝集成。
