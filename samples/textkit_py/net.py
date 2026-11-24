"""Network helper. Recording it in the sandbox shows the blocked-network behaviour."""
import urllib.request


def fetch_title(url: str) -> str:
    with urllib.request.urlopen(url, timeout=3) as resp:
        html = resp.read().decode("utf-8", "replace")
    start = html.find("<title>")
    end = html.find("</title>")
    return html[start + 7:end] if start >= 0 and end > start else ""
