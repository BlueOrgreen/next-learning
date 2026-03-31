

## DeepNonNullable

> 定义： 把一个类型里的所有属性（包括深层嵌套的）全部变成「非 null、非 undefined」

#### 对比一下 NonNullable

`NonNullable` 只处理 当前这一层

```ts
type A = string | null | undefined
type B = NonNullable<A>
// B = string
```


`DeepNonNullable` 处理的是 `整棵类型树`

```ts
import type { DeepNonNullable } from 'utility-types';

type User = {
  id?: string | null
  profile?: {
    name?: string | null
    age?: number | null
  } | null
}

type SafeUser = DeepNonNullable<User>

type SafeUser = {
  id: string
  profile: {
    name: string
    age: number
  }
}
```


#### DeepNonNullable 适用场景与不使用场景

适用于业务代码不想处理深层的判空处理 以及 后续续使用就不需要一堆 ?. 或 !

不要用在 真实可能为null 的数据上、不要直接用在接口返回类型上

推荐使用: 已做完整校验、已做默认值填充、数据已经 normalize、表单 submit 后的数据、后端保证返回完整字段


#### DeepNonNullable 是怎么实现的

```ts
type DeepNonNullable<T> = 
  T extends Function
    ? T
    : T extends Array<infer U>
      ? Array<DeepNonNullable<U>>
      : T extends Object
        ? { [K in keyof T]-?: DeepNonNullable<NonNullable<T[K]>> }
        : NonNullable<T>
```

对象逻辑

```ts
{
  [K in keyof T]-?: DeepNonNullable<NonNullable<T[K]>>
}
```

| 操作                  | 作用       |            |
| ------------------- | -------- | ---------- |
| `keyof T`           | 遍历所有属性   |            |
| `-?`                | 移除可选属性   |            |
| `NonNullable<T[K]>` | 去掉 `null | undefined` |
| `DeepNonNullable`   | 继续递归     |            |


## infer

> 定义: `infer` 的作用：在条件类型里，把“某一部分类型”提取出来，起个临时变量名来用
> infer = “如果这个类型长得像某种结构，那就把里面的某一部分‘扒出来’用”

经典例子: 使用 `infer` 提取 `Promise` 里的类型

```ts
type UnwrapPromise<T> = T extends Promise<infer R> ? R : T


type A = UnwrapPromise<Promise<number>>
// number


type B = UnwrapPromise<Promise<{ id: string }>> 
// { id: string }
```