from playwright.sync_api import sync_playwright, expect
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()

        # Try to navigate to the app
        print("Navigating to app...")
        # Note: Vite might serve from root, but input is specific.
        # If accessing root index.html fails, we try specific path.
        try:
            page.goto("http://localhost:4173/CREATE/web/app/index.html", timeout=10000)
        except Exception as e:
            print(f"Navigation failed: {e}")
            # Try root just in case
            page.goto("http://localhost:4173/")

        # Check title
        print("Checking title...")
        try:
            expect(page).to_have_title("万歩計日々記録アプリ", timeout=5000)
        except:
            print("Title mismatch or page load error. Current title:", page.title())
            # Debug: screenshot what we see
            page.screenshot(path="debug_error.png")
            raise

        # Check if Navigation exists
        print("Checking Navigation...")
        nav_bar = page.locator("#navBar")
        expect(nav_bar).to_be_visible()

        # Click QR Tool button
        print("Clicking QR Tool button...")
        qr_btn = page.locator("#navBar button", has_text="QRツール")
        qr_btn.click()

        # Verify QR Panel is visible
        print("Verifying QR Panel...")
        qr_panel = page.locator("#qrPanel")
        expect(qr_panel).to_be_visible()

        # Generate QR Code
        print("Generating QR Code...")
        input_text = page.locator("#qrInputText")
        input_text.fill("Hello World")

        gen_btn = page.locator("#btnGenerate")
        gen_btn.click()

        # Wait a bit for generation (it's async)
        time.sleep(1)

        # Check for image
        print("Checking for QR image...")
        qr_img = page.locator("#qrOutput img")
        expect(qr_img).to_be_visible()

        # Take screenshot
        print("Taking screenshot...")
        page.screenshot(path="verification_qr.png")

        browser.close()
        print("Done!")

if __name__ == "__main__":
    run()
