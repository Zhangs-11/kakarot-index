# Kakarot Index

个人网站，线上地址 https://kakarot-index.kakarot-space.workers.dev/ 。用 [Astro](https://docs.astro.build/zh-cn/) 生成静态页面，部署到 Cloudflare Workers。

## 日常维护

第一次使用先安装依赖：

```bash
npm install
```

本地预览（会显示草稿），浏览器打开终端里给出的地址，一般是 http://localhost:4321 ：

```bash
npm run dev
```

部署上线（先构建，再上传到 Cloudflare）：

```bash
npm run deploy
```

第一次部署时如果提示没有登录，先运行 `npx wrangler login`，在浏览器里授权一次即可。

`public/_headers` 让浏览器长期缓存 `/_astro/` 下的样式、脚本和字体。这些文件名里带内容指纹，内容变了文件名也会变，所以不会看到旧版本。

源码在 GitHub 仓库 https://github.com/Zhangs-11/kakarot-index 。部署前先 `git pull` 拿到最新改动，再运行 `npm install`（依赖有变化时才需要）和 `npm run deploy`。

## 写一篇文章

在 `src/content/blog/` 下新建一个 `.md` 文件。文件名就是网址，例如 `agent-memory.md` 对应 `/blog/agent-memory/`，文件名建议用英文和连字符。文件开头写这几行：

```markdown
---
title: 文章标题
description: 一句话介绍，会显示在列表和分享卡片里
pubDate: 2026-10-10
tags: [Agent, MCP]
column: agent
order: 1
draft: false
---

正文从这里开始，直接写 Markdown。
```

`column` 是文章所属的栏目，必须填，可以填的值有四个：`history`（AI 发展史）、`agent`（Agent 原理）、`source`（源码拆解）、`brief`（新技术速览）。栏目的名称和介绍在 `src/data/columns.js` 里改。`order` 是文章在栏目里的序号，可以不填。填了序号的文章，文末会自动显示同一栏目下一篇的链接；下一篇还没发布时，可以加一行 `next: 下一篇的标题`，文末显示「下一篇 · 撰写中」。

`draft: true` 表示草稿，只在 `npm run dev` 时能看到，部署后不会出现。`src/content/blog/example-post.md` 是一篇示例，里面演示了标题、列表、引用、代码块、图片和链接的写法。

文章里的图片放到 `public/images/`，正文里用 `![图片说明](/images/文件名.png)` 引用。

文章开头的字数和阅读时间、列表页和学习地图（`/map/`）里的阅读时间都是自动算的，按每分钟 400 字估。学习地图把每个栏目的文章按 `order` 排成一条线，最后一篇的 `next` 显示为「撰写中」。

每篇文章分享到微信时用自己的卡片图，发布新文章后运行一次 `python3 work/render-og-posts.py`，会把缺少的卡片生成到 `public/og/blog/`（加 `--all` 全部重新生成）。卡片模板是 `work/og-post.html`。没有卡片的文章用全站默认的 `og.png`。

文章页在宽屏上分三栏：左边是按二级标题生成的目录，中间是正文，右边是要点和术语；手机上目录收成底部的按钮。右栏的内容写在文章开头：

```yaml
takeaways:
  - 读完能知道的一件事
terms:
  - term: 术语
    desc: 一句话解释
```

要用交互组件时，把文章写成 `.mdx`，正文里直接写组件，不用 import。组件在 `src/components/learn/`：

```mdx
<Think q="先抛给读者的问题">

点开后显示的答案。

</Think>

<Confusing q="读者容易卡住的疑问">

对这个疑问的解释。

</Confusing>

<Quiz q="题目" options={['选项 A', '选项 B', '选项 C']} answer={1}>

选完后显示的解析。answer 是正确选项的序号，从 0 开始。

</Quiz>

<AttentionLab />
```

`AttentionLab` 是注意力实验台，读者拖动滑块看点积、softmax 和加权求和怎么变；`<HeadsLab />` 是多头实验台，读者切换一个头和三个头，看能不能分清谁借给谁；`<ClockLab />` 是位置编码的钟面实验台，拖动座位号看四个钟的读数；`<RopeLab />` 是 RoPE 实验台，拖动两个座位号看箭头的夹角。新的交互图照它的写法加进 `src/components/learn/`，再在 `src/pages/blog/[id].astro` 的 `components` 里登记。

`<Explainer name="positional-encoding" />` 是动画讲解播放器：一步一段 SVG 动画加一句旁白，读者可以播放、暂停、前后跳步、点章节重看，还能打开浏览器自带的朗读。每篇文章的讲解脚本放在 `src/data/explainers/<文章文件名>.js`，写好后在 `src/data/explainers/index.js` 里登记一行，文章里就能用 `name` 引用。脚本里每一步有 `title`（章节名）、`duration`（毫秒）、`caption`（旁白）和 `svg`（舞台 480 × 300 的 SVG 内容），动画用 `in`（淡入）、`pop`（弹出）、`grow`（从左长出）、`draw`（描线）、`turn`（旋转，配合 `--from`、`--to`）、`fly`（移动，配合 `--dx`、`--dy`）、`fade`（变暗）几个类，`--d` 是延迟秒数。常用的画法（词块、注意力条、数字格、钟面、箭头、卡片、✓ ✕ 行）在 `src/data/explainers/draw.js` 里，新脚本照已有的四个文件写。四篇文章都已配了讲解。.mdx 正文里的 `{`、`}` 和 `<` 有特殊含义，要当普通文字写时用反斜杠转义。

## AI 日报

`/daily/` 页面不用维护：访客打开时，浏览器直接从 [AIHOT](https://aihot.news) 读取最新一期日报的导读和最近 7 天的编辑精选，按发布时间排成时间线，可以按分类筛选，本站不保存任何内容。AIHOT 每天北京时间 08:00 发布新一期日报。页面在 `src/pages/daily.astro`，读取和显示的逻辑在 `src/scripts/daily.js`。

AIHOT 的使用规则见 https://aihot.news/terms ：个人非商业使用免费，对外商业用途或公开镜像需要书面授权。AIHOT 会拦截无头浏览器，用 Playwright 测这个页面时要在虚拟显示器里开有界面的浏览器（`xvfb-run`），不能改 User-Agent。

## Codex 重置监控

AI 日报页可进入 `/daily/codex-resets/`，通过月历查看 Tibo 的公开预告和历史确认记录，可切换月份、返回本月、点选日期查看原帖。已确认记录优先按核实日期归档，其次按确认帖日期；未确认记录按预告日期归档，日历标记不代表精确到账时间。浏览器直接读取 AIHOT 的完整历史接口 `/api/v1/codex-resets`，每 10 分钟通过 ETag 条件请求检查更新，更正和撤回随完整快照更新。当前浏览器通过 localStorage 保存最后成功的快照、ETag 和下次请求时间；再次打开先展示保存的记录，刷新页面也遵守已收到的 Retry-After。首次访问没有缓存时仍需联网读取，本站服务器不保存或转发记录，也不监控个人额度。读取失败时明确提示，已有记录保留并标注更新失败。页面在 `src/pages/daily/codex-resets.astro`，逻辑在 `src/scripts/codex-resets.js`，专用样式在 `src/styles/codex-resets.css`。

## 添加作品

编辑 `src/content/works.yaml`，照着已有的条目加一项。`category` 决定放进哪一类：`tools` 是开发工具，`skills` 是 Agent Skills，`lab` 是互动作品，`services` 是作品与服务。`order` 决定同一类里的先后，越小越靠前。`url` 可以是外部链接，也可以是站内地址（如 `/preschool`）。

## 其他页面改哪里

| 页面 | 文件 |
|---|---|
| 首页 | `src/pages/index.astro` |
| AI 日报 | `src/pages/daily.astro`、`src/scripts/daily.js` |
| 编程风格测试（题目、类型文案） | `src/pages/coder-style.astro`、`src/data/coder-style.js`、`src/scripts/coder-style.js` |
| 关于 | `src/pages/about.astro` |
| 商业合作 | `src/pages/collab.astro` |
| 404 页面 | `src/pages/404.astro` |
| 联系方式（邮箱、公众号、微信二维码） | `src/components/Contact.astro` |
| 顶部导航 | `src/components/Header.astro` |
| 页脚（含不蒜子访问统计） | `src/components/Footer.astro` |
| 幼儿园教案案例页 | `public/preschool.html` |

首页和联系区的样式在 `src/styles/site.css`，子页面和文章排版在 `src/styles/pages.css`。

## 分享预览图

首页和大多数页面的分享卡片用的是 `public/og.png`，由 `work/og-card.html` 生成。编程风格测试页用的是 `public/og-coder-style.png`，由 `work/og-coder-style.html` 生成。改了模板后运行 `python3 work/render-og.py` 重新生成（需要安装 Python 版 Playwright）。

## 换域名

改 `astro.config.mjs` 里的两处网址（`site` 和站点地图里的案例页），再改 `public/robots.txt` 里的站点地图地址。
