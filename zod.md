

## zod

```ts
// src/app/_components/post/types.ts
export type PostFormData = z.infer<ReturnType<typeof generatePostFormValidator>>;
```

#### 解析

1. `generatePostFormValidator`
    - 这是一个函数，返回一个 Zod 验证器（schema）
    - 具体作用是定义表单字段的验证规则

2. `typeof generatePostFormValidator`
    - 获取 `generatePostFormValidator` 函数的类型

3. `ReturnType<typeof generatePostFormValidator>`
    - 获取函数返回值的类型
    - 即 Zod schema 的类型（如 ZodObject<{...}>）

4. `z.infer<...>`
    - 这是 `Zod` 提供的工具类型
    - 从 Zod schema 中提取出对应的 TypeScript 类型


#### 总结

| 部分 | 作用 |
|------|------|
| `generatePostFormValidator` | 定义 Zod 验证规则 |
| `ReturnType` | 获取函数返回值类型 |
| `z.infer` | 从 Zod schema 提取 TypeScript 类型 |


