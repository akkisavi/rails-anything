import re


def slugify(text: str, sep: str = "-") -> str:
    return sep.join(re.findall(r"[a-z0-9]+", text.lower()))


def safe_div(a: int, b: int) -> float:
    if b == 0:
        raise ZeroDivisionError("division by zero")
    return a / b


def price_with_tax(cents: int, percent: int) -> int:
    if percent < 0:
        raise ValueError("percent must be >= 0")
    return round(cents * (100 + percent) / 100)
