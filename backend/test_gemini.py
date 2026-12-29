from app.providers.gemini_provider import gemini_provider

try:
    response = gemini_provider.generate_response(
        "Explain artificial intelligence in two simple sentences."
    )

    print("\nGemini Response:")
    print(response)

except Exception as e:
    print("\nGemini Error:")
    print(type(e).__name__, str(e))