# TS 全栈篇

git仓库地址: https://git.3rcd.com/classroom/ts-fullstack 本地代码仓库地址: /Users/chenyunfang/Desktop/3R/ts-fullstack

## 进度

- 开始: 2025/10/03
- 2025/11/24 chapter6
- 2025/12/18 chapter8
- 2026/03/16 chapter9
- 2026/03/31 chapter9 完成 (分支: feature/09)



!tips: jonasnodejs

## Tailwind 和 antd 样式冲突问题

## Server Action

什么是 `Server Action` ?

在 `App Router` 模式下 `Server Action`是一种新的机制, 可以在 `React组件中直接调用服务端函数` 而不用显示的创建 API 路由

原理:

> 原理上其实在react页面组件调用后端函数时会生成一个类似restful api的Http接口来访问，只不过这些操作next.js帮我们封装好了而已

```tsx
// app/action.tsx
'use server';
import { revalidatePath } from 'next/cache';

export async function submit(formData: FormData) {
    const name = formData.get('name');
    await saveToDB(name);
    revalidatePath('/'); // 重新验证缓存
}

// app/page.tsx
import { submit } from './actions';

export default function Page() {
    return (
        <form action={submit}>
            <input type="text" name="name" />
            <button type="submit">提交</button>
        </form>
    );
}
```

#### 特点

- 没有 `fetch`
- 没有 `api` 路由
- 表单提交后自动调用服务器函数

## `use server` 与 `use client`

- `use server`: 标识符是用于编写next.js的服务端渲染代码的。虽然，所有文件默认就是use server，但是类似这种只有纯后端操作代码的文件中最好还是显示的写上use server, 相对而言，与客户端有交互的组件则必须显示地加上'use client'

- `use client`: 这种客户端组件并不是代表是前端渲染的，其实也是后端渲染直出页面的。只不过在后端出页面后，对于一些交互功能（比如按钮点击，useEffect等），前端会进行一一对比，然后进行水合。所以，可以调用 `use server` 中的函数，且并不影响 `SEO`

> 再次提示：不加标识符的页面和组件默认就是服务端渲染（use server;）。而一些用到hooks的页面或组件需要加上use client;使其变成客户端渲染页面

## 为什么 useSearchParams() 必须包在 Suspense 中

在 `Next.js 13+（App Router）` 中，凡是使用了 `useSearchParams()`、`usePathname()`、`useRouter()` 的组件，都必须放在 <Suspense> 中，这是 Next.js 官方规定的行为。

原因并不是 React 本身的限制，而是 Next.js 对 URL 读操作采用了异步可挂起（suspense）机制。

官方解释: Hooks that read from the URL (useSearchParams, usePathname) can suspend during hydration. Therefore they must be wrapped in a Suspense boundary.


## Next.js 水合失败（Hydration Mismatch）是什么？如何排查与解决（面试官视角）

> 这是我在面试中经常会追问的点：**SSR 生成的 HTML 与客户端首次渲染的结果不一致**，React 在水合阶段会报警或丢弃服务端标记，表现为白屏、闪烁或控制台报错。

### 你先给我一个“面试版定义”

- **水合失败**：服务端输出的 HTML 与客户端首次渲染的 DOM 结构或文本内容不一致，React 无法安全地复用现有 DOM。
- **常见告警**：`Hydration failed because the initial UI does not match what was rendered on the server.`

### 典型原因（我会让你举 3~5 个）

1. **服务端与客户端的渲染条件不一致**
   - 例如直接在渲染中使用 `window`、`document`、`localStorage`、`navigator`。

2. **非确定性渲染**
   - 例如 `Math.random()`、`Date.now()`、`new Date()`、`Intl` 等导致首屏不一致。

3. **依赖请求参数或时序差异**
   - 例如 `useSearchParams()` / `usePathname()` 在 hydration 时读取 URL，或依赖 cookie/session 导致服务端与客户端渲染条件不一致。

4. **第三方组件或浏览器扩展改写 DOM**
   - 例如广告拦截器、翻译插件、主题插件改写 HTML。

5. **CSS/样式导致的 DOM 结构差异**
   - 例如条件渲染的 className 在 SSR 和 CSR 不一致，或 Tailwind/JIT 生成时序问题。

### 解决方案（我希望听到的回答）

1. **保证首屏渲染的确定性**
   - 避免在 render 阶段使用 `Math.random()`、`Date.now()`，改用 `useEffect` 或在服务端提前计算并传入。

2. **只在客户端访问浏览器 API**
   - 将浏览器相关逻辑放到 `useEffect` 或 `useLayoutEffect`，或封装 `ClientOnly` 组件。

3. **必要时使用动态导入禁用 SSR**
   - 对纯客户端组件使用 `dynamic(() => import('...'), { ssr: false })`。

4. **对 URL 读取类 Hooks 进行 Suspense 包裹**
   - 按 Next.js 规则使用 `<Suspense>`，避免 hydration 时 URL 读取挂起导致不一致。

5. **统一服务端与客户端的数据来源**
   - 例如使用 `cookies()`/`headers()` 获取的值要保证与客户端一致或延迟到客户端阶段再使用。

### 面试加分项（资深候选人会说的）

- **能定位问题**：通过 React 控制台告警、对比 SSR HTML 与 CSR 首次渲染输出。
- **能解释根因**：不是“React 的锅”，而是“首屏渲染的不可确定性”。
- **能给可落地手段**：用 `useEffect`、`Suspense`、`dynamic ssr:false`、`ClientOnly`。

### 如何对比 SSR HTML 与 CSR 首次渲染输出 ?

在 Network 里找到文档响应，复制响应体作为 SSR HTML, 在 Elements 面板复制当前 DOM

结论式回答: 我会拿到 `服务端响应 HTML` 与 `水合后的 DOM` 进行逐点对比，重点看首屏文本/结构/className 是否一致。这能快速定位是 SSR 还是 CSR 引入了不一致渲染。

## auto、force-static、force-dynamic、

```ts
export const dynamic = 'auto';          // 默认
export const dynamic = 'force-static';  // 强制静态
export const dynamic = 'force-dynamic'; // 强制动态
```

1. `auto（默认）`

Next 自己分析：能静态就静态, 不能才动态


2. `force-static`

强制静态, 常用于: 营销页、文档页、不关心实时数据


3. `force-dynamic`

强制动态

适用场景: 
  - 依赖实时 `Query` 参数  `const searchParams = await props.searchParams`
  - 依赖 cookie / session / 登录态  `cookies().get('token')`
  - 强依赖最新数据, 不允许缓存, 一定是 SSR


### Next 15 默认在“偷偷帮你做什么”

> App Router（Next 13+ / 15） Next 会自动判断：这个页面能不能静态化

如果页面里出现这些: 
  - 没有 `cookies()`

  - 没有 `headers()`

  - 没有 `searchParams` 参与渲染

  - `fetch` 都是可缓存的

👉 `Next 会自动把页面当成 SSG（静态页面）`

