from playwright.sync_api import sync_playwright

def run(playwright):
    print("Launching browser...")
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    print("Navigating to app...")
    # Vite usually serves at 3000, but I should check the log or just try.
    # The path is relative to root: /CREATE/web/app/index.html
    try:
        page.goto("http://localhost:3000/CREATE/web/app/index.html")
    except Exception as e:
        print(f"Error navigating: {e}")
        browser.close()
        return

    print("Waiting for content...")
    # Wait for React to mount and show title
    try:
        page.wait_for_selector("text=バーコードスキャナ", timeout=10000)
        print("Title found.")
    except:
        print("Title not found. Dumping page content.")
        print(page.content())

    # Check for history list header
    if page.is_visible("text=スキャン履歴"):
        print("History list found.")
    else:
        print("History list not found.")

    # Take screenshot
    print("Taking screenshot...")
    page.screenshot(path="verification_scanner.png", full_page=True)
    print("Screenshot saved to verification_scanner.png")

    browser.close()

if __name__ == "__main__":
    with sync_playwright() as playwright:
        run(playwright)
