
from fastapi import FastAPI

app = FastAPI(
    title="ApnaGPT API",
    description="An Intelligent Personal AI Workspace",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "Welcome to ApnaGPT!",
        "status": "Running successfully"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "application": "ApnaGPT"
    }

