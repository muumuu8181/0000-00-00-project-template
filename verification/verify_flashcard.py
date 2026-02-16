from playwright.sync_api import sync_playwright

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        # 1. Go to home
        print("Navigating to home...")
        page.goto("http://localhost:3000")
        page.wait_for_selector("text=マイデッキ", timeout=10000)

        # Take screenshot of home
        page.screenshot(path="verification/home.png")
        print("Screenshot home.png saved")

        # 2. Create Deck
        print("Creating deck...")
        page.fill('input[placeholder="新しいデッキ名..."]', "Demo Deck")
        page.click('button:has-text("作成")')
        page.wait_for_selector("text=Demo Deck", timeout=5000)

        # 3. Go to Deck
        print("Navigating to deck...")
        page.click('h3:has-text("Demo Deck")')
        page.wait_for_selector("text=新規カード追加", timeout=5000)

        # 4. Add Card
        print("Adding card...")
        page.fill('textarea[placeholder="質問を入力..."]', "Apple")
        page.fill('textarea[placeholder="答えを入力..."]', "Ringo")
        page.click('button:has-text("追加")')
        page.wait_for_selector("text=Apple", timeout=5000)

        # Take screenshot of deck detail
        page.screenshot(path="verification/deck_detail.png")
        print("Screenshot deck_detail.png saved")

        # 5. Study
        print("Starting study...")
        page.click('a:has-text("学習開始")')
        page.wait_for_selector("text=Question", timeout=5000)
        page.wait_for_selector("text=Apple", timeout=5000)

        # Take screenshot of study front
        page.screenshot(path="verification/study_front.png")
        print("Screenshot study_front.png saved")

        # 6. Show Answer
        print("Showing answer...")
        page.click('button:has-text("答えを表示")')
        page.wait_for_selector("text=Answer", timeout=5000)
        page.wait_for_selector("text=Ringo", timeout=5000)

        # Take screenshot of study back
        page.screenshot(path="verification/study_back.png")
        print("Screenshot study_back.png saved")

    except Exception as e:
        print(f"Error: {e}")
        page.screenshot(path="verification/error.png")
    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
