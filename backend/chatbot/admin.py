from django.contrib import admin

from .models import ChatMetric


@admin.register(ChatMetric)
class ChatMetricAdmin(admin.ModelAdmin):
    list_display = ("created_at", "intent", "language", "ai_helped", "duration_ms")
    list_filter = ("intent", "language", "ai_helped")
    date_hierarchy = "created_at"

    def has_add_permission(self, request) -> bool:
        return False

    def has_change_permission(self, request, obj=None) -> bool:
        return False
