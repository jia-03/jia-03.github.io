---
title: "Vue"
description: "Vue 的响应式原理、组件通信和常见面试问题。"
category: "frameworks"
order: 3
---

## 一、API

### 1、Vue.mixin 的使用场景和原理  .vue Use . extend

> Vue.extend和Vue.component是为了创建构造器和组件; mixins和extends是为了拓展组件; install是开发插件; 总的顺序关系: Vue.extend>Vue.component>extends>mixins

**Vue.mixin**

> 我们经常会遇到在不同的组件中经常会需要用到一些相同或者相似的代码，这些代码的功能相对独立，可以通过 Vue 的 mixin 功能抽离公共的业务逻辑，原理类似“对象的继承”，当组件初始化时会调用 mergeOptions 方法进行合并，采用策略模式针对不同的属性进行合并。当组件和混入对象含有同名选项时，这些选项将以恰当的方式进行“合并”

> **Vue Use**

> Vue.use() 方法至少传入一个参数，该参数类型必须是 Object 或 Function，如果是 Object 那么这个 Object 需要定义一个 install 方法，如果是 Function 那么这个函数就被当做 install 方法。在 Vue.use() 执行时 install 会默认执行，当 install 执行时第一个参数就是 Vue，其他参数是 Vue.use() 执行时传入的其他参数

> *Vue.use()**的注册本质上就是执行了一个 install 方法，install 里的内容由开发者自己定义，通俗讲就是一个钩子可能更贴近语义化而已。*

> **vue extend**

> propsData构造器

> VUe.extend总体来说其实就是创建一个类来继承了父级，顶级一定是Vue.这个类就表示一个组件，我们可以通过new的方式来创建。学习了extend我们就很容易的实现一个编程式组件。

---

### 2、插槽, 作用域插槽

**插槽**

是一个空壳子，因为它显示与隐藏以及最后用什么样的html模板显示由父组件控制。

lot写在组件template的哪块，父组件传过来的模板将来就显示在哪块。这样就使组件可复用性更高，更加灵活。我们可以随时通过父组件给子组件加一些需要的东西。

**作用域插槽**

作用域插槽其实就是带数据的插槽。

原来父组件可以通过绑定数据传递给子组件。作用域插槽就可以通过子组件绑定数据传递给父组件。

```javascript
<current-user>
  <template v-slot:default="slotProps">
    {{ slotProps.user.firstName }}
  </template>
</current-user>
```

---

### 3、Vue 组件 data 为什么必须是个函数？

> 对象为引用类型,每次实例化组件调用data函数，返回一个新对象，使其组件拥有独立的对象数据，若不是函数共用一个对象，不具有独立性

---

### 4、Vue.set 方法是如何实现的以及 Vue 为什么需要虚拟 DOM

vm.$set 的实现原理是：

- 如果目标是数组，直接使用数组的 splice 方法触发响应式；
- 如果目标是对象，会先判读属性是否存在、对象是否是响应式，最终如果要对属性进行响应式处理，则是通过调用 defineReactive 方法进行响应式处理（ defineReactive 方法就是 Vue 在初始化对象时，给对象属性采用 Object.defineProperty 动态添加 getter 和 setter 的功能所调用的方法）

---

### 5、请说明 Vue 中 key 的作用和原理，谈谈你对它的理解

> key 是为 Vue 中 vnode 的唯一标记，通过这个 key，我们的 diff 操作可以更准确、更快速

> **更准确**：因为带 key 就不是就地复用了，在 sameNode 函数 a.key === b.key 对比中可以避免就地复用的情况。所以会更加准确。

> **更快速**：利用 key 的唯一性生成 map 对象来获取对应节点，比遍历方式更快

---

### 6、Vue 的组件渲染流程以及函数组件的优势及原理

优点 1.由于函数式组件不需要实例化，无状态，没有生命周期，所以渲染性能要好于普通组件 2.函数式组件结构比较简单，代码结构更清晰

---

**7、Vue中的name除了搭配Keep-alive之外,还有哪有用到.**

> 1、项⽬使⽤ keep-alive 时，可搭配组件 name 进⾏缓存过滤

> 2、 DOM 做递归组件时需要调⽤⾃身 name

> 3、vue-devtools 调试⼯具⾥显示的组⻅名称是由vue中组件name决定的

**8、keep-alive 平时在哪里使用？原理是？**

keep-alive 是 Vue 内置的一个组件，可以实现组件缓存，当组件切换时不会对当前组件进行卸载。

- 常用的两个属性 include/exclude，允许组件有条件的进行缓存。
- 两个生命周期 activated/deactivated，用来得知当前组件是否处于活跃状态。
- keep-alive 的中还运用了 LRU(最近最少使用) 算法，选择最近最久未使用的组件予以淘汰。

**原理**

1. 获取KA包裹着的第一个组件对象与组件名字
2. 根据设定好的黑白名单.匹配决定是否缓存,如缓存 =>3
3. 根据组件ID和tag生成缓存Key.并查找缓存对象是否已缓存改组件实例.如有.取出缓存,并更新该Key再this.keys的位置(LRU),,否则=>4
4. 在存贮对象(this.cache)中存贮该值,并保存Key值.之后检查缓存实例数量是否超过MAX,过了就根据LRU,替换最久未使用实例
5. 再次渲染执行缓存和对应钩子

---

### 9、Vue-Router 有几种钩子函数，具体是什么及执行流程是怎样

> 路由钩子的执行流程, 钩子函数种类有:全局守卫、路由守卫、组件守卫

> **完整的导航解析流程:**

1. 导航被触发。
2. 在失活的组件里调用 beforeRouteLeave 守卫。
3. 调用全局的 beforeEach 守卫。
4. 在重用的组件里调用 beforeRouteUpdate 守卫 (2.2+)。
5. 在路由配置里调用 beforeEnter。
6. 解析异步路由组件。
7. 在被激活的组件里调用 beforeRouteEnter。
8. 调用全局的 beforeResolve 守卫 (2.5+)。
9. 导航被确认。
10. 调用全局的 afterEach 钩子。
11. 触发 DOM 更新。
12. 调用 beforeRouteEnter 守卫中传给 next 的回调函数，创建好的组件实例会作为回调函数的参数传入。

---

### 10、谈一下你对 vuex 的个人理解

vuex 是专门为 vue 提供的全局状态管理系统，用于多个组件中数据共享、数据缓存等。（无法持久化、内部核心原理是通过创造一个全局实例 new Vue）

- State：定义了应用状态的数据结构，可以在这里设置默认的初始状态。
- Getter：允许组件从 Store 中获取数据，mapGetters 辅助函数仅仅是将 store 中的 getter 映射到局部计算属性。
- Mutation：是唯一更改 store 中状态的方法，且必须是同步函数。
- Action：用于提交 mutation，而不是直接变更状态，可以包含任意异步操作。
- Module：允许将单一的 Store 拆分为多个 store 且同时保存在单一的状态树中。

---

### 11、Vue 中使用了哪些设计模式？

1. 工厂模式 - 传入参数即可创建实例
2. 虚拟 DOM 根据参数的不同返回基础标签的 Vnode 和组件 Vnode
3. 单例模式 - 整个程序有且仅有一个实例
4. vuex 和 vue-router 的插件注册方法 install 判断如果系统存在实例就直接返回掉
5. 发布-订阅模式 (vue 事件机制)
6. 观察者模式 (响应式数据原理)
7. 装饰模式: (@装饰器的用法)
8. 策略模式 策略模式指对象有某个行为,但是在不同的场景中,该行为有不同的实现方案-比如选项的合并策略

---

### 13、Vue 组件更新流程？

加载渲染过程

> 父 beforeCreate->父 created->父 beforeMount->子 beforeCreate->子 created->子 beforeMount->子 mounted->父 mounted

子组件更新过程

> 父 beforeUpdate->子 beforeUpdate->子 updated->父 updated

父组件更新过程

> 父 beforeUpdate->父 updated

销毁过程

> 父 beforeDestroy->子 beforeDestroy->子 destroyed->父 destroyed

---

### 14、Vue 组件间传值的方式及之间区别

**props / $emit****适用 父子组件通信**

> 这种方法是 Vue 组件的基础，相信大部分同学耳闻能详，所以此处就不举例展开介绍。

**ref****与****$parent / $children****适用 父子组件通信**

- ref：如果在普通的 DOM 元素上使用，引用指向的就是 DOM 元素；如果用在子组件上，引用就指向组件实例
- $parent / $children：访问父 / 子实例

**EventBus （$emit / $on）****适用于 父子、隔代、兄弟组件通信**

**$attrs****/****$listeners****适用于 隔代组件通信**

- $attrs：包含了父作用域中不被 prop 所识别 (且获取) 的特性绑定 ( class 和 style 除外 )。当一个组件没有声明任何 prop 时，这里会包含所有父作用域的绑定 ( class 和 style 除外 )，并且可以通过 v-bind="$attrs" 传入内部组件。通常配合 inheritAttrs 选项一起使用。
- $listeners：包含了父作用域中的 (不含 .native 修饰器的) v-on 事件监听器。它可以通过 v-on="$listeners" 传入内部组件

**provide / inject** **适用于 隔代组件通信**

> 祖先组件中通过 provider 来提供变量，然后在子孙组件中通过 inject 来注入变量。 provide / inject API 主要解决了跨级组件间的通信问题，不过它的使用场景，主要是子组件获取上级组件的状态，跨级组件间建立了一种主动提供与依赖注入的关系。

**Vuex 适用于 父子、隔代、兄弟组件通信**



---

### 15、v-if 和 v-for 哪个优先级更高？

v-for

---

### 16、v-model的实现原理

model 只是语法糖而已     v-model 在内部为不同的输入元素使用不同的 property 并抛出不同的事件：

- text 和 textarea 元素使用 value property 和 input 事件；
- checkbox 和 radio 使用 checked property 和 change 事件；
- select 字段将 value 作为 prop 并将 change 作为事件。

---

### 17、Vue 事件修饰将有哪些？

**事件修饰符**

- .stop 阻止事件继续传播
- .prevent 阻止标签默认行为
- .capture 使用事件捕获模式,即元素自身触发的事件先在此处处理，然后才交由内部元素进行处理
- .self 只当在 event.target 是当前元素自身时触发处理函数
- .once 事件将只会触发一次

**键盘修饰符**

- .lazy 通过这个修饰符，转变为在 change 事件再同步
- .number 自动将用户的输入值转化为数值类型
- .trim 自动过滤用户输入的首尾空格

---

### 18、生命周期钩子如何实现?

Vue 的生命周期钩子核心实现是利用发布订阅模式先把用户传入的的生命周期钩子订阅好（内部采用数组的方式存储）然后在创建组件实例的过程中会一次执行对应的钩子方法（发布）  **callHook**

---

### 19、如何理解自定义指令？

指令本质上是装饰器，是 vue 对 HTML 元素的扩展，给 HTML 元素增加自定义功能。vue 编译 DOM 时，会找到指令对象，执行指令的相关方法。

自定义指令有五个生命周期（也叫钩子函数），分别是 bind、inserted、update、componentUpdated、unbind

Vue3有变化

> > **原理**

> > 1.在生成 ast 语法树时，遇到指令会给当前元素添加 directives 属性

> > 2.通过 genDirectives 生成指令代码

> > 3.在 patch 前将指令的钩子提取到 cbs 中,在 patch 过程中调用对应的钩子

> > 4.当执行指令对应钩子函数时，调用对应指令定义的方法

---

### 20、Vue-Router 的三种模式的区别？

- hash: 使用 URL hash 值来作路由。支持所有浏览器，包括不支持 HTML5 History Api 的浏览器；window.addEventListener("hashchange", funcRef, false);
- history : 依赖 HTML5 History API 和服务器配置。pushState() 和 replaceState() 方法。
- abstract : 支持所有 JavaScript 运行环境，如 Node.js 服务器端。如果发现没有浏览器的 API，路由会自动强制进入这个模式.

---

### 21、Vue 中的性能优化有哪些？

- 对象层级不要过深，否则性能就会差
- 不需要响应式的数据不要放到 data 中（可以用 Object.freeze() 冻结数据）
- v-if 和 v-show 区分使用场景
- computed 和 watch 区分使用场景
- v-for 遍历必须加 key，key 最好是 id 值，且避免同时使用 v-if
- 大数据列表和表格性能优化-虚拟列表/虚拟表格
- 防止内部泄漏，组件销毁后把全局变量和事件销毁
- 图片懒加载
- 路由懒加载

---

## 二、原理

[https://vue-js.com/learn-vue/start/#\_1-%E5%89%8D%E8%A8%80](https://vue-js.com/learn-vue/start/#_1-%E5%89%8D%E8%A8%80)

### 1、请说一下 Vue 2 及 Vue 3 响应式数据的理解

> 整体思路是数据劫持+观察者模式

对象内部通过 defineReactive 方法，使用 Object.defineProperty 将属性进行劫持（只会劫持已经存在的属性），数组则是通过重写数组方法来实现。当页面使用对应属性时，每个属性都拥有自己的 dep 属性，存放他所依赖的 watcher（依赖收集），当属性变化后会通知自己对应的 watcher 去更新(派发更新)。

Object.defineProperty()的作用就是直接在一个对象上定义一个新属性，或者修改一个已经存在的属性

vue3:改用 Proxy 替代 Object.defineProperty。

---

### 2、Vue 中如何进行依赖收集&派发更新？

![Vue笔记配图](/images/notes/3cffdbccce83147d5125.png)

- 首先，我们可以看出针对所谓响应式最基础的核心还是我们入门记得理解Object.defineProperty,Vue依靠它实现了数据变成响应式对象。依次为基础我们才能再通过数据劫持和发布订阅者去真正实现数据的响应式。
- 其次，就是Vue通过observe与defineReactive的功能进行遍历循环去实现将数据都使用Object.defineProperty变成响应式。注意的是，在defineReactive过程中的我们就将Dep实例化，并且将depend和notify分别放在了setter和getter中。以实现数据的劫持
- 而后就是Dep和Watcher上演观察订阅模式的实践了。具体就是，

1. 我们在getter中去获取dep中的target并通过depen方法存起来，而这个target其实就是来自与Watcher在出事数据中就赋予的，也可以说在这个过程中，把当前的watcher订阅到这个数据持有的dep的subs中，这个⽬的是为后续数据变化时候能通知到哪些subs准备。
2. 我们在setter中会走Dep的notify,此时我们就会遍历所有的subs然后执行watcher中的update的过程，继而更新数据和视图，完成整个流程的过程，当然在notify过程中Vue做的各种优化和操作，又是一个大内容暂不讨论，

---

**Observer  给非Vnode对象类型数据添加一个Observe**

方法:  walk  循环 调用  defineReactive

defineReactive ：作用定义⼀个响应式对象，给对象动态添加 getter 和 setter.

```javascript
//定义响应式
    definReactive(obj,key,value){
        let that = this
        let dep = new Dep() //每个变化的数据，都会对应一个数组，这个数组是存放所有更新的操作
        Object.defineProperty(obj,key,{
            enumerable:true,
            configurable:true,
            get(){
                Dep.target && dep.addSub(Dep.target)
                return value;
            },
            set(newValue){ //当给data属性中设置值。更改获取属性的值
                if(newValue!=value){
                    //这里的this不是实例
                    that.observer(newValue) //如果是对象继续劫持
                    value=newValue
                    dep.notify() //通知所有人 数据更新了
                }
            },
        })
    }
```

Object.defineProperty给数据添加了getter和setter，⽬的就是为了在我们访问数据以及写数据的时候能⾃动执⾏⼀些逻辑，究其核心就是使用defineReactive这个方法进行处理，

set 会持续递归劫持,生成observer 实例

同时也将dep的添加depend  subs方法存放在了get 中，将dep的notify方法放在set中。

##### Dep

Dep是⼀个Class，它定义了⼀些属性和⽅法，

这⾥需要特别注意的是它有⼀个静态属性target ， 这是⼀个全局唯⼀Watcher ，这是⼀个⾮常巧妙的设计，因为在同⼀时间只能有⼀个全局的Watcher 被计算，

另外它的⾃⾝属性subs也是Watcher的数组。Dep实际上就是对Watcher的⼀种管理，Dep脱离Watcher单独存在是没有意义的，为了完整地讲清楚依赖收集过程，我们有必要看⼀下Watcher的⼀些内容

##### watcher

get  :Dep.target=this

update:  更新

依赖收集

派发更新



---

### 3、nextTick 在哪里使用？原理是？

> nextTick 中的回调是在下次 DOM 更新循环结束之后执行的延迟回调。在修改数据之后立即使用这个方法，获取更新后的 DOM。主要思路就是采用微任务优先的方式调用异步方法去执行 nextTick 包装的方法

![Vue笔记配图](/images/notes/fa2fa8abf145dadcef0b.png)

---

### 4、Vue2 及 Vue3 中 diff 算法原理

Vue.js 中 Virtual DOM 是借鉴了一个开源库  [snabbdom](https://github.com/snabbdom/snabbdom) 的实现，

Vue 3 diff 算法的主要优势是设计了 Block 的概念，在编译阶段对静态模板分析，生成 Block tree，收集动态更新的节点，然后在 patch 阶段就可以只比对 Block tree 中的节点，达到提升 diff 性能的目的，而核心 diff 算法，也就是去头尾的最长递增子序列算法和双端比较算法就性能而言差别并不大。

**createPatchFunction**

- 没有旧节点  直接创建createElm
- 新旧节点一样 (sameVnode ) patchVnode
- 新旧不一样   删除旧的,创建新的

**patchVnode**

- 文本节点   直接赋值
- 存在子节点

- 只有新节点,直接创建
- 只有旧节点  删除旧节点(dom)
- 都有  updateChildren

**updateChildren**

>  while 循环

> 新节点的两个索引：newStartIdx ， newEndIdx

> 旧节点的两个索引：oldStartIdx，oldEndIdx

- 处理新旧子节点

- 旧头 == 新头  sameVnode(oldStartVnode, newStartVnode) NS++ OS++
- 旧尾 == 新尾  sameVnode(oldEndVnode, newEndVnode) NE-- OE--
- 旧头 == 新尾   移动,. insertBefore  OS放再OE后面   NE-- OS++
- 旧尾 == 新头  移动   insertBefore  OE放再OS前面     NS++ OE--
- 单个遍历查找  拿新子节点的子项，直接去 旧子节点数组中遍历，找一样的节点出来

- 1、生成旧子节点数组以 vnode.key 为key 的 map 表
- 2、拿到新子节点数组中 一个子项，判断它的key是否在上面的map 中
- 3、不存在，则新建DOM
- 4、存在，继续判断是否 sameVnode

- 处理剩下节点

- 新节点先完  批量删旧节点
- 旧节点先完,批量创建添加

- EI改变,添加最后改变前
- 未改变.添加至末尾

[https://juejin.cn/post/6844903961837699079](https://juejin.cn/post/6844903961837699079)

---

### 5、如何理解 Vue 中模板编译原理

Vue 的编译过程就是将 template 转化为 render 函数的过程 分为以下三步 **compileToFunctions**

- 经由$mount作为编译入口
- 判断是否传入了 render 函数，没有的话，是否传入了 template ，没有的话，则获取 el 节点的 outerHTML 作为 template
- 解析（parse）；解析器将模板解析为抽象语树 AST，只有将模板解析成 AST 后，才能基于它做优化或者生成代码 字符串。
- 优化（optimize）：优化抽象语法树，检测子节点中是否是纯静态节点， 对 AST 进行静态节点标记，主要用来做虚拟DOM的渲染优化
- 生成 （ generate）通过 generate 将 AST 抽象语法树转换为 render 函数的 js 字符串
- 将 render 函数 通过 createFunction 函数 转换为 一个可以执行的函数
- 将 最后的 render 函数 挂载到 option 中

---

### 6、computed 和 watch 区别

[**https://juejin.cn/post/6844903926819454983#heading-7**](https://juejin.cn/post/6844903926819454983#heading-7)

**watch****总结：**

是为需要观察的数建并收集user-watcher，当数据改变时通知到user-watcher将新值和旧值传递给用户自己定义的回调函数。最后分析了定义watch时会被使用到的三个参数：sync、immediate、deep它们的实现原理。简单说明它们的实现原理就是：sync是不将watcher加入到nextTick队列而同步的更新、immediate是立即以得到的值执行一次回调函数、deep是递归的对它的子值进行依赖收集。

**为什么计算属性有缓存功能？**

因为当计算属性经过计算后，内部的标志位会表明已经计算过了，再次访问时会直接读取计算后的值；为什么计算属性内的响应式数据发生变更后，计算属性会重新计算？因为内部的响应式数据会收集computed-watcher，变更后通知计算属性要进行计算，也会通知页面重新渲染，渲染时会读取到重新计算后的值。

computed本身是通过代理的方式代理到组件实例上的，所以读取计算属性的时候，执行的是一个内部的getter，而不是用户定义的方法。

computed内部实现了一个惰性的watcher，在实例化的时候不会去求值，其内部通过dirty属性标记计算属性是否需要重新求值。当computed依赖的任一状态（不一定是return中的）发生变化，都会通知这个惰性watcher，让它把dirty属性设置为true。所以，当再次读取这个计算属性的时候，就会重新去求值。

当模板中的某个值需要通过一个或多个数据计算得到时，就可以使用计算属性，还有计算属性的函数不接受参数；监听属性主要是监听某个值发生变化后，对新值去进行逻辑处理。

---

### 7、既然 Vue 通过数据劫持可以精准探测数据变化，为什么还需要虚拟 DOM 进行 diff 检测差异

现代前端框架有两种方式侦测变化，一种是**pull**，一种是**push**

**pull:react angular脏检查**

React是如何侦测到变化的,我们通常会用setStateAPI显式更新

**push:**

当Vue程序初始化的时候就会对数据data进行依赖的收集，一但数据发生变化,响应式系统就会立刻得知。

但我们的绑定细粒度过高就会产生大量的Watcher，这会带来内存以及依赖追踪的开销，而细粒度过低会无法精准侦测变化,因此Vue的设计是选择中等细粒度的方案,在组件级别进行push侦测的方式,也就是那套响应式系统,通常我们会第一时间侦测到发生变化的组件,然后在组件内部进行Virtual Dom Diff获取更加具体的差异，而Virtual Dom Diff则是pull操作，Vue是push+pull结合的方式进行变化侦测的。

---

## 三、Vue3.0

##### 1、源码优化 (让代码更易于开发和维护)

1. 更好的代码管理方式：monorepo

1. monorepo 把这些模块拆分到不同的 package 中，每个 package 有各自的 API、类型定义和测试。这样使得模块拆分更细化，职责划分更明确，模块之间的依赖关系也更加明确，开发人员也更容易阅读、理解和更改所有模块源码，提高代码的可维护性

2. TypeScript 使用

> Flow => TS

##### 2、性能优化

1. 源码体积优化

- 移出不常用API（比如 filter、inline-template 等）；
- Tree-shaking

- tree-shaking 依赖 ES2015 模块语法的静态结构（即 import 和 export），通过编译阶段的静态分析，找到没有引入的模块并打上标记。 利用 tree-shaking 技术，如果你在项目中没有引入 Transition、KeepAlive 等组件，那么它们对应的代码就不会打包，这样也就间接达到了减少项目引入的 Vue.js 包体积的目的。

2. 数据劫持优化

> defineProperty => Proxy

- 可以监听动态新增的属性
- 可以监听删除的属性
- 可以监听数组的索引和length属性

3. 编译优化

> 它通过编译阶段对静态模板的分析，编译生成了 **Block tree**。Block tree 是一个将模版基于动态节点指令切割的嵌套区块，每个区块内部的节点结构是固定的，而且每个区块只需要以一个 Array 来追踪自身包含的动态节点。借助 Block tree，Vue.js 将 vnode 更新性能由与模版整体大小相关提升为与动态内容的数量相关，这是一个非常大的性能突破。

> Vue.js 3.0 在编译阶段还包含了对 Slot 的编译优化、事件侦听函数的缓存优化，

diff:Vue 3 diff 算法的主要优势是设计了 Block 的概念，在编译阶段对静态模板分析，生成 Block tree，收集动态更新的节点，然后在 patch 阶段就可以只比对 Block tree 中的节点，达到提升 diff 性能的目的，而核心 diff 算法，也就是去头尾的最长递增子序列算法和双端比较算法就性能而言差别并不大。

##### 2、语法 API 优化：Composition API

> 1. 优化逻辑组织

> 2. 优化逻辑复用

引用:

[https://juejin.cn/post/6961222829979697165#heading-16](https://juejin.cn/post/6961222829979697165#heading-16)

[https://juejin.cn/post/6844903918753808398#heading-18](https://juejin.cn/post/6844903918753808398#heading-18)

## 四、Vue VS React

- [https://juejin.cn/post/7250834664260829243#heading-27](https://juejin.cn/post/7250834664260829243#heading-27)
- [https://juejin.cn/post/7281083110833438783](https://juejin.cn/post/7281083110833438783?utm_source=gold_browser_extension)

|  | Vue | react |  |
| --- | --- | --- | --- |
| 渲染相关 -触发更新时机 -diff算法不同 | 响应式数据 (依赖收集，派发更新) -自动 -双端对比 | 不可变数据 -主动 -Reconciliation ( Fiber 对象上没有反向指针 无法双端) |  |
| 详细 | ![Vue 对比图](/images/notes/5c43c652882f0eda13fe.png) | ![React 对比图](/images/notes/d0b05d6ec82816c04ff2.png) |  |
| 渲染相关 | JSX | 模版 | 模版会在编译时编译成render函数，在运行时供Vue使用，这给了Vue优化的空间，在Vue3中，针对模版的编译有了标记元素、静态提升等优化手段，后续在运行时更快的创建虚拟DOM和diff对比。而JSX就是JS，没有了编译过程这个优化空间。 |
| 组件化 | 像一个对象，填充组件对象的内容，扩展组件的功能 | 函数组件更符合React整体的调调，也就是函数式。函数式的思维，把React抽象为UI=Fn(State) | react 需要主动优化，Vue不需要 |
| SSR | Nuxt | Next |  |
|  |  |  |  |
