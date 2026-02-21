import re
import aiohttp
from bs4 import BeautifulSoup
from typing import List, Optional
import logging

# Basic URL pattern
URL_PATTERN = re.compile(r'https?://[^\s<>"]+|www\.[^\s<>"]+')

logger = logging.getLogger(__name__)


def extract_urls(text: str) -> List[str]:
    """Extract all URLs from a given text."""
    return URL_PATTERN.findall(text)


async def fetch_page_title(url: str) -> Optional[str]:
    """Fetch the title of a webpage given its URL."""
    if not url.startswith(("http://", "https://")):
        url = "http://" + url

    try:
        async with aiohttp.ClientSession() as session:
            async with session.get(
                url, timeout=aiohttp.ClientTimeout(total=5)
            ) as response:
                if response.status == 200:
                    # Read only the first 10KB to avoid downloading large files
                    content = await response.content.read(1024 * 10)
                    soup = BeautifulSoup(content, "html.parser")
                    if soup.title and soup.title.string:
                        return soup.title.string.strip()
    except Exception as e:
        logger.error(f"Error fetching title for {url}: {e}")
    return None
