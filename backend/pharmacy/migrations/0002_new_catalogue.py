import django.core.validators
from django.db import migrations, models


class Migration(migrations.Migration):
    """The old table only held sample rows: it is replaced, then filled by seed_products."""

    dependencies = [("pharmacy", "0001_initial")]

    operations = [
        migrations.DeleteModel(name="Product"),
        migrations.CreateModel(
            name="Product",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("slug", models.SlugField(unique=True, verbose_name="codice")),
                ("name_it", models.CharField(max_length=120, verbose_name="nome")),
                ("name_en", models.CharField(max_length=120, verbose_name="nome in inglese")),
                ("note_it", models.CharField(blank=True, max_length=160, verbose_name="a cosa serve")),
                ("note_en", models.CharField(blank=True, max_length=160, verbose_name="a cosa serve, in inglese")),
                ("category", models.CharField(choices=[("medicine", "Farmaco"), ("wellness", "Benessere"), ("device", "Dispositivo"), ("care", "Cura della pelle")], max_length=10, verbose_name="categoria")),
                ("price", models.DecimalField(decimal_places=2, max_digits=8, validators=[django.core.validators.MinValueValidator(0)], verbose_name="prezzo")),
                ("stock", models.PositiveIntegerField(default=0, verbose_name="pezzi")),
                ("prescription", models.BooleanField(default=False, verbose_name="serve la ricetta")),
                ("topics", models.JSONField(blank=True, default=list, verbose_name="disturbi")),
                ("avoid", models.JSONField(blank=True, default=list, verbose_name="da non proporre con")),
                ("aliases", models.JSONField(blank=True, default=list, verbose_name="altri nomi")),
                ("position", models.PositiveSmallIntegerField(default=0, verbose_name="ordine")),
                ("visible", models.BooleanField(default=True, verbose_name="visibile")),
            ],
            options={"verbose_name": "prodotto", "verbose_name_plural": "prodotti", "ordering": ["position", "name_it"]},
        ),
    ]
