from django.db import models


class ChatMetric(models.Model):
    """One row per answer, with no text, no address and no session: it can't be traced to anyone."""

    created_at = models.DateTimeField("data", auto_now_add=True, db_index=True)
    intent = models.CharField("argomento", max_length=20)
    language = models.CharField("lingua", max_length=2)
    ai_helped = models.BooleanField("con aiuto AI", default=False)
    duration_ms = models.PositiveIntegerField("tempo (ms)")

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "risposta"
        verbose_name_plural = "risposte"

    def __str__(self) -> str:
        return f"{self.intent} ({self.language})"
