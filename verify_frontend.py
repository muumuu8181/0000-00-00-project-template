from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        try:
            print("Navigating to http://localhost:3000")
            page.goto("http://localhost:3000")

            print("Waiting for Central Idea")
            page.wait_for_selector('text="Central Idea"')

            print("Adding a node")
            page.get_by_label("add-node").click()
            page.wait_for_selector('text="New Node"')

            print("Changing color of Topic 1")
            page.get_by_text("Topic 1").click()
            page.get_by_label("color-#ffcccc").click()

            # Wait a bit for transition
            time.sleep(1)

            print("Taking screenshot")
            page.screenshot(path="verification_mindmap.png")
            print("Screenshot saved to verification_mindmap.png")

        except Exception as e:
            print(f"Error: {e}")
            try:
                page.screenshot(path="verification_error.png")
            except:
                pass
        finally:
            browser.close()

if __name__ == "__main__":
    run()
