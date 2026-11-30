---
title: "React 核心原理"
description: "从 Fiber、调度与协调理解 React 的内部实现。"
category: "frameworks"
order: 5
---

## 1、Hooks的原理  （链表存储）

### 1、链表存储 React 每个 Fiber 节点上挂了一个单向链表，把组件内所有 Hook 串起来。

Fiber Node

└── memoizedState (第一个 Hook 节点)

├── queue (update 队列)

├── next → Hook 2

│           ├── queue

│           └── next → Hook 3

│                       ├── queue

│                       └── next → null

### 2 、useState 的工作流程（三次渲染串起来讲）：

##### 首次渲染 Mount

useState(initialValue)

→ 创建 Hook 对象 { memoizedState: initialValue, queue: [], next: null }

→ 挂到 Fiber.memoizedState 链表上

→ 返回 [initialValue, dispatch]

##### 用户调用 dispatch(newValue)

→ 创建 Update 对象 { action: newValue, next: null }

→ 加入 Hook.queue 链表

→ 触发调度（scheduleUpdateOnFiber）

##### 更新渲染 Update

useState(initialValue)  ← 注意：此时 initialValue 被忽略

→ 遍历 Hook.queue，依次执行所有 update action

→ 计算出新的 memoizedState

→ 返回 [newState, dispatch]

关键点是：首次渲染走 mount 逻辑（创建 Hook 对象），后续渲染走 update 逻辑（从 Hook 对象读已有状态）。

### 3、useEffect 的工作流程：

##### 首次渲染/更新渲染

useEffect(fn, deps)

→ 创建 Effect 对象 { create: fn, deps: deps, destroy: undefined }

→ 挂到 Hook 链上

→ 比对 deps：用 Object.is() 逐个比较

├── deps 变化 → 标记 effect 需要执行

└── no deps 变化 → 跳过

##### Commit 阶段（DOM 更新后）

→ 先执行需要清理的 effect 的 destroy()（如果有旧 effect）

→ 再执行新 effect 的 create()，把返回值存为 destroy

关键点：effect 的回调是在 DOM 更新之后异步执行的（除非用 useLayoutEffect），不会阻塞浏览器渲染。

![React 核心原理笔记配图](/images/notes/54ee82404c88e910db46.png)

### 4、为什么 Hooks 不能放在条件/循环里？

根本原因：链表 + 顺序依赖

React 识别 Hook 的方式是 按调用顺序匹配。第二次渲染时，React 从 Fiber 的 memoizedState 链表头开始，依次遍历，期望每一个 Hook 节点和上一次渲染时的位置一一对应。

一句话总结

▎ React 用单向链表存储 Hook 状态，通过"调用顺序"而非"名称"来匹配 Hook 和它的持久化数据。条件语句改变了调用顺序，链表的对应关系就全乱了。

---

## 2、Fiber 架构

回答结构：问题 → 解决方案 → 工作机制 → 核心价值

---

#### 1、旧架构（Stack Reconciler）的问题

React 15 及之前的协调器是递归的、同步的、不可中断的：

递归遍历整棵 Virtual DOM 树 → 一旦开始就必须走完 → 不可中断

---

#### 2、Fiber 是什么？

三个层次理解 Fiber：

1. 作为数据结构：Fiber 是一个 JavaScript 对象，代表一个"工作单元"。每个 React 元素都有对应的 Fiber 节点，节点之间通过 child、sibling、return 三个指针形成链表树（而非递归树），这样就可以随时中断、恢复。
2. 作为架构：Fiber 把协调过程切成可中断的增量小任务，通过调度器（Scheduler）分配时间片，实现"时间切片"。
3. 作为工作单位：Fiber 节点上挂了一个 tag 字段来标识这个工作单元的类型（FunctionComponent、ClassComponent、HostComponent 等），React 根据这个来决定如何处理这个节点。

Fiber Node 核心字段（精简版）：

```javascript
{
tag,              // 节点类型：FunctionComponent / ClassComponent / HostComponent
type,             // 组件函数 / 类 / HTML 标签名 'div'
key,              // diff 复用标识
// 链表树结构（核心！比递归树更灵活）
child,            // 第一个子节点
sibling,          // 下一个兄弟节点
return,           // 父节点

// 状态
memoizedState,    // Hook 链表头
memoizedProps,    // 上次渲染的 props
pendingProps,     // 本次渲染的 props

// 副作用
flags,            // 标记：Update / Deletion / Placement / 等
nextEffect,       // 副作用链表（commit 阶段遍历用）

// 调度
lanes,            // 优先级

// 双缓冲
alternate,        // 指向另一棵树（current ↔ workInProgress）

}
```

---

#### 3、两阶段设计（Render + Commit）

这是 Fiber 架构最核心的设计思想，也是面试中最能体现理解的回答：

![React 核心原理笔记配图](/images/notes/1b4fe10af172d7ae4d58.png)

为什么分成两阶段？

Render 阶段不操作真实 DOM，纯粹在内存中计算，所以可以随时中断和恢复。Commit 阶段操作真实 DOM，必须一气呵成，确保 UI 一致性。

---

#### 4、调度器（Scheduler）与时间切片

React 18 的调度器基于浏览器的 MessageChannel（非 requestIdleCallback，因为后者在页面不可见时有 50ms 的硬间隔限制）：

工作循环：

while (还有工作要做 && 没超时) {

处理下一个 Fiber 节点

每 5ms（默认时间片）检查一次：剩余时间 < 1ms？

├── 是 → yield 控制权给浏览器（渲染、处理用户输入）

└── 否 → 继续处理下一个 Fiber

}

等浏览器空闲时，通过 MessageChannel 回调再次启动循环

##### 优先级模型（Lanes）：

不同更新有不同的优先级：

| 场景 | 优先级 |
| --- | --- |
| 用户输入（click, input） | 最高（同步） |
| 动画 | 高 |
| 普通 setState | 默认 |
| Suspense / useTransition | 低（可被中断 |
| useEffect / 数据请求回调 | 最低 |

高优先级更新可以打断正在进行中的低优先级渲染，这是并发模式（Concurrent Mode / React 18 Concurrent Features）的基础。

#### 5、双缓冲（Double Buffering）

两个 Fiber Tree 交替工作：

current Tree          ←→          workInProgress Tree

(屏幕上显示的 UI)                   (正在内存中构建的下一帧)

每次更新：

1. 基于 current 创建 workInProgress（复用已有 Fiber 节点）

2. 在 workInProgress 上完成所有 Render 阶段工作

3. Commit 阶段完成后，指针交换：

root.current = finishedWork

旧的 current 变成下一次的 workInProgress

这种设计带来的好处：

- 渲染过程中出现的错误不会影响当前屏幕上的 UI（workInProgress 出问题可以直接丢弃）
- 可以做到"离屏渲染"——在内存中准备好下一帧再一次性替换
