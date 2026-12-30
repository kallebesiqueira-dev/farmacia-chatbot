from django.db import migrations, models


class Migration(migrations.Migration):
    """Deletes the stored conversations for good and keeps only anonymous numbers."""

    dependencies = [("chatbot", "0001_initial")]

    operations = [
        migrations.DeleteModel(name="ChatLog"),
        migrations.CreateModel(
            name="ChatMetric",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("created_at", models.DateTimeField(auto_now_add=True, db_index=True, verbose_name="data")),
                ("intent", models.CharField(max_length=20, verbose_name="argomento")),
                ("language", models.CharField(max_length=2, verbose_name="lingua")),
                ("ai_helped", models.BooleanField(default=False, verbose_name="con aiuto AI")),
                ("duration_ms", models.PositiveIntegerField(verbose_name="tempo (ms)")),
            ],
            options={"verbose_name": "risposta", "verbose_name_plural": "risposte", "ordering": ["-created_at"]},
        ),
    ]
