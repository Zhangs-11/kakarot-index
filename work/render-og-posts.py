import html
import sys
from pathlib import Path

import yaml
from playwright.sync_api import sync_playwright

# 给每篇已发布的文章生成分享卡片（1200×630），输出到 public/og/blog/<文章文件名>.png
# 用法：python3 work/render-og-posts.py            生成缺少的
#       python3 work/render-og-posts.py --all      全部重新生成
here = Path(__file__).resolve().parent
root = here.parent
sys.path.insert(0, str(here))
template = (here / "og-post.html").read_text(encoding="utf-8")
columns = {"history": "AI 发展史", "agent": "Agent 原理", "source": "源码拆解", "brief": "新技术速览"}
out_dir = root / "public" / "og" / "blog"
out_dir.mkdir(parents=True, exist_ok=True)
force = "--all" in sys.argv


def frontmatter(path):
    text = path.read_text(encoding="utf-8")
    _, block, _ = text.split("---", 2)
    return yaml.safe_load(block)


jobs = []
for path in sorted((root / "src" / "content" / "blog").glob("*.md*")):
    if path.stem == "example-post":
        continue
    data = frontmatter(path)
    if data.get("draft"):
        continue
    output = out_dir / f"{path.stem}.png"
    if output.exists() and not force:
        continue
    order = data.get("order")
    date = data["pubDate"]
    page_html = (template
        .replace("{{num}}", f"{order:02d}" if order else "")
        .replace("{{column}}", html.escape(columns[data["column"]] + (f" · 第 {order} 篇" if order else "")))
        .replace("{{title}}", html.escape(data["title"]))
        .replace("{{description}}", html.escape(data["description"]))
        .replace("{{date}}", date.strftime("%Y.%m.%d") if hasattr(date, "strftime") else str(date)))
    jobs.append((path.stem, page_html, output))

if not jobs:
    print("没有需要生成的卡片")
    sys.exit()

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    for stem, page_html, output in jobs:
        scratch = here / f".og-{stem}.html"
        scratch.write_text(page_html, encoding="utf-8")
        page.goto(scratch.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.screenshot(path=str(output))
        scratch.unlink()
        print(output.relative_to(root))
    browser.close()
