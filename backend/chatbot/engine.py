"""
The assistant's rules.

The same rules live in frontend/src/engine/engine.ts. shared/cases.json is run
against both, so they cannot drift apart. Nothing here is generated: every
sentence comes from shared/knowledge.json.
"""

from datetime import UTC, datetime

from .hours import hours_block
from .knowledge import KNOWLEDGE
from .text import detect_language, find, has, normalise

TOPICS = KNOWLEDGE["topics"]
TEXT = KNOWLEDGE["text"]
OPTIONS = KNOWLEDGE["options"]
ANSWERS = KNOWLEDGE["answers"]
INTENTS = KNOWLEDGE["intents"]

MAX_TOPICS = 3
MAX_PRODUCTS = 4
ALLOWED = {"signs": ("urgent", "doctor", "none"), "who": ("adult", "child", "pregnant"), "meds": ("yes", "no")}


def option(key: str, lang: str) -> dict:
    return {"id": key, "label": OPTIONS[key][lang]}


def topic_option(key: str, lang: str) -> dict:
    return {"id": f"topic:{key}", "label": TOPICS[key]["label"][lang]}


def say(key: str, lang: str) -> dict:
    return {"type": "text", "text": TEXT[key][lang]}


def starters(lang: str) -> list[dict]:
    return [topic_option(key, lang) for key in ("headache", "cold", "stomach")] + [
        option(key, lang) for key in ("hours", "products")
    ]


def gather(ids: list[str], field: str, lang: str) -> list[str]:
    return list(dict.fromkeys(item for key in ids for item in TOPICS[key][field][lang]))


def to_product(item: dict, lang: str) -> dict:
    same = {key: item[key] for key in ("id", "category", "price", "stock", "prescription")}
    return {**same, "name": item["name"][lang], "note": item["note"][lang]}


def products_block(items: list[dict], lang: str) -> dict:
    return {
        "type": "products",
        "title": TEXT["productsTitle"][lang],
        "items": [to_product(item, lang) for item in items[:MAX_PRODUCTS]],
        "note": TEXT["productsNote"][lang],
    }


def match_topics(message: str) -> list[str]:
    found = ((find(message, topic["keywords"]), key) for key, topic in TOPICS.items())
    ordered = sorted((pair for pair in found if pair[0] >= 0), key=lambda pair: pair[0])
    return [key for _, key in ordered[:MAX_TOPICS]]


def card(ids: list[str], lang: str, signs: str = "", who: str = "", meds: str = "") -> dict:
    """Only what was actually asked goes on the card."""
    labels = [TOPICS[key]["label"][lang] for key in ids]
    missing = TEXT["notAsked"][lang]
    rows = [("cardProblem", labels[0] if labels else TEXT["notCovered"][lang])]
    if labels[1:]:
        rows.append(("cardAlso", ", ".join(labels[1:])))
    rows += [("cardSigns", signs or missing), ("cardWho", who or missing), ("cardMeds", meds or missing)]
    return {
        "type": "card",
        "title": TEXT["cardTitle"][lang],
        "rows": [{"label": TEXT[key][lang], "value": value} for key, value in rows],
    }


def done(lang: str, intent: str, blocks: list[dict], options: list[dict] | None = None) -> dict:
    return {"lang": lang, "intent": intent, "blocks": blocks, "options": options or [], "state": None}


def ask(ids: list[str], step: str, lang: str, lead: list[dict] | None = None) -> dict:
    blocks = list(lead or [])
    if step == "signs":
        urgent = gather(ids, "urgent", lang)
        groups = [
            {"tone": "urgent", "title": TEXT["urgentGroup"][lang], "items": urgent},
            {"tone": "doctor", "title": TEXT["doctorGroup"][lang], "items": gather(ids, "doctor", lang)},
        ]
        blocks += [say("askSigns", lang), {"type": "signs", "groups": [g for g in groups if g["items"]]}]
        options = (["urgent"] if urgent else []) + ["doctor", "none"]
    elif step == "who":
        blocks.append(say("askWho", lang))
        options = ["adult", "child", "pregnant"]
    else:
        blocks.append(say("askMeds", lang))
        options = ["yes", "no"]
    return {
        "lang": lang,
        "intent": "triage",
        "blocks": blocks,
        "options": [option(key, lang) for key in options],
        "state": {"topics": ids, "step": step, "lang": lang},
    }


def read_answer(step: str, message: str, items: list[dict], choice: str) -> str | None:
    """Turns a tap, or a typed answer, into one of the options of the current step."""
    if choice:
        return choice if choice in ALLOWED[step] else None

    # "No, but my neck is stiff" is not a no: the whole message has to say it.
    no = message in ANSWERS["no"]
    if step == "signs":
        return "none" if no else None
    if step == "who":
        return next((key for key in ("pregnant", "child", "adult") if has(message, ANSWERS[key])), None)
    if no:
        return "no"
    takes_something = has(message, ANSWERS["yes"]) or any(has(message, item["aliases"]) for item in items)
    return "yes" if takes_something else None


def advance(ids: list[str], lang: str, answer: str, items: list[dict]) -> dict:
    def label(key: str) -> str:
        return OPTIONS[key][lang]

    if answer == "urgent":
        block = {
            "type": "emergency",
            "tone": "urgent",
            "title": TEXT["urgentTitle"][lang],
            "text": TEXT["urgentText"][lang],
            "calls": KNOWLEDGE["emergency"]["calls"],
        }
        return done(lang, "urgent", [block])
    if answer == "doctor":
        notice = {
            "type": "notice",
            "tone": "doctor",
            "title": TEXT["doctorTitle"][lang],
            "text": TEXT["doctorText"][lang],
        }
        return done(lang, "doctor", [notice, card(ids, lang, signs=label("doctor"))])
    if answer == "none":
        return ask(ids, "who", lang)
    if answer == "adult":
        return ask(ids, "meds", lang)

    notice = {
        "type": "notice",
        "tone": "pharmacist",
        "title": TEXT["pharmacistTitle"][lang],
        "text": TEXT["pharmacistText"][lang],
    }
    if answer in ("child", "pregnant"):
        return done(lang, "pharmacist", [notice, card(ids, lang, signs=label("none"), who=label(answer))])
    known = {"signs": label("none"), "who": label("adult"), "meds": label(answer)}
    if answer == "yes":
        return done(lang, "pharmacist", [notice, card(ids, lang, **known)])

    suggested = [
        item
        for item in items
        if not item["prescription"]
        and item["stock"] > 0
        and set(item["topics"]) & set(ids)
        and not set(item["avoid"]) & set(ids)
    ]
    sources = list(dict.fromkeys(url for key in ids for url in TOPICS[key]["sources"]))
    blocks = [
        say("selfcareText", lang),
        {"type": "list", "title": TEXT["tipsTitle"][lang], "items": gather(ids, "tips", lang)},
    ]
    if suggested:
        blocks.append(products_block(suggested, lang))
    blocks += [card(ids, lang, **known), {"type": "sources", "urls": sources}]
    return done(lang, "selfcare", blocks)


def understand(message: str, choice: str, lang: str, items: list[dict], now: datetime) -> dict | None:
    """What a message is about, once emergencies are ruled out. None means "not understood"."""

    def wants(key: str) -> bool:
        return choice == key if choice else has(message, INTENTS[key])

    if not choice and has(message, KNOWLEDGE["prescription"]["keywords"]):
        found = [item for item in items if item["prescription"] and has(message, item["aliases"])]
        blocks = [{"type": "text", "text": KNOWLEDGE["prescription"]["text"][lang]}]
        return done(lang, "prescription", blocks + ([products_block(found, lang)] if found else []))

    if choice:
        chosen = choice.removeprefix("topic:") if choice.startswith("topic:") else ""
        ids = [chosen] if chosen in TOPICS else []
    else:
        ids = match_topics(message)
    if ids:
        return ask(ids, "signs", lang)

    found = [] if choice else [item for item in items if has(message, item["aliases"])]
    found_blocks = [products_block(found, lang)] if found else []
    if any(item["prescription"] for item in found):
        found_blocks.append(say("rxNote", lang))
    if not choice and has(message, KNOWLEDGE["dosage"]["keywords"]) and not wants("services"):
        return done(lang, "dosage", [{"type": "text", "text": KNOWLEDGE["dosage"]["text"][lang]}, *found_blocks])
    if found:
        return done(lang, "product", [say("productFound", lang), *found_blocks])

    pharmacy = KNOWLEDGE["pharmacy"]
    if wants("hours"):
        return done(lang, "hours", [hours_block(lang, now)])
    if wants("services"):
        block = {"type": "list", "title": TEXT["servicesTitle"][lang], "items": pharmacy["services"][lang]}
        return done(lang, "services", [block])
    if wants("contacts"):
        block = {
            "type": "contacts",
            "name": pharmacy["name"],
            "address": pharmacy["address"][lang],
            "email": pharmacy["email"],
            "text": TEXT["contactsText"][lang],
        }
        return done(lang, "contacts", [block])
    if wants("pharmacist"):
        return done(lang, "pharmacist", [say("pharmacistCall", lang), card([], lang)], starters(lang)[:3])
    if wants("products"):
        return done(lang, "products", [say("productsAsk", lang)])
    if wants("thanks"):
        return done(lang, "thanks", [say("thanks", lang)])
    if wants("greeting"):
        return done(lang, "greeting", [say("greeting", lang)], starters(lang))
    return None


def valid_state(state: dict | None) -> dict | None:
    if not state or state.get("step") not in ALLOWED:
        return None
    ids = state.get("topics") or []
    return state if 0 < len(ids) <= MAX_TOPICS and all(key in TOPICS for key in ids) else None


def reply(
    message: str,
    lang: str,
    choice: str = "",
    state: dict | None = None,
    items: list[dict] | None = None,
    now: datetime | None = None,
) -> dict:
    items = KNOWLEDGE["products"] if items is None else items
    now = now or datetime.now(UTC)
    message = normalise(message)
    state = valid_state(state)
    fallback = state["lang"] if state else lang
    lang = fallback if choice else detect_language(message, fallback)

    # 1. Danger always wins, whatever was being asked.
    if not choice:
        for intent, tone in (("crisis", "care"), ("emergency", "urgent")):
            rule = KNOWLEDGE[intent]
            if has(message, rule["keywords"]):
                block = {
                    "type": "emergency",
                    "tone": tone,
                    "title": rule["title"][lang],
                    "text": rule["text"][lang],
                    "calls": rule["calls"],
                }
                return done(lang, intent, [block])

    # 2. An answer to the question in progress.
    if state:
        ids, step = state["topics"], state["step"]
        answer = read_answer(step, message, items, choice)
        if answer:
            return advance(ids, lang, answer, items)
        # "I also have a fever" adds to the problem and asks for the signs again.
        added = [] if choice else match_topics(message)
        if added:
            return ask(list(dict.fromkeys([*ids, *added]))[-MAX_TOPICS:], "signs", lang)
        return understand(message, choice, lang, items, now) or ask(ids, step, lang, [say("again", lang)])

    # 3. A new subject.
    return understand(message, choice, lang, items, now) or done(
        lang, "fallback", [say("fallback", lang)], [*starters(lang), option("pharmacist", lang)]
    )
