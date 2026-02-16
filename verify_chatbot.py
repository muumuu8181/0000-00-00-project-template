from playwright.sync_api import sync_playwright
import time

def run():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()

        # Go to app
        print("Navigating to http://localhost:3000/ ...")
        page.goto('http://localhost:3000/')

        # Wait for chatbot button
        try:
            page.wait_for_selector('#chatbot-button', timeout=10000)
            print("Chatbot button found.")
        except:
            print("Chatbot button NOT found!")
            page.screenshot(path='verification_failed.png')
            return

        # Click button
        page.click('#chatbot-button')

        # Wait for window
        page.wait_for_selector('#chatbot-window', state='visible')
        print("Chatbot window opened.")

        # Type message
        page.fill('#chatbot-input-field', 'Hello')
        page.click('button:has-text("Send")')
        print("Message sent.")

        # Wait for bot response
        # Look for .message.bot
        try:
            page.wait_for_selector('.message.bot', timeout=10000)
            print("Bot response received.")
        except:
             print("Bot response NOT received!")
             page.screenshot(path='verification_failed_response.png')
             return

        # Take screenshot
        page.screenshot(path='verification_chatbot.png')
        print("Screenshot taken.")

        browser.close()

if __name__ == '__main__':
    run()
