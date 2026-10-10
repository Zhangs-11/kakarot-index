from pathlib import Path

from playwright.sync_api import sync_playwright

# 把 work 下的模板渲染成 public 下的社交分享预览图（1200×630）
here = Path(__file__).resolve().parent
cards = {
    "og-card.html": "og.png",
    "og-coder-style.html": "og-coder-style.png",
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1200, "height": 630})
    for template, image in cards.items():
        output = here.parent / "public" / image
        page.goto((here / template).as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        page.screenshot(path=str(output))
        print(output)
    browser.close()
