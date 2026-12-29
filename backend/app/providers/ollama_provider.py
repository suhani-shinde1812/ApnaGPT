
import httpx

from app.core.config import settings


class OllamaProvider:

    def __init__(self):
        self.base_url = settings.OLLAMA_BASE_URL
        self.model = settings.OLLAMA_MODEL

    def generate_response(self, messages: list[dict]) -> str:

        conversation = []

        for message in messages:

            if message["role"] == "user":
                role = "User"

            elif message["role"] == "assistant":
                role = "Assistant"

            else:
                continue

            conversation.append(
                f"{role}: {message['content']}"
            )

        prompt = "\n".join(conversation)
        prompt += "\nAssistant:"

        response = httpx.post(
            f"{self.base_url}/api/generate",
            json={
                "model": self.model,
                "prompt": prompt,
                "stream": False
            },
            timeout=120.0
        )

        response.raise_for_status()

        result = response.json()

        return result.get("response", "")


ollama_provider = OllamaProvider()
