import json
from datetime import datetime

import pytest
from django.conf import settings

from chatbot.engine import reply

CASES = json.loads((settings.KNOWLEDGE_FILE.parent / "cases.json").read_text(encoding="utf-8"))


@pytest.mark.parametrize("case", CASES, ids=lambda case: case["name"])
def test_shared_case(case):
    request, wanted = case["request"], case["expect"]
    answer = reply(
        request["message"],
        request["lang"],
        request.get("choice", ""),
        request.get("state"),
        now=datetime.fromisoformat(case["now"]),
    )
    assert (answer["intent"], answer["lang"]) == (wanted["intent"], wanted["lang"])
    if "step" in wanted:
        assert answer["state"]["step"] == wanted["step"]
    if "topics" in wanted:
        assert answer["state"]["topics"] == wanted["topics"]
    body = json.dumps(answer["blocks"], ensure_ascii=False)
    assert all(text in body for text in wanted.get("contains", []))
    assert not any(text in body for text in wanted.get("excludes", []))
