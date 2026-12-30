"""The knowledge base, shared word for word with the website."""

import json

from django.conf import settings

KNOWLEDGE: dict = json.loads(settings.KNOWLEDGE_FILE.read_text(encoding="utf-8"))
