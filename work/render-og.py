from pathlib import Path

from playwright.sync_api import sync_playwright

# 把 work/og-card.html 渲染成 public/og.png（1200×630 社交分享预览图）
here = Path(__file__).resolve().parent
template = here / "og-card.html"
output = here.parent / "public" / "og.png"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    page.goto(template.as_uri(), wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    page.screenshot(path=str(output))
    browser.close()

print(output)
