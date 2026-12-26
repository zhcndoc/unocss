---
outline: deep
---

# 提取

UnoCSS 通过在你的代码库中搜索工具的使用，按需生成相应的 CSS。我们称这一过程为 **提取**。

## 内容来源

UnoCSS 支持从多个来源提取工具的使用：

- [构建工具管道](#从构建工具管道提取) - 直接从构建工具管道中提取
- [文件系统](#从文件系统提取) - 通过读取和监视文件从文件系统中提取
- [内联](#从内联文本提取) - 从内联纯文本中提取

来自不同来源的工具使用将合并在一起，生成最终的 CSS。

### 从构建工具管道提取

这在 [Vite](/integrations/vite)（所有模式）、[Webpack](/integrations/webpack) 和 [Rollup](/integrations/rollup) 集成以及语言服务器中均受支持。

UnoCSS 将读取经过构建工具管道的内容，并从中提取工具的使用。这是提取的最有效和准确的方法，因为我们仅智能地提取在你的应用中实际使用的工具，且提取过程中不进行额外的文件 I/O 操作。

默认情况下，UnoCSS 会从构建流程中的 `.jsx`、`.tsx`、`.vue`、`.md`、`.html`、`.svelte`、`.astro`、`.marko` 等扩展名的文件中提取工具类的使用，并按需生成相应的 CSS。`.js` 和 `.ts` 文件**默认不包含**。

要配置它们，你可以更新你的 `uno.config.ts`：

```ts [uno.config.ts]
export default defineConfig({
  content: {
    pipeline: {
      include: [
        // 默认
        /\.(vue|svelte|[jt]sx|vine.ts|mdx?|astro|elm|php|phtml|marko|html)($|\?)/,
        // 包括 js/ts 文件
        'src/**/*.{js,ts}',
      ],
      // 排除文件
      // exclude: []
    },
  },
})
```

`include` 和 `exclude` 会同时匹配 `process.cwd()` 与构建工具报告的根目录（通常是项目根目录）。因此，当集成报告的根目录是某个子目录时（例如 Nuxt 报告的 `srcDir`），这些选项仍能正常工作。

`include` 或 `exclude` 显式设置为空列表时表示“不设限制”：`include: []` 会从管道中的所有模块提取内容，而 `exclude: []` 不会排除任何内容。使用 `mergeConfigs()` 合并配置后也是如此。

使用 `mergeConfigs()` 合并配置时，如果其中没有任何配置声明某个选项，该选项会回退到默认值，而不是变为空列表。如果你希望合并后的配置扫描所有模块，请显式设置 `include: []`。

#### 匹配模式说明

指定列表会**替换**该选项的默认值，而不是在默认值基础上追加；空列表则会移除过滤器对应的一侧：

| 配置                       | 行为                                                                                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 未设置 `pipeline`          | 使用默认的 `include` 和默认的 `exclude`（`cssIdRE`）                                       |
| `include: ['src/**/*.ts']` | 替换默认的 `include`：仅扫描 `.ts` 文件，不再扫描 `.vue` 文件                              |
| `exclude: [/\.spec\.ts$/]` | 替换默认的 `exclude`：默认不再排除 CSS 文件，但它们仍不匹配 `include`                      |
| `include: []`              | 不限制 `include`（所有模块都作为候选项），仍应用默认的 `exclude`                           |
| `exclude: []`              | 不排除任何内容，但文件仍须匹配 `include` 才会被扫描                                        |
| `include: [], exclude: []` | 扫描所有模块（虚拟 `\0` ID 除外）                                                          |
| `pipeline: false`          | 禁用管道提取；仍会提取 `content.inline` 和魔法注释指定的文件                               |
| 多个配置                   | `include`/`exclude` 以并集方式合并；只要有一个配置设为 `pipeline: false`，就会禁用管道提取 |

使用默认匹配模式时，`src/` 下的文件处理结果如下：

| 配置                            | `.vue` | `.ts` | `.css` | `.spec.ts` | 虚拟模块 |
| ------------------------------- | :----: | :---: | :----: | :--------: | :-----: |
| 默认配置                        |   ✓    |   ✗   |   ✗    |     ✗      |    ✗     |
| `include: []`                   |   ✓    |   ✓   |   ✗    |     ✓      |    ✗    |
| `include: [], exclude: []`      |   ✓    |   ✓   |   ✓    |     ✓      |    ✗    |
| `include: ['src/**/*.ts']`      |   ✗    |   ✓   |   ✗    |     ✓      |    ✗    |
| 上述配置 + `exclude: []`        |   ✗    |   ✓   |   ✗    |     ✓      |    ✗     |
| `exclude: [/\.spec\.ts$/]`      |   ✓    |   ✗   |   ✗    |     ✗      |    ✗    |
| `include: [/\.vue$/, /\.css$/]` |   ✓    |   ✗   |   ✗    |     ✗      |    ✗    |
| 上述配置 + `exclude: []`        |   ✓    |   ✗   |   ✓    |     ✗      |    ✗     |
| `pipeline: false`               |   ✗    |   ✗   |   ✗    |     ✗      |    ✗    |

`include: []` 并不表示“什么都不扫描”，而是移除 `include` 限制，仍由默认的 `exclude` 决定扫描范围。`exclude: []` 本身不会添加文件，只会移除默认的 CSS 排除规则，因此文件仍须匹配 `include`。

`pipeline: false` 只会关闭管道过滤器本身：始终会提取 `content.inline`，而包含 `@unocss-include` 的文件仍会加入提取。`content.filesystem` 是独立的数据源：PostCSS 等直接扫描该数据源的集成会忽略 `pipeline: false`；Vite、Webpack 和 Rollup 提取器则会让每个匹配的文件经过管道过滤器。上表中的结果均假设文件没有魔法注释。

你还可以在需要 UnoCSS 扫描的文件中的任意位置添加 `@unocss-include` 魔法注释，以逐个文件为单位。这对于需要扫描 `*.js` 或 `*.ts` 文件时尤其有用，需在配置中包含所有 js/ts 文件作为扫描目标。

```ts
// ./some-utils.js

// 由于 `.js` 文件未默认包含，
// 以下注释告知 UnoCSS 强制扫描此文件。
// @unocss-include
export const classes = {
  active: 'bg-primary text-white',
  inactive: 'bg-gray-200 text-gray-500',
}
```

同样，你也可以添加 `@unocss-ignore` 来跳过整个文件的扫描和转换。

如果你想让 UnoCSS 跳过一块代码而不在任何提取文件中被提取，你可以使用 `@unocss-skip-start` 和 `@unocss-skip-end` 作为成对使用。请注意，它必须 **成对使用** 才能生效。

```html
<p class="text-green text-xl">绿色大号</p>

<!-- @unocss-skip-start -->
<!-- `text-red` 将不会被提取 -->
<p class="text-red">红色</p>
<!-- @unocss-skip-end -->
```

### 从文件系统提取

在使用没有访问构建工具管道的集成的情况下（例如 [PostCSS](/integrations/postcss) 插件），或者在与后端框架集成时，因为代码没有经过管道，你可以手动指定要提取的文件。

```ts [uno.config.ts]
export default defineConfig({
  content: {
    filesystem: [
      'src/**/*.php',
      'public/*.html',
    ],
  },
})
```

符合条件的文件将直接从文件系统读取，并在开发模式下监视其变化。

匹配模式会相对于 `process.cwd()` 和构建工具报告的根目录（通常是项目根目录）解析。建议使用正斜杠：在 Windows 上，反斜杠（例如由 `path.join()` 生成的反斜杠）会规范化为 `/`；在其他平台上，反斜杠会被视为转义字符。

### 从内联文本提取

此外，你还可以从可能从其他地方检索到的内联文本中提取工具的使用。

你也可以传递一个异步函数以返回内容。但请注意，该函数将在构建时只调用一次。

```ts [uno.config.ts]
export default defineConfig({
  content: {
    inline: [
      // 纯文本
      '<div class="p-4 text-red">一些文本</div>',
      // 异步获取器
      async () => {
        const response = await fetch('https://example.com')
        return response.text()
      },
    ],
  },
})
```

## 限制

由于 UnoCSS 在 **构建时** 工作，这意味着只有静态呈现的工具将被生成并打包到你的应用中。动态使用或在运行时从外部资源获取的工具可能 **不会** 被检测或应用。

### 安全列表

有时你可能想使用动态连接，例如：

```html
<div class="p-${size}"></div>
<!-- 这将不起作用！ -->
```

由于 UnoCSS 在构建时使用静态提取，因此在编译时它无法知道所有工具的组合。为此，你可以配置 `safelist` 选项。

```ts [uno.config.ts]
safelist: 'p-1 p-2 p-3 p-4'.split(' ')
```

对应的 CSS 将始终生成：

<!-- eslint-skip -->

```css
.p-1 { padding: 0.25rem; }
.p-2 { padding: 0.5rem; }
.p-3 { padding: 0.75rem; }
.p-4 { padding: 1rem; }
```

或者更灵活地：

```ts [uno.config.ts]
safelist: [
  ...Array.from({ length: 4 }, (_, i) => `p-${i + 1}`),
]
```

如果你寻求在运行时进行真正的动态生成，你可能需要查看 [@unocss/runtime](/integrations/runtime) 包。

### 静态列表组合

解决动态构造工具限制的另一种方法是，你可以使用一个对象列出所有组合 **静态**。例如，如果你想要这个：

```html
<div class="text-${color} border-${color}"></div>
<!-- 这将不起作用！ -->
```

你可以创建一个对象，列出所有组合（假设你知道想要使用的 `color` 的所有可能值）

```ts
// 由于它们是静态的，UnoCSS 将能够在构建时提取它们
const classes = {
  red: 'text-red border-red',
  green: 'text-green border-green',
  blue: 'text-blue border-blue',
}
```

然后在你的模板中使用它：

```html
<div class="${classes[color]}"></div>
```

### 黑名单

和 `safelist` 一样，你也可以配置 `blocklist` 来阻止生成某些工具类。这有助于排除提取时的误匹配。

在多人协作的大型项目中，同样的效果可以用不同的工具类语法写出。例如，不同开发者可能分别使用 `border`、`border-1` 或 `b` 来生成同样的 CSS。这会在样式表里产生重复规则，给代码评审带来不一致，也会增大 CSS 产物。借助 `blocklist`，你可以**在整个代码库中统一使用一种标准写法**，阻止冗长或不规范的写法，并提示开发者使用推荐的形式。配合 `@unocss/eslint-plugin`，它可以自动执行样式规范，将工具类限制在设计系统的令牌范围内，强制使用最短的别名，并禁止任意值，让大型项目的 CSS 体积和代码风格保持一致。

#### 匹配器类型 {#matcher-types}

`blocklist` 支持三种匹配器：

**字符串** — 精确匹配：

```ts [uno.config.ts]
blocklist: [
  'p-1', // 精确匹配并阻止 p-1
  'tab', // 精确匹配并阻止 tab
]
```

**正则表达式** — 模式匹配（使用 `.test()`）：

```ts [uno.config.ts]
blocklist: [
  /^p-[2-4]$/, // 阻止 p-2、p-3、p-4
  /^border$/, // 阻止 "border" 但不阻止 "border-2"
]
```

**函数** — 自定义逻辑，返回真值即阻止：

```ts [uno.config.ts]
blocklist: [
  s => s.endsWith('px'), // 阻止所有以 px 结尾的类名
  s => s.split('-').length > 4, // 阻止嵌套层级过深的工具类
]
```

#### 消息提示

每个匹配器可以可选地用一个包含说明阻止原因的 `message` 的元组包装。消息可以是静态字符串，也可以是接收被匹配选择器的回调：

```ts [uno.config.ts]
blocklist: [
  // static message
  [
    /^border$/,
    { message: 'use shorter "b"' }
  ],

  // dynamic message — receives the blocked selector
  [
    /^border(?:-[btrlxy])?$/,
    {
    // e.g. "border-y" → 'use shorter "b-y"'
      message: v => `use shorter "${v.replace(/^border/, 'b')}"`
    }
  ],
]
```

与 `@unocss/eslint-plugin` 配合使用时，消息会显示在 lint 输出中：

```shell
"border" 在黑名单中：请使用更短的 "b"
```

如果没有 ESLint 插件，被阻止的工具类将静默地从 CSS 生成中排除，开发者不会收到反馈。
**建议结合使用 `@unocss/eslint-plugin` 和 blocklist 规则**，以便在开发期间显示可操作的消息。

#### 变体处理

黑名单会在 **去除变体之前和之后** 检查选择器。
阻止 `p-1` 的规则也会阻止 `hover:p-1`、`md:p-1`、`dark:p-1` 等。
你不需要在黑名单模式中考虑变体前缀。

#### 合并行为

所有预设和用户配置的黑名单规则会被 **合并** — 它们会累积，不会相互覆盖。
任何在任一预设或用户配置中被阻止的工具都会保持被阻止状态。

#### 类型参考

```ts
type BlocklistValue = string | RegExp | ((selector: string) => boolean | null | undefined)
type BlocklistRule = BlocklistValue | [BlocklistValue, BlocklistMeta]

interface BlocklistMeta {
  /**
   * 用于显示阻止原因的自定义消息。
   */
  message?: string | ((selector: string) => string)
}
```

### 黑名单模式示例

以下是一些常见的黑名单使用模式，帮助你更有效地使用黑名单。

#### 强制使用更简短的别名

由于 UnoCSS 支持多种语法实现相同的 CSS 输出，你可以阻止冗长形式，推荐更简洁的形式：

```ts [uno.config.ts]
blocklist: [
  // "border" → "b", "border-t" → "b-t"
  [
    /^border(?:-[btrlxy])?$/,
    {
      message: v => `use shorter "${v.replace(/^border/, 'b')}"`
    }
  ],

  // "opacity-50" → "op-50"
  // "backdrop-opacity-50" → "backdrop-op-50"
  [
    /^(?:backdrop-)?opacity-(.+)$/,
    {
      message: v => `use shorter "${v.replace(/opacity-/, 'op-')}"`
    }
  ],

  // "whitespace-nowrap" → "ws-nowrap"
  [
    /^whitespace-.+$/,
    {
      message: v => `use shorter "${v.replace(/^whitespace-/, 'ws-')}"`
    }
  ],

  // simple static aliases work well for one-to-one replacements
  [
    /^flex-grow$/,
    { message: 'use shorter "grow"' }
  ],
  [
    /^flex-shrink$/,
    { message: 'use shorter "shrink"' }
  ],
  [
    /^inline-block$/,
    { message: 'use shorter "i-block"' }
  ], // you can point to your custom shortcuts as well
]
```

#### 限制为设计系统的令牌

你可以根据设计系统配置动态生成黑名单模式，确保只使用有效令牌。
使用负向前瞻来允许有效值，其它全部阻止：

```ts [uno.config.ts]
import { theme } from './my-design-system'

// Helper to join object keys into a regex alternation
const keys = (obj: Record<string, any>) => Object.keys(obj).join('|')

blocklist: [
  // Only allow font families defined in the design system
  [
    new RegExp(`^font-(?!(?:${keys(theme.fontFamily)}|\\$)$).+$`),
    {
      message: `use design system font families: ${Object.keys(theme.fontFamily).join(', ')}`
    }
  ],

  // Only allow shadow values from the design system
  [
    new RegExp(`^shadow-(?!(?:${keys(theme.boxShadow)}|\\$)).+$`),
    {
      message: `only design system shadow values are allowed.`
    }
  ],
]
```

::: tip
正则中的 `\\$` 允许 CSS 变量引用（例如 `font-$myVar`）通过，因为它们在运行时解析，无法静态验证。
:::

#### 将原生单位转换为刻度值

如果你的项目使用 UnoCSS 默认的间距刻度（1 单位 = 0.25rem = 4px），你可以阻止原生的 `px` 和 `rem` 值，并建议使用刻度等价的值：

```ts [uno.config.ts]
blocklist: [
  // "mt-16px" → "mt-4"
  // "p-[8px]" → "p-2"
  // "w-2rem" → "w-8"
  [
    /^.+-\[?[\d.]+(?:px|rem)\]?$/,
    {
      message: (s) => {
      // since message() only receives the matched selector string, not the regex
      // we have to match it again to extract capture groups from the blocklist matcher
        const m = s.match(/\[?(?<v>[\d.]+)(?<u>px|rem)\]?$/)!
        const { v, u } = m.groups!
        const scale = u === 'rem'
          ? +v * 4
          : +v / 4
        return `use spacing scale value: ${s.slice(0, -m[0].length)}${scale}`
      }
    }
  ],
]
```

#### 移除不必要的方括号

UnoCSS 的任意值括号 `[...]` 经常不必要，当值本身已经合法时可以省略：

```ts [uno.config.ts]
blocklist: [
  // "w-[50%]" → "w-50%"
  [
    /^(w|h|min-[wh]|max-[wh]|top|right|bottom|left)-\[\d+%\]$/,
    {
      message: (v) => {
        const value = v.match(/\[(\d+%)\]/)?.[1] || ''
        return `use shorter ${v.replace(/-\[\d+%\]/, `-${value}`)}`
      }
    }
  ],

  // "outline-[#ff0000]" → "outline-#ff0000"
  [
    /^[a-z-]+-\[#[0-9a-fA-F]{3,6}\]$/,
    {
      message: v => `use shorter ${v.replace(/\[#/, '#').replace(/\]/, '')}`
    }
  ],
]
```

#### 强制约定

阻止违反项目特定架构决策的模式：

```ts [uno.config.ts]
blocklist: [
  // Prevent redundant breakpoint — if "sm" equals 0, it's always active
  // in mobile-first responsive design and should not be specified
  [
    /^sm:/,
    {
      message: v => `sm: breakpoint is redundant, use "${v.replace(/^sm:/, '')}"`
    }
  ],

  // Force separate utility classes instead of slash opacity notation.
  // Separate utilities have a higher chance of reuse than slashed combinations,
  // which helps reduce the resulting CSS bundle size
  // "bg-red-500/50" → "bg-red-500 bg-op-50"
  [
    /^(c|bg)-.+\/\d+$/,
    {
      message: 'use separate opacity class instead of slash notation (e.g., "bg-red bg-op-50").'
    }
  ],

  // Decompose shorthands into reusable individual properties.
  // Same principle — separate utilities reduce CSS bundle size
  // "size-4" → "w-4 h-4"
  [
    /^size-(.+)$/,
    {
      message: (v) => {
        const size = v.match(/^size-(.+)$/)?.[1]
        return `use "w-${size} h-${size}" for independent control`
      }
    }
  ],
]
```
