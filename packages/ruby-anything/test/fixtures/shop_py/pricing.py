def price_with_tax(cents: int, percent: int) -> int:
    """Cents including tax, rounded half to even like Python's round()."""
    if percent < 0:
        raise ValueError("percent must be >= 0")
    return round(cents * (100 + percent) / 100)
