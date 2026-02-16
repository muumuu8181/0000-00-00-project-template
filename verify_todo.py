from playwright.sync_api import sync_playwright
import os

if not os.path.exists("verification"):
    os.makedirs("verification")

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    try:
        print("Navigating to app...")
        page.goto("http://localhost:3000/CREATE/web/app/index.html")

        # Wait for app to load
        print("Waiting for 'ToDo App' text...")
        page.wait_for_selector("text=ToDo App", timeout=10000)

        # Take screenshot of initial state
        page.screenshot(path="verification/todo_initial.png")
        print("Initial screenshot taken.")

        # Click New Task
        print("Clicking New Task...")
        page.click("button:has-text('New Task')")

        # Wait for modal
        page.wait_for_selector("text=New Task")

        # Fill Title
        print("Filling task form...")
        # The input is the first input of type text in form
        page.fill("input.form-input[type='text']", "Verify Task Playwright")

        # Fill Description
        page.fill("textarea.form-textarea", "This is a task created by Playwright")

        # Click Save Task
        print("Saving task...")
        page.click("button:has-text('Save Task')")

        # Wait for modal to close and task to appear
        page.wait_for_selector("text=Verify Task Playwright", timeout=5000)

        # Verify it's in the list
        print("Task found in list.")

        # Take screenshot of list
        page.screenshot(path="verification/todo_list.png")
        print("List screenshot taken.")

    except Exception as e:
        print(f"Error: {e}")
        page.screenshot(path="verification/error.png")
    finally:
        browser.close()

with sync_playwright() as playwright:
    run(playwright)
