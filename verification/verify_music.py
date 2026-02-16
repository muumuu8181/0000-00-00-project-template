from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        try:
            print("Navigating to music app...")
            page.goto("http://localhost:3000/CREATE/web/music_app/index.html")

            # Wait for content
            page.wait_for_selector(".app-container", timeout=10000)

            print("Taking screenshot...")
            page.screenshot(path="verification/music_app.png", full_page=True)
            print("Screenshot saved.")

        except Exception as e:
            print(f"Error: {e}")
        finally:
            browser.close()

if __name__ == "__main__":
    run()
