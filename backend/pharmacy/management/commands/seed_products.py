from django.core.management.base import BaseCommand

from chatbot.knowledge import KNOWLEDGE
from pharmacy.models import Product

FIELDS = ("category", "price", "stock", "prescription", "topics", "avoid", "aliases")


class Command(BaseCommand):
    help = "Adds the sample products. Products already in the database keep their price and stock."

    def handle(self, *args, **options) -> None:
        added = 0
        for position, item in enumerate(KNOWLEDGE["products"]):
            _, created = Product.objects.get_or_create(
                slug=item["id"],
                defaults={
                    "name_it": item["name"]["it"],
                    "name_en": item["name"]["en"],
                    "note_it": item["note"]["it"],
                    "note_en": item["note"]["en"],
                    **{key: item[key] for key in FIELDS},
                    "position": position,
                },
            )
            added += created
        self.stdout.write(self.style.SUCCESS(f"{added} products added."))
