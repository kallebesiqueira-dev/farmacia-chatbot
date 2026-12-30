from datetime import UTC, datetime

from rest_framework.response import Response
from rest_framework.views import APIView

from chatbot.engine import to_product
from chatbot.hours import hours_block
from chatbot.knowledge import KNOWLEDGE

from .models import Product


def language(request) -> str:
    return "en" if request.query_params.get("lang") == "en" else "it"


class ProductListView(APIView):
    """GET /api/products/?lang=it"""

    def get(self, request) -> Response:
        return Response([to_product(item, language(request)) for item in Product.objects.catalogue()])


class PharmacyView(APIView):
    """GET /api/pharmacy/?lang=it - contacts, services and whether it is open right now."""

    def get(self, request) -> Response:
        lang, pharmacy = language(request), KNOWLEDGE["pharmacy"]
        return Response(
            {
                "name": pharmacy["name"],
                "demo": pharmacy["demo"],
                "address": pharmacy["address"][lang],
                "email": pharmacy["email"],
                "services": pharmacy["services"][lang],
                "hours": hours_block(lang, datetime.now(UTC)),
            }
        )
