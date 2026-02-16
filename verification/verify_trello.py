from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context()
        page = context.new_page()

        # Navigate to the correct index.html
        page.goto("http://localhost:3000/CREATE/web/app/index.html")

        # Wait for app to load (look for "My Boards")
        expect(page.get_by_text("My Boards")).to_be_visible(timeout=10000)

        # Click on "Welcome Board" in the sidebar
        page.locator(".board-sidebar").get_by_text("Welcome Board").click()

        # Wait for "To Do" list
        expect(page.get_by_text("To Do")).to_be_visible()

        # Add a card
        # Target the "Add a card" button in the "To Do" list.
        # Use filter to find the list with title "To Do"
        to_do_list = page.locator(".list-container").filter(has_text="To Do")

        # Click "Add a card" button inside that list
        to_do_list.get_by_role("button", name="Add a card").click()

        # Type title
        to_do_list.locator("textarea").fill("Test Card")

        # Click "Add Card" submit button (inside the form actions)
        to_do_list.get_by_role("button", name="Add Card").click()

        # Verify card exists
        expect(page.get_by_text("Test Card")).to_be_visible()

        # Click the card to open modal
        page.get_by_text("Test Card").click()

        # Wait for modal
        expect(page.locator(".modal-content")).to_be_visible()

        # Edit description
        # Admin by default? Yes, initial state sets currentUser to Alice (Admin).
        page.locator(".modal-description-input").fill("This is a test description.")

        # Wait a bit or trigger blur explicitly
        page.locator(".modal-description-input").blur()

        # Verify description is filled (implicit via fill)

        # Close modal
        page.locator(".modal-close-btn").click()

        # Wait for modal to close
        expect(page.locator(".modal-content")).not_to_be_visible()

        # Take screenshot of the board with the new card
        page.screenshot(path="verification/trello_app.png")
        print("Screenshot saved to verification/trello_app.png")

        browser.close()

if __name__ == "__main__":
    run()
