"""textkit: small text utilities used as the PortPilot demo source project."""
import os
import re
from collections import Counter

_UNITS = {"h": 3600, "m": 60, "s": 1}


def slugify(text: str, sep: str = "-") -> str:
    """Lowercase, strip accents-free punctuation, join words with sep."""
    words = re.findall(r"[a-z0-9]+", text.lower())
    return sep.join(words)


def parse_duration(spec: str) -> int:
    """Parse '1h30m', '45s', '2h' into seconds. Raises ValueError on bad input."""
    spec = spec.strip().lower()
    if not spec:
        raise ValueError("empty duration")
    total = 0
    pos = 0
    for match in re.finditer(r"(\d+)([hms])", spec):
        if match.start() != pos:
            raise ValueError(f"invalid duration: {spec!r}")
        total += int(match.group(1)) * _UNITS[match.group(2)]
        pos = match.end()
    if pos != len(spec):
        raise ValueError(f"invalid duration: {spec!r}")
    return total


def word_frequencies(text: str, top: int = 3) -> list:
    """Most common words as [word, count] pairs, ties broken alphabetically."""
    if top < 0:
        raise ValueError("top must be >= 0")
    counts = Counter(re.findall(r"[a-z']+", text.lower()))
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    return [[word, count] for word, count in ranked[:top]]


def mean(values: list) -> float:
    """Arithmetic mean. Raises ZeroDivisionError on an empty list."""
    return sum(values) / len(values)


def save_summary(name: str, text: str) -> int:
    """Write the first sentence of text to summaries/<name>.txt and return bytes written."""
    if not re.fullmatch(r"[a-z0-9_-]+", name):
        raise ValueError("bad name")
    first = text.split(".")[0].strip()
    os.makedirs("summaries", exist_ok=True)
    data = (first + "\n").encode("utf-8")
    with open(os.path.join("summaries", name + ".txt"), "wb") as fh:
        fh.write(data)
    print(f"saved {name}")
    return len(data)


def headline(text: str) -> str:
    """Slug of the most frequent word; depends on word_frequencies and slugify."""
    top = word_frequencies(text, 1)
    return slugify(top[0][0]) if top else ""


def pairwise_overlap(words: list) -> int:
    """Count pairs of words sharing a first letter (quadratic on purpose)."""
    count = 0
    for i, a in enumerate(words):
        for b in words[i + 1:]:
            if a[:1] == b[:1]:
                count += 1
    return count
