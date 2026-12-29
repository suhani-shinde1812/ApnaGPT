
from app.providers.ollama_provider import ollama_provider

try:
    response = ollama_provider.generate_response(
        "Explain artificial intelligence in two simple sentences."
    )

    print("\nOllama Response:")
    print(response)

except Exception as e:
    print("\nOllama Error:")
    print(type(e).__name__, str(e))
