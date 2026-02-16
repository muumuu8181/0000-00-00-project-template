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

        # Cell A1 (Row 1, Col A)
        # Assuming first cell in row is row number (th), second is A (td)
        cell_a1 = page.locator("tbody tr:nth-child(1) td:nth-child(2)")
        cell_a1.dblclick()

        # Input inside A1
        # After dblclick, td contains input
        input_field = page.locator("tbody tr:nth-child(1) td:nth-child(2) input")
        input_field.fill("10")
        input_field.press("Enter")

        time.sleep(0.5)

        # Cell A2 (Row 2, Col A)
        cell_a2 = page.locator("tbody tr:nth-child(2) td:nth-child(2)")
        cell_a2.dblclick()
        input_field = page.locator("tbody tr:nth-child(2) td:nth-child(2) input")
        input_field.fill("20")
        input_field.press("Enter")

        time.sleep(0.5)

        # Cell A3 (Row 3, Col A) - Formula
        cell_a3 = page.locator("tbody tr:nth-child(3) td:nth-child(2)")
        cell_a3.dblclick()
        input_field = page.locator("tbody tr:nth-child(3) td:nth-child(2) input")
        input_field.fill("=SUM(A1:A2)")
        input_field.press("Enter")

        time.sleep(1)

        # Verify A3 text
        # The cell renders a div with class cell-content inside td
        text = cell_a3.text_content()
        print(f"A3 content: '{text}'")

        # Select Range A1:A3
        print("Selecting range A1:A3...")
        cell_a1.click()
        page.keyboard.down("Shift")
        cell_a3.click()
        page.keyboard.up("Shift")

        time.sleep(1) # wait for chart

        print("Taking screenshot...")
        page.screenshot(path="verification/spreadsheet_verified.png")

        browser.close()

if __name__ == "__main__":
    run()
