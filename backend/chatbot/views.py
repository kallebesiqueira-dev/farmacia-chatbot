from time import perf_counter

from rest_framework.response import Response
from rest_framework.views import APIView

from pharmacy.models import Product

from . import ai
from .engine import advance, done, reply
from .knowledge import KNOWLEDGE
from .models import ChatMetric
from .serializers import ChatRequestSerializer


def answer_subject(subject: str, lang: str, items: list[dict]) -> dict:
    if subject == "emergency":
        return advance([], lang, "urgent", items)
    if subject == "crisis":
        rule = KNOWLEDGE["crisis"]
        texts = {key: rule[key][lang] for key in ("title", "text")}
        return done(lang, "crisis", [{"type": "emergency", "tone": "care", **texts, "calls": rule["calls"]}])
    return reply("", lang, choice=subject, items=items)


class ChatView(APIView):
    """POST /api/chat/ - stateless: the conversation lives in the browser, never here."""

    def post(self, request) -> Response:
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        started = perf_counter()
        items = Product.objects.catalogue()
        answer = reply(data["message"], data["lang"], data["choice"], data["state"], items)
        subject = ai.pick_subject(data["message"]) if answer["intent"] == "fallback" and ai.enabled() else None
        if subject:
            answer = answer_subject(subject, answer["lang"], items)

        ChatMetric.objects.create(
            intent=answer["intent"],
            language=answer["lang"],
            ai_helped=bool(subject),
            duration_ms=round((perf_counter() - started) * 1000),
        )
        return Response(answer)


class HealthView(APIView):
    """GET /api/health/ - for the host that keeps the service alive."""

    throttle_classes = []

    def get(self, request) -> Response:
        return Response({"status": "ok", "ai": ai.enabled(), "knowledge": KNOWLEDGE["version"]})
