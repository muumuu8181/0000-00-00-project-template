from playwright.sync_api import sync_playwright, expect
import os

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    page = browser.new_page()

    # Navigate to the Map App
    # The Vite server serves from repo root
    # So index.html is at /CREATE/web/app/index.html
    url = "http://localhost:3000/CREATE/web/app/index.html"
    print(f"Navigating to {url}")
    page.goto(url)

    # Wait for MapContainer (leaflet map pane)
    # The class is 'leaflet-map-pane' or 'leaflet-container'
    print("Waiting for map container")
    page.wait_for_selector(".leaflet-container")

    # Assert map is visible
    expect(page.locator(".leaflet-container")).to_be_visible()

    # Click on the map to add a marker
    # The map covers the viewport
    print("Clicking map to add marker")
    page.mouse.click(200, 200)

    # Wait for marker (leaflet-marker-icon)
    print("Waiting for marker")
    page.wait_for_selector(".leaflet-marker-icon")
    expect(page.locator(".leaflet-marker-icon")).to_have_count(1)

    # Click marker to open popup
    print("Clicking marker to open popup")
    page.locator(".leaflet-marker-icon").first.click()

    # Check for "Open in Street View" link
    print("Waiting for popup content")
    page.wait_for_selector("text=Open in Street View")
    expect(page.locator("text=Open in Street View")).to_be_visible()

    # Toggle Routing
    print("Toggling routing")
    page.get_by_role("button", name="Show Routing").click()

    # Check for routing container (leaflet-routing-container)
    print("Waiting for routing container")
    page.wait_for_selector(".leaflet-routing-container")
    expect(page.locator(".leaflet-routing-container")).to_be_visible()

    # Take screenshot
    screenshot_path = "verification/map_app_verification.png"
    os.makedirs(os.path.dirname(screenshot_path), exist_ok=True)
    page.screenshot(path=screenshot_path)
    print(f"Screenshot saved to {screenshot_path}")

    browser.close()

with sync_playwright() as playwright:
    run(playwright)