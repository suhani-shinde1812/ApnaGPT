# ApnaGPT – An Intelligent Personal AI Workspace

ApnaGPT is a full-stack AI-powered personal workspace that provides intelligent conversations, document processing, and image understanding through a modern web application.

## Live Demo

- **Frontend:** https://apna-gpt-hazel.vercel.app
- **Backend API:** https://apnagpt-backend-subl.onrender.com
- **API Documentation:** https://apnagpt-backend-subl.onrender.com/docs

## Features

- User registration and JWT authentication.
- AI-powered conversations using Google Gemini.
- Local AI support using Ollama.
- Conversation creation, history, search, and deletion.
- PDF, DOCX, and XLSX document text extraction.
- Image analysis using Gemini AI.
- Secure user-specific conversation management.
- Responsive dashboard and chat interface.

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI |
| Database | PostgreSQL, Neon |
| ORM | SQLAlchemy |
| Authentication | JWT, Argon2 |
| AI Integration | Google Gemini |
| Local AI | Ollama |
| HTTP Client | Axios |
| Document Processing | PyMuPDF, python-docx, openpyxl |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

## Project Structure

```text
ApnaGPT/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
└── README.md
```

## Run Locally

### Prerequisites

- Python
- Node.js and npm
- PostgreSQL
- Google Gemini API key

### 1. Clone Repository

```bash
git clone https://github.com/suhani-shinde1812/ApnaGPT.git
cd ApnaGPT
```

### 2. Backend Setup

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
cd backend
pip install -r requirements.txt
```

Create a `backend/.env` file with your database credentials, Gemini API key, and JWT configuration.

Start the backend:

```powershell
fastapi dev app/main.py
```

Backend: `http://127.0.0.1:8000`

Swagger: `http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```powershell
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

Start the frontend:

```powershell
npm run dev
```

Open `http://localhost:5173`.

## Deployment Architecture

- **Vercel:** React frontend hosting.
- **Render:** FastAPI backend hosting.
- **Neon:** Cloud PostgreSQL database.
- **Gemini:** AI response generation and image understanding.

## Security Notes

- Never commit API keys, passwords, or secret keys.
- Configure environment variables separately for local and production environments.
- Use HTTPS for deployed communication.
- Keep CORS restricted to trusted frontend origins.
- Configure persistent or external object storage before relying on uploaded-file retention across backend restarts.

## Future Improvements

- Persistent cloud file storage.
- Database migrations with Alembic.
- Automated testing and monitoring.
- Improved AI assistant capabilities.
- Production rate limiting and performance optimization.

## Author

**Suhani Shinde**

GitHub: https://github.com/suhani-shinde1812
