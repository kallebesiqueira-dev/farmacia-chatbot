from django.contrib import admin
from django.urls import path

from chatbot.views import ChatView, HealthView
from pharmacy.views import PharmacyView, ProductListView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/chat/", ChatView.as_view(), name="chat"),
    path("api/products/", ProductListView.as_view(), name="products"),
    path("api/pharmacy/", PharmacyView.as_view(), name="pharmacy"),
    path("api/health/", HealthView.as_view(), name="health"),
]
