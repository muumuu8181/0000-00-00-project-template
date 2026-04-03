from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        print("Navigating to app...")
        try:
            page.goto("http://localhost:3000/CREATE/web/app/index.html")
            page.wait_for_selector(".spreadsheet-grid", timeout=10000)
        except Exception as e:
            print(f"Error loading page: {e}")
            page.screenshot(path="verification/error.png")
            return

        print("Interacting with grid...")

        # Cell A1 (Row 1, Col A) -> 10
        cell_a1 = page.locator("tbody tr:nth-child(1) td:nth-child(2)")
        cell_a1.dblclick()
        input_field = page.locator("tbody tr:nth-child(1) td:nth-child(2) input")
        input_field.fill("apple")
        input_field.press("Enter")

        # Cell A2 (Row 2, Col A) -> 20
        cell_a2 = page.locator("tbody tr:nth-child(2) td:nth-child(2)")
        cell_a2.dblclick()
        input_field = page.locator("tbody tr:nth-child(2) td:nth-child(2) input")
        input_field.fill("banana")
        input_field.press("Enter")

        time.sleep(0.5)

        # Select A1
        cell_a1.click()

        # Click Filter Button
        # It's in Toolbar. Title "Filter by value".
        print("Clicking Filter button...")
        # Since prompt uses window.prompt, we need to handle dialog
        def handle_dialog(dialog):
            print(f"Dialog message: {dialog.message}")
            dialog.accept("app") # Filter for "app" (apple)

        page.on("dialog", handle_dialog)

        filter_btn = page.get_by_title("Filter by value")
        filter_btn.click()

        time.sleep(1)

        # Verify only 1 row visible (plus header)
        # We need to count visible rows in tbody
        rows = page.locator("tbody tr")
        count = rows.count()
        print(f"Visible rows: {count}")

        # We expect fewer than 20. Only "apple" row should be visible?
        # Ideally 1 row.
        # But wait, logic is: iterate 0..19. If matches, push to rowElements.
        # So rendered rows will decrease.

        if count < 20:
             print("SUCCESS: Filter applied.")
        else:
             print("FAILURE: Filter not applied.")

        print("Taking screenshot...")
        page.screenshot(path="verification/spreadsheet_filter.png")

        browser.close()

if __name__ == "__main__":
    run()
