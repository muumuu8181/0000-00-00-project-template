import json
import os
from typing import ClassVar

from dotenv import load_dotenv
from rich.json import JSON
from rich.syntax import Syntax
from textual.app import App, ComposeResult
from textual.containers import Horizontal, Vertical
from textual.widgets import (
    Button,
    Footer,
    Header,
    Input,
    Label,
    ListItem,
    ListView,
    Select,
    Static,
    TabbedContent,
    TabPane,
    TextArea,
)

from src.client import HTTPClient, HTTPClientError
from src.models import APIRequest

load_dotenv()

HTTP_ERROR_THRESHOLD = 400


class ResponseView(Static):
    """Widget to display the response body with syntax highlighting."""

    def update_content(self, content: str, content_type: str = "json") -> None:
        try:
            if "json" in content_type.lower():
                # specific handling for JSON to pretty print
                try:
                    parsed = json.loads(content)
                    self.update(JSON.from_data(parsed))
                except json.JSONDecodeError:
                    self.update(
                        Syntax(content, "json", theme="monokai", line_numbers=True)
                    )
            else:
                # Default to text or html?
                lexer = "html" if "html" in content_type.lower() else "text"
                self.update(Syntax(content, lexer, theme="monokai", line_numbers=True))
        except Exception:
            self.update(content)


class HistoryItem(ListItem):
    """A list item representing a request history."""

    def __init__(self, request: APIRequest) -> None:
        self.request = request
        super().__init__(Label(f"{request.method} {request.url}"))


class HTTPClientApp(App):
    CSS = """
    Screen {
        layout: grid;
        grid-size: 4 1;
    }

    #sidebar {
        grid-column: 1;
        background: $surface;
        border-right: solid $primary;
        height: 100%;
    }

    #main {
        grid-column: 2 5;
        height: 100%;
        padding: 1;
    }

    #request-bar {
        height: auto;
        margin-bottom: 1;
    }

    #url-input {
        width: 3fr;
    }

    #method-select {
        width: 1fr;
    }

    #send-button {
        width: 1fr;
    }

    .box {
        height: 100%;
        border: solid green;
    }
    """

    BINDINGS: ClassVar[list] = [
        ("q", "quit", "Quit"),
        ("d", "toggle_dark", "Toggle Dark Mode"),
    ]

    def __init__(self) -> None:
        super().__init__()
        self.client = HTTPClient()
        self.history: list[APIRequest] = []

    def compose(self) -> ComposeResult:
        yield Header()

        # Sidebar for history
        with Vertical(id="sidebar"):
            yield Label("History", classes="header")
            yield ListView(id="history-list")

        # Main content area
        with Vertical(id="main"):
            # Request URL bar
            with Horizontal(id="request-bar"):
                yield Select(
                    [(m, m) for m in ["GET", "POST", "PUT", "DELETE", "PATCH"]],
                    value="GET",
                    id="method-select",
                    allow_blank=False,
                )
                yield Input(
                    placeholder="https://api.example.com/v1/...", id="url-input"
                )
                yield Button("Send", id="send-button", variant="primary")

            # Request details (Headers, Body)
            with TabbedContent():
                with TabPane("Body", id="body-tab"):
                    yield TextArea(language="json", id="request-body")
                with TabPane("Headers", id="headers-tab"):
                    yield TextArea(
                        "Content-Type: application/json\nUser-Agent: TUI-Client",
                        id="request-headers",
                    )
                with TabPane("Response", id="response-tab"):
                    yield Label("No response yet.", id="status-label")
                    yield ResponseView(id="response-view")
                with TabPane("Response Headers", id="response-headers-tab"):
                    yield Static(id="response-headers-view")

        yield Footer()

    async def on_button_pressed(self, event: Button.Pressed) -> None:
        if event.button.id == "send-button":
            await self.submit_request()

    def resolve_env_vars(self, text: str) -> str:
        """Simple environment variable substitution."""
        # This acts like os.path.expandvars but can be customized
        return os.path.expandvars(text)

    async def submit_request(self) -> None:
        url_input = self.query_one("#url-input", Input)
        method_select = self.query_one("#method-select", Select)
        body_input = self.query_one("#request-body", TextArea)
        headers_input = self.query_one("#request-headers", TextArea)

        status_label = self.query_one("#status-label", Label)
        response_view = self.query_one("#response-view", ResponseView)
        response_headers_view = self.query_one("#response-headers-view", Static)

        # Parse headers
        headers = {}
        raw_headers = headers_input.text
        for line in raw_headers.splitlines():
            if ":" in line:
                key, value = line.split(":", 1)
                headers[key.strip()] = self.resolve_env_vars(value.strip())

        # Prepare request
        url = self.resolve_env_vars(url_input.value)
        method = str(method_select.value)
        body = body_input.text if body_input.text else None

        request = APIRequest(method=method, url=url, headers=headers, body=body)

        # Add to history
        self.history.append(request)
        self.query_one("#history-list", ListView).append(HistoryItem(request))

        # Update UI to show loading
        status_label.update(f"Requesting {method} {url}...")

        # Switch to Response tab
        self.query_one(TabbedContent).active = "response-tab"

        try:
            response = await self.client.send(request)

            # Update Status
            status_text = (
                f"Status: {response.status_code} | Time: {response.elapsed_time:.2f}s"
            )
            if response.status_code >= HTTP_ERROR_THRESHOLD:
                status_label.update(f"[bold red]{status_text}[/]")
            else:
                status_label.update(f"[bold green]{status_text}[/]")

            # Update Body
            content_type = response.headers.get("content-type", "")
            response_view.update_content(response.body, content_type)

            # Update Headers
            headers_text = "\n".join([f"{k}: {v}" for k, v in response.headers.items()])
            response_headers_view.update(Syntax(headers_text, "yaml", theme="monokai"))

        except HTTPClientError as e:
            status_label.update(f"[bold red]Error: {e!s}[/]")
            response_view.update("")
            response_headers_view.update("")
        except Exception as e:
            status_label.update(f"[bold red]Unexpected Error: {e!s}[/]")

    def on_list_view_selected(self, event: ListView.Selected) -> None:
        """Load a request from history."""
        if isinstance(event.item, HistoryItem):
            request = event.item.request
            self.query_one("#url-input", Input).value = request.url
            self.query_one("#method-select", Select).value = request.method

            headers_text = "\n".join([f"{k}: {v}" for k, v in request.headers.items()])
            self.query_one("#request-headers", TextArea).text = headers_text

            if request.body:
                self.query_one("#request-body", TextArea).text = request.body
            else:
                self.query_one("#request-body", TextArea).text = ""


if __name__ == "__main__":
    app = HTTPClientApp()
    app.run()
