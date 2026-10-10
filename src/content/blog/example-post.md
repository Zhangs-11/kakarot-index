---
title: 示例文章：这里写标题
description: 一句话说明这篇文章讲什么，会显示在文章列表和分享卡片里。
pubDate: 2026-10-09
tags: [Agent, 示例]
column: agent
draft: true
---

这是一篇示例文章，用来演示文章页的排版。`draft: true` 表示草稿：本地预览（`npm run dev`）时能看到，正式构建和上线时不会出现。写好真正的文章后，可以删掉这个文件。

## 二级标题

正文直接写 Markdown。段落之间空一行。

- 列表第一项
- 列表第二项

> 引用一段话。

```python
# 代码块会带背景色
print("hello, agent")
```

图片放到 `public/images/` 目录，再这样引用：`![图片说明](/images/文件名.png)`。

[这是一个链接](https://github.com/Zhangs-11)。
