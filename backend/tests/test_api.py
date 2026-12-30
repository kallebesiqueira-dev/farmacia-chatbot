import pytest
from django.core.cache import cache
from django.core.management import call_command

from chatbot import ai
from chatbot.models import ChatMetric
from pharmacy.models import Product

pytestmark = pytest.mark.django_db


@pytest.fixture(autouse=True)
def seeded():
    cache.clear()
    call_command("seed_products", verbosity=0)


def chat(client, **body):
    return client.post("/api/chat/", body, content_type="application/json")


def test_answers_and_keeps_no_text(client):
    response = chat(client, message="Ciao, ho mal di testa")
    assert response.json()["intent"] == "triage"
    metric = ChatMetric.objects.get()
    assert metric.intent == "triage"
    assert {f.name for f in ChatMetric._meta.fields} == {
        "id", "created_at", "intent", "language", "ai_helped", "duration_ms",
    }  # fmt: skip


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"message": "   "},
        {"message": "a" * 501},
        {"message": "ciao", "lang": "xx"},
        {"message": "ciao", "state": {"topics": ["cold"], "step": "nope", "lang": "it"}},
        {"message": "ciao", "state": "x"},
    ],
)
def test_bad_requests_get_400(client, body):
    assert chat(client, **body).status_code == 400


def test_old_public_history_is_gone(client):
    assert client.get("/api/chat/history/").status_code == 404
    assert client.get("/api/chat/").status_code == 405


def test_stock_comes_from_the_database(client):
    Product.objects.filter(slug="paracetamolo-500").update(stock=0)
    state = {"topics": ["headache"], "step": "meds", "lang": "it"}
    body = chat(client, choice="no", state=state).content.decode()
    assert "Ibuprofene" in body and "Paracetamolo" not in body


def test_seed_does_not_overwrite(client):
    Product.objects.filter(slug="termometro").update(price="1.00")
    call_command("seed_products", verbosity=0)
    assert str(Product.objects.get(slug="termometro").price) == "1.00"


def test_hidden_products_stay_hidden(client):
    Product.objects.filter(slug="termometro").update(visible=False)
    assert "termometro" not in {item["id"] for item in client.get("/api/products/").json()}


def test_pharmacy_and_health(client):
    assert client.get("/api/pharmacy/?lang=en").json()["hours"]["title"] == "Opening hours"
    assert client.get("/api/health/").json()["status"] == "ok"


def test_too_many_requests(client):
    codes = [client.get("/api/products/").status_code for _ in range(61)]
    assert codes[0] == 200 and codes[-1] == 429


class TestAiHelper:
    @pytest.fixture(autouse=True)
    def configured(self, settings):
        settings.OPENAI_API_KEY, settings.OPENAI_MODEL = "test", "test"

    def test_only_picks_the_subject(self, client, monkeypatch):
        monkeypatch.setattr(ai, "pick_subject", lambda message: "topic:cold")
        answer = chat(client, message="mi cola tutto").json()
        assert answer["state"]["topics"] == ["cold"]
        assert ChatMetric.objects.get().ai_helped

    @pytest.mark.parametrize(("subject", "intent"), [("emergency", "urgent"), ("crisis", "crisis")])
    def test_can_raise_the_alarm(self, client, monkeypatch, subject, intent):
        monkeypatch.setattr(ai, "pick_subject", lambda message: subject)
        answer = chat(client, message="qualcosa di strano").json()
        assert answer["intent"] == intent and "112" in str(answer["blocks"])

    def test_is_never_asked_when_the_rules_understood(self, client, monkeypatch):
        monkeypatch.setattr(ai, "pick_subject", lambda message: pytest.fail("asked"))
        assert chat(client, message="ho un dolore al petto").json()["intent"] == "emergency"

    def test_failure_falls_back(self, client, monkeypatch):
        import openai

        def broken(**kwargs):
            raise RuntimeError("down")

        monkeypatch.setattr(openai, "OpenAI", broken)
        assert chat(client, message="mi cola tutto").json()["intent"] == "fallback"
