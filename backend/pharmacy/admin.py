from django.contrib import admin

from .models import Product


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name_it", "category", "price", "stock", "prescription", "visible")
    list_editable = ("price", "stock", "visible")
    list_filter = ("category", "prescription", "visible")
    search_fields = ("name_it", "name_en", "aliases")
    prepopulated_fields = {"slug": ("name_it",)}
