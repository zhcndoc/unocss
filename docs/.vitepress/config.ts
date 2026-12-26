import type { DefaultTheme } from 'vitepress'
import { transformerTwoslash } from '@shikijs/vitepress-twoslash'
import { createTwoslasher } from '@unocss/twoslash'
import { defineConfig } from 'vitepress'
import { groupIconMdPlugin } from 'vitepress-plugin-group-icons'
import llmstxt from 'vitepress-plugin-llms'
import { version } from '../../package.json' with { type: 'json' }

const ogUrl = 'https://unocss.zhcndoc.com/'
const ogImage = `${ogUrl}og.png#1`
const title = 'UnoCSS 中文文档'
const description = '即时按需生成的原子化 CSS 引擎'

const Guides = [
  { text: '入门指南', link: '/guide/' },
  { text: '为什么选择 UnoCSS？', link: '/guide/why' },
  { text: '预设', link: '/guide/presets' },
  { text: '样式重置', link: '/guide/style-reset' },
  { text: '配置文件', link: '/guide/config-file' },
  { text: '提取 & 安全列表', link: '/guide/extracting' },
] satisfies DefaultTheme.NavItemWithLink[]

const Configs = [
  { text: '概述', link: '/config/' },
  { text: '规则', link: '/config/rules' },
  { text: '变体', link: '/config/variants' },
  { text: '快捷方式', link: '/config/shortcuts' },
  { text: '主题', link: '/config/theme' },
  { text: '提取器', link: '/config/extractors' },
  { text: '预检', link: '/config/preflights' },
  { text: '安全列表', link: '/config/safelist' },
  { text: '层', link: '/config/layers' },
  { text: '预设', link: '/config/presets' },
  { text: '转换器', link: '/config/transformers' },
  { text: '处理器', link: '/config/processors' },
  { text: '自动完成', link: '/config/autocomplete' },
] satisfies DefaultTheme.NavItemWithLink[]

const Integrations = [
  { text: 'Vite', link: '/integrations/vite' },
  { text: 'Nuxt', link: '/integrations/nuxt' },
  { text: 'Next', link: '/integrations/next' },
  { text: 'Astro', link: '/integrations/astro' },
  { text: 'Svelte Scoped', link: '/integrations/svelte-scoped' },
  { text: 'Webpack', link: '/integrations/webpack' },
  { text: 'Rollup 与 Rolldown', link: '/integrations/rollup' },
  { text: 'Runtime', link: '/integrations/runtime' },
  { text: 'CLI', link: '/integrations/cli' },
  { text: 'PostCSS', link: '/integrations/postcss' },
  { text: 'ESLint', link: '/integrations/eslint' },
  { text: 'Twoslash', link: '/integrations/twoslash' },
  { text: 'LSP Support', link: '/integrations/lsp' },
  { text: 'VS Code Extension', link: '/integrations/vscode' },
  { text: 'JetBrains IDE Plugin', link: '/integrations/jetbrains' },
  { text: 'Zed Extension', link: '/integrations/zed' },
] satisfies DefaultTheme.NavItemWithLink[]

const Presets = [
  { text: 'Mini', link: '/presets/mini' },
  { text: 'Wind3', link: '/presets/wind3' },
  { text: 'Wind4', link: '/presets/wind4' },
  { text: '图标', link: '/presets/icons' },
  { text: '属性化', link: '/presets/attributify' },
  { text: '排版', link: '/presets/typography' },
  { text: 'Web 字体', link: '/presets/web-fonts' },
  { text: 'Legacy 兼容', link: '/presets/legacy-compat' },
  { text: '标签化', link: '/presets/tagify' },
  { text: 'rem 转 px', link: '/presets/rem-to-px' },
] satisfies DefaultTheme.NavItemWithLink[]

const Transformers = [
  { text: '变体组', link: '/transformers/variant-group' },
  { text: '指令', link: '/transformers/directives' },
  { text: '编译类', link: '/transformers/compile-class' },
  { text: 'Attributify JSX', link: '/transformers/attributify-jsx' },
] satisfies DefaultTheme.NavItemWithLink[]

const Extractors = [
  { text: 'Pug 提取器', link: '/extractors/pug' },
  { text: 'MDC 提取器', link: '/extractors/mdc' },
  { text: 'Svelte 提取器', link: '/extractors/svelte' },
  { text: '任意变体提取器', link: '/extractors/arbitrary-variants' },
] satisfies DefaultTheme.NavItemWithLink[]

const Processors = [
  { text: 'Lightning CSS', link: '/processors/lightningcss' },
] satisfies DefaultTheme.NavItemWithLink[]

const Tools = [
  { text: '检查器', link: '/tools/inspector' },
  { text: '核心', link: '/tools/core' },
  { text: '自动完成', link: '/tools/autocomplete' },
] satisfies DefaultTheme.NavItemWithLink[]

const Resources: DefaultTheme.NavItemWithLink[] = [
  { text: '交互式文档', link: '/interactive/', target: '_blank' },
  { text: '在线体验', link: '/play/', target: '_blank' },
  { text: '教程', link: 'https://tutorial.unocss.dev/', target: '_blank' },
]

const Introes: DefaultTheme.NavItemWithLink[] = [
  { text: '团队', link: '/team' },
]

const Nav: DefaultTheme.NavItem[] = [
  {
    text: '指南',
    items: [
      {
        text: '指南',
        items: Guides,
      },
    ],
    activeMatch: '^/guide/',
  },
  {
    text: '集成',
    items: [
      {
        text: '概述',
        link: '/integrations/',
      },
      {
        text: '集成',
        items: Integrations,
      },
      {
        text: '示例',
        link: '/integrations/#examples',
      },
    ],
    activeMatch: '^/integrations/',
  },
  {
    text: '配置',
    items: [
      {
        text: '配置文件',
        link: '/guide/config-file',
      },
      {
        text: '概念',
        items: Configs,
      },
    ],
    activeMatch: '^/config/',
  },
  {
    text: '预设',
    items: [
      {
        text: '概述',
        link: '/presets/',
      },
      {
        text: '社区预设',
        link: 'https://github.com/unocss-community',
      },
      {
        text: '预设',
        items: Presets,
      },
      {
        text: '转换器',
        items: Transformers,
      },
      {
        text: '提取器',
        items: Extractors,
      },
      {
        text: '处理器',
        items: Processors,
      },
    ],
    activeMatch: '^/(presets|transformers|extractors|processors)/',
  },
  {
    text: '资源',
    items: [
      ...Resources,
      {
        items: Introes,
      },
    ],
  },
  {
    text: `v${version}`,
    items: [
      {
        text: '发行说明',
        link: 'https://github.com/unocss/unocss/releases',
      },
      {
        text: '贡献',
        link: 'https://github.com/unocss/unocss/blob/main/.github/CONTRIBUTING.md',
      },
      {
        component: 'RainbowAnimationSwitcher',
        props: {
          text: 'Rainbow Animation',
        },
      },
    ],
  },
]

const SidebarGuide: DefaultTheme.SidebarItem[] = [
  {
    text: '指南',
    items: Guides,
  },
  {
    text: '集成',
    items: [
      {
        text: '概述',
        link: '/integrations/',
      },
      ...Integrations,
      {
        text: '示例',
        link: '/integrations/#examples',
      },
    ],
  },
  {
    text: '配置',
    link: '/config/',
  },
  {
    text: '预设',
    link: '/presets/',
  },
]

const SidebarPresets: DefaultTheme.SidebarItem[] = [
  {
    text: '概述',
    link: '/presets/',
  },
  {
    text: '预设',
    collapsed: false,
    items: Presets,
  },
  {
    text: '社区预设',
    link: 'https://github.com/unocss-community',
  },
  {
    text: '转换器',
    collapsed: false,
    items: Transformers,
  },
  {
    text: '提取器',
    collapsed: false,
    items: Extractors,
  },
  {
    text: '处理器',
    collapsed: false,
    items: Processors,
  },
  {
    text: '其他包',
    collapsed: false,
    items: Tools,
  },
]

const SidebarConfig: DefaultTheme.SidebarItem[] = [
  {
    text: '配置',
    collapsed: false,
    items: Configs,
  },
  {
    text: '配置文件',
    link: '/guide/config-file',
  },
]

export default defineConfig({
  lang: 'zh-CN',
  locales: {
    root: {
      label: '中文',
      lang: 'zh-CN',
    },
    en: {
      label: 'Русский',
      lang: 'ru',
      link: 'https://dragomano.github.io/unocss-russian/',
    },
  },
  title,
  titleTemplate: ':title - UnoCSS 中文文档',
  description,
  outDir: './dist',
  head: [
    [
      'link',
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
    [
      'link',
      {
        rel: 'alternate icon',
        href: '/favicon.ico',
        type: 'image/png',
        sizes: '16x16',
      },
    ],
    [
      'meta',
      { name: 'author', content: 'Anthony Fu' },
    ],
    [
      'meta',
      { property: 'og:type', content: 'website' },
    ],
    [
      'meta',
      { name: 'og:title', content: title },
    ],
    [
      'meta',
      { name: 'og:description', content: description },
    ],
    [
      'meta',
      { property: 'og:image', content: ogImage },
    ],
    [
      'meta',
      { name: 'twitter:title', content: title },
    ],
    [
      'meta',
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    [
      'meta',
      { name: 'twitter:image', content: ogImage },
    ],
    [
      'meta',
      { name: 'twitter:site', content: '@antfu7' },
    ],
    [
      'meta',
      { name: 'twitter:url', content: ogUrl },
    ],
    [
      'link',
      {
        rel: 'search',
        type: 'application/opensearchdescription+xml',
        href: '/search.xml',
        title: 'UnoCSS',
      },
    ],
  ],
  lastUpdated: true,
  cleanUrls: true,
  ignoreDeadLinks: [/^\/play/, /^\/interactive/, /:\/\/localhost/],
  sitemap: {
    hostname: 'https://unocss.zhcndoc.com',
  },
  markdown: {
    theme: {
      light: 'vitesse-light',
      dark: 'vitesse-dark',
    },
    // Preload the grammars the twoslash transformers depend on, so a cold
    // build can't race on a lazily-loaded language ("Language `html` not
    // found") — otherwise intermittent in the Netlify deploy build.
    languages: ['vue', 'html'],
    codeTransformers: [
      transformerTwoslash({
        processHoverInfo: info => info.replace(/_unocss_core\./g, ''),
      }),
      transformerTwoslash({
        langs: ['vue', 'html'],
        twoslasher: createTwoslasher(),
      }),
    ],
    config(md) {
      md.use(groupIconMdPlugin)
    },
  },

  vite: {
    plugins: [
      ...llmstxt({
        domain: 'https://unocss.zhcndoc.com',
      }),
    ],
  },
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh',
    },
    en: {
      label: 'English',
      lang: 'en',
      link: 'https://unocss.dev/',
    },
  },
  themeConfig: {
    logo: '/logo.svg',
    nav: Nav,
    // eslint-disable-next-line ts/ban-ts-comment
    // @ts-expect-error
    localeLinks: {
      text: '简体中文',
      items: [{ text: 'English', link: 'https://unocss.dev/' }],
    },

    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档',
              },
              modal: {
                noResultsText: '无法找到相关结果',
                resetButtonTitle: '清除查询条件',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                },
              },
            },
          },
        },
      },
    },

    sidebar: {
      '/guide/': SidebarGuide,
      '/integrations/': SidebarGuide,

      '/tools/': SidebarPresets,
      '/presets/': SidebarPresets,
      '/transformers/': SidebarPresets,
      '/extractors/': SidebarPresets,
      '/processors/': SidebarPresets,

      '/config/': SidebarConfig,
    },
    editLink: {
      text: '在 GitHub 上编辑此页面',
      pattern: 'https://github.com/zhcndoc/unocss/tree/main/docs/:path',
    },
    docFooter: {
      prev: '上一页',
      next: '下一页',
    },
    outline: {
      label: '页面导航',
    },
    lastUpdated: {
      text: '最后更新于',
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium',
      },
    },
    langMenuLabel: '多语言',
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '菜单',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    socialLinks: [
      { icon: 'bluesky', link: 'https://bsky.app/profile/unocss.dev' },
      { icon: 'github', link: 'https://github.com/unocss/unocss' },
      { icon: 'discord', link: 'https://chat.antfu.me' },
    ],
    footer: {
      message: `<a style="text-decoration: none;" target="_blank" href="https://www.zhcndoc.com">简中文档</a>`,
      copyright: '<a style="text-decoration: none;" rel="nofollow" target="_blank" href="https://beian.miit.gov.cn">沪ICP备2024070610号-3</a>',
    },
  },
})
