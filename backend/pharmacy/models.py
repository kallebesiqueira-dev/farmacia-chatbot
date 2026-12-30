from django.core.validators import MinValueValidator
from django.db import models


class ProductQuerySet(models.QuerySet):
    def catalogue(self) -> list[dict]:
        """The products in the shape of shared/knowledge.json, which the engine reads."""
        return [
            {
                "id": product.slug,
                "name": {"it": product.name_it, "en": product.name_en},
                "category": product.category,
                "price": str(product.price),
                "stock": product.stock,
                "prescription": product.prescription,
                "topics": product.topics,
                "avoid": product.avoid,
                "aliases": product.aliases,
                "note": {"it": product.note_it, "en": product.note_en},
            }
            for product in self.filter(visible=True)
        ]


class Product(models.Model):
    class Category(models.TextChoices):
        MEDICINE = "medicine", "Farmaco"
        WELLNESS = "wellness", "Benessere"
        DEVICE = "device", "Dispositivo"
        CARE = "care", "Cura della pelle"

    slug = models.SlugField("codice", unique=True)
    name_it = models.CharField("nome", max_length=120)
    name_en = models.CharField("nome in inglese", max_length=120)
    note_it = models.CharField("a cosa serve", max_length=160, blank=True)
    note_en = models.CharField("a cosa serve, in inglese", max_length=160, blank=True)
    category = models.CharField("categoria", max_length=10, choices=Category)
    price = models.DecimalField("prezzo", max_digits=8, decimal_places=2, validators=[MinValueValidator(0)])
    stock = models.PositiveIntegerField("pezzi", default=0)
    prescription = models.BooleanField("serve la ricetta", default=False)
    topics = models.JSONField("disturbi", default=list, blank=True)
    avoid = models.JSONField("da non proporre con", default=list, blank=True)
    aliases = models.JSONField("altri nomi", default=list, blank=True)
    position = models.PositiveSmallIntegerField("ordine", default=0)
    visible = models.BooleanField("visibile", default=True)

    objects = ProductQuerySet.as_manager()

    class Meta:
        ordering = ["position", "name_it"]
        verbose_name = "prodotto"
        verbose_name_plural = "prodotti"

    def __str__(self) -> str:
        return self.name_it
