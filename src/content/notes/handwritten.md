---
title: "手写题"
description: "常见 JavaScript 手写题及实现。"
category: "coding"
order: 13
---

## [https://www.yuque.com/cuggz/interview/pkg93q](https://www.yuque.com/cuggz/interview/pkg93q)

## 1、Promise的实现

- Promise本质是一个状态机，且状态只能为以下三种：Pending（等待态）、Fulfilled（执行态）、Rejected（拒绝态），状态的变更是单向的，只能从Pending -> Fulfilled 或 Pending -> Rejected，状态变更不可逆
- then 需要支持链式调用
- Promsie.resolve(value) 可以将任何值转成值为 value 状态是 fulfilled 的 Promise，但如果传入的值本身是 Promise 则会原样返回它。

#### promise all

```javascript
Promise.prototype.all = function (iterators) {
    const promises = Array.from(iterators)
    const promiseList = [],
        len = promises.length
    let count = 0
    return new Promise((resolve, reject) => {
        promises.forEach((promise, index) => {
            Promise.resolve(promise).then(res => {
                count++
                promiseList[index] = res
                if (count === len) {
                    resolve(promiseList)
                }
            }).catch(e => {
                reject(e)})
        })
    })
}
```

#### promise finally

```text
Promise.prototype.finally = function (callback) {
  // 获取当前 Promise 的构造函数（通常是 Promise）
  let P = this.constructor;
  return this.then(
    // 成功状态的处理
    value => {
      // 执行回调，并将返回值包装为 Promise
      // 如果 callback 返回的是 Promise，会等待其执行完毕
      // 最后将原来的成功值 value 继续向下传递
      return P.resolve(callback()).then(() => value);
    },
    // 失败状态的处理
    reason => {
      return P.resolve(callback()).then(() => {
        // 执行完收尾操作后，继续抛出原来的错误 reason
        throw reason;
      });
    }
  );
};
```

#### pomise race

```javascript
Promise.myRace = function (promises) {
  return new Promise((resolve, reject) => {
    // 遍历传入的 Promise 数组
    promises.forEach(p => {
      // 使用 Promise.resolve 包装，防止传入非 Promise 值导致报错
      Promise.resolve(p).then(
        // 只要有一个成功，立即调用外层的 resolve
        res => resolve(res),
        // 只要有一个失败，立即调用外层的 reject
        err => reject(err)
      );
    });
  });
};
```

## 2、节流

```javascript
// 节流函数
const throltter = (fn, delay = 60) => {  //节流 单位时间内只执行一次 ；n 秒内只运行一次，若在 n 秒内重复触发，只有一次生效
  let lock = false;// 锁的标识
  return (...args) => { // 返回一个事件处理函数
      // 如果 lock 为 true 则跳出
      if (lock) return;
      // 执行函数并更改锁的状态
      fn.apply(this, args);
      lock = true;
      // 添加定时器，在到达时间间隔时重置锁的状态
      setTimeout(() =>
       lock = false,
        delay);
  }
}
```

## 3、防抖

```javascript
const debounce = (fn, delay) => { //// 防抖，单位时间后执行，重复触发重新计时。 n 秒后在执行该事件，若在 n 秒内被重复触发，则重新计时
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

const debounce = (fn, delay,immediate) => {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    if(immediate){
       if(!timer){
        fn.apply(this, args);
       }
        timer = setTimeout(() => {
             timer=null
           }, delay);
         };
    }else{
         timer = setTimeout(() => {
              fn.apply(this, args);
            }, delay);
          };
    }

};
```

## 4、柯里化

function sumFn(a,b,c){return a+ b + c};

let sum = curry(sumFn);

sum(2)(3)(5)//10

sum(2,3)(5)//10

```javascript
function curry(fn,...args){
  let fnLen = fn.length,
      argsLen = args.length;
  if(fnLen > argsLen){ //对比函数的参数和当前传入参数  //若参数不够就继续递归返回curry
    return function(...arg2s){
      return curry(fn,...args,...arg2s)
    }
  }else{//若参数够就调用函数返回相应的值
    return fn(...args)
  }
}
```

## 5、斐波那契数列

```javascript
function fb1(n){
    if ( n <= 1 ) {return 1};
      return fb1(n - 1) + fb1(n - 2);
}
function fb2(n,res1 =1,res2 = 1){
   if( n <= 1 ) {return ac2};
   return fb2(n - 1, ac2, ac1 + ac2);
}
function fb3(n){
    let n1 =1 ,n2 =1,n3
    if(let i =2;i<n.length;i++){
        n3=n1+n2
        n1=n2
        n2=n3
    }
    return n3
}
```

## 6、观察者模式&发布订阅者模式

![手写题笔记配图](/images/notes/c13864e1652d8f71991e.png)

```javascript
class Subject{  // 被观察者
    constructor(){
        this.obsever=[]
        this.state=''
    }
     // 被观察者要提供一个接受观察者的方法
    add(observer){
        this.obsever.push(observer)
    }
    // 改变被观察着的状态
    update(newState){
        this.state=newState
        this.obsever.forEach((ite)=>{
            ite.update(newState)
        })
    }
}
class Obsever{ //观察者
    constructor(name){
        this.name=name
    }
    update(newState){
        console.log(`${this.name}say:${newState}`)
    }
}
// 被观察者 灯
let sub = new Subject('灯')
let mm = new Observer('小明')
// 订阅 观察者
sub.add(mm)
sub.update('灯亮了来电了')

//发布订阅
class EventBus {
  constructor() {
    this.events = {}
  }

  subscribe(event, callback) {
    if (!this.events[event]) this.events[event] = []
    this.events[event].push(callback)
  }

  publish(event, data) {
    ;(this.events[event] || []).forEach((callback) => callback(data))
  }
}

const eventBus = new EventBus()
eventBus.subscribe('greet', (data) => console.log(`Received: ${data}`))
eventBus.publish('greet', 'Hello Subscribers!')
```

## 7、sleep   LazyMan

![手写题笔记配图](/images/notes/33ec1346c0916f504caf.png)

```javascript
class LazyMan {
  constructor(name) {
    this.name = name;
    this.queue = [];
    this.say(`Hi I am ${this.name}`);
    setTimeout(() => this.next(), 0); // 使用setTimeout确保代码异步执行
  }

  say(message) {
    this.queue.push(() => console.log(message));
    return this;
  }

  sleep(seconds) {
    this.queue.push(() =>
      setTimeout(() => {
        console.log(`等待了${seconds}秒...`);
        this.next();
      }, seconds * 1000)
    );
    return this;
  }

  eat(food) {
    this.queue.push(() => {
      console.log(`I am eating ${food}`);
      this.next();
    });
    return this;
  }

  sleepFirst(seconds) {
    this.queue.unshift(() =>
      setTimeout(() => {
        console.log(`等待了${seconds}秒...`);
        this.next();
      }, seconds * 1000)
    );
    return this;
  }

  next() {
    if (this.queue.length > 0) {
      const task = this.queue.shift();
      task();
    }
  }
}

function LazyMan(name) {
  return new LazyMan(name);
}

// 示例用法
LazyMan('Tony');
LazyMan('Tony').sleep(10).eat('lunch');
LazyMan('Tony').eat('lunch').sleep(10).eat('dinner');
LazyMan('Tony').eat('lunch').eat('dinner').sleepFirst(5).sleep(10).eat('junkfood');
```

## 8、.EventEmitter 实现

```javascript

class EventEmitter {
    constructor(){
        this.events={}
    }
    on(event,cb){
        let cbs= this.events[event]||[]
        cbs.push(cb)
        this.events[event]=cbs
        return this
    }
    off(event,cb){
        let cbs =this.events[event]
        this.events=cbs&&cbs.filter(fn=>fn!==cb)
        return this
    }
    emit(event,...args){
        let cbs= this.events[event]
        cbs.forEach((cb)=>{
            cb(...args)
        })
        return this
    }

    once(event,cb){
        let wrapFn=(...args)=>{
            cb(...args)
            this.off(event,wrapFn)
        }
        this.on(event,wrapFn);
        return this
    }
}
```

## 9、ES6  字符串模板实现

```javascript
const a = 'aa'
const str = '1${a}${a}2'
const getValue = raw => {
  const key = raw.replace('${', '').replace('}', '')
  return eval(key)
}
const newStr = str.replace(/\${(.*?)}/g, r => {
  return getValue(r)
})

console.log(newStr)
```

## 10、数组转树

```javascript
let arr =[
    {id:2,name:'部门B',parentId:0},
    {id:3,name:'部门C',parentId:1},
    {id:1,name:'部门A',parentId:2},
    {id:4,name:'部门D',parentId:1},
    {id:5,name:'部门E',parentId:2},
    {id:6,name:'部门F',parentId:3},
    {id:7,name:'部门G',parentId:2},
    {id:8,name:'部门H',parentId:4}
];

let dfs = (arr,local_id=0)=>{
    const res = [];
   for(let i = 0; i < arr.length; i++) {
      if(arr[i].parentId === local_id){
         res.push(arr[i]);
      }
   }
   if(res.length === 0){
      return [];
   }
   for(let i = 0; i < res.length; i++){
      let temp = dfs(arr, res[i].id);
      if(temp.length !== 0) {
         res[i].subs = temp;
      }
   }
   return res;
}


//树转数组
function treeToArray(tree, parentId = null) {
  const result = []

  tree.forEach((node) => {
    const { id, name, children } = node
    result.push({ id, name, parentId })
    if (children && children.length > 0) {
      result.push(...treeToArray(children, id))
    }
  })

  return result
}

console.log(JSON.stringify(treeToArray(tree), null, 2))
```

## 11、模板引擎

```javascript
function render(template, data) {
  const reg = /\{\{(\w+)\}\}/; // 模板字符串正则
  if (reg.test(template)) { // 判断模板里是否有模板字符串
    const name = reg.exec(template)[1]; // 查找当前模板里第一个模板字符串的字段
    template = template.replace(reg, data[name]); // 将第一个模板字符串渲染
    return render(template, data); // 递归的渲染并返回渲染后的结构
  }
  return template; // 如果模板没有模板字符串直接返回
}
```

## 12、使用Promise实现每隔1秒输出1,2,3

```javascript
const arr = [1, 2, 3]
arr.reduce((p, x) => {
  return p.then(() => {
    return new Promise(r => {
      setTimeout(() => r(console.log(x)), 1000)
    })
  })
}, Promise.resolve())
```

## 13、红灯3秒亮一次，黄灯2秒亮一次，绿灯1秒亮一次；如何让三个灯不断交替重复亮灯？（用Promise实现）三个亮灯函数已经存在：

```javascript

function red() {
  console.log("red");
}
function green() {
  console.log("green");
}
function yellow() {
  console.log("yellow");
}
const light = function (timer, cb) {
  return new Promise(resolve => {
    setTimeout(() => {
      cb()
      resolve()
    }, timer)
  })
}
const step = function () {
  Promise.resolve().then(() => {
    return light(3000, red)
  }).then(() => {
    return light(2000, green)
  }).then(() => {
    return light(1000, yellow)
  }).then(() => {
    return step()
  })
}

step();
```

## 14、JS 比较多位版本号，支持字母和其他符号

```javascript
function compare(current,next){
    let a = current.split('.')
    let b = current.split('.')
    let len= a.length-b.length
    let type = 1
    if(len>0){ // 如果 a 长 type =2
        type=2
    }
    len = Math.abs(len)； //取差集正数
    for(let i = 0;i< len;i++){
        type===1?a.push("0"):b.push("0") // 补齐长度差值
    }
    for (let k =0 ;k<a.length;k++){
        let c= a[k].charCodeAt(0) d=b[k].charCodeAt(0) // 比较
        if(c===d){
        continue
        }
        return c > d
    }
    return fasle // 都一样呗
}
```

## 15、compose的实现

```text
function compose(...fns){
    return function(x){
        return fns.reduceRight(function(arg,fn){
            return fn(arg);
        },x)
    }
}
```

## 16、实现批量请求数据，并控制请求并发数量，

```text
const allRequest = [
  "https://dog-facts-api.herokuapp.com/api/v1/resources/dogs?index=1",
  "https://dog-facts-api.herokuapp.com/api/v1/resources/dogs?index=2",
];

function sendRequest(urls, max, callbackFunc) {
  const REQUEST_MAX = max;
  const TOTAL_REQUESTS_NUM = urls.length;
  const blockQueue = []; // 等待排队的那个队列
  let currentReqNumber = 0; // 现在请求的数量是
  let numberOfRequestsDone = 0; // 已经请求完毕的数量是
  const results = new Array(TOTAL_REQUESTS_NUM).fill(false); // 所有请求的返回结果，先初始化上

  async function init() {
    for (let i = 0; i < urls.length; i++) {
      request(i, urls[i]);
    }
  }

  async function request(index, reqUrl) {
    // 这个index传过来就是为了对应好哪个请求，
    // 放在对应的results数组对应位置上的，保持顺序
    if (currentReqNumber >= REQUEST_MAX) {
      await new Promise((resolve) => blockQueue.push(resolve)); // 阻塞队列增加一个 Pending 状态的 Promise，
      // 进里面排队去吧，不放你出来，不resolve你，你就别想进行下面的请求
    }
    reqHandler(index, reqUrl); // {4}
  }

  async function reqHandler(index, reqUrl) {
    currentReqNumber++; // {5}
    try {
      const result = await fetch(reqUrl);
      results[index] = result;
    } catch (err) {
      results[index] = err;
    } finally {
      currentReqNumber--;
      numberOfRequestsDone++;
      if (blockQueue.length) {
        // 每完成一个就从阻塞队列里剔除一个
        blockQueue[0](); // 将最先进入阻塞队列的 Promise 从 Pending 变为 Fulfilled，
        // 也就是执行resolve函数了，后面不就能继续进行了嘛
        blockQueue.shift();
      }
      if (numberOfRequestsDone === TOTAL_REQUESTS_NUM) {
        callbackFunc(results);
      }
    }
  }

  init();
}

sendRequest(allRequests, 2, (result) => console.log(result));
```

## 17、promise retry

```text
 const retry = (fn, times) => {
   return new Promise((res, rej) => {
     const attempt = () => {
       fn().then(res).catch((error) => {
           times-- > 0 ? attempt() : rej("机会用光了");
         });
     };
     attempt();
   });
 };
```

## 18、数组扁平化

```javascript
// 方法1
var a = [1, [2, [3, 4, 5]]];
function flatten(arr) {
  let result = [];
  for(let i = 0; i < arr.length; i++) {
    if(Array.isArray(arr[i])) {
      result = result.concat(flatten(arr[i]));
    } else {
      result.push(arr[i]);
    }
  }
  return result;
}
flatten(a);
// 方法二
function flatten(arr) {
    return arr.reduce(function(prev, next){
        return prev.concat(Array.isArray(next) ? flatten(next) : next)
    }, [])
}

// 方法三
function flatten(arr) {
  return arr.flat(Infinity);
}
// 扁平化去重
flatten(){
    Array.from(new Set(arr.flat(Infinity)).sort((a,b)=>{return a-b }})))))
}
```

## 19、数字千分位隔断

![手写题笔记配图](/images/notes/c9a226c098a1b0120a81.png)

## 20、手写reduce

```javascript
Array.prototype.myReduce = function (f, value) {
    const array = this        // 获取源数组
    let acc = value || array[0]  // 声明累计器   如果有初始值，acc就是初始值，不然就是arr第一项
    const startIndex = value ? 0 : 1 //判断
    for (let i = startIndex; i < array.length; i++) {
        const cur = array[i]
        acc = f(acc, cur, i, array)
    }
    return acc
  }
```

[https://mp.weixin.qq.com/s/HNa7JGtxG4k2Oh28ARF3fw](https://mp.weixin.qq.com/s/HNa7JGtxG4k2Oh28ARF3fw)
