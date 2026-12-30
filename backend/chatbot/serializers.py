from rest_framework import serializers

LANGUAGES = ("it", "en")


class StateSerializer(serializers.Serializer):
    topics = serializers.ListField(child=serializers.CharField(max_length=20), min_length=1, max_length=3)
    step = serializers.ChoiceField(choices=("signs", "who", "meds"))
    lang = serializers.ChoiceField(choices=LANGUAGES)


class ChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(max_length=500, allow_blank=True, default="")
    choice = serializers.CharField(max_length=40, allow_blank=True, default="")
    lang = serializers.ChoiceField(choices=LANGUAGES, default="it")
    state = StateSerializer(allow_null=True, default=None)

    def validate(self, data: dict) -> dict:
        if not data["message"].strip() and not data["choice"]:
            raise serializers.ValidationError("Send a message or a choice.")
        return data
