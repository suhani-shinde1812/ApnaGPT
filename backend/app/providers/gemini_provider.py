
from google import genai
from google.genai import types

from app.core.config import settings


class GeminiProvider:

    def __init__(self):
        self.client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )

    def generate_response(self, messages: list[dict]) -> str:

        contents = []

        for message in messages:
            role = message["role"]

            if role == "assistant":
                role = "model"

            if role == "system":
                continue

            contents.append(
                types.Content(
                    role=role,
                    parts=[
                        types.Part.from_text(
                            text=message["content"]
                        )
                    ]
                )
            )

        response = self.client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=contents
        )

        return response.text or ""


gemini_provider = GeminiProvider()
