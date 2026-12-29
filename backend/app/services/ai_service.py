
from app.providers.gemini_provider import gemini_provider
from app.providers.ollama_provider import ollama_provider


def generate_ai_response(
    provider_name: str,
    messages: list[dict]
) -> str:
    """
    Select an AI provider and generate a response.
    """

    provider_name = provider_name.lower()

    if provider_name == "gemini":
        provider = gemini_provider

    elif provider_name == "ollama":
        provider = ollama_provider

    else:
        raise ValueError("Unsupported AI provider")

    return provider.generate_response(messages)
