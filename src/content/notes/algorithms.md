---
title: "算法练习记录"
description: "算法题的练习记录、解题思路与实现。"
category: "coding"
order: 15
---

[https://xiaochen1024.com/courseware/60b4f11ab1aa91002eb53b18/60b4f191b1aa91002eb53b1a](https://xiaochen1024.com/courseware/60b4f11ab1aa91002eb53b18/60b4f191b1aa91002eb53b1a)

[https://github.com/sisterAn/JavaScript-Algorithms](https://github.com/sisterAn/JavaScript-Algorithms)

[https://programmercarl.com/](https://programmercarl.com/)

## 数组：

### 1、[LRU 缓存机制](https://github.com/sisterAn/JavaScript-Algorithms/issues/7)

力扣：[https://leetcode.cn/problems/lru-cache/](https://leetcode.cn/problems/lru-cache/)   中等

```javascript
var LRUCache = function(capacity) {
    this.cache = new Map()
    this.capacity = capacity
}

LRUCache.prototype.get = function(key) {
    if (this.cache.has(key)) {
        // 存在即更新
        let temp = this.cache.get(key)
        this.cache.delete(key)
        this.cache.set(key, temp)
        return temp
    }
    return -1
}

LRUCache.prototype.put = function(key, value) {
    if (this.cache.has(key)) {
        // 存在即更新（删除后加入）
        this.cache.delete(key)
    } else if (this.cache.size >= this.capacity) { // 注意map的size 属性
        // 不存在即加入
        // 缓存超过最大值，则移除最近没有使用的
        this.cache.delete(this.cache.keys().next().value)
    }
    this.cache.set(key, value)
}
```

### 2、 [滑动窗口最大值](https://github.com/sisterAn/JavaScript-Algorithms/issues/33)

**力扣：**[**https://leetcode.cn/problems/lru-cache/**](https://leetcode.cn/problems/lru-cache/)

> 1、用一个双端队列来保存接下来的滑动窗口可能成为最大值的数的



![算法练习记录笔记配图](/images/notes/5c1e895034319299de8c.png)

>         为什么用双端队列

> 因为删除无效元素的时候，会清除队首的元素（索引太小了）或者队尾(元素太小了)的元素。 因此需要同时对队首和队尾进行操作，使用双端队列是一种合乎情理的做法。

```javascript
var maxSlidingWindow = function (nums, k) {
    let subIndex = []; // 记录下标
    let retNums = []; // 返回值
    for (let i = 0;i < nums.length; i++ ) {
        // 如果已经窗口范围之外，要把下标干掉
        while (subIndex[0] < i - k + 1) {
            subIndex.shift();
        };
        // 如果当前值 大于 所存值，干掉 尾部数据，
        while (nums[subIndex[subIndex.length - 1]] < nums[i]) {
            subIndex.pop();
        };
        // 推入当前下标值
        subIndex.push(i)
        // 当下标已经超过 窗口范围，推进返回值
        if (i >= k - 1) {
            retNums.push(nums[subIndex[0]]);
        }
    }
    return retNums
};
```

### 3、[合并两个有序数组](https://github.com/sisterAn/JavaScript-Algorithms/issues/3)

力扣：[https://leetcode.cn/problems/merge-sorted-array/](https://leetcode.cn/problems/merge-sorted-array/)

```javascript
// hack 方法
var merge = function(nums1, m, nums2, n) {
    nums1.splice(m);
    nums2.splice(n);
    nums1.push(...nums2);
    nums1.sort((a, b) => a - b)
};

var merge = function(nums1, m, nums2, n) {
    let len1=m-1
    let len2=n-1
    let len3 = n+m-1  // 从n+m-1 开始塞
    while(len2>=0){
        if(len1<0){  //如果len1 小于零 ，证明剩下的都是nums2的值
            nums1[len3--]= nums2[len2--]
            continue
        }
        //  如果那个长 塞那个。
        nums1[len3--]= nums1[len1]>=nums2[len2]?nums1[len1--]:nums2[len2--]
    }
};
```

### 3、[两数之和](https://github.com/sisterAn/JavaScript-Algorithms/issues/4)

力扣：[https://leetcode.cn/problems/two-sum/](https://leetcode.cn/problems/two-sum/)

```javascript
var twoSum = function(nums, target) {
    let map= new Map() // 存储 值与下标
    let retData=[]
    for (let i = 0;i<nums.length;i++){
        let k= target-nums[i]  // 计算当前循环可匹配的值
        if(map.has(k)){  // 如果map 存贮有记录
          return [map.get(k),i]  //返回相应的 下标
        }
        map.set(nums[i],i)  // 设置map 结构的下标的和值
    }
    return retData
};
```

### 4、[三数之和](https://github.com/sisterAn/JavaScript-Algorithms/issues/31)

力扣：[https://leetcode.cn/problems/3sum/submissions/](https://leetcode.cn/problems/3sum/submissions/)

![算法练习记录笔记配图](/images/notes/de500978762c1ba471f3.png)

```javascript
const threeSum = function (nums) {
    if (!nums || nums.length < 3) return
    let second, last
    let retData = []
    // 排序
    nums.sort((a, b) => a - b)
    for (let i = 0; i < nums.length; i++) {
        if (nums[i] > 0) break
        if (nums[i] === nums[i - 1]) continue
        let first = i
        second = i + 1
        last = nums.length - 1
        while (second < last) {
            let all = nums[first] + nums[second] + nums[last]
            if (all === 0) {
                retData.push([nums[first], nums[second], nums[last]])
                //去重
                while (second < last && nums[second] === nums[second + 1]) second++
                while (second < last && nums[last] === nums[last - 1]) last--
                second++
                last--
            }
            else if (all < 0) second++
            else if (all > 0) last--
        }
    }
    return retData
    }
```

### 5、[两个数组交集](https://github.com/sisterAn/JavaScript-Algorithms/issues/6)

力扣：[https://leetcode.cn/problems/intersection-of-two-arrays/](https://leetcode.cn/problems/intersection-of-two-arrays/)

```javascript
var intersection = function(nums1, nums2) {
    // set 去重 结构变数组，filter
    return [... new Set(nums1.filter(item=>nums2.includes(item)))]
    return Array.from(new Set(nums1.filter(item=>nums2.includes(item))))
};

// 多个数组的交集
const intersection = function(...args) {
  if (args.length === 0) {
    return []
  }
  if (args.length === 1) {
    return args[0]
  }
  return [...new Set(args.reduce((result, arg) => {
    return result.filter(item => arg.includes(item))
  }))]
};
```

### 6、移动零

力扣：[https://leetcode.cn/problems/move-zeroes/](https://leetcode.cn/problems/move-zeroes/)

```javascript
var moveZeroes = function (nums) {
    let fast = 0, slow = 0 // 双指针 快指针一直走，慢指针发现非0进行替换,慢指针记录已遍历过0开头的坐标
    while (fast < nums.length) {
        if (nums[fast] !== 0) { // 如果当前非0，
            [nums[fast], nums[slow]] = [nums[slow], nums[fast]]//替换值，
            slow++ // 只有获取到非0 慢指针前行一位,依旧保持 遍历过0开头的坐标
        }
        fast++
    }
   return nums

//非双指针
   let j= 0 //记录已有0的数量
   for(let i = 0 ;i<nums.length-j;i++){ // 循环边界为除已push后长的剩余长度
       if(nums[i]===0){
           nums.push(0)
           nums.splice(i,1)
           i--  //当前下标回退
           j++  // 已执行长度+1
       }
   }
   return nums
};
```

## 链表：

### 1、[合并两个有序链表](https://github.com/sisterAn/JavaScript-Algorithms/issues/11)

力扣：[https://leetcode.cn/problems/merge-two-sorted-lists/](https://leetcode.cn/problems/merge-two-sorted-lists/)

```javascript
// 递归
var mergeTwoLists = function(l1, l2) {
   if(l1 === null) {
        return l2
    }
    if(l2 === null) {
        return l1
    }
    if(l1.val <= l2.val) {
        l1.next = mergeTwoLists(l1.next, l2)
        return l1
    } else {
        l2.next = mergeTwoLists(l2.next, l1)
        return l2
    }
};
```

### 2、[链表是否有环](https://github.com/sisterAn/JavaScript-Algorithms/issues/13)

力扣：[https://leetcode.cn/problems/linked-list-cycle/submissions/](https://leetcode.cn/problems/linked-list-cycle/submissions/)

```javascript
var hasCycle = function (head) {
    // 标识判断  时间复杂度：O(n) 空间复杂度：O(n)
    // while(head){
    //     if(head.flat) return true
    //     head.flat=true
    //     head=head.next
    // }
    // return false

    // 双指针  时间复杂度：O(n) 空间复杂度：O(1)
    if (!head || !head.next) return false
    let fast = head.next.next
    let slow = head.next
    while (fast !== slow) {
        if (!fast || !fast.next) return false
        fast = fast.next.next
        slow = slow.next
    }
    return true
};
```

### 3、[翻转链表](https://github.com/sisterAn/JavaScript-Algorithms/issues/14)

力扣：[https://leetcode.cn/problems/reverse-linked-list/](https://leetcode.cn/problems/reverse-linked-list/)

```javascript
var reverseList = function(head) {
    // 迭代
        if(!head||!head.next) return head  // 如果没有 或者没有节点 返回
        let ret=null  // 设置翻转链表
        let _head=head  // 设置暂存链表 待翻转列表
        while(_head){   // 遍历所有节点
            let temp = _head.next  //存储一下 下个节点
            _head.next= ret  // 反转 _head 的后继指针
            ret=_head  // 翻转链表 当前 链表转换
            _head=temp   //  待翻转列表 继续后置
        }
        head=ret // 赋值
        return head
     // 递归
       if(!head||!head.next) return head  // 如果没有 或者没有节点 返回Ï
        var next = head.next
        // 不断递归反转当前节点 head 的后继节点 next
        var reverseHead = reverseList(next)
        // 变更指针
        next.next = head
        head.next = null
        return reverseHead
};
```

### 4、[求链表的中间结点](http://求链表的中间结点)

力扣：[https://leetcode.cn/problems/middle-of-the-linked-list/](https://leetcode.cn/problems/middle-of-the-linked-list/)

```javascript
var middleNode = function (head) {
 //  快指针一次走两步，慢指针一次走一步，当快指针走到终点时，慢指针刚好走到中间
    if (!head || !head.next) return head
    let slow = head
    let fast = head
    while (fast && fast.next) {
        slow = slow.next
        fast = fast.next.next
    }
    return slow
};
```

### 5、[删除链表倒数第N个节点](https://github.com/sisterAn/JavaScript-Algorithms)

力扣：[https://leetcode.cn/problems/remove-nth-node-from-end-of-list/](https://leetcode.cn/problems/remove-nth-node-from-end-of-list/)

```javascript
var removeNthFromEnd = function (head, n) {
    let fast = head
    let slow = head
    while (--n) {  // 先让fast 移动n次
        fast = fast.next
    }
    if(!fast.next) return head.next; // 如果没有，证明链表长度为n。 返回值为删除节点头的
    fast = fast.next  // fast 快指针提前走 n+1 步
    while (fast && fast.next) {
        fast = fast.next
        slow = slow.next
    }
    slow.next = slow.next.next
    return head
};
```

### 6、[单链表相交起始节点](https://github.com/sisterAn/JavaScript-Algorithms/issues/17)

力扣：[https://leetcode.cn/problems/intersection-of-two-linked-lists/](https://leetcode.cn/problems/intersection-of-two-linked-lists/)

```javascript
var getIntersectionNode = function (headA, headB) {
    // const visited = new Map(); // hash map
    // let temp = headA;
    // while (temp) {
    //     visited.set(temp, true);
    //     temp = temp.next;
    // }
    // temp = headB;
    // while (temp) {
    //     if (visited.get(temp)) {
    //         return temp;
    //     }
    //     temp = temp.next;
    // }
    // return null;

    // 双指针
    let listA= headA ,listB=headB
    while(listB ||listA){  // pA走过的路径为A链+B链 pB走过的路径为B链+A链 pA和pB走过的长度都相同，都是A链和B链的长度之和，
    //相当于将两条链从尾端对齐，如果相交，则会提前在相交点相遇，如果没有相交点，则会在最后相遇
        if(listB===listA) return listA
        listA= listA===null?headB:listA.next
        listB= listB===null?headA:listB.next
    }
    return null
};
```

### 7、[有效三角形个数](https://github.com/sisterAn/JavaScript-Algorithms/issues/93)

力扣：[https://leetcode.cn/problems/valid-triangle-number/submissions/](https://leetcode.cn/problems/valid-triangle-number/submissions/)

```javascript
var triangleNumber = function(nums) { // 如果长度小于三退出
    nums.sort((a,b)=>a-b)   // 先特么排序
    let retNum=0
    for(let c=nums.length-1;c>1;c--){  // 循环转数组长度
        let b = c-1,a =0 // 设置 a  b 两个指针，
        while(a<b){ // 循环a b
            if(nums[a]+nums[b]>nums[c]){  // 如果 首 尾-1 大于尾
                retNum += b-a
                b--  // 尾-1指针后移
            }else{  // 当相加 不大于 首指针 前移动
                a++
            }
        }
    }
    return retNum
};
```

## 字符串

### 1、[翻转字符串里的单词](https://github.com/sisterAn/JavaScript-Algorithms/issues/18#top)

力扣：[https://leetcode.cn/problems/reverse-words-in-a-string/](https://leetcode.cn/problems/reverse-words-in-a-string/)

```javascript
使用双指针的方法，从后向前遍历字符
右端的指针遇到空格跳过，直到单词的末尾，然后将左端的指针指向右端
在2的基础上，左指针继续向前，直到遇到空格或小于0才停下（此时左右指针之间就是单词）
把单词添加到结果字符串中，然后把右指针指向左指针，开始下一轮遍历
下一轮遍历开始后，如果还有新单词，就给上一个单词后面添加一个空格
var reverseWords = function (s) {
    let r = s.length - 1, l = r, res = '';
    while (l >= 0) {
        while (s[r] === ' ') { //先找到单词尾部
            r--
        }
        l = r
        if (l >= 0 && res) { //给上次单词加空格
            res += ' '
        }
        while (s[l] && s[l] !== ' ') { //找到的单词头部
            l--
        }

        for (let i = l + 1, j = r; i <= j; i++) { // 正向遍历单词并添加
            res += s[i]
        }
        r = l // 跳转至下个单词
    }
    return res
};
```

### 2、[最长公共前缀](https://github.com/sisterAn/JavaScript-Algorithms/issues/19)

力扣：[https://leetcode.cn/problems/longest-common-prefix/](https://leetcode.cn/problems/longest-common-prefix/)

```javascript
var longestCommonPrefix = function (strs) {
   let reStr = strs[0] || ''; // 设置返回值
    if (strs.length === 1) { // 如果就一个字符串返回
        return reStr
    }
    for (let i = 0; i < strs.length; i++) { // 循环字符串数组
        while (strs[i].slice(0, reStr.length) !== reStr) { // 当当前字符从头起reStr长度的值不等于reStr,循环执行
            reStr = reStr.slice(0, reStr.length - 1) //reStr 进行自我裁剪
        }
        //let flag = strs.every(item => item[i] == str[i])  //循环对比 标记相等值
        //  if (flag) {
        //    res += str[i]
        //  }else {
        //    return res
        //  }
    }
    return reStr
};
```

### 3、[判断是否回文字符串](https://github.com/sisterAn/JavaScript-Algorithms/issues/20)

力扣：[https://leetcode.cn/problems/valid-palindrome/submissions/](https://leetcode.cn/problems/valid-palindrome/submissions/)

```javascript
var isPalindrome = function(s) {
    s = s.replace(/[^0-9a-zA-Z]/g,'').toLowerCase(); // 抛去空格
    let f=0,l=s.length-1  // 快慢指针双指针处理
    while(f<l){
        if(s[f]!==s[l]){ // 如果有不一致就退出
            return false
        }
        ++f
        --l
    }
    return true
};
```

### 3、[无重复字符的最长子串](https://github.com/sisterAn/JavaScript-Algorithms/issues/21)

力扣：[https://leetcode.cn/problems/longest-substring-without-repeating-characters/](https://leetcode.cn/problems/longest-substring-without-repeating-characters/)

```javascript
var lengthOfLongestSubstring = function (s) {
    let max = 0, cStr = [] // 维护一个数组 一个最大值
    for (let i = 0; i < s.length; i++) {
        if (cStr.includes(s[i])) { //如果数组有
            let index = cStr.indexOf(s[i]) //获取这个值再数组的位置
            cStr.splice(0, index + 1)  // 截断数组
        }
        cStr.push(s[i]) // 填充数组
        max = Math.max(cStr.length, max) // 对比取最大值
    }
    return max


    // ~~~~~~~~~~~    还是不太理解
   let map = new Map(), max = 0,CNums=0 // 维护一个map  维护一个子串的初始下标
    for (let j = 0; j < s.length; j++) {
        if (map.has(s[j])) {  // 如果map 存了
            CNums = Math.max(map.get(s[j]) + 1, CNums) // 无重复子串开始下标
        }
        max = Math.max(max, j - CNums + 1)
        map.set(s[j], j)
    }
    return max
};
```

### 4、[字符串相加](https://github.com/sisterAn/JavaScript-Algorithms/issues/32)大数相加

力扣：[https://leetcode.cn/problems/add-strings/](https://leetcode.cn/problems/add-strings/)

```javascript
var addStrings = function (num1, num2) { // 雙指針倒序相加
    let n1 = num1.length - 1, n2 = num2.length - 1, temp = 0, result = '' // 创建temp为相加是否进位，
    while (n1 >= 0 || n2 >= 0) {
        let _num1 = n1 >= 0 ? Number(num1[n1]) : 0;
        let _num2 = n2 >= 0 ? Number(num2[n2]) : 0;
        let currentNum = _num1 + _num2 + temp  // 当前位值，
        result = currentNum % 10 + result // result 为累加值
        temp = currentNum >= 10 ? 1 : 0  // 计算下一位进位状态
        n1--
        n2--
    }
    return temp ? temp + result : result //最后进行加一位处理
};
```

### 5、[字符串相乘](https://github.com/sisterAn/JavaScript-Algorithms/issues/105) 可以放弃

力扣：[https://leetcode.cn/problems/multiply-strings/submissions/](https://leetcode.cn/problems/multiply-strings/submissions/)

```javascript
//一、常规解法 右到左挨个称  二、竖式相乘（优化）两个数M和N相乘的结果可以由 M 乘上 N 的每一位数的和得到
var multiply = function (num1, num2) {
    if (num1 === '0' || num2 === '0') return '0'
    let len1 = num1.length, len2 = num2.length, res = new Array(len1 + len2).fill(0)
    // 结果最多为 m + n 位数
    for (let i = len1 - 1; i >= 0; i--) {
        for (let j = len2 - 1; j >= 0; j--) {
            // 从个位数开始，逐步相乘
            const mul = num1[i] * num2[j]
            // 乘积在结果数组中对应的位置
            const p1 = i + j, p2 = i + j + 1
            // 对结果进行累加
            const sum = mul + res[p2]
            res[p1] += Math.floor(sum / 10)// 除以10取整
            res[p2] = sum % 10 // 除以10取余
        }
    }
    // 循环砍 0
    if (res[0] === 0) res.shift()
    return res.join("")
};
```

## 栈

### 1、[最小栈](https://github.com/sisterAn/JavaScript-Algorithms/issues/23)

力扣：[https://leetcode.cn/problems/min-stack/](https://leetcode.cn/problems/min-stack/)

```javascript
var MinStack = function() {
    this.x_stack = [];
    this.min_stack = [Infinity];  // 辅助栈。栈内元素的最小值就存储在辅助栈的栈顶元素中。
};
MinStack.prototype.push = function(x) {
    this.x_stack.push(x);
    this.min_stack.push(Math.min(this.min_stack[this.min_stack.length - 1], x)); //入栈时，我们取当前辅助栈的栈顶存储的最小值，与当前元素比较得出最小值，将这个最小值插入辅助栈中；
};
MinStack.prototype.pop = function() {
    this.x_stack.pop();
    this.min_stack.pop(); //要出栈时，我们把辅助栈的栈顶元素也一并弹出；
};
MinStack.prototype.top = function() {
    return this.x_stack[this.x_stack.length - 1];
};
MinStack.prototype.getMin = function() {
    return this.min_stack[this.min_stack.length - 1];
};
```

### 2、[有效括号](https://github.com/sisterAn/JavaScript-Algorithms/issues/25)

力扣：[https://leetcode.cn/problems/valid-parentheses/](https://leetcode.cn/problems/valid-parentheses/)

```javascript
var isValid = function (s) {
    let map = {
        '{': '}',
        '(': ')',
        '[': ']'
    }
    let stack = []
    for(let i = 0; i < s.length ; i++) {
        if(map[s[i]]){
            stack.push(s[i])
        }else if(s[i]!==map[stack.pop()]){
            return false
        }
    }
    return stack.length===0
};
```

### 3、[删除字符串中的所有相邻重复项](https://github.com/sisterAn/JavaScript-Algorithms/issues/26)

力扣：[https://leetcode.cn/problems/remove-all-adjacent-duplicates-in-string/](https://leetcode.cn/problems/remove-all-adjacent-duplicates-in-string/)

```javascript
var removeDuplicates = function(s) {
    let stack =[],i=0 // 维护一个栈
    while(i<s.length){ // 循环
        if(stack[stack.length-1]==s[i]){ // 如果栈顶值等于循环值
            stack.pop()  // 栈顶值推出去
        }else{
            stack.push(s[i])  // 如果不相同，压栈
         }
        i++
    }
    return stack.join('')  // 最后输出剩余栈值即可
};
```

### 4、[删除字符串中的所有相邻重复项2](https://github.com/sisterAn/JavaScript-Algorithms/issues/27)

力扣：[https://leetcode.cn/problems/remove-all-adjacent-duplicates-in-string-ii/](https://leetcode.cn/problems/remove-all-adjacent-duplicates-in-string-ii/)

```javascript
var removeDuplicates = function (s, k) {
    let stack = [], i = 0
    while (i < s.length) { // 遍历
        let prev = stack.pop()  // 取出栈头，
        if (!prev || prev[0] !== s[i]) { // 判断当前元素与栈头元素（可能个字符串）是否一致，如果不一致则入栈
            stack.push(prev) // 刚刚取出来的要再放进去
            stack.push(s[i]) // 将当前元素塞进去
        } else if (prev.length < k - 1) { // 如果当前元素与栈头元素（可能个字符串)相等，，判断栈头字符是否长度为 k - 1 ，如果为 k-1 ，即加入该字符时，满足连续相同字符 k 个。
            stack.push(s[i] + prev)//如果不小于k-1 就退出栈了，小于k-1 ，则取出栈头字符，加上当前字符，重新入栈
        }
        i++
    }
    return stack.join('')
};
```

## 队列：

### 1、[用两个栈实现队列](https://github.com/sisterAn/JavaScript-Algorithms/issues/34)

力扣：[https://leetcode.cn/problems/yong-liang-ge-zhan-shi-xian-dui-lie-lcof/](https://leetcode.cn/problems/yong-liang-ge-zhan-shi-xian-dui-lie-lcof/)

```javascript
const CQueue = function() {
    this.stack1 = [] //存
    this.stack2 = [] //模拟倒置
};
CQueue.prototype.appendTail = function(value) {
    this.stack1.push(value)
};
CQueue.prototype.deleteHead = function() {
    if(this.stack2.length) {
        return this.stack2.pop() // 如果有stack2 删除头部
    }
    if(!this.stack1.length) return -1 // 没有stack1 返回
    while(this.stack1.length) {  //循环stack1 倒置stack2
        this.stack2.push(this.stack1.pop()) // 实现stack1  stack2倒置
    }
    return this.stack2.pop()
};
```

## 二叉树

### 1、[二叉树的遍历](https://github.com/sisterAn/JavaScript-Algorithms)

力扣：[https://leetcode.cn/problems/binary-tree-preorder-traversal/solution/javascriptjie-qian-xu-bian-li-er-cha-shu-by-user77/](https://leetcode.cn/problems/binary-tree-preorder-traversal/solution/javascriptjie-qian-xu-bian-li-er-cha-shu-by-user77/)

#### 1-1、[二叉树的前序遍历](https://github.com/sisterAn/JavaScript-Algorithms/issues/37)

```javascript
var preorderTraversal = function(root) {
    // let result = []
    // var recursionFn=(node)=>{ // 递归
    //     if(node){ // 退出递归条件有当前节点
    //        // 前序
    //         result.push(node.val) // 先遍历当前节点
    //         recursionFn(node.left) // 遍历左节点
    //         recursionFn(node.right)// 遍历右节点
    //        // 中序
    //         recursionFn(node.left) // 先遍历左节点
    //         result.push(node.val) //  遍历当前节点
    //         recursionFn(node.right)// 遍历右节点
    //        // 后序
    //         recursionFn(node.left) // 先遍历左节点
    //         recursionFn(node.right)// 遍历右节点
    //         result.push(node.val) //  遍历当前节点
    //     }
    // }
    // recursionFn(root) // 执行函数
    // return result
    let result= [] ,stack =[] //声明一个模拟栈
    if(root) stack.push(root) // 先把根节点放进栈
    while(stack.length>0){
        let currentNode= stack.pop() // 取出当前栈头
        result.push(currentNode.val)
        // 因为是前序先遍历左子树 后遍历右子树 所以先压栈右子树
        if(currentNode.right){
            stack.push(currentNode.right)
        }
        if(currentNode.left){
            stack.push(currentNode.left)
        }
    }
    return result
};
```

#### 1-2、二叉树的中序遍历

```javascript
 // 迭代
    let result = [];
    let stack = [];
    while(stack.length || root) { // 如果栈有值，且有root值
        while(root){  // root入栈直到左子节点根部
            stack.push(root)
            root=root.left
        }
        let currentNode= stack.pop() //取出栈顶元素
        result.push(currentNode.val) // 打印栈顶元素
        root=currentNode.right // 再将右节点赋值去遍历 。处理右子树的 整体流程
    }
    return result;
```

#### 1-3、二叉树的后序遍历

```javascript
后序遍历是左右根
而前序遍历是根左右
如果我们把前序遍历的 list.push(node.val) 变更为 list.unshift(node.val) （遍历结果逆序），那么遍历顺序就由 根左右 变更为 右左根
然后我们仅需将 右左根 变更为 左右根 即可完成后序遍
 let result= [] ,stack =[] //声明一个模拟栈
    if(root) stack.push(root) // 先把根节点放进栈
    while(stack.length>0){
        let currentNode= stack.pop() // 取出当前栈头
        result.unshift(currentNode.val) // 遍历结果逆序
        // 因为是前序先遍历左子树 后遍历右子树 所以先压栈右子树
        if(currentNode.left){
            stack.push(currentNode.left)
        }
        if(currentNode.right){
            stack.push(currentNode.right)
        }
    }
```

#### 1-4、二叉树的层序遍历

力扣：[https://leetcode.cn/problems/binary-tree-level-order-traversal/](https://leetcode.cn/problems/binary-tree-level-order-traversal/)

```javascript
var levelOrder = function (root) {
    // DFS递归处理
    // let result= []
    // let recursionFn=(node,level)=>{
    //     if(node){
    //         result[level]=result[level]||[] // 保存一下
    //         result[level].push(node.val) // 将当前数组push进去
    //         recursionFn(node.left,level+1) //继续递归
    //         recursionFn(node.right,level+1)  //继续递归
    //     }
    // }
    // recursionFn(root,0)
    // return result

    //BFS 借用队列
     if(!root) return [] //判断没有节点返回
    let result = [], queue = [] // 设置一个队列 先进后出
    queue[0] = root //先将跟节点放到队头
    while (queue.length) {  //当队列循环完毕 结束
        let currArr = [] // 当前层级的数组
        let currQueue = [] // 当前层级的队列循环
        while (queue.length) { // 如果当前层级队列的长度循环
            let currentNode = queue.shift() // 取出队列头
            currArr.push(currentNode.val)  // 当前层级数组 填充
            if (currentNode.left) currQueue.push(currentNode.left) //如果当前层级 有子节点，当前层级队列加入子节点
            if (currentNode.right) currQueue.push(currentNode.right)//如果当前层级 有子节点，当前层级队列加入子节点
        }
        result.push(currArr) // 返回值 push进入当前层级数组
        queue = currQueue //将当前层级子节点 队列赋值 公共队列，继续循环，只知道所有层级子节点完毕
    }

    return result
};
```

#### 1-5、二叉树的层次遍历(从底部到顶部) 层序结果result.reverse()

### 2、二叉树进阶

#### 2-1 [二叉树的最大深度](https://leetcode.cn/problems/maximum-depth-of-binary-tree/)

```javascript
var maxDepth = function (root) {
    let dep = 0
    if (!root) return dep
    let recursionFn = (node, level) => {
        dep =Math.max(dep,level) // 记住这一步要 进行max对比
        if (node.left) recursionFn(node.left, level + 1)
        if (node.right) recursionFn(node.right, level + 1)
    }
    recursionFn(root,1)
    return dep
};
```

#### 2-2 [二叉树的最近公共祖先](https://github.com/sisterAn/JavaScript-Algorithms/issues/43)

力扣：[https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/](https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/)

```javascript
var lowestCommonAncestor = function (root, p, q) {
    // 1. 确定递归的函数
    const travelTree = function (root, p, q) {
        // 2. 确定递归终止条件 如果树为空树或 p 、 q 中任一节点为根节点，那么 p 、 q 的最近公共节点为根节点
        if (root === null || root === p || root === q) return root;
        // 3. 确定递归单层逻辑 ,递归遍历左右节点
        let left = travelTree(root.left, p, q);
        let right = travelTree(root.right, p, q);
        if (left === null) return right;//若 p 、 q 节点在左子树最近公共祖先为空，那 p 、q 节点位于左子树上，最终二叉树的最近公共祖先为右子树上 p 、q 节点的最近公共祖先
        if (right === null) return left;//若 p 、 q 节点在右子树最近公共祖先为空，同左子树 p 、 q 节点的最近公共祖先为空一样的判定逻辑
        return root;//如果 p 、 q 节点在左右子树的最近公共祖先都为空，则返回 null
    }
    return travelTree(root, p, q);//递归开始
};
```

#### 2-3 [路径总和](https://github.com/sisterAn/JavaScript-Algorithms/issues/45)

力扣：[https://leetcode.cn/problems/path-sum/](https://leetcode.cn/problems/path-sum/)

```javascript
var hasPathSum = function (root, targetSum) {
    if (!root) return false // 根节点为空
    let recursion = (node, sum) => { // 递归处理
        if (node) { // 如果有node 进行递归
            if (root.left === null && root.right === null) return root.val === sum; // 如果为叶子节点，直接返回 当前节点是否等于sum
            sum = sum - node.val // sum 减少
            return hasPathSum(root.left, sum) || hasPathSum(root.right, sum); // 左节点 右节点 轮换去递归遍历寻找
        }
    }
    return recursion(root, targetSum)
};
```

#### [2-4对称二叉树](https://github.com/sisterAn/JavaScript-Algorithms/issues/53)

力扣：[https://leetcode.cn/problems/symmetric-tree/](https://leetcode.cn/problems/symmetric-tree/)

```javascript
var isSymmetric = function (root) {
    if (!root) return true
    let recursionFN = (left, right) => {
        if (!left && !right) return true //如果左右都有了 是
        if (!left || !right) return false // 如果单个走向空节点
        return left.val === right.val && recursionFN(left.left, right.right) && recursionFN(left.right, right.left)  //返回的是左右值，左右 右左的遍历
    }
    return recursionFN(root.left, root.right)
};
```

#### 2-5 [给定一个二叉树, 找到该树中两个指定节点间的最短距离](https://github.com/sisterAn/JavaScript-Algorithms/issues/82)

求最近公共祖先节点(2-2)，然后再求最近公共祖先节点到两个指定节点的路径(2-3)，再求两个节点的路径之和

```javascript
const shortestDistance = function(root, p, q) {
    // 最近公共祖先
    let lowestCA = lowestCommonAncestor(root, p, q)
    // 分别求出公共祖先到两个节点的路经
    let pDis = [], qDis = []
    getPath(lowestCA, p, pDis)
    getPath(lowestCA, q, qDis)
    // 返回路径之和
    return (pDis.length + qDis.length)
}

// 最近公共祖先
const lowestCommonAncestor = function(root, p, q) {
    if(root === null || root === p || root === q) return root
    const left = lowestCommonAncestor(root.left, p, q)
    const right = lowestCommonAncestor(root.right, p, q)
    if(left === null) return right
    if(right === null) return left
    return root
}

const getPath = function(root, p, paths) {
    // 找到节点，返回 true
    if(root === p) return true
    // 当前节点加入路径中
    paths.push(root)
    let hasFound = false
    // 先找左子树
    if (root.left !== null)
        hasFound = getPath(root.left, p, paths)
    // 左子树没有找到，再找右子树
    if (!hasFound && root.right !== null)
        hasFound = getPath(root.right, p, paths)
    // 没有找到，说明不在这个节点下面，则弹出
    if (!hasFound)
        paths.pop()
    return hasFound
}
```

#### 2-6 [二叉搜索树中第K小的元素](https://github.com/sisterAn/JavaScript-Algorithms/issues/86)

力扣：[https://leetcode.cn/problems/kth-smallest-element-in-a-bst/submissions/](https://leetcode.cn/problems/kth-smallest-element-in-a-bst/submissions/)

```javascript
var kthSmallest = function (root, k) { //中序遍历其实是对🌲进行排序操作
    let res=''
    if (!root) return null
    let recursion = (node) => {
        if (node && k > 0) {
            if(node.left) recursion(node.left)
            // 然后根节点
            if(--k === 0) {
                res = node.val
                return
            }
            if(node.right) recursion(node.right)
        }
    }
     recursion(root)
     return res
};
```

#### 2-7 [二叉树的左右子树交换](https://leetcode.cn/problems/invert-binary-tree/)

力扣：[https://leetcode.cn/problems/invert-binary-tree/](https://leetcode.cn/problems/invert-binary-tree/)

```javascript
var invertTree = function (root) {
    let recursionFn = (node) => {
        if (!root) return null
        let temp = node.left
        node.left = node.right
        node.right = temp
        if (node.right) recursionFn(node.right)
        if (node.left) recursionFn(node.left)
        return node
    }
    return recursionFn(root)
};
```

### Other:

#### 最小的k个数

1. 构建大顶堆求 Top k问题,节点值大于子节点的值，堆顶元素是最大元素

```text
let getLeastNumbers = function(arr, k) {
    return arr.sort((a, b) => a - b).slice(0, k);
}
```

#### 前 K 个高频元素

1. map + 小顶堆
2. 桶排序

#### 数组中的第K个最大元素

1. 构造前 k个最大元素小顶堆，取堆顶
2. 快速选择（quickselect）算法
3. 中位数的中位数（BFPRT）算法

#### 顺时针打印矩阵（螺旋矩阵）

#### [打乱数组](https://github.com/sisterAn/JavaScript-Algorithms/issues/74)

力扣：[https://leetcode.cn/problems/shuffle-an-array/](https://leetcode.cn/problems/shuffle-an-array/)

```javascript
var Solution = function (nums) {
    this.nums = nums
};
Solution.prototype.reset = function () {
    return this.nums
}
Solution.prototype.shuffle = function () {
    let res = [...this.nums]
    let n = res.length
    for (let i = n - 1; i >= 0; i--) { // 最后一位开始往前遍历。每次循环生成随机数：math.random()*(i+1)
        let randIndex = Math.floor(Math.random() * (i + 1))
        const temp = res[i]  //然后两个位置元素交换；
        res[i] = res[randIndex]
        res[randIndex] = temp
    }
    return res
};
```

#### 扑克牌问题：[https://github.com/sisterAn/JavaScript-Algorithms/issues/80](https://github.com/sisterAn/JavaScript-Algorithms/issues/80)

```javascript
const calc = (arr) => {
    const origin = [];
    for (let i = 0; i < arr.length; i++) {
        if (origin.length) {
            const item = origin.pop();
            origin.unshift(item);
        }
        origin.unshift(result[i])
    }
    return origin;
}
```

在排序数组中查找元素的第一个和最后一个位置 [https://github.com/sisterAn/JavaScript-Algorithms/issues/84](https://github.com/sisterAn/JavaScript-Algorithms/issues/84)

```text

```

### DP:

### 爬楼梯

```javascript
var climbStairs = function(n) {
    const dp = [];
    dp[0] = 1;
    dp[1] = 1;
    for(let i = 2; i <= n; i++) {
        dp[i] = dp[i - 1] + dp[i - 2];
    }
    return dp[n];
};
```
