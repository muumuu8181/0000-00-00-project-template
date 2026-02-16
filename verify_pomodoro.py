from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # Go to app
    try:
        # Since vite config root is repo root, and input is deeply nested, the output is also nested.
        page.goto("http://localhost:4173/CREATE/web/app/index.html")

        # Wait for React to mount - looking for the title
        page.wait_for_selector('h1')
        title = page.locator('h1').inner_text()
        print(f"Page title found: {title}")

        if "ポモドーロタイマー" not in title:
            print("ERROR: Title does not contain Japanese 'ポモドーロタイマー'")
        else:
            print("Title verification passed")

        # Verify Timer elements
        timer_display = page.locator('.timer-display')
        print(f"Timer text: {timer_display.inner_text()}")

        # Verify Start button (Japanese: 開始)
        start_btn = page.get_by_role("button", name="開始")
        if start_btn.is_visible():
            print("Start button (開始) found")
        else:
            print("Start button (開始) NOT found")

        # Verify Tasks section (Japanese: タスク)
        tasks_header = page.get_by_text("タスク")
        if tasks_header.is_visible():
            print("Tasks section (タスク) found")
        else:
            print("Tasks section (タスク) NOT found")

        # Take screenshot
        page.screenshot(path="verification_pomodoro_ja.png")
        print("Screenshot saved to verification_pomodoro_ja.png")

    except Exception as e:
        print(f"Error: {e}")
        page.screenshot(path="verification_error.png")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)
