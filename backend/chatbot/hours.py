from datetime import datetime
from zoneinfo import ZoneInfo

from .knowledge import KNOWLEDGE

WEEK = KNOWLEDGE["pharmacy"]["hours"]  # 0 = Sunday
ZONE = ZoneInfo(KNOWLEDGE["pharmacy"]["timezone"])
TEXT = KNOWLEDGE["text"]


def local_time(now: datetime) -> tuple[int, str]:
    local = now.astimezone(ZONE)
    return local.isoweekday() % 7, local.strftime("%H:%M")


def opening_status(lang: str, now: datetime) -> dict:
    day, time = local_time(now)
    for start, end in WEEK[day]:
        if start <= time < end:
            return {"open": True, "status": TEXT["openUntil"][lang].replace("{time}", end)}
    for start, _ in WEEK[day]:
        if start > time:
            return {"open": False, "status": TEXT["opensToday"][lang].replace("{time}", start)}
    for ahead in range(1, 8):
        following = (day + ahead) % 7
        if WEEK[following]:
            status = TEXT["opensOn"][lang].replace("{day}", TEXT["days"][lang][following])
            return {"open": False, "status": status.replace("{time}", WEEK[following][0][0])}
    return {"open": False, "status": ""}


def hours_block(lang: str, now: datetime) -> dict:
    today, _ = local_time(now)
    closed = "Chiuso" if lang == "it" else "Closed"
    days = [
        {
            "day": TEXT["days"][lang][day],
            "hours": ", ".join(f"{start} - {end}" for start, end in WEEK[day]) or closed,
            "today": day == today,
        }
        for day in (1, 2, 3, 4, 5, 6, 0)
    ]
    return {
        "type": "hours",
        "title": TEXT["hoursTitle"][lang],
        **opening_status(lang, now),
        "days": days,
        "note": TEXT["hoursNote"][lang],
    }
