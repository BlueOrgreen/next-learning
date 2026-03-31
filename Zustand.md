# Zustand

## immer中间件

```tsx
// src/app/demo/_components/zustand/store.ts
import { immer } from 'zustand/middleware/immer';
/**
 * 状态池创建函数
 */
const createLayoutStore = () =>
    create<LayoutOptions & LayoutActions>()(
        immer((set) => ({
            // ...
            changeTheme: (value) =>
                set((state) => {
                    if (!isNil(value.sidebar)) {
                        state.theme.sidebar = value.sidebar;
                        state.theme.header = state.theme.sidebar === 'light' ? 'dark' : 'light';
                    } else if (!isNil(value.header)) {
                        state.theme.header = value.header;
                        state.theme.sidebar = state.theme.header === 'light' ? 'dark' : 'light';
                    }
                }),
        })),
    );
```

## 防止重复渲染

如果需要直接从状态中拿多个对象会造成重复渲染，我们可以使用 `useShallow` 解决。例如

```tsx
// src/app/demo/_components/zustand/index.tsx
const Sider: FC = () => {
    const {
        mode,
        theme: { sidebar },
    } = useLayoutStore(useShallow((state) => ({ mode: state.mode, theme: state.theme })));
    const {
        // colorBgContainer 就是白色
        token: { colorBgContainer },
    } = theme.useToken();
    return (
        <AntdSider style={{ background: sidebar === 'dark' ? '' : colorBgContainer }}>
            {mode === 'side' && (
                <div className="bg-slate-500 w-3/4 h-10 mx-auto my-7" />
            )}
            <Menu />
        </AntdSider>
    );
};
```

## 存储数据

可以使用 `persist` 中间件，把状态中某些数据存储在 `localstorage` 里面。那么在重新打开或刷新页面时还会保持设定的状态

```tsx
// src/app/demo/_components/zustand/store.ts
const createLayoutStore = () =>
    create<LayoutOptions & LayoutActions>()(
        immer(
            persist(
                (set) => ({
                    // ...
                }),
                {
                    name: 'zustand-demo',
                },
            ),
        ),
    );
```


## devtools 中间件

```tsx
// src/app/demo/_components/zustand/store.ts
const createLayoutStore = () =>
    create<LayoutOptions & LayoutActions>()(
        immer(
            devtools(
                persist(
                    (set) => ({
                       //...
                    }),
                    {
                        name: 'zustand-demo',
                    },
                ),
                { name: 'zustandDemo' },
            ),
        ),
    );
```

## 状态订阅

使用 `subscribeWithSelector` 中间件可以订阅状态的更改

```tsx
// src/app/demo/_components/zustand/store.ts
const createLayoutStore = () =>
    create<LayoutOptions & LayoutActions>()(
        subscribeWithSelector(
            immer(
                devtools(
                    persist(
                       // ...
                        }),
                        {
                            name: 'zustand-demo',
                        },
                    ),
                    { name: 'zustandDemo' },
                ),
            ),
        ),
    );


const useLayoutStore = createLayoutStore();
useLayoutStore.subscribe(
    (state) => state.theme,
    (value) => {
        console.log(value);
    },
);
export { useLayoutStore };
```

也可以在第一次渲染组件时就触发订阅，同时加上对象深度对比

```tsx
// src/app/demo/_components/zustand/store.ts
import { shallow } from 'zustand/shallow';
useLayoutStore.subscribe(
    (state) => state.theme,
    (value) => {
        console.log(value);
    },
    {
        equalityFn: shallow,
        fireImmediately: true,
    },
);
```