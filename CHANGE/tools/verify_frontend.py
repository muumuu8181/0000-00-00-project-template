from playwright.sync_api import sync_playwright
import time

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    # Listen to console
    page.on("console", lambda msg: print(f"CONSOLE: {msg.text}"))
    page.on("pageerror", lambda msg: print(f"PAGE ERROR: {msg}"))

    print("Navigating to frontend...")
    try:
        page.goto("http://localhost:3000")
        time.sleep(3)

        print("Checking for Custom Auth section...")
        if page.get_by_text("OAuth 2.0 (Custom Implementation)").is_visible():
            print("✅ Custom Auth Section found.")
        else:
            print("❌ Custom Auth Section NOT found.")

        page.screenshot(path="verification_initial.png")
        print("📸 Screenshot saved: verification_initial.png")

        # Click Login
        print("Clicking Login with Google...")
        login_btn = page.get_by_role("button", name="Login with Google")

        if login_btn.is_visible():
            login_btn.click()
            print("Clicked Login button.")

            # Wait for redirect chain to complete
            try:
                # Wait for URL to contain login=success
                page.wait_for_url(lambda url: "login=success" in url, timeout=15000)
                print("✅ Navigated to success URL.")
            except Exception as e:
                print(f"Wait for URL timed out: {e}")

            time.sleep(3)
            print("Current URL:", page.url)

            # Check for User Info
            print("Checking for User Info...")
            if page.get_by_text("Custom Auth User:").is_visible():
                print("✅ User Info visible.")
                user_name = page.locator("#customUserName").inner_text()
                print(f"User Name: {user_name}")
            else:
                 print("❌ User Info NOT visible.")

            page.screenshot(path="verification_success.png")
            print("📸 Screenshot saved: verification_success.png")

        else:
            print("❌ Login button not found.")

    except Exception as e:
        print(f"❌ Error: {e}")
        page.screenshot(path="verification_error.png")
    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
