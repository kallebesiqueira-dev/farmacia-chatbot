import re
import unicodedata
from functools import cache

from .knowledge import KNOWLEDGE


def normalise(text: str) -> str:
    """Lowercase, no accents, no punctuation, one space between words."""
    plain = "".join(c for c in unicodedata.normalize("NFD", text.lower()) if not "\u0300" <= c <= "\u036f")
    return re.sub(r"[^a-z0-9]+", " ", plain).strip()


@cache
def pattern(keyword: str) -> re.Pattern[str]:
    """
    Whole words only: "hi" never matches "chiusa".
    "word*" accepts any ending, "~" up to three words in between, "#" a number from 4 up.
    """
    special = {"~": "(?: [a-z0-9]+){0,3}", "#": " (?:[4-9]|[0-9]{2,})"}
    words = (
        special.get(word) or f" {normalise(word)}{'[a-z0-9]*' if word.endswith('*') else ''}"
        for word in keyword.split(" ")
    )
    return re.compile(f"{''.join(words)}(?= )")


def find(text: str, keywords: list[str]) -> int:
    """Position of the first keyword found, or -1."""
    padded = f" {text} "
    return min((m.start() for m in (pattern(k).search(padded) for k in keywords) if m), default=-1)


def has(text: str, keywords: list[str]) -> bool:
    return find(text, keywords) >= 0


def detect_language(text: str, fallback: str) -> str:
    """Counts words typical of each language; a tie keeps the language of the interface."""
    words = text.split(" ")
    it, en = (sum(word in KNOWLEDGE["words"][lang] for word in words) for lang in ("it", "en"))
    if it == en:
        return fallback
    return "it" if it > en else "en"
